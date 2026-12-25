// Meilenstein 5: Jugendabteilung. Jeden Sommer kommt ein Talentejahrgang (16–17 Jahre).
// Qualität hängt von Jugendtrainer und Jugendinternat ab. Talente lernen jede Woche, der Trainer holt sie
// in den Profikader oder lässt sie gehen. Mit 19 verlässt ein Jugendspieler ohne Profivertrag den Verein.
import { trainerWert } from './trainer.js';
import { KADER_AUFBAU } from '../daten/inhalte.js';
import { TRAINING, TRANSFER, VEREIN } from '../daten.js';
import { gebuehr, niveau, rundeGeld, wertFuer } from './geld.js';
import { zufall } from './zufall.js';
import { erzeugeSpieler, staerke, gehalt, marktwert } from './spieler.js';
import { personal, stabWert, merkeNutzen } from './stab.js';
import { jahresPlus, lerne } from './training.js';
import { neueHeimat } from './eigengewaechs.js';
import { charakter } from './charakter.js';
import { alleNamen } from './transfer.js';
import { eigenerVerein, vereinsDaten, basisStaerke, spielerVon, stufeVon, buche, schreibePost, euro } from './liga.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { EIGENHEITEN, KOEPFE, TALENTBRIEFE } from '../daten/nachwuchs.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export const leereJugend = saison => ({ spieler: [], jahrgang: saison, spiele: [], bilanz: [0, 0, 0] });
export const jugend = stand => stand.jugend ?? (stand.jugend = leereJugend(stand.saison));
const internat = stand => stand.verein?.stadion.internat ?? 0; // 0 bis 3
export const internatPlus = stand => VEREIN.internat[internat(stand)]; // Stärkepunkte für neue Talente

export function jahrgangsGroesse(stand) {
  return TRAINING.jahrgang + Math.min(1, internat(stand)) + (personal(stand, 'jugend') >= 2 ? 1 : 0);
}

// ---------- Köpfe: Porträt und Eigenheit ----------
export const eigenheit = s => (s?.kopf === undefined ? null : EIGENHEITEN[s.kopf % EIGENHEITEN.length]);
// Jeder Neue bekommt einen Kopf, den gerade kein anderes Talent hat. Eigener fester Zufall, die Zufallsfolge des Spiels bleibt gleich.
function gibKopf(stand, s, neben = []) {
  const j = jugend(stand), belegt = new Set([...j.spieler, ...(j.sichtung?.kandidaten ?? []), ...neben].map(x => x.kopf)), frei = [];
  for (let i = 0; i < KOEPFE; i++) if (!belegt.has(i)) frei.push(i);
  if (!frei.length) for (let i = 0; i < KOEPFE; i++) frei.push(i); // mehr Talente als Porträts: dann kommt eines doppelt vor
  s.kopf = zufall((s.id * 2654435761 ^ stand.seed ^ 0x4b0f) >>> 0).wahl(frei);
}
export const freieKoepfe = stand => { const belegt = new Set(jugend(stand).spieler.map(s => s.kopf)); return [...Array(KOEPFE).keys()].filter(k => !belegt.has(k)); };
// Ältere Spielstände: Talente ohne Kopf bekommen einen
export function koepfeErgaenzen(stand) { const j = jugend(stand); for (const s of [...j.spieler, ...(j.sichtung?.kandidaten ?? [])]) if (s.kopf === undefined) gibKopf(stand, s); }
// Lerntempo durch die Eigenheit (Talente) oder Eigenart (Profis), für einen Wert k
export function lernFaktor(s, k) {
  const e = charakter(s);
  return !e ? 1 : (s.alter >= 18 && e.lernenAb18 || e.lernen || 1) * (e.wert?.[k] ?? 1);
}
const gruppenFaktor = (alle, s) => alle.reduce((f, x) => (x === s ? f : f * (eigenheit(x)?.gruppe ?? 1)), 1);

// Ein Talent (16–17 Jahre). bonus: Sichtungstag bringt etwas bessere Kandidaten. guete: Güte des Jahrgangs.
export const ausnahmeChance = stand => { const a = TRAINING.ausnahme; return a.grund + a.trainer * personal(stand, 'jugend') + a.internat * internat(stand); };
function neuesTalent(stand, r, vergeben, bonus = 0, guete = 0, neben = []) {
  const stufe = personal(stand, 'jugend'), positionen = Object.entries(KADER_AUFBAU).flatMap(([p, n]) => Array(n).fill(p));
  const basis = basisStaerke(stand, stand.eigen) - TRAINING.jugendAbstand + stufe * VEREIN.jugend + internatPlus(stand) + bonus + guete;
  const top = r.zahl() < ausnahmeChance(stand);
  const s = erzeugeSpieler(r, { id: ++stand.naechsteId, pos: r.wahl(positionen), ziel: begrenze(basis + r.normal(0, 1) + (top ? TRAINING.ausnahme.staerke : 0), 2, 16), saison: stand.saison, vergeben });
  s.alter = r.ganz(16, 17);
  s.talent = begrenze(Math.round(TRAINING.talentMittel + stufe * TRAINING.talentTrainer + internat(stand) * TRAINING.talentInternat + (bonus + guete) * 0.5 + r.normal(0, TRAINING.talentStreuung)), 1, top ? 5 : 4);
  if (top) s.talent = 5; // fünf Sterne haben nur Ausnahmetalente
  gibKopf(stand, s, neben);
  s.vertrag = { gehalt: 0, bis: stand.saison };
  s.marktwert = marktwert(s, niveau(stufeVon(stand)));
  return s;
}
// Neuer Jahrgang. Liefert die neuen Spieler.
export function neuerJahrgang(stand, r) {
  const j = jugend(stand), vergeben = alleNamen(stand), neu = [], guete = r.normal(0, TRAINING.jahrgangStreuung);
  for (let i = jahrgangsGroesse(stand); i > 0 && j.spieler.length < TRAINING.jugendMax; i--) {
    const s = neuesTalent(stand, r, vergeben, 0, guete);
    j.spieler.push(s); neu.push(s);
  }
  j.jahrgang = stand.saison;
  neu.guete = guete;
  return neu;
}

// Ein Satz des Jugendtrainers zum neuen Jahrgang
export function jahrgangsUrteil(neu) {
  if (!neu.length) return 'Diesmal kommt niemand nach.';
  if (neu.some(s => s.talent === 5)) return 'Setzen Sie sich lieber hin: In diesem Jahrgang steckt ein Ausnahmetalent!';
  return neu.guete > 0.3 ? 'Ein starker Jahrgang, da wächst etwas heran.' : neu.guete < -0.3 ? 'Ehrlich gesagt ein schwacher Jahrgang. Nett sind sie alle.' : 'Ein ordentlicher Jahrgang.';
}

// Talent sieht man nur geschätzt; der Fehler ist je Spieler fest und hängt vom Jugendtrainer ab.
export function talentSchaetzung(stand, s) {
  const fehler = TRAINING.talentFehler[personal(stand, 'jugend')];
  const abw = zufall((s.id * 2654435761 + stand.seed + 77) >>> 0).zahl() * 2 - 1;
  return { sterne: begrenze(Math.round(s.talent + abw * fehler), 1, 5), fehler };
}

// ---------- Mentor: ein erfahrener Profi als Pate ----------
const mentoren = stand => { const v = eigenerVerein(stand); for (const s of jugend(stand).spieler) if (s.mentor && !mentorOk(stand, v, s, s.mentor, true)) delete s.mentor; return jugend(stand).spieler.filter(s => s.mentor); };
function mentorOk(stand, v, talent, id, schonDa = false) {
  const m = spielerVon(v, id);
  if (!m || m.alter < TRAINING.mentorAb) return false;
  return schonDa || !jugend(stand).spieler.some(x => x !== talent && x.mentor === id);
}
export const mentorKandidaten = (stand, talent) => eigenerVerein(stand).kader.filter(m => m.alter >= TRAINING.mentorAb && !jugend(stand).spieler.some(x => x !== talent && x.mentor === m.id))
  .sort((a, b) => (b.pos === talent.pos) - (a.pos === talent.pos) || staerke(b) - staerke(a));
export function setzeMentor(stand, talentId, mentorId) {
  const t = jugend(stand).spieler.find(x => x.id === talentId), v = eigenerVerein(stand);
  if (!t) return { ok: false, grund: 'Talent nicht gefunden' };
  if (!mentorId) { delete t.mentor; return { ok: true }; }
  if (!mentorOk(stand, v, t, mentorId)) return { ok: false, grund: `Pate muss mindestens ${TRAINING.mentorAb} sein und darf nur ein Talent betreuen` };
  if (!t.mentor && mentoren(stand).length >= TRAINING.mentorMax) return { ok: false, grund: `Höchstens ${TRAINING.mentorMax} Paten gleichzeitig` };
  t.mentor = mentorId;
  return { ok: true };
}
export const mentorFaktor = (stand, s) => { if (!s.mentor) return 1; const m = spielerVon(eigenerVerein(stand), s.mentor); return !m ? 1 : m.pos === s.pos ? TRAINING.mentorGleich : TRAINING.mentorAnders; };

// ---------- Sichtungstag: einmal je Saison Talente aus der Region einladen ----------
export const sichtungsKosten = stand => gebuehr(stufeVon(stand), TRAINING.sichtungKosten * Math.max(0.3, 1 - stabWert(stand, 'sichtungPreis')));
export function sichtungMoeglich(stand) {
  const j = jugend(stand);
  if (j.sichtung?.saison === stand.saison) return { ok: false, grund: 'In dieser Saison war schon Sichtungstag' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft schon' };
  if (j.spieler.length >= TRAINING.jugendMax) return { ok: false, grund: `Die Jugend ist voll (${TRAINING.jugendMax})` };
  if (stand.kasse < sichtungsKosten(stand)) return { ok: false, grund: 'Nicht genug Geld' };
  return { ok: true };
}
// spiel: Ausgang des Mini-Games { art, koepfe: Köpfe der entdeckten Talente }; ohne Mini-Game schickt der Trainer drei ordentliche Kandidaten.
export function sichtung(stand, r, spiel = null) {
  const m = sichtungMoeglich(stand);
  if (!m.ok) return m;
  const vergeben = alleNamen(stand), kandidaten = [], plus = TRAINING.sichtungAusgang[spiel?.art] ?? 0, anzahl = spiel?.art === 'abgebrannt' ? TRAINING.sichtungWenig : TRAINING.sichtungKandidaten;
  for (let i = 0; i < anzahl; i++) kandidaten.push(neuesTalent(stand, r, vergeben, TRAINING.sichtungBonus + plus + stabWert(stand, 'sichtung'), 0, kandidaten));
  // Die entdeckten Kinder stehen zur Wahl: ihre Köpfe zuerst, dann erst andere
  const frei = freieKoepfe(stand), entdeckt = [...new Set(spiel?.koepfe ?? [])].filter(k => frei.includes(k)), rest = kandidaten.map(k => k.kopf).filter(k => !entdeckt.includes(k));
  if (entdeckt.length) kandidaten.forEach((k, i) => { k.kopf = entdeckt[i] ?? rest.shift() ?? k.kopf; });
  buche(stand, 'aktionen', -sichtungsKosten(stand));
  jugend(stand).sichtung = { saison: stand.saison, kandidaten, ...(spiel ? { art: spiel.art } : {}) };
  return { ok: true, kandidaten };
}
// Einen Kandidaten aufnehmen; die anderen gehen wieder.
export function waehleKandidat(stand, id) {
  const j = jugend(stand), s = j.sichtung?.kandidaten.find(x => x.id === id);
  if (!s) return { ok: false, grund: 'Kandidat nicht gefunden' };
  if (j.spieler.length >= TRAINING.jugendMax) return { ok: false, grund: 'Die Jugend ist voll' };
  j.spieler.push(s); j.sichtung.kandidaten = [];
  return { ok: true, spieler: s };
}

// ---------- A-Jugend: jede Woche ein Spiel, Spielpraxis lässt Talente schneller lernen ----------
const poisson = (r, l) => { let k = 0, p = Math.exp(-l), s = p; const u = r.zahl(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
export function jugendSpiel(stand, r) {
  const j = jugend(stand);
  if (!j.spiele) j.spiele = []; if (!j.bilanz) j.bilanz = [0, 0, 0];
  if (j.spieler.length < TRAINING.jugendSpielMin) return null;
  const elf = [...j.spieler].sort((a, b) => staerke(b) - staerke(a)).slice(0, 11);
  // Fehlende Plätze füllen Jüngere aus der B-Jugend (etwas schwächer). Gegner: U19 eines Vereins der eigenen Liga.
  const schnitt = elf.reduce((a, s) => a + staerke(s), 0) / elf.length, eigen = (schnitt * elf.length + (11 - elf.length) * (schnitt - TRAINING.jugendLuecke)) / 11;
  const gegner = basisStaerke(stand, stand.eigen) - TRAINING.jugendAbstand + TRAINING.jugendGegner + r.normal(0, 0.8);
  const name = vereinsDaten(r.wahl(Object.keys(stand.vereine).filter(id => id !== stand.eigen))).kurz + ' U19';
  const q = Math.max(0.3, eigen) / Math.max(0.3, gegner), th = poisson(r, 1.5 * Math.pow(q, 1.5)), tg = poisson(r, 1.5 / Math.pow(q, 1.5));
  const schuetzen = [];
  const vorne = elf.filter(s => s.pos !== 'TW'), gewicht = s => ({ ST: 5, MF: 2.5, AB: 0.8 })[s.pos] ?? 0;
  for (let i = 0; i < th; i++) { let x = r.zahl() * vorne.reduce((a, s) => a + gewicht(s), 0); const s = vorne.find(s => (x -= gewicht(s)) <= 0) ?? vorne[0]; if (s) schuetzen.push(s.name); }
  j.spiele.unshift({ gegner: name, th, tg, tore: schuetzen.slice(0, 6) });
  if (j.spiele.length > TRAINING.jugendSpiele) j.spiele.length = TRAINING.jugendSpiele;
  j.bilanz[th > tg ? 0 : th === tg ? 1 : 2]++;
  return { elf: elf.map(s => s.id), th, tg, gegner: name };
}

// Das größte Talent, so wie der Jugendtrainer es einschätzt (bei Gleichstand das stärkere)
export const groesstesTalent = stand => [...jugend(stand).spieler].sort((a, b) => talentSchaetzung(stand, b).sterne - talentSchaetzung(stand, a).sterne || staerke(b) - staerke(a))[0] ?? null;
// Eine Woche Jugendtraining (mit Spielpraxis aus dem A-Jugend-Spiel und Paten).
export function jugendWoche(stand, r) {
  const f = Math.max(0.5, 1 + stabWert(stand, 'jugend')), extra = Math.max(0, stabWert(stand, 'diamant')), bestes = groesstesTalent(stand), spiel = jugendSpiel(stand, r);
  mentoren(stand);
  const alle = jugend(stand).spieler;
  for (const s of alle) {
    const fans = eigenheit(s)?.fans;
    if (fans && stand.verein) stand.verein.fans = Math.min(100, Math.round((stand.verein.fans + fans) * 10) / 10);
    if (s.pause > 0) { if (!--s.pause) delete s.pause; continue; } // fällt nach einem Brief eine Weile aus
    const praxis = !spiel || spiel.elf.includes(s.id) ? 1 : TRAINING.jugendBank; // wer in der A-Jugend nicht spielt, lernt langsamer
    const basis = jahresPlus(s) / stand.plan.length * (f + (s === bestes ? extra : 0)) * praxis * mentorFaktor(stand, s) * gruppenFaktor(alle, s) * trainerWert(stand, 'talente'), anteil = 1 - 1 / (f + (s === bestes ? extra : 0));
    let plus = 0;
    merkeNutzen(stand, 'jugend', basis * anteil * Object.keys(POSITIONEN[s.pos].gewichte).length);
    for (const k of Object.keys(POSITIONEN[s.pos].gewichte)) plus += lerne(s, k, basis * lernFaktor(s, k) * (0.6 + r.zahl() * 0.8));
    if (plus) s.marktwert = marktwert(s, niveau(stufeVon(stand)));
  }
}

// Trainingsmonate gewinnen (sofort) oder verlieren (Pause in Spieltagen)
export function trainingsMonate(stand, s, monate) {
  if (monate < 0) { s.pause = Math.min(40, (s.pause ?? 0) + Math.round(-monate / 12 * stand.plan.length)); return; }
  for (const k of Object.keys(POSITIONEN[s.pos].gewichte)) lerne(s, k, jahresPlus(s) * monate / 12);
  s.marktwert = marktwert(s, niveau(stufeVon(stand)));
}
// Ablöse eines Großklubs: Er zahlt für das, was aus dem Talent werden kann.
export const talentAbloese = (stand, s) => wertFuer(staerke(s) + TRAINING.abloesePlus, niveau(stufeVon(stand)), 19, s.talent);
export function verkaufeTalent(stand, id) {
  const j = jugend(stand), s = j.spieler.find(x => x.id === id);
  if (!s) return 0;
  const betrag = talentAbloese(stand, s);
  j.spieler = j.spieler.filter(x => x !== s);
  buche(stand, 'transfers', betrag);
  return betrag;
}
// Verlässt ein Talent die Jugend, hat sich ein offener Brief über es erledigt.
function briefErledigt(stand, id) {
  const m = stand.medien, o = m?.ereignis;
  if (!o || o.spieler !== id || !TALENTBRIEFE.some(b => b.id === o.id)) return;
  const p = stand.post.find(x => x.nr === o.nr);
  if (p) p.text = p.text.replace(/ Entscheiden Sie bis zum Anpfiff.*$/, ' Hat sich erledigt: Das Talent ist nicht mehr in der Jugend.');
  m.ereignis = null;
}

// In den Profikader holen: Profivertrag über drei Jahre mit kleinem Gehalt.
export function hochziehen(stand, id) {
  const j = jugend(stand), s = j.spieler.find(x => x.id === id), v = eigenerVerein(stand);
  if (!s) return { ok: false, grund: 'Spieler nicht gefunden' };
  if (v.kader.length >= TRANSFER.kaderMax) return { ok: false, grund: `Der Kader ist voll (${TRANSFER.kaderMax})` };
  j.spieler = j.spieler.filter(x => x !== s);
  delete s.mentor; delete s.pause; briefErledigt(stand, id);
  s.vertrag = { gehalt: rundeGeld(gehalt(staerke(s), niveau(stufeVon(stand))) * TRAINING.jugendGehalt), bis: stand.saison + TRAINING.jugendVertrag };
  s.frische = 100; s.heimat = neueHeimat(stand);
  v.kader.push(s);
  if (stand.saisonstart) stand.saisonstart[s.id] = staerke(s);
  return { ok: true, spieler: s };
}
export function entlassen(stand, id) {
  const j = jugend(stand), vorher = j.spieler.length;
  j.spieler = j.spieler.filter(x => x.id !== id);
  briefErledigt(stand, id);
  return { ok: j.spieler.length < vorher };
}
// Bester Jugendspieler einer Position (für Lücken im Kader nach dem Saisonwechsel)
export function besterAus(stand, pos) {
  return jugend(stand).spieler.filter(s => s.pos === pos).sort((a, b) => staerke(b) - staerke(a))[0] ?? null;
}

// Saisonwechsel: ein Jahr älter, wer 19 ist und keinen Profivertrag hat, geht. Dann kommt der neue Jahrgang.
export function jugendSaisonwechsel(stand, r) {
  const j = jugend(stand), weg = [];
  j.bilanz = [0, 0, 0]; j.spiele = [];
  for (const s of j.spieler) s.alter++;
  j.spieler = j.spieler.filter(s => { if (s.alter >= TRAINING.jugendAusscheiden) { weg.push(s.name); return false; } return true; });
  for (const s of j.spieler) s.vertrag.bis = stand.saison;
  const neu = neuerJahrgang(stand, r);
  return { weg, neu };
}
