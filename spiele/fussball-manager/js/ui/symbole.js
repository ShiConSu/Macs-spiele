// Plastische Spielsymbole (Ball, Karten, Wechselpfeile, Pfeife …), gezeichnet auf eine Leinwand und je Größe gemerkt.
// Licht kommt wie bei den Wappen von links oben, Schatten fällt nach unten.
import { SYMBOLPFADE } from '../daten/symbole.js';
import { SCHAERFE } from './thema.js';

const FARBEN = { // hell, mittel, dunkel
  gelb: ['#ffe58a', '#ffc62e', '#c98a06'], rot: ['#ff8a80', '#dc3a42', '#8f1820'], gruen: ['#b4f7c6', '#4fce78', '#1f7f43'],
  silber: ['#ffffff', '#c6d2e4', '#8494ad'], blau: ['#a5e4ff', '#3ec5ff', '#1476a8'], sand: ['#ffe3c2', '#eab583', '#a9713f'], leise: ['#c3d0e4', '#8fa3c2', '#5b6d8b']
};
const FARBE_VON = { ecke: 'rot', parade: 'blau', chance: 'silber', foul: 'silber', konferenz: 'leise', uhr: 'gelb', taktik: 'blau', verletzt: 'sand', publikum: 'leise', kabine: 'gelb', derby: 'rot' };
const verlauf = (c, y0, y1, f) => { const g = c.createLinearGradient(-20, y0, 20, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const schatten = (c, px) => { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = px * 0.08; c.shadowOffsetY = px * 0.05; };

// Fußball: zwölf Fünfecke und die Nähte dazwischen auf einer gedrehten Kugel (Ikosaeder mit gekappten Ecken).
function ball(c, px) {
  const p = (1 + Math.sqrt(5)) / 2, n = Math.hypot(1, p), R = 44, ecken = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) ecken.push([0, a, b], [a, b, 0], [b, 0, a]);
  const dreh = ([x, y, z]) => { const a = 0.42, b = 0.3; [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; [x, z] = [x * Math.cos(b) + z * Math.sin(b), z * Math.cos(b) - x * Math.sin(b)]; return [x / n, y / n, z / n]; };
  const E = ecken.map(dreh), punkt = (a, b, t) => { const q = a.map((x, i) => x + (b[i] - x) * t), l = Math.hypot(...q); return q.map(x => x / l * R); };
  const nachbarn = i => E.map((_, j) => j).filter(j => j !== i && Math.hypot(...E[i].map((x, k) => x - E[j][k])) < 1.1);
  c.save(); schatten(c, px); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); c.lineJoin = 'round'; c.strokeStyle = '#1a2436'; c.fillStyle = '#1a2436';
  E.forEach((e, i) => {
    const nb = nachbarn(i);
    c.lineWidth = 3.6;
    for (const j of nb) if (j > i) { const a = punkt(e, E[j], 0.36), m = punkt(e, E[j], 0.5), b = punkt(e, E[j], 0.64); if (m[2] > 0) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke(); } }
    if (e[2] < -0.15) return;
    const u = E[nb[0]].map((x, k) => x - e[k]), v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
    const winkel = j => { const w = E[j].map((x, k) => x - e[k]); return Math.atan2(w.reduce((s, x, k) => s + x * v[k], 0), w.reduce((s, x, k) => s + x * u[k], 0)); };
    const f = nb.sort((a, b) => winkel(a) - winkel(b)).map(j => punkt(e, E[j], 0.36));
    c.beginPath(); f.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.lineWidth = 2; c.stroke();
  });
  // Kugelschatten und Glanzpunkt
  let g = c.createRadialGradient(-14, -18, 8, 0, 0, R); g.addColorStop(0, 'rgba(20,32,54,0)'); g.addColorStop(0.62, 'rgba(20,32,54,.1)'); g.addColorStop(1, 'rgba(20,32,54,.62)');
  c.fillStyle = g; c.fillRect(-50, -50, 100, 100);
  g = c.createRadialGradient(-17, -21, 0, -17, -21, 17); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-50, -50, 100, 100);
  c.restore(); c.lineWidth = 2; c.strokeStyle = '#0a1220'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke();
}
// Körper mit dunkler Unterkante (Dicke), Verlauf und heller Oberkante
function koerper(c, px, pfad, f, dicke, glanz = 2.5) {
  c.save(); schatten(c, px); c.translate(0, dicke); c.fillStyle = f[2]; c.fill(pfad); c.restore();
  c.fillStyle = verlauf(c, -45, 45, f); c.fill(pfad);
  c.save(); c.clip(pfad); c.lineWidth = glanz * 2; c.strokeStyle = 'rgba(255,255,255,.5)'; c.translate(glanz * 0.4, glanz * 0.7); c.stroke(pfad); c.restore();
}
function spielkarte(c, px, f, x = 0, w = 10) {
  c.save(); c.translate(x, 0); c.rotate(w * Math.PI / 180);
  const p = new Path2D(); p.roundRect(-27, -40, 54, 76, 8); koerper(c, px, p, f, 5);
  c.clip(p); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-40, -45); c.lineTo(20, -45); c.lineTo(-22, 45); c.lineTo(-40, 45); c.fill(); // schräger Lichtstreifen
  c.restore();
}
function pfeil(c, px, x, hoch, f) {
  const p = new Path2D(hoch ? 'M0-38L23-8H10V34Q10 38 6 38H-6Q-10 38-10 34V-8H-23Z' : 'M0 38L-23 8H-10V-34Q-10-38-6-38H6Q10-38 10-34V8H23Z');
  c.save(); c.translate(x, hoch ? -5 : 4); koerper(c, px, p, f, 4); c.restore();
}
// Trillerpfeife: runder Bauch, Mundstück, Luftloch und Öse
function pfeife(c, px) {
  const p = new Path2D('M-46-24H40Q45-24 45-19V-6Q45-2 41-1L16 4A28 28 0 1 1-37 0L-46-8Z');
  koerper(c, px, p, FARBEN.silber, 5);
  c.fillStyle = '#1a2436'; c.beginPath(); c.roundRect(6, -24, 14, 13, 2); c.fill();
  const g = c.createRadialGradient(-14, 6, 2, -11, 11, 15); g.addColorStop(0, '#5b6d8b'); g.addColorStop(1, '#1a2436'); c.fillStyle = g; c.beginPath(); c.arc(-11, 11, 13, 0, 7); c.fill();
  c.fillStyle = verlauf(c, 2, 20, FARBEN.gelb); c.beginPath(); c.arc(-8, 13, 6.5, 0, 7); c.fill();
}

// Trikot: Zeichen für „steht in der Startelf“
function trikot(c, px) {
  const p = new Path2D('M-16-40L-44-28L-54 0L-35 7L-32 42H32L35 7L54 0L44-28L16-40Q0-24-16-40Z');
  koerper(c, px, p, FARBEN.gruen, 4);
  c.lineWidth = 5; c.strokeStyle = 'rgba(10,40,20,.55)'; c.beginPath(); c.moveTo(-16, -40); c.quadraticCurveTo(0, -24, 16, -40); c.stroke(); // Kragen
}
// Herz: Zeichen für Eigengewächse
function herz(c, px) { koerper(c, px, new Path2D('M0 40C-20 24-44 6-44-14A23 23 0 0 1 0-24A23 23 0 0 1 44-14C44 6 20 24 0 40Z'), FARBEN.rot, 4); }
function zeichne(c, art, px) {
  c.lineJoin = 'round';
  if (art === 'ball') ball(c, px);
  else if (art === 'gelb' || art === 'rot') spielkarte(c, px, FARBEN[art]);
  else if (art === 'gelbrot') { spielkarte(c, px, FARBEN.gelb, -14, -8); spielkarte(c, px, FARBEN.rot, 14, 10); }
  else if (art === 'wechsel') { pfeil(c, px, -22, true, FARBEN.gruen); pfeil(c, px, 22, false, FARBEN.rot); }
  else if (art === 'pfiff') pfeife(c, px);
  else if (art === 'trikot') trikot(c, px);
  else if (art === 'herz') herz(c, px);
  else { const p = new Path2D(), m = new DOMMatrix().scale(0.42).translate(-128, -128); p.addPath(new Path2D(SYMBOLPFADE[art]), m); koerper(c, px, p, FARBEN[FARBE_VON[art] ?? 'silber'], 4, 2); }
}
export const SYMBOLE = ['ball', 'gelb', 'rot', 'gelbrot', 'wechsel', 'pfiff', 'trikot', 'herz', ...Object.keys(SYMBOLPFADE)];

// Bild eines Symbols, g = Höhe in Spielpixeln
export function spielsymbol(s, x, y, art, g = 32) {
  const px = Math.round(g * SCHAERFE), feld = Math.ceil(px * 1.24), key = `symbol-${art}-${px}`;
  if (!s.textures.exists(key)) { const t = s.textures.createCanvas(key, feld, feld), c = t.context; c.setTransform(px / 100, 0, 0, px / 100, feld / 2, feld / 2); zeichne(c, art, px); t.refresh(); }
  return s.add.image(x, y, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE);
}
// Leicht gewölbte Kachel in einer Farbe, z. B. für S/U/N und Aufgaben
export function kachel(s, x, y, g, farbe, radius = g * 0.24) {
  const px = Math.round(g * SCHAERFE), feld = px + Math.ceil(px * 0.2), key = `kachel-${farbe}-${px}`;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, feld, feld), c = t.context, k = px / g, h = '#' + farbe.toString(16).padStart(6, '0'), p = new Path2D(); p.roundRect(-g / 2, -g / 2, g, g - 2, radius);
    c.setTransform(k, 0, 0, k, feld / 2, feld / 2);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.07; c.shadowOffsetY = px * 0.03; c.translate(0, 2); c.fillStyle = h; c.fill(p); c.restore();
    c.save(); c.translate(0, 2); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(p); c.restore();
    c.fillStyle = h; c.fill(p); const v = c.createLinearGradient(0, -g / 2, 0, g / 2); v.addColorStop(0, 'rgba(255,255,255,.42)'); v.addColorStop(0.5, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(0,0,0,.16)'); c.fillStyle = v; c.fill(p);
    t.refresh();
  }
  return s.add.image(x, y, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE);
}
