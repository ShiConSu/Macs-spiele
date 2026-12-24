// Wählt Tickertexte passend zur Lage und merkt sich, was schon gesagt wurde (stand.gesagt, wird mitgespeichert).
// Ein Satz kommt erst wieder, wenn seine Gruppe durch ist, und nie zweimal kurz hintereinander.
import { TICKER } from '../daten/ticker.js';

const LAGE_ANTEIL = 0.6; // so oft gewinnt ein Satz, der genau zur Lage passt, gegen einen allgemeinen
const ALLE = new Set(Object.entries(TICKER).flatMap(([a, g]) => Object.keys(g).map(l => `${a}.${l}`)));

// Zieht einen Satz aus einer Gruppe. Ist sie durch, bleibt die zuletzt gehörte Hälfte noch gesperrt.
function ziehe(gesagt, r, art, lage) {
  const liste = TICKER[art][lage], key = `${art}.${lage}`;
  let alt = (gesagt[key] ?? []).filter(i => i < liste.length), frei = liste.map((_, i) => i).filter(i => !alt.includes(i));
  if (!frei.length) { alt = alt.slice(-Math.floor(liste.length / 2)); frei = liste.map((_, i) => i).filter(i => !alt.includes(i)); }
  const i = r.wahl(frei);
  gesagt[key] = [...alt, i];
  return liste[i];
}
const nochFrei = (gesagt, art, lage) => (gesagt[`${art}.${lage}`]?.length ?? 0) < TICKER[art][lage].length;

// lagen: Namen der Lagen, die gerade zutreffen. Bevorzugt werden Gruppen, in denen noch etwas Neues steckt. nur: genau die erste Lage.
export function waehleSatz(stand, r, art, lagen = [], nur = false) {
  const gesagt = stand.gesagt ??= {};
  if (nur) return ziehe(gesagt, r, art, lagen[0]);
  // Alles Allgemeine gesagt: Die ältere Hälfte jeder Gruppe dieses Ereignisses wird wieder frei, nie eine Gruppe allein.
  if (!nochFrei(gesagt, art, 'immer')) for (const l of Object.keys(TICKER[art])) { const k = `${art}.${l}`; if (gesagt[k]) gesagt[k] = gesagt[k].slice(-Math.floor(TICKER[art][l].length / 2)); }
  const neu = lagen.filter(l => TICKER[art][l] && nochFrei(gesagt, art, l));
  return ziehe(gesagt, r, art, neu.length && r.zahl() < LAGE_ANTEIL ? r.wahl(neu) : 'immer');
}
export const fuelleSatz = (satz, werte) => satz.replace(/\{(\w+)\}/g, (_, k) => String(werte[k] ?? 'jemand'));

// Größe der Bühne: Kreisliga bis Landesliga klein, bis 3. Liga mittel, darüber groß. Bestimmt Texte und Töne.
export const buehne = stufe => (stufe <= 2 ? 'klein' : stufe <= 5 ? 'mittel' : 'gross');

// Lagen aus Sicht der Mannschaft „seite“. tore: Spielstand nach dem Ereignis, minute: Spielminute, stufe: Liga des Heimvereins.
export function lagen({ tore, seite, minute, stufe, pokal = false, derby = false }) {
  const d = tore[seite] - tore[1 - seite], l = [buehne(stufe)];
  if (pokal) l.push('pokal');
  if (derby) l.push('derby');
  if (minute <= 12) l.push('start');
  if (minute >= 80) l.push('spaet');
  if (tore[0] + tore[1] === 0) { if (minute >= 20) l.push('torlos'); } else if (!d) l.push('remis');
  if (d > 0) l.push('fuehrt'); else if (d < 0) l.push('hinten');
  if (d === -1) l.push('rueckstand');
  if (Math.abs(d) >= 3) l.push('klar');
  return l;
}
// Lagen für ein Tor. eigene: Tore dieses Spielers im Spiel (einschließlich diesem).
export function torLagen({ tore, seite, minute, eigene = 1, derby = false }) {
  const d = tore[seite] - tore[1 - seite], l = [];
  if (derby) l.push('derby');
  if (eigene === 2) l.push('doppelpack'); else if (eigene >= 3) l.push('dreierpack');
  if (minute <= 8) l.push('frueh'); else if (minute >= 85) l.push('spaet');
  if (d === 1) l.push('fuehrung', 'rueckstand'); else if (!d) l.push('ausgleich'); else if (d === -1) l.push('anschluss'); else if (d >= 3) l.push('klar'); else if (d === 2) l.push('ausbau');
  return l;
}

// Spielstand prüfen: nur bekannte Gruppen und gültige Nummern bleiben übrig.
export function pruefeGesagt(g) {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return {};
  return Object.fromEntries(Object.entries(g).filter(([k, l]) => ALLE.has(k) && Array.isArray(l)).map(([k, l]) => {
    const [art, lage] = k.split('.'), n = TICKER[art][lage].length;
    return [k, [...new Set(l.filter(i => Number.isInteger(i) && i >= 0 && i < n))]];
  }));
}
