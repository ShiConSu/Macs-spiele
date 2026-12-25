// Transfermarkt und Verträge: Fenster, Markt, Scout, Verhandlung, Verkauf, Vertragsverlängerung, Computer-Transfers.
// Ohne Phaser, damit Selbsttest und Node alles direkt prüfen können.
import { trainerWert } from './trainer.js';
import { VEREINE, KADER_AUFBAU, POSITIONEN } from '../daten/inhalte.js';
import { besterAus, hochziehen } from './jugend.js';
import { TRANSFER } from '../daten.js';
import { zufall } from './zufall.js';
import { erzeugeSpieler, staerke, gehalt, marktwert, WERTE_LISTE } from './spieler.js';
import { scoutKosten, scoutFehler } from './verein.js';
import { personal, tippFaellig, merkeNutzen } from './stab.js';
import { VEREIN } from '../daten.js';
import { vereinsDaten, eigenerVerein, spielerVon, besteElf, plaetze, schnittStaerke, buche, schreibePost, euro, verfuegbar, ligaIds, basisStaerke, stufeVon, wochenGehaelter } from './liga.js';
import { eigenAbschied, eigenHeimkehr, gehaltsTreue } from './eigengewaechs.js';
import { staerkeGrenze, noetigesPrestige, gehaltsFaktor } from './prestige.js';
import { rekordeTransfer } from './rekorde.js';
import { niveau, rundeGeld } from './geld.js';

const niv = (stand, id = stand.eigen) => niveau(stufeVon(stand, id));
export const fensterTage = stand => (stand.plan.length <= 14 ? 2 : TRANSFER.fensterSpieltage);
const MIN_POS = { TW: 2, AB: 5, MF: 5, ST: 3 };

export function leererMarkt() {
  return { vereinslos: [], liste: [], angebote: [], eigeneListe: [], gescoutet: [], versuche: {}, transfers: [], fensterId: '', angebotNr: 0 };
}

// ---------- Fenster ----------
// Sommer: vor den ersten Spieltagen. Winter: direkt nach der Hinrunde.
export function fenster(stand) {
  if (stand.lauf || stand.spieltag >= stand.plan.length) return null;
  const halb = stand.plan.length / 2;
  if (stand.spieltag < fensterTage(stand)) return 'sommer';
  if (stand.spieltag >= halb && stand.spieltag < halb + fensterTage(stand)) return 'winter';
  return null;
}
export const fensterName = f => (f === 'sommer' ? 'Sommer' : 'Winter');
export function fensterHinweis(stand) {
  const f = fenster(stand), halb = stand.plan.length / 2;
  if (f) return `Fenster offen bis vor Spieltag ${(f === 'sommer' ? 0 : halb) + fensterTage(stand) + 1}`;
  return stand.spieltag < halb ? `Transferfenster zu bis Spieltag ${halb + 1}` : 'Transferfenster zu bis zum Sommer';
}

// Prüft, ob ein Fenster neu aufgegangen ist, und lässt dann die Computer-Vereine handeln.
export function fensterPruefen(stand) {
  if (!stand.markt) stand.markt = leererMarkt();
  const f = fenster(stand), m = stand.markt;
  if (!f) { m.angebote = []; m.liste = []; return false; }
  const key = `${stand.saison}-${f}`;
  if (m.fensterId === key) return false;
  m.fensterId = key; m.versuche = {}; m.angebote = [];
  const r = zufall(stand.zufall);
  fuellePool(stand, r);
  const ticker = kiTransfers(stand, r).sort((x, y) => y.nah - x.nah).slice(0, 6).map(x => x.text); // eigene Liga zuerst
  kiListen(stand, r);
  stand.zufall = r.s;
  schreibePost(stand, 'fensterAuf', { fenster: fensterName(f), ticker: ticker.length ? ticker.join(' ') : 'Noch ruhig bei der Konkurrenz.' });
  return true;
}

// ---------- Vereinslose Spieler ----------
export function alleNamen(stand) {
  const n = new Set();
  for (const v of Object.values(stand.vereine)) for (const s of v.kader) n.add(s.vorname + ' ' + s.name);
  for (const s of stand.markt?.vereinslos ?? []) n.add(s.vorname + ' ' + s.name);
  for (const s of stand.jugend?.spieler ?? []) n.add(s.vorname + ' ' + s.name);
  for (const s of stand.jugend?.sichtung?.kandidaten ?? []) n.add(s.vorname + ' ' + s.name);
  return n;
}
function fuellePool(stand, r) {
  const m = stand.markt, liga = ligaIds(stand), schnitt = liga.reduce((a, id) => a + basisStaerke(stand, id), 0) / liga.length, vergeben = alleNamen(stand);
  const positionen = Object.entries(KADER_AUFBAU).flatMap(([p, n]) => Array(n).fill(p));
  while (m.vereinslos.length < TRANSFER.poolGroesse) {
    const s = erzeugeSpieler(r, { id: ++stand.naechsteId, pos: r.wahl(positionen), ziel: Math.max(3, Math.min(18, schnitt - 0.5 + r.normal(0, 1.5))), saison: stand.saison, vergeben, niv: niv(stand) });
    s.vertrag.bis = stand.saison; // ohne Verein: Vertrag wird beim Wechsel neu verhandelt
    m.vereinslos.push(s);
  }
  if (m.vereinslos.length > TRANSFER.poolMax) m.vereinslos = m.vereinslos.sort((a, b) => staerke(b) - staerke(a)).slice(0, TRANSFER.poolMax);
}

// ---------- Scout ----------
// Fremde Spieler sieht man nur geschätzt. Der Fehler ist je Spieler fest (kein Würfeln beim Neuladen).
function streuung(id, seed, salz) { const r = zufall((id * 2654435761 + seed + salz) >>> 0); return r.zahl() * 2 - 1; }
export const istGescoutet = (stand, s) => !!eigenerVerein(stand).kader.find(x => x.id === s.id) || stand.markt.gescoutet.includes(s.id);
export function schaetzung(stand, s) {
  const st = staerke(s);
  if (istGescoutet(stand, s)) return { von: st, bis: st, genau: true, talent: s.talent };
  const fehler = scoutFehler(stand), mitte = st + streuung(s.id, stand.seed, 1) * fehler * 0.6;
  return {
    von: Math.max(1, Math.round(mitte - fehler)), bis: Math.min(20, Math.round(mitte + fehler)), genau: false,
    talent: Math.max(1, Math.min(5, Math.round(s.talent + streuung(s.id, stand.seed, 2) * 1.2)))
  };
}
export function scoute(stand, s) {
  if (istGescoutet(stand, s)) return { ok: false, grund: 'Schon genau bekannt' };
  const kosten = scoutKosten(stand);
  if (stand.kasse < kosten) return { ok: false, grund: 'Zu wenig Geld für den Scout' };
  buche(stand, 'scout', -kosten);
  stand.markt.gescoutet.push(s.id);
  if (stand.markt.gescoutet.length > 300) stand.markt.gescoutet.splice(0, stand.markt.gescoutet.length - 300);
  return { ok: true };
}

// Auftrag „Markt beobachten“: Der Scout meldet den besten bezahlbaren Spieler für die schwächste Position der Elf.
export function scoutTipp(stand) {
  if (!tippFaellig(stand)) return null;
  const v = eigenerVerein(stand), elf = v.kader.filter(s => v.aufstellung.includes(s.id)), jePos = {};
  for (const s of elf) (jePos[s.pos] ??= []).push(staerke(s));
  const [pos, werte] = Object.entries(jePos).sort((a, b) => Math.min(...a[1]) - Math.min(...b[1]))[0] ?? [];
  if (!pos) return null;
  const schwach = Math.min(...werte), kann = marktListe(stand, { pos }).filter(e => e.preis <= Math.max(0, stand.kasse) * 0.9 && staerke(e.s) > schwach && !stand.markt.gescoutet.includes(e.s.id) && !unverkaeuflich(stand, e.s));
  const e = kann.sort((a, b) => staerke(b.s) - staerke(a.s) || a.preis - b.preis)[0];
  if (!e) return null;
  stand.markt.gescoutet.push(e.s.id);
  merkeNutzen(stand, 'scout', 1);
  schreibePost(stand, 'scoutTipp', { spieler: `${e.s.vorname} ${e.s.name}`, pos, staerke: (Math.round(staerke(e.s) * 10) / 10).toFixed(1).replace('.', ','), alter: e.s.alter, preis: e.preis ? `Ablöse etwa ${euro(e.preis)}` : 'ablösefrei', wo: e.verein ? vereinsDaten(e.verein).name : 'ohne Verein' });
  return e;
}

// ---------- Markt ----------
const stamm = (v, s) => v.aufstellung.includes(s.id);
export function besitzer(stand, s) {
  for (const v of Object.values(stand.vereine)) if (v.kader.some(x => x.id === s.id)) return v;
  return null;
}
// Ablöseforderung eines Computer-Vereins. Auf der Transferliste günstiger, Stammspieler teurer.
export function ablose(stand, s, v = besitzer(stand, s), gelistet = stand.markt.liste.some(l => l.id === s.id)) {
  if (!v) return 0;
  return rundeGeld(marktwert(s, niv(stand, v.id)) * (gelistet ? TRANSFER.listenFaktor : stamm(v, s) ? TRANSFER.stammFaktor : TRANSFER.ergaenzungFaktor) * trainerWert(stand, 'abloese'));
}
export function unverkaeuflich(stand, s, v = besitzer(stand, s)) {
  if (!v || v.id === stand.eigen) return '';
  // Verkaufen darf der Verein auch auf knapp besetzten Positionen: Er holt sofort Ersatz (siehe ersatzHolen).
  if (v.kader.filter(x => x.pos === s.pos).length < MIN_POS[s.pos]) return 'Der Verein hat auf dieser Position zu wenige Spieler';
  if (v.kader.length <= TRANSFER.kaderMin) return 'Der Kader des Vereins ist zu klein';
  return '';
}

// Alle Spieler, die man kaufen kann: vereinslose und die der Computer-Vereine. Filter: pos, alter ('jung','mitte','alt'), nurListe.
export function marktListe(stand, { pos = '', alter = '', nurListe = false, sortierung = 'staerke' } = {}) {
  const l = [], gelistet = new Set(stand.markt.liste.map(x => x.id));
  for (const s of stand.markt.vereinslos) l.push({ s, verein: null, preis: 0, gelistet: false });
  for (const v of Object.values(stand.vereine)) {
    if (v.id === stand.eigen) continue;
    for (const s of v.kader) l.push({ s, verein: v.id, preis: ablose(stand, s, v, gelistet.has(s.id)), gelistet: gelistet.has(s.id) });
  }
  const altOk = s => !alter || (alter === 'jung' ? s.alter <= 23 : alter === 'mitte' ? s.alter >= 24 && s.alter <= 29 : s.alter >= 30);
  const f = l.filter(e => (!pos || e.s.pos === pos) && altOk(e.s) && (!nurListe || e.gelistet || !e.verein));
  for (const e of f) { const g = schaetzung(stand, e.s); e.mitte = (g.von + g.bis) / 2; }
  const mitte = e => e.mitte;
  return f.sort(sortierung === 'preis' ? (a, b) => a.preis - b.preis || mitte(b) - mitte(a) : (a, b) => mitte(b) - mitte(a) || a.preis - b.preis);
}

// ---------- Verhandlung ----------
// Gehaltswunsch: nach Stärke, Wechsel kostet einen Aufschlag, Ältere sind günstiger, Laufzeitwunsch zählt.
export function wunschLaufzeit(s) { return s.alter >= 30 ? 3 : s.alter <= 23 ? 1 : 2; }
export function gehaltsWunsch(stand, s, neu, laufzeit = wunschLaufzeit(s)) {
  // Wer aus einer höheren Liga kommt, verzichtet nicht auf das ganze Geld: Mitte zwischen beiden Ligen
  const st = stufeVon(stand), dort = besitzer(stand, s), hoch = dort && dort.id !== stand.eigen && stufeVon(stand, dort.id) > st ? gehalt(staerke(s), niv(stand, dort.id)) : 0, hier = gehalt(staerke(s), niv(stand));
  let w = (hoch ? Math.sqrt(hier * hoch) : hier) * (neu ? TRANSFER.wechselAufschlag : TRANSFER.verlaengerungAufschlag);
  if (s.alter >= 31) w *= 0.9;
  w *= gehaltsTreue(stand, s); // wer aus der eigenen Jugend kommt, bleibt gern
  w *= gehaltsFaktor(stand); // zu einem Verein mit gutem Namen kommt man auch für etwas weniger
  w *= trainerWert(stand, 'gehalt');
  if (laufzeit !== wunschLaufzeit(s)) w *= 1.1;
  return rundeGeld(w);
}
export const versuche = (stand, s) => stand.markt.versuche[s.id] || 0;

// Prüft, ob ein Spieler grundsätzlich zu uns will. Liefert einen Grund, wenn nicht.
export function absageGrund(stand, s) {
  const eigen = eigenerVerein(stand);
  if (versuche(stand, s) >= TRANSFER.maxVersuche) return `${s.name} hat die Gespräche abgebrochen`;
  const vorsprung = staerke(s) - schnittStaerke(eigen);
  if (vorsprung >= staerkeGrenze(stand)) {
    const ab = noetigesPrestige(stand, vorsprung);
    return `${s.name} sagt: „Der Verein ist mir zu klein.${ab ? ` Ab Prestige ${ab} würde ich kommen.` : ''}“`;
  }
  const besser = eigen.kader.filter(x => x.pos === s.pos && staerke(x) > staerke(s) + 0.5).length;
  if (besser >= TRANSFER.rolleMax) return `${s.name} sagt: „Bei euch sehe ich keine Rolle für mich.“`;
  return '';
}

// Angebot für einen fremden oder vereinslosen Spieler: Ablöse an den Verein, Gehalt und Laufzeit an den Spieler.
export function bieten(stand, s, { betrag = 0, gehalt: lohn, laufzeit }) {
  const f = fenster(stand), eigen = eigenerVerein(stand), v = besitzer(stand, s);
  if (!f) return { ok: false, grund: 'Das Transferfenster ist geschlossen' };
  if (v?.id === stand.eigen) return { ok: false, grund: 'Der Spieler gehört schon dir' };
  if (eigen.kader.length >= TRANSFER.kaderMax) return { ok: false, grund: `Dein Kader ist voll (höchstens ${TRANSFER.kaderMax} Spieler)` };
  if (![1, 2, 3].includes(laufzeit) || !Number.isFinite(lohn) || lohn <= 0 || !Number.isFinite(betrag) || betrag < 0) return { ok: false, grund: 'Ungültiges Angebot' };
  const absage = absageGrund(stand, s);
  if (absage) return { ok: false, grund: absage, endgueltig: true };
  if (v) {
    const nein = unverkaeuflich(stand, s);
    if (nein) return { ok: false, grund: nein, endgueltig: true };
    const forderung = ablose(stand, s);
    if (betrag < forderung) {
      stand.markt.versuche[s.id] = versuche(stand, s) + 1;
      if (betrag >= forderung * TRANSFER.gegenangebotAb) return { ok: false, grund: `${vereinsDaten(v.id).name} will mindestens ${euro(forderung)} Ablöse`, gegen: { betrag: forderung } };
      return { ok: false, grund: `${vereinsDaten(v.id).name} lehnt ab. Das Angebot ist viel zu niedrig.` };
    }
  }
  if (stand.kasse < betrag) return { ok: false, grund: 'Dafür reicht das Geld in der Kasse nicht' };
  const wunsch = gehaltsWunsch(stand, s, true, laufzeit);
  if (lohn < wunsch) {
    stand.markt.versuche[s.id] = versuche(stand, s) + 1;
    if (lohn >= wunsch * TRANSFER.gegenangebotAb) return { ok: false, grund: `${s.name} möchte mindestens ${euro(wunsch)} pro Woche`, gegen: { gehalt: wunsch } };
    return { ok: false, grund: `${s.name} lacht nur. Das Gehalt ist viel zu niedrig.` };
  }
  // Einigung: Wechsel vollziehen
  if (v) { v.kader = v.kader.filter(x => x.id !== s.id); entferneAusElf(v, s.id); stand.markt.liste = stand.markt.liste.filter(l => l.id !== s.id); ersatzHolen(stand, v, s.pos); }
  else stand.markt.vereinslos = stand.markt.vereinslos.filter(x => x.id !== s.id);
  if (betrag) buche(stand, 'transfers', -betrag);
  s.vertrag = { gehalt: lohn, bis: stand.saison + laufzeit - 1 };
  s.frische = Math.min(s.frische, 100);
  eigen.kader.push(s);
  if (!stand.markt.gescoutet.includes(s.id)) stand.markt.gescoutet.push(s.id);
  merke(stand, s, v?.id ?? '', stand.eigen, betrag); eigenHeimkehr(stand, s);
  return { ok: true, grund: `${s.vorname} ${s.name} unterschreibt bis ${s.vertrag.bis}!` };
}

// Nach einem Verkauf an den Spieler: Fällt der Verein unter die Mindestzahl, holt er sofort Ersatz,
// zuerst den besten Vereinslosen dieser Position (ablösefrei), sonst ein Talent aus der eigenen Jugend.
export function ersatzHolen(stand, v, pos) {
  const geholt = [];
  while (v.kader.filter(x => x.pos === pos).length < MIN_POS[pos]) {
    const frei = stand.markt.vereinslos.filter(x => x.pos === pos).sort((a, b) => staerke(b) - staerke(a))[0];
    let k = frei;
    if (k) stand.markt.vereinslos = stand.markt.vereinslos.filter(x => x !== k);
    else {
      const r = zufall((stand.seed ^ (stand.naechsteId * 2654435761)) >>> 0);
      k = erzeugeSpieler(r, { id: ++stand.naechsteId, pos, ziel: Math.max(2, basisStaerke(stand, v.id) - TRANSFER.jugendAbstand + r.normal(0, 0.8)), saison: stand.saison, vergeben: alleNamen(stand), niv: niv(stand, v.id) });
      k.alter = r.ganz(18, 19);
    }
    k.vertrag = { gehalt: gehalt(staerke(k), niv(stand, v.id)), bis: stand.saison + 2 }; k.marktwert = marktwert(k, niv(stand, v.id));
    v.kader.push(k); merke(stand, k, '', v.id, 0); geholt.push(k);
  }
  return geholt;
}

// Vertrag eines eigenen Spielers verlängern.
export function verlaengern(stand, s, { gehalt: lohn, laufzeit }) {
  const eigen = eigenerVerein(stand);
  if (!eigen.kader.includes(s)) return { ok: false, grund: 'Nicht dein Spieler' };
  if (![1, 2, 3].includes(laufzeit) || !Number.isFinite(lohn) || lohn <= 0) return { ok: false, grund: 'Ungültiges Angebot' };
  if (versuche(stand, s) >= TRANSFER.maxVersuche) return { ok: false, grund: `${s.name} will erst nach dem nächsten Fenster wieder reden`, endgueltig: true };
  const wunsch = gehaltsWunsch(stand, s, false, laufzeit);
  if (lohn < wunsch) {
    stand.markt.versuche[s.id] = versuche(stand, s) + 1;
    if (lohn >= wunsch * TRANSFER.gegenangebotAb) return { ok: false, grund: `${s.name} möchte mindestens ${euro(wunsch)} pro Woche`, gegen: { gehalt: wunsch } };
    return { ok: false, grund: `${s.name} ist enttäuscht. Das ist zu wenig.` };
  }
  s.vertrag = { gehalt: lohn, bis: stand.saison + laufzeit };
  return { ok: true, grund: `${s.name} verlängert bis ${s.vertrag.bis}.` };
}

// ---------- Verkaufen ----------
export const aufListe = (stand, s) => stand.markt.eigeneListe.find(l => l.id === s.id);
export function setzeAufListe(stand, s, preis) {
  if (!eigenerVerein(stand).kader.includes(s)) return false;
  stand.markt.eigeneListe = stand.markt.eigeneListe.filter(l => l.id !== s.id);
  if (preis > 0) stand.markt.eigeneListe.push({ id: s.id, preis: rundeGeld(preis) });
  else stand.markt.angebote = stand.markt.angebote.filter(a => a.spieler !== s.id);
  return true;
}
// Bedeutung eines eigenen Spielers für die Mannschaft: steht er in der Elf, wievielter ist er auf seiner Position, wer rückt nach?
export function rolle(stand, s) {
  const v = eigenerVerein(stand), gleiche = v.kader.filter(x => x.pos === s.pos).sort((a, b) => staerke(b) - staerke(a));
  const ersatz = gleiche.find(x => x !== s && !v.aufstellung.includes(x.id)) ?? null;
  return { stamm: v.aufstellung.includes(s.id), rang: gleiche.indexOf(s) + 1, von: gleiche.length, ersatz };
}
// Angebote der Computer-Vereine für eigene Spieler (nach jedem Spieltag im offenen Fenster).
export function angeboteErzeugen(stand) {
  if (!fenster(stand)) return [];
  const r = zufall(stand.zufall), eigen = eigenerVerein(stand), neu = [], m = stand.markt;
  const kaeufer = () => r.wahl(Object.keys(stand.vereine).filter(id => id !== stand.eigen && stand.vereine[id].kader.length < TRANSFER.kaderMax));
  for (const l of m.eigeneListe) {
    const s = spielerVon(eigen, l.id);
    if (!s || m.angebote.some(a => a.spieler === s.id) || r.zahl() > TRANSFER.angebotChance) continue;
    neu.push({ nr: ++m.angebotNr, spieler: s.id, von: kaeufer(), betrag: rundeGeld(l.preis * (0.75 + r.zahl() * 0.35)) });
  }
  // Ungefragtes Angebot für einen starken Spieler
  if (r.zahl() < TRANSFER.ungefragtChance) {
    const s = [...eigen.kader].sort((a, b) => staerke(b) - staerke(a))[r.ganz(0, 2)];
    if (s && !m.angebote.some(a => a.spieler === s.id)) neu.push({ nr: ++m.angebotNr, spieler: s.id, von: kaeufer(), betrag: rundeGeld(marktwert(s, niv(stand)) * (1.1 + r.zahl() * 0.3)) });
  }
  stand.zufall = r.s;
  m.angebote.push(...neu.filter(a => a.von));
  for (const a of neu) if (a.von) {
    const s = spielerVon(eigen, a.spieler);
    schreibePost(stand, 'angebot', { verein: vereinsDaten(a.von).name, spieler: s.name, betrag: euro(a.betrag), daten: `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, Stärke ${staerke(s).toFixed(1).replace('.', ',')}, Marktwert ${euro(s.marktwert)}` });
  }
  return neu;
}
export function angebotAnnehmen(stand, nr) {
  const m = stand.markt, a = m.angebote.find(x => x.nr === nr), eigen = eigenerVerein(stand);
  if (!a) return { ok: false, grund: 'Das Angebot gibt es nicht mehr' };
  if (!fenster(stand)) return { ok: false, grund: 'Das Transferfenster ist geschlossen' };
  const s = spielerVon(eigen, a.spieler);
  if (!s) { m.angebote = m.angebote.filter(x => x !== a); return { ok: false, grund: 'Der Spieler ist nicht mehr da' }; }
  if (eigen.kader.length <= TRANSFER.kaderMin) return { ok: false, grund: `Dein Kader darf nicht unter ${TRANSFER.kaderMin} Spieler fallen` };
  const ziel = stand.vereine[a.von];
  eigen.kader = eigen.kader.filter(x => x.id !== s.id); entferneAusElf(eigen, s.id);
  s.vertrag = { gehalt: gehalt(staerke(s), niv(stand, a.von)), bis: stand.saison + 2 };
  ziel.kader.push(s); besteElf(ziel);
  buche(stand, 'transfers', a.betrag);
  m.angebote = m.angebote.filter(x => x.spieler !== s.id);
  m.eigeneListe = m.eigeneListe.filter(l => l.id !== s.id);
  merke(stand, s, stand.eigen, a.von, a.betrag); eigenAbschied(stand, s, 'verkauf');
  return { ok: true, grund: `${s.name} wechselt für ${euro(a.betrag)} zu ${vereinsDaten(a.von).name}.` };
}
export function angebotAblehnen(stand, nr) { const m = stand.markt, vorher = m.angebote.length; m.angebote = m.angebote.filter(x => x.nr !== nr); return m.angebote.length < vorher; }

// ---------- Hilfen ----------
export function entferneAusElf(v, id) {
  const i = v.aufstellung.indexOf(id);
  if (i < 0) return;
  const slots = plaetze(v), pos = slots[i].pos;
  const frei = v.kader.filter(s => !v.aufstellung.includes(s.id) && verfuegbar(s));
  const ersatz = frei.sort((a, b) => (b.pos === pos) - (a.pos === pos) || staerke(b) - staerke(a))[0];
  v.aufstellung[i] = ersatz ? ersatz.id : null;
  if (!ersatz) besteElf(v);
}
function merke(stand, s, von, nach, betrag) {
  stand.markt.transfers.unshift({ saison: stand.saison, spieltag: stand.spieltag, name: `${s.vorname} ${s.name}`, von, nach, betrag });
  if (stand.markt.transfers.length > 40) stand.markt.transfers.length = 40;
  rekordeTransfer(stand, s, von, nach, betrag);
}

// ---------- Computer-Vereine ----------
// Füllen Lücken mit Vereinslosen auf und kaufen ab und zu bei der Konkurrenz. Liefert Tickermeldungen.
function kiTransfers(stand, r) {
  const ticker = [], m = stand.markt;
  for (const v of Object.values(stand.vereine)) {
    if (v.id === stand.eigen) continue;
    const nah = stufeVon(stand, v.id) === stufeVon(stand) ? 1 : 0;
    // Lücken: Position unter Mindestzahl oder Kader zu klein → bester passender Vereinsloser
    const hole = kand => {
      m.vereinslos = m.vereinslos.filter(s => s !== kand);
      kand.vertrag = { gehalt: gehalt(staerke(kand), niv(stand, v.id)), bis: stand.saison + r.ganz(1, 2) };
      v.kader.push(kand); merke(stand, kand, '', v.id, 0);
      ticker.push({ nah, text: `${vereinsDaten(v.id).kurz} holt ${kand.name} (ablösefrei).` });
    };
    for (const [pos, min] of Object.entries(MIN_POS)) {
      while (v.kader.filter(s => s.pos === pos).length < min) {
        const kand = m.vereinslos.filter(s => s.pos === pos).sort((a, b) => staerke(b) - staerke(a))[0];
        if (!kand) break;
        hole(kand);
      }
    }
    while (v.kader.length < 17 && m.vereinslos.length) hole([...m.vereinslos].sort((a, b) => staerke(b) - staerke(a))[0]);
    // Gelegentlich: Verstärkung bei einem anderen Computer-Verein
    if (r.zahl() < TRANSFER.kiKaufChance && v.kader.length < TRANSFER.kaderMax) {
      const schwach = Object.keys(MIN_POS).sort((a, b) => posStaerke(v, a) - posStaerke(v, b))[0];
      const bisher = posStaerke(v, schwach), kand = Object.values(stand.vereine).filter(x => x.id !== v.id && x.id !== stand.eigen).flatMap(x => x.kader.map(s => ({ s, x })))
        .filter(({ s, x }) => s.pos === schwach && staerke(s) > bisher && x.kader.filter(y => y.pos === s.pos).length > MIN_POS[s.pos] && !unverkaeuflich(stand, s, x) && x.kader.length > 17)
        .sort((a, b) => staerke(a.s) - staerke(b.s))[0];
      if (kand) {
        const preis = rundeGeld(marktwert(kand.s, niv(stand, kand.x.id)) * TRANSFER.ergaenzungFaktor);
        kand.x.kader = kand.x.kader.filter(s => s !== kand.s); entferneAusElf(kand.x, kand.s.id);
        v.kader.push(kand.s); merke(stand, kand.s, kand.x.id, v.id, preis);
        ticker.push({ nah, text: `${vereinsDaten(v.id).kurz} kauft ${kand.s.name} von ${vereinsDaten(kand.x.id).kurz} (${euro(preis)}).` });
      }
    }
    besteElf(v);
  }
  return ticker;
}
const posStaerke = (v, pos) => { const l = v.kader.filter(s => s.pos === pos).map(staerke).sort((a, b) => b - a).slice(0, 3); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };

// Computer-Vereine setzen überzählige, schwache Spieler auf die Transferliste.
function kiListen(stand, r) {
  const m = stand.markt; m.liste = [];
  for (const v of Object.values(stand.vereine)) {
    if (v.id === stand.eigen) continue;
    const kand = v.kader.filter(s => !v.aufstellung.includes(s.id) && v.kader.filter(x => x.pos === s.pos).length > MIN_POS[s.pos]).sort((a, b) => staerke(a) - staerke(b));
    kand.slice(0, r.ganz(1, 2)).forEach(s => m.liste.push({ id: s.id }));
  }
}

// ---------- Saisonwechsel ----------
// Auslaufende Verträge: eigene Spieler ohne Verlängerung gehen (außer der Kader würde zu klein), Computer-Vereine verlängern meist.
// Wen das Spiel am Saisonende automatisch zum üblichen Gehalt verlängert, weil der Kader sonst zu klein wird (gleiche Reihenfolge wie unten).
export function autoVerlaengert(stand) {
  const v = eigenerVerein(stand), liste = [];
  let n = v.kader.length;
  for (const s of [...v.kader].sort((a, b) => staerke(a) - staerke(b))) {
    const aus = s.vertrag.bis <= stand.saison, alter = s.alter + 1; // zum Saisonwechsel sind alle ein Jahr älter
    if ((aus && alter >= TRANSFER.karriereEnde) || alter >= TRANSFER.karriereEndeSpaet) n--;
    else if (!aus) continue;
    else if (n <= TRANSFER.kaderMin) liste.push({ s, jetzt: s.vertrag.gehalt, neu: gehalt(staerke(s), niv(stand)) });
    else n--;
  }
  return liste;
}
// Brief zur Winterpause (dann lässt sich noch einkaufen) und kurz vor Schluss, wenn das spürbar teurer wird.
export function vertragsWarnung(stand) {
  const tage = stand.plan.length;
  if (stand.spieltag !== tage / 2 && stand.spieltag !== tage - TRANSFER.warnungVorEnde) return false;
  const liste = autoVerlaengert(stand).filter(x => x.neu > x.jetzt).sort((a, b) => (b.neu - b.jetzt) - (a.neu - a.jetzt)), mehr = liste.reduce((a, x) => a + x.neu - x.jetzt, 0);
  if (!liste.length || mehr < TRANSFER.warnungAb * wochenGehaelter(eigenerVerein(stand))) return false;
  const rest = liste.length - 3;
  schreibePost(stand, 'vertragWarnung', { namen: liste.slice(0, 3).map(x => `${x.s.name} (von ${euro(x.jetzt)} auf ${euro(x.neu)})`).join(', ') + (rest > 1 ? ` und ${rest} weitere` : rest ? ' und einen weiteren' : ''), mehr: euro(mehr), anzahl: TRANSFER.kaderMin });
  return true;
}

export function vertraegeZumSaisonende(stand, r, alteSaison) {
  if (!stand.markt) stand.markt = leererMarkt();
  const eigeneAbgaenge = [], eigeneJugend = [], m = stand.markt;
  m.vereinslos = m.vereinslos.filter(s => s.alter < TRANSFER.karriereEndeFrei);
  const vergeben = alleNamen(stand);
  for (const v of Object.values(stand.vereine)) {
    const meins = v.id === stand.eigen;
    for (const s of [...v.kader].sort((a, b) => staerke(a) - staerke(b))) {
      // Karriereende: alte Spieler hören auf, wenn ihr Vertrag ausläuft (spätestens mit 36)
      if ((s.vertrag.bis <= alteSaison && s.alter >= TRANSFER.karriereEnde) || s.alter >= TRANSFER.karriereEndeSpaet) {
        v.kader = v.kader.filter(x => x !== s);
        if (meins) { eigeneAbgaenge.push(s.name + ' (Karriereende)'); eigenAbschied(stand, s, 'ende'); }
        continue;
      }
      if (s.vertrag.bis > alteSaison) continue;
      const bleibt = meins ? v.kader.length <= TRANSFER.kaderMin : (r.zahl() < TRANSFER.kiVerlaengert || v.kader.length <= TRANSFER.kaderMin || v.kader.filter(x => x.pos === s.pos).length <= MIN_POS[s.pos]);
      if (bleibt) { s.vertrag = { gehalt: gehalt(staerke(s), niv(stand, v.id)), bis: alteSaison + 2 }; continue; }
      v.kader = v.kader.filter(x => x !== s);
      s.vertrag = { gehalt: s.vertrag.gehalt, bis: alteSaison + 1 };
      m.vereinslos.push(s);
      if (meins) { eigeneAbgaenge.push(s.name); eigenAbschied(stand, s, 'ablauf'); }
    }
    const jugend = nachwuchs(stand, v, r, vergeben);
    if (meins) eigeneJugend.push(...jugend.map(s => `${s.name} (${s.pos})`));
    besteElf(v);
  }
  m.eigeneListe = m.eigeneListe.filter(l => eigenerVerein(stand).kader.some(s => s.id === l.id));
  return { abgaenge: eigeneAbgaenge, jugend: eigeneJugend };
}
// Computer-Vereine holen jedes Jahr Talente aus der eigenen Jugend (hält ihre Stärke langfristig stabil)
// und füllen Positionen auf, die durch Karriereenden unter die Mindestzahl gefallen sind.
function nachwuchs(stand, v, r, vergeben) {
  const eigen = v.id === stand.eigen, bonus = eigen ? personal(stand, 'jugend') * VEREIN.jugend + VEREIN.internat[stand.verein?.stadion.internat ?? 0] : 0;
  const basis = basisStaerke(stand, v.id) + bonus;
  const neu = pos => {
    const s = erzeugeSpieler(r, { id: ++stand.naechsteId, pos, ziel: Math.max(2, basis - TRANSFER.jugendAbstand + r.normal(0, 0.8)), saison: stand.saison, vergeben, niv: niv(stand, v.id) });
    s.alter = r.ganz(18, 19); s.vertrag = { gehalt: gehalt(staerke(s), niv(stand, v.id)), bis: stand.saison + 3 }; s.marktwert = marktwert(s, niv(stand, v.id));
    v.kader.push(s);
    return s;
  };
  const geholt = [];
  // Eigener Verein: Lücken zuerst mit dem besten Talent aus der Jugendabteilung füllen
  const ausJugend = pos => { const j = eigen ? besterAus(stand, pos) : null; return j && hochziehen(stand, j.id).ok ? j : null; };
  for (const [pos, min] of Object.entries(MIN_POS)) while (v.kader.filter(s => s.pos === pos).length < min) geholt.push(ausJugend(pos) ?? neu(pos));
  const positionen = Object.entries(KADER_AUFBAU).flatMap(([p, n]) => Array(n).fill(p));
  if (v.id === stand.eigen) { while (v.kader.length < TRANSFER.kaderMin) { const pos = r.wahl(positionen); geholt.push(ausJugend(pos) ?? neu(pos)); } return geholt; } // eigener Verein: nur Lücken füllen
    for (let i = r.ganz(1, 2); i > 0 && v.kader.length < TRANSFER.kaderMax - 2; i--) neu(r.wahl(positionen));
  while (v.kader.length < TRANSFER.kaderMin) neu(r.wahl(positionen));
  // Zu großer Kader: schwächste Ergänzungsspieler werden vereinslos
  while (v.kader.length > TRANSFER.kaderMax - 3) {
    const raus = v.kader.filter(s => v.kader.filter(x => x.pos === s.pos).length > MIN_POS[s.pos]).sort((a, b) => staerke(a) - staerke(b))[0];
    if (!raus) break;
    v.kader = v.kader.filter(x => x !== raus); stand.markt.vereinslos.push(raus);
  }
  return geholt;
}
export { WERTE_LISTE };
