// Meilenstein 5: Jugendabteilung. Jeden Sommer kommt ein Talentejahrgang (16–17 Jahre).
// Qualität hängt von Jugendtrainer und Jugendinternat ab. Talente lernen jede Woche, der Trainer holt sie
// in den Profikader oder lässt sie gehen. Mit 19 verlässt ein Jugendspieler ohne Profivertrag den Verein.
import { KADER_AUFBAU } from '../daten/inhalte.js';
import { TRAINING, TRANSFER, VEREIN } from '../daten.js';
import { zufall } from './zufall.js';
import { erzeugeSpieler, staerke, gehalt, marktwert } from './spieler.js';
import { personal } from './verein.js';
import { jahresPlus, lerne } from './training.js';
import { alleNamen } from './transfer.js';
import { eigenerVerein, vereinsDaten, basisStaerke } from './liga.js';
import { POSITIONEN } from '../daten/inhalte.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export const leereJugend = saison => ({ spieler: [], jahrgang: saison });
export const jugend = stand => stand.jugend ?? (stand.jugend = leereJugend(stand.saison));
const internat = stand => (stand.verein?.stadion.internat ? 1 : 0);

export function jahrgangsGroesse(stand) {
  return TRAINING.jahrgang + internat(stand) + (personal(stand, 'jugend') >= 2 ? 1 : 0);
}

// Neuer Jahrgang. Liefert die neuen Spieler.
export function neuerJahrgang(stand, r) {
  const j = jugend(stand), stufe = personal(stand, 'jugend'), vergeben = alleNamen(stand);
  const positionen = Object.entries(KADER_AUFBAU).flatMap(([p, n]) => Array(n).fill(p));
  const basis = basisStaerke(stand, stand.eigen) - TRAINING.jugendAbstand + stufe * VEREIN.jugend + internat(stand);
  const neu = [];
  for (let i = jahrgangsGroesse(stand); i > 0 && j.spieler.length < TRAINING.jugendMax; i--) {
    const s = erzeugeSpieler(r, { id: ++stand.naechsteId, pos: r.wahl(positionen), ziel: begrenze(basis + r.normal(0, 1), 2, 16), saison: stand.saison, vergeben });
    s.alter = r.ganz(16, 17);
    s.talent = begrenze(Math.round(2.4 + stufe * 0.4 + internat(stand) * 0.3 + r.normal(0, 1.1)), 1, 5);
    s.vertrag = { gehalt: 0, bis: stand.saison };
    s.marktwert = marktwert(s);
    j.spieler.push(s); neu.push(s);
  }
  j.jahrgang = stand.saison;
  return neu;
}

// Talent sieht man nur geschätzt; der Fehler ist je Spieler fest und hängt vom Jugendtrainer ab.
export function talentSchaetzung(stand, s) {
  const fehler = TRAINING.talentFehler[personal(stand, 'jugend')];
  const abw = zufall((s.id * 2654435761 + stand.seed + 77) >>> 0).zahl() * 2 - 1;
  return { sterne: begrenze(Math.round(s.talent + abw * fehler), 1, 5), fehler };
}

// Eine Woche Jugendtraining.
export function jugendWoche(stand, r) {
  const f = 1 + personal(stand, 'jugend') * TRAINING.jugendFortschritt;
  for (const s of jugend(stand).spieler) {
    const basis = jahresPlus(s) / TRAINING.spieltage * f;
    let plus = 0;
    for (const k of Object.keys(POSITIONEN[s.pos].gewichte)) plus += lerne(s, k, basis * (0.6 + r.zahl() * 0.8));
    if (plus) s.marktwert = marktwert(s);
  }
}

// In den Profikader holen: Profivertrag über drei Jahre mit kleinem Gehalt.
export function hochziehen(stand, id) {
  const j = jugend(stand), s = j.spieler.find(x => x.id === id), v = eigenerVerein(stand);
  if (!s) return { ok: false, grund: 'Spieler nicht gefunden' };
  if (v.kader.length >= TRANSFER.kaderMax) return { ok: false, grund: `Der Kader ist voll (${TRANSFER.kaderMax})` };
  j.spieler = j.spieler.filter(x => x !== s);
  s.vertrag = { gehalt: Math.round(gehalt(staerke(s)) * TRAINING.jugendGehalt / 5) * 5, bis: stand.saison + TRAINING.jugendVertrag };
  s.frische = 100;
  v.kader.push(s);
  if (stand.saisonstart) stand.saisonstart[s.id] = staerke(s);
  return { ok: true, spieler: s };
}
export function entlassen(stand, id) {
  const j = jugend(stand), vorher = j.spieler.length;
  j.spieler = j.spieler.filter(x => x.id !== id);
  return { ok: j.spieler.length < vorher };
}
// Bester Jugendspieler einer Position (für Lücken im Kader nach dem Saisonwechsel)
export function besterAus(stand, pos) {
  return jugend(stand).spieler.filter(s => s.pos === pos).sort((a, b) => staerke(b) - staerke(a))[0] ?? null;
}

// Saisonwechsel: ein Jahr älter, wer 19 ist und keinen Profivertrag hat, geht. Dann kommt der neue Jahrgang.
export function jugendSaisonwechsel(stand, r) {
  const j = jugend(stand), weg = [];
  for (const s of j.spieler) s.alter++;
  j.spieler = j.spieler.filter(s => { if (s.alter >= TRAINING.jugendAusscheiden) { weg.push(s.name); return false; } return true; });
  for (const s of j.spieler) s.vertrag.bis = stand.saison;
  const neu = neuerJahrgang(stand, r);
  return { weg, neu };
}
