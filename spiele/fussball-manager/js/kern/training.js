// Meilenstein 5: Training und Entwicklung des eigenen Kaders.
// Computer-Vereine entwickeln sich weiter einmal im Jahr (entwickle in spieler.js). Der eigene Verein
// lernt stattdessen Woche für Woche im Training: Schwerpunkt, Intensität, Einsatzzeit und Co-Trainer zählen.
import { POSITIONEN } from '../daten/inhalte.js';
import { TRAINING, VEREIN } from '../daten.js';
import { marktwert, staerke, lerne } from './spieler.js';
import { personal } from './verein.js';
import { eigenerVerein, buche } from './liga.js';

export const SCHWERPUNKTE = Object.keys(TRAINING.schwerpunkte);
export const INTENSITAETEN = Object.keys(TRAINING.intensitaeten);

export function neuesTraining() {
  return { schwerpunkt: 'ausgewogen', intensitaet: 'normal', lager: '', teamgeist: 0 };
}
export const training = stand => stand.training ?? (stand.training = neuesTraining());

export function setzeTraining(stand, { schwerpunkt, intensitaet }) {
  const t = training(stand);
  if (schwerpunkt !== undefined && SCHWERPUNKTE.includes(schwerpunkt)) t.schwerpunkt = schwerpunkt;
  if (intensitaet !== undefined && INTENSITAETEN.includes(intensitaet)) t.intensitaet = intensitaet;
  return t;
}

// Entwicklung, die ein Spieler in einem Jahr schaffen kann (Punkte je Wert).
export function jahresPlus(s) {
  return s.alter <= 23 ? s.talent * 0.35 : s.alter <= 27 ? s.talent * 0.12 : s.alter <= 30 ? TRAINING.erfahrene : 0;
}

export { lerne };
// Wie nah ist der Spieler am nächsten Punkt? (0–1, Schnitt seiner Positionswerte)
export function fortschritt(s) {
  const ks = Object.keys(POSITIONEN[s.pos].gewichte);
  return ks.reduce((a, k) => a + (s.fort?.[k] || 0), 0) / ks.length;
}

export function fokus(schwerpunkt, s, k) {
  const tab = TRAINING.schwerpunkte[schwerpunkt === 'torwart' && s.pos !== 'TW' ? 'ausgewogen' : schwerpunkt];
  return tab[k] ?? tab.sonst;
}

// Eine Trainingswoche (nach jedem Spieltag). minuten: Id → gespielte Minuten (null = ohne Spiel, z. B. im Trainingslager).
// Liefert Texte für den Spielbericht.
export function trainingsWoche(stand, r, minuten = null, { einheiten = 1, ohneRisiko = false } = {}) {
  const t = training(stand), int = TRAINING.intensitaeten[t.intensitaet], v = eigenerVerein(stand), texte = [];
  const co = 1 + (personal(stand, 'co') - 1) * TRAINING.coFaktor;
  for (const s of v.kader) {
    if (s.verletzt > 0) continue;
    if (t.schwerpunkt === 'erholung') s.frische = Math.min(100, s.frische + TRAINING.erholungFrische * einheiten);
    s.frische = Math.max(0, Math.min(100, s.frische + int.frische * einheiten));
    const einsatz = minuten === null ? 1 : (minuten[s.id] ?? 0) >= 45 ? TRAINING.einsatzBonus : TRAINING.bankFaktor;
    const basis = jahresPlus(s) / TRAINING.spieltage * int.fortschritt * co * einsatz * einheiten;
    let plus = 0;
    if (basis > 0) for (const k of Object.keys(POSITIONEN[s.pos].gewichte)) plus += lerne(s, k, basis * fokus(t.schwerpunkt, s, k) * (0.6 + r.zahl() * 0.8));
    if (plus) s.marktwert = marktwert(s);
    if (!ohneRisiko && t.schwerpunkt !== 'erholung' && r.zahl() < int.risiko) {
      let dauer = r.ganz(1, 3);
      dauer = Math.max(1, dauer - Math.floor(personal(stand, 'physio') * dauer * VEREIN.physio));
      s.verletzt = Math.max(s.verletzt, dauer);
      texte.push(`Im Training verletzt: ${s.name} (${dauer} Sp.)`);
    }
  }
  return texte;
}

// Trainingslager: in der Vorbereitung (vor Spieltag 1) oder in der Winterpause (Saisonmitte), je einmal.
export function lagerFenster(stand) {
  const haelfte = stand.plan.length / 2;
  return stand.spieltag === 0 || stand.spieltag === haelfte ? `${stand.saison}-${stand.spieltag}` : '';
}
export function lagerMoeglich(stand) {
  const f = lagerFenster(stand);
  if (!f) return { ok: false, grund: 'Nur in der Vorbereitung und in der Winterpause' };
  if (training(stand).lager === f) return { ok: false, grund: 'Schon gebucht' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft schon' };
  if (stand.kasse < TRAINING.lagerKosten) return { ok: false, grund: 'Nicht genug Geld' };
  return { ok: true };
}
export function trainingslager(stand, r) {
  const m = lagerMoeglich(stand);
  if (!m.ok) return m;
  const t = training(stand);
  buche(stand, 'aktionen', -TRAINING.lagerKosten);
  t.lager = lagerFenster(stand); t.teamgeist = TRAINING.lagerTeamgeist;
  trainingsWoche(stand, r, null, { einheiten: TRAINING.lagerEinheiten, ohneRisiko: true });
  for (const s of eigenerVerein(stand).kader) if (!(s.verletzt > 0)) s.frische = 100;
  return { ok: true };
}

// Stärke zu Saisonbeginn merken, damit Rückblick und Kader den Fortschritt zeigen können.
export function merkeSaisonstart(stand) {
  stand.saisonstart = Object.fromEntries(eigenerVerein(stand).kader.map(s => [s.id, staerke(s)]));
}
export const veraenderung = (stand, s) => (stand.saisonstart?.[s.id] === undefined ? 0 : Math.round((staerke(s) - stand.saisonstart[s.id]) * 10) / 10);
