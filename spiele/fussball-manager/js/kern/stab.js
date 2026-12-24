// Trainerstab: Leute mit Stärke und Macke, Aufträge, Bewerber, Gehälter und was der Stab bewirkt hat.
// stand.verein.personal hält das Können je Stelle (0 = frei), stand.verein.stab die Person, den Auftrag und den Nutzen der Saison.
// Alle Wirkungen fragen stabWert ab. Computer-Vereine haben keinen Stab.
import { PERSONAL } from '../daten/inhalte.js';
import { AUFTRAEGE, STAB, STAB_LEUTE, WIRKUNGEN, SCHLECHT_WENN_POSITIV, tippAbstand } from '../daten/stab.js';
import { zufall } from './zufall.js';
import { stabLohn, rundeGeld } from './geld.js';
import { buche, stufeVon } from './liga.js';

const ROLLEN = PERSONAL.map(p => p.id);
const leer = () => ({ wer: '', auftrag: '', seit: -1, nutzen: 0 });
export const personal = (stand, id) => stand.verein?.personal?.[id] ?? (id === 'co' ? 1 : 0);
const platzVon = (stand, id) => stand.verein?.stab?.[id];
export const personDaten = (rolle, id) => STAB_LEUTE[rolle]?.find(p => p.id === id) ?? null;
export const personVon = (stand, rolle) => personDaten(rolle, platzVon(stand, rolle)?.wer);
export const auftragVon = (stand, rolle) => AUFTRAEGE[rolle].liste.find(a => a.id === platzVon(stand, rolle)?.auftrag) ?? AUFTRAEGE[rolle].liste[0];
// Ein neuer Auftrag wirkt erst nach dem nächsten Spieltag. So lohnt sich ständiges Umschalten nicht.
export const eingearbeitet = (stand, rolle) => (stand.verein?.zaehler ?? 0) > (platzVon(stand, rolle)?.seit ?? -1);

// Startbesetzung und alte Spielstände: zum Können passende Leute auf die Stellen setzen.
export function neuerStab(personal) {
  return Object.fromEntries(ROLLEN.map(id => [id, { ...leer(), wer: STAB_LEUTE[id].find(p => p.k === personal[id])?.id ?? '' }]));
}

// ---------- Wirkung ----------
function wirkungen(stand, rolle) {
  const k = personal(stand, rolle), summe = {}, dazu = w => { for (const [n, x] of Object.entries(w)) summe[n] = (summe[n] ?? 0) + x; };
  dazu(AUFTRAEGE[rolle].grund(k));
  if (!k) return summe;
  if (eingearbeitet(stand, rolle)) dazu(auftragVon(stand, rolle).wirkung(k));
  const p = personVon(stand, rolle);
  if (p) { dazu(p.plus); dazu(p.minus); }
  return summe;
}
export function stabWert(stand, name) {
  if (!stand.verein) return 0;
  let x = 0;
  for (const rolle of ROLLEN) x += wirkungen(stand, rolle)[name] ?? 0;
  return x;
}
// Sätze für die Anzeige: was diese Person gerade bewirkt. gut = false bei Nachteilen.
export const wirkungSatz = (name, x) => ({ text: WIRKUNGEN[name](x), gut: SCHLECHT_WENN_POSITIV.includes(name) ? x < 0 : x > 0 });
export const wirkungListe = (stand, rolle) => Object.entries(wirkungen(stand, rolle)).filter(([n, x]) => Math.abs(x) > 1e-9 && n !== 'spesen').map(([n, x]) => wirkungSatz(n, x)).sort((a, b) => b.gut - a.gut);
export const eigenschaft = w => Object.entries(w).map(([n, x]) => WIRKUNGEN[n](x)).join(', ');

// ---------- Geld ----------
export const lohnVon = (stand, p) => (p ? rundeGeld(stabLohn(stufeVon(stand), p.k) * p.lohn * (1 + (p.minus.spesen ?? 0))) : 0);
const lohnRolle = (stand, id) => { const p = personVon(stand, id); return p ? lohnVon(stand, p) : stabLohn(stufeVon(stand), personal(stand, id)); };
export const personalKosten = stand => ROLLEN.reduce((a, id) => a + lohnRolle(stand, id), 0);
export const abfindung = (stand, rolle) => rundeGeld(lohnRolle(stand, rolle) * STAB.abfindung);

// ---------- Bewerber ----------
// Drei Leute je Stelle, von jedem Können eine Person. Alle paar Spieltage stellen sich andere vor. Fester Zufall: kein Neuwürfeln beim Laden.
export function bewerber(stand, rolle) {
  const v = stand.verein, runde = Math.floor(v.zaehler / STAB.bewerberTage), da = platzVon(stand, rolle)?.wer;
  return [1, 2, 3].map(k => {
    const r = zufall((stand.seed ^ Math.imul(runde + 1, 7919) ^ Math.imul(ROLLEN.indexOf(rolle) * 4 + k, 104729)) >>> 0);
    return r.wahl(STAB_LEUTE[rolle].filter(p => p.k === k && p.id !== da));
  });
}
export const neueBewerberIn = stand => STAB.bewerberTage - stand.verein.zaehler % STAB.bewerberTage;

export function einstellen(stand, rolle, wer) {
  const v = stand.verein, p = bewerber(stand, rolle).find(x => x.id === wer);
  if (!p) return { ok: false, grund: 'Diese Person hat sich nicht beworben' };
  const alt = personal(stand, rolle) ? abfindung(stand, rolle) : 0;
  if (alt && stand.kasse < alt) return { ok: false, grund: 'Zu wenig Geld für die Abfindung' };
  if (alt) buche(stand, 'personal', -alt);
  v.personal[rolle] = p.k;
  v.stab[rolle] = { ...leer(), wer: p.id, auftrag: AUFTRAEGE[rolle].liste[0].id, seit: v.zaehler };
  return { ok: true, grund: `${p.name} gehört jetzt zum Trainerstab.` };
}
export function trennen(stand, rolle) {
  const v = stand.verein;
  if (!personal(stand, rolle)) return { ok: false, grund: 'Die Stelle ist schon frei' };
  const alt = abfindung(stand, rolle), p = personVon(stand, rolle);
  if (stand.kasse < alt) return { ok: false, grund: 'Zu wenig Geld für die Abfindung' };
  buche(stand, 'personal', -alt);
  v.personal[rolle] = 0; v.stab[rolle] = leer();
  return { ok: true, grund: `${p?.name ?? 'Der Mitarbeiter'} verlässt den Verein.` };
}
export function setzeAuftrag(stand, rolle, id) {
  const v = stand.verein, s = v.stab[rolle];
  if (!personal(stand, rolle) || !AUFTRAEGE[rolle]?.liste.some(a => a.id === id)) return { ok: false, grund: 'Diesen Auftrag gibt es nicht' };
  const jetzt = auftragVon(stand, rolle).id;
  if (jetzt === id) return { ok: true, grund: '' };
  // Vor dem nächsten Spieltag zurück zum alten Auftrag: als wäre nichts gewesen
  if (s.war && s.seit === v.zaehler && s.war.auftrag === id) { s.auftrag = id; s.seit = s.war.seit; delete s.war; return { ok: true, grund: '' }; }
  if (s.seit !== v.zaehler) s.war = { auftrag: jetzt, seit: s.seit };
  s.auftrag = id; s.seit = v.zaehler;
  return { ok: true, grund: '' };
}
// Können direkt setzen, ohne Person (für Tests)
export function setzePersonal(stand, id, stufe) {
  if (!ROLLEN.includes(id) || ![0, 1, 2, 3].includes(stufe)) return false;
  stand.verein.personal[id] = stufe; stand.verein.stab[id] = leer();
  return true;
}

// ---------- Nutzen der Saison (nur Anzeige) ----------
export function merkeNutzen(stand, rolle, x) { const s = platzVon(stand, rolle); if (s && x > 0 && personal(stand, rolle)) s.nutzen = Math.round((s.nutzen + x) * 1000) / 1000; }
export function nutzenNeueSaison(stand) { for (const id of ROLLEN) if (platzVon(stand, id)) stand.verein.stab[id].nutzen = 0; }

// ---------- Einzelne Wirkungen, die mehrere Dateien brauchen ----------
export const dauerMitPhysio = (stand, dauer) => {
  const neu = Math.max(1, dauer - Math.floor(Math.max(0, stabWert(stand, 'heilen')) * dauer + 1e-9));
  merkeNutzen(stand, 'physio', dauer - neu);
  return neu;
};
export const verletzungsFaktor = stand => Math.max(0.25, 1 - stabWert(stand, 'vorbeugen'));
// Anteil der Gegentore, den der Stab verhindert
export const abwehrHilfe = (stand, m, pokal) => stabWert(stand, 'gegentor') + (m >= STAB.spaet ? stabWert(stand, 'gegentorSpaet') : 0) + (pokal ? stabWert(stand, 'gegentorPokal') : 0);
// Streicht der Scout zur Halbzeit eine falsche Antwort? Fester Zufall je Spieltag.
export function scoutHilft(stand) {
  const x = stabWert(stand, 'spicken');
  return x > 0 && zufall((stand.seed ^ Math.imul(stand.saison * 64 + stand.spieltag, 48271)) >>> 0).zahl() < x;
}
export const tippFaellig = stand => { const x = stabWert(stand, 'tipp'); return x > 0 && stand.verein.zaehler % tippAbstand(x) === 0; };

// Spielstand prüfen: saubere Kopie oder null. Fehlt der Stab (alter Spielstand), bekommt jede besetzte Stelle eine passende Person.
export function pruefeStab(stab, pers, zaehler) {
  if (stab === undefined) return neuerStab(pers);
  if (!stab || typeof stab !== 'object') return null;
  const aus = {}, tag = x => Number.isInteger(x) && x >= -1 && x <= zaehler;
  for (const id of ROLLEN) {
    const s = stab[id], liste = AUFTRAEGE[id].liste, kennt = a => a === '' || liste.some(x => x.id === a);
    if (!s || !kennt(s.auftrag) || !tag(s.seit) || !(Number.isFinite(s.nutzen) && s.nutzen >= 0 && s.nutzen <= 1e6)) return null;
    if (s.wer !== '' && personDaten(id, s.wer)?.k !== pers[id]) return null;
    if (s.war !== undefined && !(s.war && kennt(s.war.auftrag) && tag(s.war.seit))) return null;
    aus[id] = { wer: s.wer, auftrag: s.auftrag, seit: s.seit, nutzen: s.nutzen, ...(s.war ? { war: { auftrag: s.war.auftrag, seit: s.war.seit } } : {}) };
  }
  return aus;
}
