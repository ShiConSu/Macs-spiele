// Neue Karrieren beginnen in der Kreisliga. Eine höhere Liga wird als Start frei, sobald man einmal in sie aufgestiegen ist.
// Gemerkt wird das getrennt von den Spielständen, damit es beim Löschen eines Spielstands erhalten bleibt.
import { FREI_SCHLUESSEL } from '../daten.js';
import { LIGEN } from '../daten/inhalte.js';

const oben = LIGEN.length - 1;
// Höchste Liga, in die diese Karriere aufgestiegen ist. Ein Start weiter oben (früher möglich) zählt nicht.
export const erspielteLiga = stand => Math.min(oben, Math.max(0, ...(stand.chronik ?? []).filter(c => c.bewegung === 'auf').map(c => (c.liga ?? 0) + 1)));

export function freieLiga(speicher) {
  try { const n = Number((speicher ?? globalThis.localStorage).getItem(FREI_SCHLUESSEL)); return Number.isInteger(n) && n >= 0 && n <= oben ? n : 0; } catch { return 0; }
}
export function merkeLiga(liga, speicher) {
  const alt = freieLiga(speicher);
  if (!(liga > alt)) return alt;
  try { (speicher ?? globalThis.localStorage).setItem(FREI_SCHLUESSEL, String(liga)); } catch { /* dann gilt es nur, bis die Seite neu lädt */ }
  return liga;
}
