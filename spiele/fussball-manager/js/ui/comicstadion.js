// Das gezeichnete Stadion für Zentrale, Zeitung und Stadionseite: sucht den passenden Ort aus und malt bei Bedarf nur einen Ausschnitt.
import { maleDorfplatz, dorfplatzGeladen } from './dorfplatz.js';
import { maleStadionort, ortGeladen } from './stadionort.js';
import { maleArenaort, arenaortGeladen } from './arenaort.js';
import { BILD_B, BILD_H } from '../daten/stadionbild.js';

// Zeichner für den Ort (0 = Dorfplatz, 1 = Stadion, 2 = Arena) oder null, wenn ein Bild fehlt. Dann springt ui/arena.js ein.
export function comicOrt(s, ausbau) {
  return [dorfplatzGeladen(s) && maleDorfplatz, ortGeladen(s) && maleStadionort, arenaortGeladen(s) && maleArenaort][ausbau.umzug ?? 0] || null;
}
// Ausschnitte im Grundbild (1440 × 810), je Ort: Mitte x, y-Wert oben, sichtbare Breite (weniger, wenn das Bild sonst unten nicht reicht).
// Ist y negativ, steht das Stadion weiter unten, darüber wird der Himmel verlängert.
const AUSSCHNITTE = {
  held: [[720, -460, 1130], [720, -385, 1080], [720, -315, 1120]],
  foto: [[640, 40, 1000], [600, 110, 1000], [600, 130, 1000]]
};
export function maleAusschnitt(male, art) {
  const zeichner = (s, c, B, H, o) => {
    const [mx, oben, breit] = AUSSCHNITTE[art][o.ausbau.umzug ?? 0], m = Math.max(B / breit, H / (BILD_H - oben)), y = -oben * m, x = Math.min(0, Math.max(B - BILD_B * m, B / 2 - mx * m));
    c.save(); c.beginPath(); c.rect(0, 0, B, H); c.clip();
    c.save(); c.translate(x, y); male(s, c, BILD_B * m, BILD_H * m, { ...o, umrisse: false }); c.restore();
    if (y > 0) himmel(c, B, y);
    c.restore();
  };
  Object.defineProperty(zeichner, 'name', { value: male.name + art }); // Kennung für den Zwischenspeicher in comicTextur
  return zeichner;
}
// Himmel nach oben verlängern: Farbe der obersten Bildzeilen, nach oben etwas dunkler, mit weichem Übergang ins Bild
function himmel(c, B, y) {
  const t = c.getTransform(), p = c.getImageData(t.e, Math.ceil(t.f + (y + 2) * t.d), Math.round(B * t.a), 6).data, f = [0, 0, 0];
  for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) f[k] += p[i + k] * 4 / p.length;
  const ton = (d, a) => `rgba(${f.map(w => Math.round(w * d)).join(',')},${a})`, g = c.createLinearGradient(0, 0, 0, y + 30), an = y / (y + 30);
  g.addColorStop(0, ton(0.7, 1)); g.addColorStop(an, ton(1, 1)); g.addColorStop(1, ton(1, 0));
  c.fillStyle = g; c.fillRect(0, 0, B, y + 30);
}
