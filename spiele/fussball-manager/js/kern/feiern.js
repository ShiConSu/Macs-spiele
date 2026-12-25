// Feiern und Spielende. Nach jedem Abpfiff wird gerechnet, ob Aufstieg oder Meisterschaft feststehen (Platzsturm). Nach dem letzten
// Spieltag und nach dem Pokalsieg folgt eine Feier mit kleiner Entscheidung. Wer die 1. Liga gewinnt, hat die Karriere vollendet.
// stand.feiern = { saison, fest: '' | 'aufstieg' | 'meister', offen: '' | 'pokal' | 'aufstieg' | 'meister' | 'titel', auf: auch aufgestiegen?, tor, moral }
// stand.album = Fotos der Feiern: [{ art, saison, verein, liga, held, tor, wahl }]. stand.vollendet = { saison }: hier endet das Spiel.
import { trainer, saubererName } from './trainer.js';
import { MOMENT, VORHER, FEIERN, HEBEN, EHRENTITEL, EHREN } from '../daten/feiern.js';
import { LIGEN, LIGA, VEREINE, aufsteiger, absteiger } from '../daten/inhalte.js';
import { EHREN_SCHLUESSEL, PRESTIGE_STUFEN } from '../daten.js';
import { vereinsDaten, eigenerVerein, stufeVon, tabelleSortiert, saisonVorbei, platz } from './liga.js';
import { karriere } from './karriere.js';
import { wirkeAus, schlagzeile, medien } from './medien.js';
import { rekorde, trainerBilanz, bestenliste } from './rekorde.js';
import { kapitaenDerElf } from './charakter.js';
import { istEigen } from './eigengewaechs.js';
import { prestige } from './prestige.js';

export const ALBUM_MAX = 60, EHRENTAFEL_MAX = 10;
const OBEN = LIGEN.length - 1;
const kurzName = s => `${s.vorname[0]}. ${s.name}`;
const fuelle = (vorlage, werte) => vorlage.replace(/\{(\w+)\}/g, (m, k) => werte[k] ?? m);
const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, textOk = (x, max) => typeof x === 'string' && x.length <= max;

const neueFeiern = stand => ({ saison: stand.saison, fest: '', offen: '', auf: false, tor: '', moral: 1 });
// Alles aus einer älteren Saison ist erledigt
export function feiern(stand) { return stand.feiern?.saison === stand.saison ? stand.feiern : (stand.feiern = neueFeiern(stand)); }
export const festJetzt = stand => (stand.feiern?.saison === stand.saison ? stand.feiern.fest : '');
export const feierOffen = stand => (stand.feiern?.saison === stand.saison && !karriere(stand).entlassen ? stand.feiern.offen : '');
export const oberste = (stand, stufe = stufeVon(stand)) => stand.ligen.length === LIGEN.length && stufe === OBEN;

// Was ist rechnerisch sicher? Punktgleichheit zählt vor dem letzten Spieltag noch als offen.
export function sicher(stand) {
  const stufe = stufeVon(stand), t = tabelleSortiert(stand), n = t.length, auf = stufe < stand.ligen.length - 1 ? aufsteiger(stufe) : 0, ab = absteiger(stufe);
  if (saisonVorbei(stand)) { const p = platz(stand); return { meister: p === 1, aufstieg: p <= auf, klasse: p <= n - ab }; }
  const ich = t.find(z => z.id === stand.eigen), moeglich = z => z.pkt + 3 * (stand.plan.length - z.sp);
  const vorbei = t.filter(z => z !== ich && moeglich(z) >= ich.pkt).length; // so viele können uns noch einholen
  return { meister: vorbei === 0, aufstieg: vorbei < auf, klasse: vorbei < n - ab };
}

// Vor dem Anpfiff merken, danach vergleichen: Ist gerade etwas entschieden worden? tor: Schütze des letzten eigenen Treffers.
export function momentNachSpiel(stand, vorher, tor = '') {
  if (karriere(stand).entlassen) return null;
  const f = feiern(stand), s = sicher(stand), rest = stand.plan.length - stand.spieltag;
  const art = s.meister && f.fest !== 'meister' ? 'meister' : s.aufstieg && !f.fest ? 'aufstieg' : !rest && absteiger(stufeVon(stand)) && s.klasse && !vorher.klasse && !f.fest ? 'klasse' : '';
  if (!art) return null;
  if (art !== 'klasse') f.fest = art;
  f.tor = tor.slice(0, 40);
  const texte = MOMENT[art], werte = feierWerte(stand), nr = stand.saison + stand.spieltag, waehle = l => fuelle(l[nr % l.length], werte);
  schlagzeile(stand, waehle(texte.zeitung), { thema: 'meisterfeier' });
  if (art === 'klasse') merke(stand, 'klasse', '');
  return { art, ruf: texte.ruf, wann: fuelle(VORHER[Math.min(2, rest)], { tage: rest }), satz: waehle(texte.saetze), tor: f.tor };
}

export function feierWerte(stand) {
  const stufe = stufeVon(stand), h = helden(stand), vd = vereinsDaten(stand.eigen);
  return { verein: vd.name, ort: vd.name.split(' ').at(-1), alt: LIGEN[stufe].kurz, liga: LIGEN[Math.min(stufe + 1, stand.ligen.length - 1)].kurz, held: h.torschuetze?.name ?? h.kapitaen, kapitaen: h.kapitaen };
}
// Die Gesichter der Saison: bester Torschütze, Kapitän, Eigengewächse der ersten Elf
export function helden(stand) {
  const v = eigenerVerein(stand), tore = s => stand.statistik?.[s.id]?.[1] ?? 0, best = [...v.kader].sort((a, b) => tore(b) - tore(a) || a.id - b.id)[0];
  const elf = v.aufstellung.map(id => v.kader.find(s => s.id === id)).filter(Boolean), k = kapitaenDerElf(v) ?? elf[0];
  return { torschuetze: best && tore(best) ? { name: kurzName(best), tore: tore(best) } : null, kapitaen: k ? kurzName(k) : 'der Kapitän', eigen: elf.filter(s => istEigen(stand, s)).map(kurzName), elf: elf.map(kurzName) };
}

// Bestellt die Feier. Am Saisonende aus saisonAbschluss, beim Pokal aus dem Pokalabend.
export function feierBestellen(stand, art, auf = false) { const f = feiern(stand); f.offen = art; f.auf = auf; }
export function feierSaisonende(stand, { platz: p, bewegung, liga }) {
  if (karriere(stand).entlassen) return;
  if (p === 1 && oberste(stand, liga)) { stand.vollendet = { saison: stand.saison }; feierBestellen(stand, 'titel'); merke(stand, 'titel', ''); }
  else if (p === 1 || bewegung === 'auf') feierBestellen(stand, p === 1 ? 'meister' : 'aufstieg', bewegung === 'auf');
}
export const vollendet = stand => !!stand.vollendet;

// Inhalt der offenen Feier: Text und Wahl. Beim Aufstieg entscheidet die Liga, wo gefeiert wird.
export function feierInhalt(stand) {
  const f = feiern(stand), stufe = stufeVon(stand), name = f.offen === 'pokal' ? 'pokal' : f.auf ? (stufe <= 2 ? 'dorf' : 'stadt') : 'meister', d = FEIERN[name], w = feierWerte(stand);
  return { name, titel: d.titel, text: fuelle(d.text, w), wahl: d.wahl.map(x => ({ ...x, folge: fuelle(x.folge, w) })), pokal: f.offen !== 'aufstieg' };
}
// Antwort auf die Feier. Moral wirkt nach dem Saisonende erst zum Start der neuen Saison.
export function feierWaehlen(stand, i) {
  const f = feiern(stand), inhalt = feierInhalt(stand), w = inhalt.wahl[i];
  if (!f.offen || f.offen === 'titel' || !w) return null;
  const { moral = 1, ...rest } = w.wirkung;
  wirkeAus(stand, f.offen === 'pokal' ? w.wirkung : rest);
  if (f.offen !== 'pokal') f.moral = moral;
  if (w.zeitung) schlagzeile(stand, fuelle(w.zeitung, feierWerte(stand)), { thema: 'meisterfeier' });
  merke(stand, f.offen === 'meister' && f.auf ? 'doppel' : f.offen, w.name);
  f.offen = '';
  return w;
}
// In naechsteSaison, nachdem die Moral zurückgesetzt wurde. moral: aus der alten Saison mitgenommen
export function feierNachwirkung(stand, moral) { if (moral !== 1) medien(stand).moral = Math.round(medien(stand).moral * moral * 1000) / 1000; }

// Pokal heben: ms = so lange gehalten. Liefert die Lautstärke 0 bis 1 und die Güte 0 bis 1 (1 = genau auf dem Höhepunkt).
export function jubelBei(ms) {
  const t = ms / 1000, { anstieg, ende } = HEBEN;
  return t <= anstieg ? Math.pow(t / anstieg, 1.6) : Math.max(0, 1 - Math.pow((t - anstieg) / (ende - anstieg), 1.4) * 0.6);
}
export const hebeStufe = guete => HEBEN.stufen.find(x => guete >= x.ab);
export function pokalGehoben(stand, ms) { const s = hebeStufe(jubelBei(ms)); wirkeAus(stand, { fans: s.fans }); return s; }

function merke(stand, art, wahl) {
  const h = helden(stand), a = (stand.album ??= []);
  a.push({ art, saison: stand.saison, verein: stand.eigen, liga: stufeVon(stand), held: h.torschuetze ? `${h.torschuetze.name} (${h.torschuetze.tore})` : h.kapitaen, tor: stand.feiern?.tor ?? '', wahl });
  if (a.length > ALBUM_MAX) a.shift();
}

// ---------- Finale ----------
// Alles, was auf der Urkunde steht
export function urkunde(stand) {
  const k = karriere(stand), b = trainerBilanz(stand), chronik = stand.chronik ?? [], h = helden(stand), start = vereinsDaten(k.stationen[0].verein).stufe, saisons = stand.saison - LIGA.saisonStart + 1;
  const da = {
    treu: b.vereine === 1, jugend: h.eigen.length >= EHREN.jugend, pokal: b.pokale >= EHREN.pokal, blitz: start === 0 && saisons <= EHREN.blitz,
    steh: chronik.some(c => c.bewegung === 'ab') || (k.entlassungen ?? 0) > 0
  }, titel = EHRENTITEL.filter(t => da[t.id]);
  return {
    verein: stand.eigen, saison: stand.saison, saisons, start, bilanz: b, prestige: Math.round(prestige(stand)), stufe: PRESTIGE_STUFEN.at(-1).name,
    titel: titel.length ? titel : [EHREN.standard], ids: titel.map(t => t.id), torjaeger: bestenliste(stand, 'tore', 1)[0] ?? null, sieg: rekorde(stand).liste.sieg?.info ?? '', helden: h
  };
}
// Bilder des Karrierefilms: eine Szene je Saison
export const filmSzenen = stand => (stand.chronik ?? []).map((c, i, l) => ({
  ...c, neu: i > 0 && l[i - 1].verein !== c.verein,
  bild: c.platz === 1 || c.bewegung === 'auf' ? 'kantersieg' : c.bewegung === 'ab' ? 'debakel' : c.pokal || c.platz <= 5 ? 'sieg' : 'remis'
}));

// ---------- Ehrentafel: gemerkt außerhalb der Spielstände, übersteht das Löschen ----------
const eintragOk = e => e && ganz(e.seed, 0, 2 ** 32) && VEREINE.some(v => v.id === e.verein) && ganz(e.saison, 2000, 2200) && ganz(e.saisons, 1, 200) && ganz(e.start, 0, OBEN) && Array.isArray(e.titel) && e.titel.length <= EHRENTITEL.length && e.titel.every(t => EHRENTITEL.some(x => x.id === t)) && (e.trainer === undefined || (typeof e.trainer === 'string' && e.trainer === saubererName(e.trainer)));
export function ehrentafel(speicher) {
  try { const l = JSON.parse((speicher ?? globalThis.localStorage).getItem(EHREN_SCHLUESSEL) ?? '[]'); return Array.isArray(l) ? l.filter(eintragOk).slice(0, EHRENTAFEL_MAX) : []; } catch { return []; }
}
export function merkeEhrentafel(stand, speicher) {
  if (!vollendet(stand)) return;
  const alt = ehrentafel(speicher), u = urkunde(stand);
  if (alt.some(e => e.seed === stand.seed && e.saison === stand.saison)) return;
  // Wer weiter unten angefangen hat, steht oben. Dann zählen die Saisons.
  const neu = [...alt, { seed: stand.seed, verein: u.verein, saison: u.saison, saisons: u.saisons, start: u.start, titel: u.ids, trainer: trainer(stand)?.name }].sort((a, b) => a.start - b.start || a.saisons - b.saisons).slice(0, EHRENTAFEL_MAX);
  try { (speicher ?? globalThis.localStorage).setItem(EHREN_SCHLUESSEL, JSON.stringify(neu)); } catch { /* dann gibt es nur die Urkunde im Spielstand */ }
}

// ---------- Prüfung beim Laden (von speicher.js genutzt). Ungültiges fällt weg, der Spielstand bleibt. ----------
export function pruefeFeiern(f) {
  return f && ganz(f.saison, 2000, 2200) && ['', 'aufstieg', 'meister'].includes(f.fest) && ['', 'pokal', 'aufstieg', 'meister', 'titel'].includes(f.offen) && typeof f.auf === 'boolean' && textOk(f.tor, 40) && f.moral >= 1 && f.moral <= 1.1
    ? { saison: f.saison, fest: f.fest, offen: f.offen, auf: f.auf, tor: f.tor, moral: f.moral } : undefined;
}
export function pruefeAlbum(a) {
  const ok = x => x && ['meister', 'aufstieg', 'doppel', 'pokal', 'klasse', 'titel'].includes(x.art) && ganz(x.saison, 2000, 2200) && VEREINE.some(v => v.id === x.verein) && ganz(x.liga, 0, OBEN) && textOk(x.held, 60) && textOk(x.tor, 40) && textOk(x.wahl, 40);
  return Array.isArray(a) && a.length <= ALBUM_MAX && a.every(ok) ? a.map(x => ({ art: x.art, saison: x.saison, verein: x.verein, liga: x.liga, held: x.held, tor: x.tor, wahl: x.wahl })) : undefined;
}
// Vollendet ist nur, wer laut Tabelle wirklich Meister der 1. Liga ist
export const pruefeVollendet = (v, stand) => (v && v.saison === stand.saison && saisonVorbei(stand) && oberste(stand) && platz(stand) === 1 ? { saison: v.saison } : undefined);
