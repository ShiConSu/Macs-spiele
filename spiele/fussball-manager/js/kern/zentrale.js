// Daten für die Zentrale (Startbildschirm): Form, Stärkevergleich, offene Aufgaben und ein Vorschlag zum Rotieren.
// Liest nur; einzig rotiere() ändert die Aufstellung, und das nur auf Antippen.
import { vorstandGeld } from './geld.js';
import { eigenerVerein, spielerVon, plaetze, besteElf, wertAuf, verfuegbar, pruefeAufstellung, saisonVorbei, euro, stufeVon } from './liga.js';
import { karriere } from './karriere.js';
import { medien } from './medien.js';
import { zielWaehlbar, wunschKurz } from './vorstand.js';
import { VEREIN, VORSTAND } from '../daten.js';

export const MUEDE = 60; // unter dieser Frische gilt ein Spieler als müde (wie die Farbe des Rings)

// Letzte n Ligaspiele eines Vereins, ältestes zuerst: 'S', 'U' oder 'N'.
export function formVon(stand, id, n = 5) {
  return stand.ergebnisse.slice(-n).map(tag => tag.find(e => e.heim === id || e.gast === id)).filter(Boolean)
    .map(e => { const d = (e.heim === id ? 1 : -1) * (e.th - e.tg); return d > 0 ? 'S' : d < 0 ? 'N' : 'U'; });
}

// Schnittstärke je Mannschaftsteil mit der heutigen Frische. Beim Gegner zählt die beste Elf, denn so tritt der Computer an.
export function mannschaftsteile(stand, id) {
  const v = { ...stand.vereine[id] };
  if (id !== stand.eigen) besteElf(v);
  const teile = { abwehr: [], mittelfeld: [], sturm: [] }, zu = { TW: 'abwehr', AB: 'abwehr', MF: 'mittelfeld', ST: 'sturm' };
  plaetze(v).forEach((p, i) => { const s = spielerVon(v, v.aufstellung[i]); if (s) teile[zu[p.pos]].push(wertAuf(s, p.pos)); });
  return Object.fromEntries(Object.entries(teile).map(([k, l]) => [k, l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length * 10) / 10 : 0]));
}

// Müde Stammspieler und ihr bester frischer Ersatz auf derselben Position (höchstens ein Fünftel schwächer).
export function rotation(v) {
  const slots = plaetze(v), bank = v.kader.filter(s => !v.aufstellung.includes(s.id) && verfuegbar(s) && s.frische >= MUEDE), tausch = [];
  v.aufstellung.map((id, platz) => ({ platz, s: spielerVon(v, id) })).filter(x => x.s && x.s.frische < MUEDE).sort((a, b) => a.s.frische - b.s.frische).forEach(({ platz, s }) => {
    const pos = slots[platz].pos, frei = bank.filter(b => b.pos === pos && !tausch.some(t => t.rein === b.id));
    const best = frei.sort((a, b) => wertAuf(b, pos) - wertAuf(a, pos))[0];
    if (best && wertAuf(best, pos) >= 0.8 * wertAuf(s, pos)) tausch.push({ platz, raus: s.id, rein: best.id });
  });
  return tausch;
}
export function rotiere(v) {
  const t = rotation(v);
  for (const { platz, rein } of t) v.aufstellung[platz] = rein;
  return t.length;
}

// Was vor dem nächsten Spiel zu tun ist, das Wichtigste zuerst.
// { id, art: 'achtung' | 'info', zeichen, titel, text, knopf, ziel: [Bereich, Ansicht] }
export function aufgaben(stand) {
  const l = [], v = eigenerVerein(stand), m = medien(stand), k = karriere(stand);
  if (k.entlassen) return [{ id: 'entlassen', art: 'achtung', zeichen: '!', titel: 'Neuer Verein gesucht', text: 'Du wurdest entlassen', knopf: 'Angebote', ziel: ['Verein', 'vorstand'] }];
  const achtung = (id, zeichen, titel, text, knopf, ziel) => l.push({ id, art: 'achtung', zeichen: String(zeichen), titel, text, knopf, ziel });
  const p = pruefeAufstellung(v);
  if (!saisonVorbei(stand)) {
    if (!p.ok) achtung('elf', '!', 'Elf prüfen', p.grund, 'Aufstellen', ['Aufstellung']);
    if (m.ereignis) {
      const nr = m.ereignis.nr;
      achtung('frage', 1, 'Antwort nötig', stand.post.find(x => x.nr === nr)?.titel ?? 'Antwort bis zum nächsten Spiel', 'Antworten', ['Post', 'briefe', nr]);
    }
    const elf = v.aufstellung.map(id => spielerVon(v, id)).filter(Boolean), muede = elf.filter(s => s.frische < MUEDE), tausch = p.ok ? rotation(v).length : 0;
    if (muede.length >= 3 && tausch) achtung('muede', '!', 'Die Elf ist müde', `${muede.length} Spieler unter ${MUEDE}`, 'Rotieren', ['rotieren']);
    if (zielWaehlbar(stand)) achtung('ziel', '?', 'Saisonziel wählen', 'Nur vor Spieltag 1', 'Wählen', ['Verein', 'vorstand']);
  }
  if (stand.kasse < 0) achtung('kasse', '€', 'Konto im Minus', `${euro(stand.kasse)}, kostet Zinsen`, 'Ansehen', ['Verein', 'finanzen']);
  const frei = Object.entries(stand.verein?.sponsoren ?? {}).filter(([slot, s]) => !s && stand.verein.sponsorAngebote?.[slot]?.length && !(slot === 'name' && stand.verein.sponsorLeer.name >= VEREIN.sponsorAutoNach)).length;
  if (frei) achtung('sponsor', frei, frei > 1 ? 'Werbeplätze frei' : 'Werbeplatz frei', 'Sponsoren warten', 'Auswählen', ['Verein', 'sponsoren']);
  const sauer = Object.values(stand.verein?.sponsoren ?? {}).filter(s => s && s.laune < VEREIN.sponsorLaune.kuerztUnter + 5);
  if (sauer.length) achtung('laune', '!', 'Sponsor ist verärgert', sauer[0].name, 'Ansehen', ['Verein', 'sponsoren']);
  const ang = stand.markt?.angebote.length ?? 0;
  if (ang) achtung('angebot', ang, ang > 1 ? 'Neue Angebote' : 'Neues Angebot', 'Für deine Spieler', 'Ansehen', ['Transfers', 'angebote']);
  const enden = v.kader.filter(s => s.vertrag.bis <= stand.saison).length;
  if (enden && !saisonVorbei(stand)) achtung('vertrag', enden, enden > 1 ? 'Verträge laufen aus' : 'Vertrag läuft aus', `Ende der Saison ${stand.saison}`, 'Ansehen', ['Kader', 'vertrag']);
  if (k.wunsch) l.push({ id: 'wunsch', art: 'info', zeichen: '+', titel: `Vorstand: ${wunschKurz(k.wunsch)}`, text: `Prämie ${euro(vorstandGeld(stufeVon(stand), 'wunschGeld'))}`, knopf: 'Lesen', ziel: ['Verein', 'vorstand'] });
  const b = stand.post.find(x => x.bericht && !x.gelesen && x.teile?.[0]?.art === 'ausfall');
  if (b && !saisonVorbei(stand)) l.push({ id: 'ausfall', art: 'info', zeichen: '+', titel: 'Ausfälle ersetzt', text: b.teile[0].text.replace(/^Nicht dabei: |\. Ich habe.*$/g, ''), knopf: 'Lesen', ziel: ['Post', 'berichte', b.nr] });
  const neue = stand.post.filter(x => !x.gelesen && !x.bericht && x.nr !== m.ereignis?.nr), neu = neue.length; // die offene Frage steht schon oben
  if (neu) l.push({ id: 'post', art: 'info', zeichen: String(neu), titel: neu > 1 ? 'Neue Briefe' : 'Neuer Brief', text: neue[0].titel, knopf: 'Lesen', ziel: ['Post', 'briefe'] });
  return l;
}

// ---------- Spielverlauf ----------
// Druck je 5 Minuten und Seite für die Verlaufsleiste im Spieltag. Reine Anzeige: ändert nichts am Spiel.
export const VERLAUF_SCHRITT = 5, VERLAUF_MAX = 24;
const GEWICHT = { tor: 3, parade: 2, elferaus: 2, chance: 1, ecke: 1 };
export const verlaufStelle = minute => Math.min(VERLAUF_MAX - 1, Math.floor((Math.max(1, minute) - 1) / VERLAUF_SCHRITT));
export function merkeVerlauf(lauf, sp, ereignisse) {
  const d = lauf.druck ??= [Array(VERLAUF_MAX).fill(0), Array(VERLAUF_MAX).fill(0)];
  for (const e of ereignisse) if (e.spiel === sp && GEWICHT[e.art]) { const i = verlaufStelle(e.minute); d[e.seite][i] = Math.min(9, d[e.seite][i] + GEWICHT[e.art]); }
  return d;
}
export const verlaufOk = d => d === undefined || (Array.isArray(d) && d.length === 2 && d.every(l => Array.isArray(l) && l.length === VERLAUF_MAX && l.every(x => Number.isInteger(x) && x >= 0 && x <= 9)));
