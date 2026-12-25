// Meilenstein 5: Training und Entwicklung des eigenen Kaders.
// Computer-Vereine entwickeln sich weiter einmal im Jahr (entwickle in spieler.js). Der eigene Verein
// lernt stattdessen Woche für Woche im Training: Schwerpunkt, Intensität, Einsatzzeit und Co-Trainer zählen.
import { trainerWert } from './trainer.js';
import { niveau, lagerPreis } from './geld.js';
import { POSITIONEN, WERTNAMEN } from '../daten/inhalte.js';
import { TRAINING } from '../daten.js';
import { lernFaktor } from './jugend.js';
import { charakter, kapitaenDerElf } from './charakter.js';
import { marktwert, staerke, lerne, wachstum } from './spieler.js';
import { stabWert, dauerMitPhysio, verletzungsFaktor } from './stab.js';
import { STAB } from '../daten/stab.js';
import { eigenerVerein, buche, schreibePost, spielerVon, stufeVon } from './liga.js';

export const SCHWERPUNKTE = Object.keys(TRAINING.schwerpunkte);
export const INTENSITAETEN = Object.keys(TRAINING.intensitaeten);

export function neuesTraining() {
  return { schwerpunkt: 'ausgewogen', intensitaet: 'normal', stamm: 'normal', lager: '', teamgeist: 0, einzel: [] };
}
export const training = stand => stand.training ?? (stand.training = neuesTraining());

// intensitaet gilt für alle, die am Spieltag weniger als 45 Minuten gespielt haben, stamm für die anderen (Belastungssteuerung).
export const stammIntensitaet = t => t.stamm ?? t.intensitaet;
export function setzeTraining(stand, { schwerpunkt, intensitaet, stamm }) {
  const t = training(stand);
  if (stamm !== undefined && INTENSITAETEN.includes(stamm)) t.stamm = stamm;
  if (schwerpunkt !== undefined && SCHWERPUNKTE.includes(schwerpunkt)) t.schwerpunkt = schwerpunkt;
  if (intensitaet !== undefined && INTENSITAETEN.includes(intensitaet)) t.intensitaet = intensitaet;
  return t;
}

// Einzeltraining: bis zu drei Spieler bekommen einen eigenen Schwerpunkt (ein Wert ihrer Position).
export const einzelWerte = s => Object.keys(POSITIONEN[s.pos].gewichte);
export function einzel(stand) {
  const t = training(stand), v = eigenerVerein(stand);
  t.einzel = (t.einzel ?? []).filter(e => { const s = spielerVon(v, e.id); return s && einzelWerte(s).includes(e.wert); }); // Abgänge fallen heraus
  return t.einzel;
}
export function setzeEinzel(stand, id, wert) {
  const s = spielerVon(eigenerVerein(stand), id), liste = einzel(stand), da = liste.find(e => e.id === id);
  if (!s) return { ok: false, grund: 'Spieler nicht im Kader' };
  if (!einzelWerte(s).includes(wert)) return { ok: false, grund: 'Dieser Wert zählt auf seiner Position nicht' };
  if (da) { da.wert = wert; return { ok: true }; }
  if (liste.length >= TRAINING.einzel.max) return { ok: false, grund: `Höchstens ${TRAINING.einzel.max} Spieler im Einzeltraining` };
  liste.push({ id, wert });
  return { ok: true };
}
export function entferneEinzel(stand, id) { const t = training(stand); einzel(stand); t.einzel = t.einzel.filter(e => e.id !== id); return { ok: true }; }

// Entwicklung, die ein Spieler in einem Jahr schaffen kann (Punkte je Wert).
export function jahresPlus(s) {
  return Math.max(0, wachstum(s, TRAINING.erfahrene));
}

export { lerne };
// Schützling des Torwarttrainers beim Auftrag „Talent formen“
export const jungerTorwart = stand => eigenerVerein(stand).kader.filter(s => s.pos === 'TW').sort((a, b) => a.alter - b.alter || a.id - b.id)[0];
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
  const t = training(stand), v = eigenerVerein(stand), texte = [], fortschritte = [];
  const co = 1 + stabWert(stand, 'training'), jung = 1 + stabWert(stand, 'jungprofi'), twPlus = 1 + stabWert(stand, 'twTalent'), heil = verletzungsFaktor(stand), E = TRAINING.einzel, ez = einzel(stand);
  const twJung = jungerTorwart(stand), binde = charakter(kapitaenDerElf(v))?.kapitaen?.lernen ?? 1;
  for (const s of v.kader) {
    if (s.verletzt > 0) continue;
    const gespielt = minuten !== null && (minuten[s.id] ?? 0) >= 45, int = TRAINING.intensitaeten[gespielt ? stammIntensitaet(t) : t.intensitaet];
    const eigen = t.schwerpunkt === 'erholung' ? null : ez.find(e => e.id === s.id);
    if (t.schwerpunkt === 'erholung') s.frische = Math.min(100, s.frische + TRAINING.erholungFrische * einheiten);
    s.frische = Math.max(0, Math.min(100, s.frische + int.frische * einheiten - (eigen ? E.frische * einheiten : 0)));
    const einsatz = minuten === null ? 1 : gespielt ? TRAINING.einsatzBonus : TRAINING.bankFaktor;
    const basis = jahresPlus(s) / stand.plan.length * int.fortschritt * co * binde * trainerWert(stand, 'lernen') * (s.alter >= 24 ? trainerWert(stand, 'alte') : 1) * (s.alter <= STAB.jungprofiAlter ? jung : 1) * (s === twJung ? twPlus : 1) * einsatz * einheiten;
    let plus = 0;
    if (basis > 0) for (const k of Object.keys(POSITIONEN[s.pos].gewichte)) {
      const f = eigen ? (k === eigen.wert ? E.fokus : E.rest) : fokus(t.schwerpunkt, s, k);
      const p = lerne(s, k, basis * f * lernFaktor(s, k) * (0.6 + r.zahl() * 0.8));
      if (p) fortschritte.push({ s, k });
      plus += p;
    }
    if (plus) s.marktwert = marktwert(s, niveau(stufeVon(stand)));
    if (!ohneRisiko && t.schwerpunkt !== 'erholung' && r.zahl() < int.risiko * heil) {
      const dauer = dauerMitPhysio(stand, r.ganz(1, 3));
      s.verletzt = Math.max(s.verletzt, dauer);
      texte.push(`Im Training verletzt: ${s.name} (${dauer} Sp.)`);
    }
  }
  // Bericht des Co-Trainers: wer hat diese Woche einen vollen Punkt geschafft?
  if (fortschritte.length) {
    const liste = fortschritte.slice(0, 12).map(({ s, k }) => `${s.name} ${WERTNAMEN[k]} ${s.werte[k]}`).join(', ') + (fortschritte.length > 12 ? ` und ${fortschritte.length - 12} weitere` : '');
    schreibePost(stand, 'training', { anzahl: fortschritte.length, e: fortschritte.length === 1 ? '' : 'e', ort: minuten === null ? 'Im Trainingslager' : 'Diese Woche', liste });
  }
  stand.letzteFortschritte = fortschritte.map(({ s, k }) => [s.id, k]).slice(0, 40);
  return texte;
}

// Trainingslager: in der Vorbereitung (vor Spieltag 1) oder in der Winterpause (Saisonmitte), je einmal.
export const lagerKosten = stand => lagerPreis(stufeVon(stand));
export function lagerFenster(stand) {
  const haelfte = stand.plan.length / 2;
  return stand.spieltag === 0 || stand.spieltag === haelfte ? `${stand.saison}-${stand.spieltag}` : '';
}
export function lagerMoeglich(stand) {
  const f = lagerFenster(stand);
  if (!f) return { ok: false, grund: 'Nur in der Vorbereitung und in der Winterpause' };
  if (training(stand).lager === f) return { ok: false, grund: 'Schon gebucht' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft schon' };
  if (stand.kasse < lagerKosten(stand)) return { ok: false, grund: 'Nicht genug Geld' };
  return { ok: true };
}
export function trainingslager(stand, r) {
  const m = lagerMoeglich(stand);
  if (!m.ok) return m;
  const t = training(stand);
  buche(stand, 'aktionen', -lagerKosten(stand));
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
