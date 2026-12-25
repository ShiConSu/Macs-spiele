// Vereinswappen, gezeichnet auf eine Leinwand und je Verein und Größe gemerkt. Schildform, Muster und Motiv machen jeden Verein erkennbar.
import { MOTIV_VON, ZEICHEN_VON, MOTIVE } from '../daten/wappen.js';
import { malFeld, WAPPEN_BOGEN } from './bogen.js';
import { SCHAERFE, SCHRIFT_ZAHL } from './thema.js';

// Alle Maße in einem Feld von 100 Einheiten Höhe, Mitte = 0/0.
const FORMEN = [
  'M-40-46H40V4C40 26 22 40 0 50C-22 40-40 26-40 4Z', // klassischer Schild
  'M-46 0A46 46 0 1 1 46 0A46 46 0 1 1-46 0Z', // rund
  'M-40-40C-26-40-12-42 0-50C12-42 26-40 40-40C42-8 38 30 0 50C-38 30-42-8-40-40Z', // Spitze oben
  'M-41-46H41V10C41 34 24 48 0 48C-24 48-41 34-41 10Z', // unten rund
  'M-38-47L-30-42C-20-47-10-47 0-42C10-47 20-47 30-42L38-47L43-32C37-22 41-6 41 4C41 28 20 40 0 50C-20 40-41 28-41 4C-41-6-37-22-43-32Z', // geschwungen
  'M0-50L42-30V14L0 50L-42 14V-30Z' // Sechseck
];
const MUSTER = ['halb', 'schraeg', 'streifen', 'ringel', 'viertel', 'sparren', 'balken', 'teil', 'pfahl', 'haupt'];
const teile = h => [h >> 16, (h >> 8) & 255, h & 255];
const rgb = t => `rgb(${t.map(Math.round).join(',')})`;
const misch = (h, ziel, a) => teile(h).map((c, i) => c + (teile(ziel)[i] - c) * a);
const hell = h => { const [r, g, b] = teile(h).map(c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kontrast = (a, b) => { const [x, y] = [hell(a), hell(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const streu = (id, n) => { let h = 2166136261 ^ n; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0); };

// Bauplan eines Wappens, auch für den Test: Gleiche Baupläne darf es nicht geben.
export function bauplan(v) {
  const motiv = MOTIV_VON[v.id] ?? 'star', feld = kontrast(v.farbe1, 0xffffff) > 3 || hell(v.farbe1) < hell(v.farbe2) ? v.farbe1 : v.farbe2;
  const grund = rgbZahl(misch(feld, 0x000000, hell(feld) > 0.35 ? 0.72 : 0.28)), figur = [v.farbe2, v.farbe1, 0xffffff].find(f => kontrast(f, grund) >= 4) ?? 0xffffff;
  return { motiv, form: streu(v.id, 1) % FORMEN.length, muster: MUSTER[streu(v.id, 7) % MUSTER.length], gold: streu(v.id, 3) % 2 === 0, grund, figur, farben: [v.farbe1, v.farbe2] };
}
function rgbZahl(t) { return t.reduce((a, c) => a * 256 + Math.round(c), 0); }

function muster(c, art) {
  c.beginPath();
  if (art === 'halb') c.rect(0, -55, 55, 110);
  else if (art === 'schraeg') { c.moveTo(-55, 12); c.lineTo(55, -44); c.lineTo(55, -12); c.lineTo(-55, 44); }
  else if (art === 'streifen') for (let x = -47; x < 55; x += 27) c.rect(x, -55, 13.5, 110);
  else if (art === 'ringel') for (let y = -44; y < 55; y += 25) c.rect(-55, y, 110, 12.5);
  else if (art === 'viertel') { c.rect(0, -55, 55, 55); c.rect(-55, 0, 55, 55); }
  else if (art === 'sparren') { c.moveTo(-55, 30); c.lineTo(0, -22); c.lineTo(55, 30); c.lineTo(55, 60); c.lineTo(0, 8); c.lineTo(-55, 60); }
  else if (art === 'balken') c.rect(-55, -17, 110, 34);
  else if (art === 'teil') { c.moveTo(-55, 55); c.lineTo(55, -55); c.lineTo(55, 55); }
  else if (art === 'pfahl') c.rect(-19, -55, 38, 110);
  else { c.rect(-55, -55, 110, 30); c.rect(-55, 30, 110, 30); }
  c.closePath(); c.fill();
}

// Einfaches Zeichen im Medaillon: für kleine Wappen und solange die Bilder noch laden
function medaillon(c, p, px, klein, metall, verlauf) {
  const r = klein ? 29 : 25.5, my = px / SCHAERFE >= 80 ? -9 : -2;
  c.save(); c.translate(0, my);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = px * 0.04; c.fillStyle = '#0a1220'; c.fill(); c.restore();
  const g = c.createRadialGradient(-8, -10, 2, 0, 0, r); g.addColorStop(0, rgb(misch(p.grund, 0xffffff, 0.2))); g.addColorStop(1, rgb(misch(p.grund, 0x000000, 0.18)));
  c.fillStyle = g; c.fill(); c.lineWidth = klein ? 3 : 2.6; c.strokeStyle = verlauf(-r, r, ...metall); c.stroke();
  const s = r * 1.42 / 256 * (klein ? 1.08 : 1); c.scale(s, s); c.translate(-128, -128);
  if (!klein) { c.save(); c.translate(0, 7); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(new Path2D(MOTIVE[ZEICHEN_VON[p.motiv]])); c.restore(); }
  c.fillStyle = rgb(teile(p.figur)); c.fill(new Path2D(MOTIVE[ZEICHEN_VON[p.motiv]]));
  c.restore();
}

function zeichne(c, v, px, schrift, bogen) {
  const p = v ? bauplan(v) : null, umriss = new Path2D(FORMEN[p?.form ?? 0]), klein = px / SCHAERFE < 48;
  const verlauf = (y0, y1, ...farben) => { const g = c.createLinearGradient(-20, y0, 20, y1); farben.forEach((f, i) => g.addColorStop(i / (farben.length - 1), f)); return g; };
  c.lineJoin = 'round';
  // Schatten und dunkler Außenrand
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = px * 0.06; c.shadowOffsetY = px * 0.03; c.fillStyle = '#0a1220'; c.fill(umriss); c.restore();
  c.save(); c.clip(umriss);
  const [f1, f2] = p?.farben ?? [0x33435c, 0x33435c];
  c.fillStyle = verlauf(-50, 50, rgb(misch(f1, 0xffffff, 0.14)), rgb(teile(f1)), rgb(misch(f1, 0x000000, 0.28))); c.fillRect(-55, -55, 110, 110);
  if (p) { c.fillStyle = verlauf(-50, 50, rgb(misch(f2, 0xffffff, 0.14)), rgb(teile(f2)), rgb(misch(f2, 0x000000, 0.22))); muster(c, p.muster); }
  // Glanz oben, Tiefe unten
  c.fillStyle = verlauf(-50, 10, 'rgba(255,255,255,.26)', 'rgba(255,255,255,0)'); c.beginPath(); c.ellipse(-12, -48, 62, 44, -0.2, 0, 7); c.fill();
  c.restore();
  // Metallrand: außen dunkel, darauf Gold oder Silber
  const metall = p?.gold ? ['#fff3c4', '#d9a53a', '#8f641b', '#f0cd74'] : ['#ffffff', '#b9c6d8', '#6d7d94', '#e3ebf5'];
  c.lineWidth = klein ? 8 : 7; c.strokeStyle = '#0a1220'; c.stroke(umriss);
  c.lineWidth = klein ? 4.5 : 4; c.strokeStyle = verlauf(-50, 50, ...metall); c.stroke(umriss);
  if (!p) { c.fillStyle = '#c9d6ea'; c.font = `800 56px ${schrift}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0); return; }
  const band = px / SCHAERFE >= 80;
  if (bogen) { // gemaltes Motiv mit hellem Rand, direkt auf den Vereinsfarben
    const g = band ? 62 : 68;
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = px * 0.04; c.shadowOffsetY = px * 0.02;
    malFeld(c, bogen, Object.keys(ZEICHEN_VON).indexOf(p.motiv), 0, band ? -11 : -3, g); c.restore();
  } else medaillon(c, p, px, klein, metall, verlauf);
  if (!band) return;
  // Spruchband mit dem Kürzel
  const y = 27, d = 8.5;
  c.fillStyle = '#7f8da3'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 32, y - d + 5); c.lineTo(k * 50, y - d + 5); c.lineTo(k * 45, y + 4); c.lineTo(k * 50, y + d + 5); c.lineTo(k * 32, y + d + 5); c.closePath(); c.fill(); }
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.03; c.shadowOffsetY = px * 0.012; c.fillStyle = verlauf(y - d, y + d, '#ffffff', '#d3dcea'); c.beginPath(); c.roundRect(-39, y - d, 78, d * 2, 2); c.fill(); c.restore();
  c.fillStyle = '#0f1a2c'; c.font = `800 16px ${schrift}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.letterSpacing = '1.5px'; c.fillText(v.kurz, 0.75, y + 5.6);
}

// Wappen in der Höhe g (Spielpixel) um x/y. v = null zeichnet ein leeres Schild.
export function wappen(s, x, y, v, g = 64) {
  const px = Math.round(g * SCHAERFE), feld = Math.ceil(px * 1.24), bogen = v && g >= 36 && s.textures.exists(WAPPEN_BOGEN) ? s.textures.get(WAPPEN_BOGEN).getSourceImage() : null, key = `wappen-${v?.id ?? 'leer'}-${px}${bogen ? '-bild' : ''}`;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, feld, feld), c = t.context;
    c.setTransform(px / 104, 0, 0, px / 104, feld / 2, feld / 2); zeichne(c, v, px, SCHRIFT_ZAHL, bogen); t.refresh();
  }
  return s.add.container(x, y, [s.add.image(0, 0, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE)]);
}
