// Charakter der Profis: Jeder hat eine Eigenart, die aus seinem Namen folgt. Spielstände brauchen dafür kein neues Feld.
// Dazu die Kapitänsbinde (v.kapitaen). Ohne eigene Wahl oder wenn der Gewählte fehlt, bekommt sie der Passendste auf dem Platz.
import { CHARAKTERE, OHNE_BINDE, SYMBOL_TALENT } from '../daten/charakter.js';
import { EIGENHEITEN } from '../daten/nachwuchs.js';
import { staerke } from './spieler.js';

const TOPF = Object.fromEntries(['TW', 'AB', 'MF', 'ST'].map(pos => [pos, CHARAKTERE.flatMap(c => Array(c.anteil[pos] ?? 0).fill(c))]));
const TALENTE = EIGENHEITEN.map(e => ({ ...e, symbol: SYMBOL_TALENT[e.id] }));
const gemerkt = new WeakMap(); // Spieler → Eigenart, weil sie in jeder Spielminute gebraucht wird

// Fester Wert aus Name und Position: gleicher Spieler, gleiche Eigenart, egal bei welchem Verein
function ziehe(s) {
  let h = 2166136261;
  for (const z of `${s.vorname} ${s.name} ${s.pos}`) h = Math.imul(h ^ z.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
  const topf = TOPF[s.pos]; return topf[((h ^ (h >>> 16)) >>> 0) % topf.length];
}
export function charakter(s) {
  if (!s?.name) return null; // auch nackte Wertelisten ohne Person fragen nach der Belastbarkeit
  if (s.kopf !== undefined) return TALENTE[s.kopf % TALENTE.length]; // aus der eigenen Jugend
  let c = gemerkt.get(s);
  if (!c) gemerkt.set(s, c = ziehe(s));
  return c;
}
export const bindeText = s => charakter(s)?.binde ?? OHNE_BINDE;

// Lage eines Spielers im Spiel: heim (true, false), vorsprung in Toren, pressing, dabei (von Beginn an auf dem Platz)
const produkt = (tab, { heim, vorsprung = 0, pressing }, dabei) => {
  let f = 1; if (!tab) return f;
  f *= (heim ? tab.daheim : tab.auswaerts) ?? 1;
  if (vorsprung) f *= (vorsprung > 0 ? tab.fuehrung : tab.rueckstand) ?? 1;
  if (pressing === 'hoch' || pressing === 'tief') f *= tab[pressing] ?? 1;
  if (dabei !== undefined) f *= (dabei ? tab.start : tab.rein) ?? 1;
  return f;
};
// Zusätzlicher Faktor in einer Lage. Der feste Teil (spiel) steckt schon in wertAuf.
export const lageFaktor = (s, lage, dabei) => produkt(charakter(s)?.wenn, lage, dabei);
export const kapitaenFaktor = (k, lage) => (charakter(k)?.kapitaen?.immer ?? 1) * produkt(charakter(k)?.kapitaen, lage);

// ---------- Kapitän ----------
// Wer die Binde von selbst bekommt: ein Anführer, sonst der mit Erfahrung und Stärke. Ein Nervenbündel nur im Notfall.
const eignung = s => staerke(s) + s.alter * 0.15 + ({ anfuehrer: 100, nerven: -100 }[charakter(s)?.id] ?? 0);
// spieler: die Leute auf dem Platz. Der gewählte Kapitän zuerst, sonst der Passendste.
export function kapitaenVon(v, spieler) {
  const da = spieler.filter(Boolean);
  return da.find(s => s.id === v.kapitaen) ?? da.reduce((a, s) => (!a || eignung(s) > eignung(a) ? s : a), null);
}
export const kapitaenDerElf = v => kapitaenVon(v, v.aufstellung.map(id => v.kader.find(s => s.id === id)));
// id 0 = der Passendste
export function setzeKapitaen(v, id) {
  if (!id) { delete v.kapitaen; return true; }
  if (!v.kader.some(s => s.id === id)) return false;
  v.kapitaen = id; return true;
}

// ---------- Karten ----------
// Wie leicht es den Einzelnen trifft. Ein Ruhepol auf dem Platz halbiert, was ein Heißsporn zu viel hat.
export function kartenFaktoren(spieler) {
  const da = spieler.filter(Boolean), ruhe = da.some(s => charakter(s)?.id === 'ruhepol'), f = {};
  for (const s of da) { const k = charakter(s)?.karten ?? 1; f[s.id] = k > 1 && ruhe ? 1 + (k - 1) / 2 : k; }
  return f;
}
