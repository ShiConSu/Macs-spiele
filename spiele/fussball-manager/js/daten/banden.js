// Werbeflächen im gemalten Stadion, in den Maßen des Grundbilds (1440 × 810). Nord = hinter dem Spielfeld, Süd = vorn und an den Seiten.
// Je Fläche: form = Umriss, dazu die Lage der Schrift: ecke (links oben), rechts und runter (Kanten des Schilds). loch = Stelle, die frei bleibt.
// Nur die linke Hälfte steht hier, die rechte ist gespiegelt.
import { BILD_B } from './stadionbild.js';

const gerade = (x, y, b, h) => ({ form: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], ecke: [x, y], rechts: [b, 0], runter: [0, h] });
const schraeg = (lo, ro, ru, lu) => ({ form: [lo, ro, ru, lu], ecke: lo, rechts: [ro[0] - lo[0], ro[1] - lo[1]], runter: [ro[0] < lo[0] ? 0 : ru[0] - ro[0], ru[1] - ro[1]] });
const ECKE = schraeg([449, 427], [472, 399], [473, 406.5], [450.5, 435]);
const FAHNE = [[482.5, 402], [486, 396], [488, 396], [490.5, 404], [487.5, 404], [484, 406.5]]; // die Eckfahne steht davor

// banner: Tücher am Holzgeländer statt fester Schilder
export const BANDEN = [
  { banner: true, nord: [gerade(400, 289, 104, 16), gerade(568, 289, 96, 16)], sued: [gerade(212, 680, 158, 24), gerade(470, 680, 158, 24)] },
  { nord: [{ ...gerade(479.5, 393.5, 59, 9.5), loch: FAHNE }, gerade(546.5, 393.5, 68.5, 9.5), gerade(624, 393.5, 65, 9.5)], sued: [ECKE, schraeg([336.5, 552.5], [375.5, 505.5], [377.5, 516.5], [339, 566]), { ...schraeg([300, 597.5], [333, 557], [335, 569.5], [304.5, 608.5]), form: [[291, 608.5], [333, 557], [335, 569.5], [304.5, 608.5]] }] },
  { nord: [gerade(488.5, 395.5, 50, 8), gerade(546.5, 395.5, 68.5, 8), gerade(624, 395.5, 65, 8)], sued: [ECKE, schraeg([318.5, 575.5], [375.5, 507], [377.5, 517.5], [321, 588])] }
];
// Gespiegelte Fläche: Die Schrift läuft weiter von links nach rechts
export function gespiegelt(f) {
  const m = ([x, y]) => [BILD_B - x, y];
  return { form: f.form.map(m), ecke: m([f.ecke[0] + f.rechts[0], f.ecke[1] + f.rechts[1]]), rechts: [f.rechts[0], -f.rechts[1]], runter: [-f.runter[0], f.runter[1]] };
}
export const flaechen = (ort, seite) => BANDEN[ort][seite].flatMap(f => [f, gespiegelt(f)]);
