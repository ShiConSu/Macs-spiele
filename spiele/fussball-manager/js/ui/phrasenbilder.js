// Platzhalter-Bilder für „Das Phrasenschwein“, bis es gemalte gibt: Presseraum je Ort, Schwein, drei Reporter.
// Alles mit Grafikbefehlen im Lehrfilm-Look (flache Farben, Tinte-Umriss, Kulleraugen).
import { FF, filmtitel } from './lehrfilm.js';
const ROSA = 0xe9a59b, DUNKEL = 0xd07f78, HOLZ = 0xd39a5c, L = 5;
const kreis = (g, x, y, rx, ry, f, l = L) => { g.fillStyle(f, 1).fillEllipse(x, y, rx * 2, ry * 2); if (l) g.lineStyle(l, FF.tinte, 1).strokeEllipse(x, y, rx * 2, ry * 2); };
const eck = (g, p, f, l = L) => { const q = p.map(([x, y]) => ({ x, y })); g.fillStyle(f, 1).fillPoints(q, true); if (l) g.lineStyle(l, FF.tinte, 1).strokePoints(q, true, true); };
const auge = (g, x, y, r, blick = 0) => { kreis(g, x, y, r * 0.8, r, FF.creme, 3); g.fillStyle(FF.tinte, 1).fillEllipse(x + blick, y + r * 0.2, r * 0.8, r * 1.1); };

const ORT = {
  kreisliga: { wand: 0xd9c49a, feld: 0xc9b183, tisch: HOLZ, text: ['Metzgerei Wurstmann', 'Vereinsheim', 'Kuchen 1 Euro'] },
  profi: { wand: 0x9fc0b4, feld: 0xf3e7c6, tisch: 0x2f7f7d, text: ['Autohaus Beule', 'Presse', 'Limo Blubb'] },
  bundesliga: { wand: 0x35383f, feld: 0xe3a92f, tisch: 0x211c1d, text: ['Goldbank', 'Mixed Zone', 'Kaviar to go'] }
};
export function presseraum(s, ort) {
  const o = ORT[ort] ?? ORT.kreisliga, g = s.add.graphics(), teile = [g];
  g.fillStyle(o.wand, 1).fillRect(-10, -10, 1300, 740);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { // Werbewand wie bei jeder Pressekonferenz, bewusst blass
    const x = 20 + i * 250 - (r % 2) * 120, y = 70 + r * 120;
    g.fillStyle(o.feld, 0.35).fillRoundedRect(x, y, 226, 62, 8);
    teile.push(filmtitel(s, x + 113, y + 31, o.text[(i + r) % 3], 19).setOrigin(0.5).setAlpha(0.32));
  }
  g.fillStyle(o.tisch, 1).fillRect(-10, 640, 1300, 90).lineStyle(6, FF.tinte, 1).lineBetween(-10, 640, 1290, 640);
  return teile;
}
// Das Schwein. laune: normal, froh, panik, stumm. voll = 0 bis 1 (Münzen im Glasbauch). Ursprung unter der Mitte des Bauchs.
export function zeichneSchwein(g, laune, voll, takt = 0) {
  g.clear();
  for (const x of [-66, 62]) eck(g, [[x - 20, -30], [x + 20, -30], [x + 16, 4], [x - 16, 4]], DUNKEL);
  g.lineStyle(9, FF.tinte, 1).beginPath().arc(-128, -112, 18, 0.4, 5.4).strokePath().lineStyle(4, ROSA, 1).beginPath().arc(-128, -112, 18, 0.4, 5.4).strokePath();
  kreis(g, 0, -100, 122, 92, ROSA);
  // Glasbauch mit Münzstapel
  kreis(g, -14, -84, 74, 58, 0xdff0ea, 4);
  const n = Math.round(voll * 18), plaetze = []; for (const [zeile, zahl] of [[0, 4], [1, 5], [2, 5], [3, 4]]) for (let i = 0; i < zahl; i++) plaetze.push([-14 + (i - (zahl - 1) / 2) * 23, -44 - zeile * 22]);
  for (let i = 0; i < n; i++) kreis(g, plaetze[i][0], plaetze[i][1], 12, 11, FF.senf, 3);
  g.lineStyle(5, FF.creme, 0.9).beginPath().arc(-14, -84, 58, 3.5, 4.3).strokePath();
  // Kopf
  const kx = 96, ky = -166, ruckeln = laune === 'panik' ? (takt % 2) * 4 - 2 : 0, x = kx + ruckeln;
  eck(g, [[x - 58, ky - 40], [x - 50, ky - 92], [x - 14, ky - 60]], DUNKEL); eck(g, [[x + 58, ky - 40], [x + 50, ky - 92], [x + 14, ky - 60]], DUNKEL);
  kreis(g, x, ky, 72, 64, ROSA);
  auge(g, x - 24, ky - 18, laune === 'panik' ? 22 : 17, 3); auge(g, x + 26, ky - 18, laune === 'panik' ? 22 : 17, 3);
  kreis(g, x + 4, ky + 14, 30, 21, DUNKEL, 4); g.fillStyle(FF.tinte, 1).fillEllipse(x - 7, ky + 14, 8, 13).fillEllipse(x + 15, ky + 14, 8, 13);
  g.lineStyle(5, FF.tinte, 1);
  if (laune === 'froh') g.beginPath().arc(x + 4, ky + 34, 20, 0.3, 2.84).strokePath();
  else if (laune === 'panik') kreis(g, x + 4, ky + 48, 12, 9, FF.tinte, 0);
  else g.lineBetween(x - 10, ky + 46, x + 20, ky + 46);
  if (laune === 'panik') for (const [a, b] of [[-78, -40], [84, -50]]) kreis(g, x + a, ky + b, 6, 10, FF.wasser, 3);
  // Schlitz und Trainerkappe
  g.fillStyle(FF.tinte, 1).fillRoundedRect(-52, -193, 56, 10, 5);
  eck(g, [[x - 46, ky - 52], [x - 34, ky - 84], [x + 36, ky - 84], [x + 48, ky - 52]], FF.petrol); eck(g, [[x + 34, ky - 60], [x + 88, ky - 52], [x + 84, ky - 42], [x + 34, ky - 48]], FF.petrol);
}
// Reporter: 0 Mikrofon, 1 Kamera, 2 Notizblock. laune: wartet, fragt, froh (Versprecher), gaehnt (Phrase). Ursprung am Hals unten.
const REPORTER = [{ kopf: 0xe8bd93, jacke: FF.rot, hut: 0x7a4a24 }, { kopf: 0xc98f63, jacke: 0x4d6b8a, hut: 0 }, { kopf: 0xf0cda8, jacke: 0x6b7d4c, hut: 0xe3a92f }];
export function zeichneReporter(g, i, laune) {
  const r = REPORTER[i], wach = laune !== 'gaehnt'; g.clear();
  eck(g, [[-78, 96], [-56, 6], [56, 6], [78, 96]], r.jacke); eck(g, [[-20, 6], [20, 6], [0, 44]], FF.creme, 3);
  kreis(g, 0, -50, 52, 58, r.kopf);
  if (r.hut) { eck(g, [[-62, -84], [62, -84], [54, -72], [-54, -72]], r.hut); eck(g, [[-40, -84], [-34, -124], [34, -124], [40, -84]], r.hut); }
  else eck(g, [[-52, -62], [-46, -104], [0, -120], [46, -104], [52, -62], [20, -84], [-20, -84]], FF.tinte);
  if (wach) { auge(g, -19, -52, laune === 'froh' ? 17 : 14, -4); auge(g, 19, -52, laune === 'froh' ? 17 : 14, -4); }
  else g.lineStyle(5, FF.tinte, 1).lineBetween(-30, -50, -10, -50).lineBetween(10, -50, 30, -50);
  kreis(g, -4, -34, 10, 8, r.kopf, 3); g.lineStyle(5, FF.tinte, 1);
  if (laune === 'froh') g.beginPath().arc(0, -22, 18, 0.2, 2.94).strokePath(); else if (laune === 'gaehnt') kreis(g, 0, -12, 11, 14, FF.tinte, 0); else if (laune === 'fragt') kreis(g, 0, -13, 11, 8, FF.tinte, 0); else g.lineBetween(-12, -14, 12, -14);
  if (i === 0) { eck(g, [[-92, 84], [-76, 78], [-62, 34], [-74, 30]], FF.tinte, 0); kreis(g, -72, 22, 19, 22, 0x8b8f94, 4); }
  if (i === 1) { eck(g, [[-104, 26], [-24, 26], [-24, 82], [-104, 82]], 0x3b3d42); kreis(g, -64, 54, 21, 21, FF.wasser, 4); eck(g, [[-46, 26], [-26, 26], [-26, 10], [-46, 10]], FF.creme, 3); }
  if (i === 2) { eck(g, [[-98, 34], [-36, 26], [-30, 84], [-92, 92]], FF.creme, 4); g.lineStyle(3, FF.leise ?? 0x5c4f43, 1).lineBetween(-86, 50, -44, 45).lineBetween(-84, 64, -42, 59).lineBetween(-82, 78, -50, 74); }
}
