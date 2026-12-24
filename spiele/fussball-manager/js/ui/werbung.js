// Sponsoren im Bild: Banden und Banner im gemalten Stadion, dazu das Trikot mit dem Hauptsponsor.
import { FIRMEN, FIRMENZEICHEN } from '../daten/sponsoren.js';
import { brancheVon } from '../kern/sponsoren.js';
import { BANDEN, flaechen } from '../daten/banden.js';
import { SCHAERFE, SCHRIFT_ZAHL } from './thema.js';
import { gedeckt, css, misch } from './zuschauer.js';
import { wappen } from './wappen.js';

const TUSCHE = '#1a1a20';
const marke = name => { const [, farbe, zeichen] = FIRMEN[brancheVon(name)] ?? ['', '#5b6d8b', 'umbrella']; return { farbe: parseInt(farbe.slice(1), 16), motiv: new Path2D(FIRMENZEICHEN[zeichen]) }; };
const umriss = (c, punkte) => { c.beginPath(); punkte.forEach(p => c.lineTo(...p)); c.closePath(); };

// Zeichen und Name in ein Feld der Breite b und Höhe h, Ursprung links oben. Lange Namen werden schmaler.
function schriftzug(c, name, motiv, b, h, farbe) {
  const g = h * 0.8, rand = h * 0.35, frei = b - 2 * rand - g * 1.25;
  c.font = `700 ${h * 0.78}px ${SCHRIFT_ZAHL}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = farbe;
  const lang = c.measureText(name).width, m = Math.min(1, frei / lang), x = (b - g * 1.25 - lang * m) / 2;
  c.save(); c.translate(x, (h - g) / 2); c.scale(g / 256, g / 256); c.fill(motiv); c.restore();
  c.save(); c.translate(x + g * 1.25, h * 0.77); c.scale(m, 1); c.fillText(name, 0, 0); c.restore();
}

// firmen: { nord, sued } mit Firmennamen oder null. Aufruf in den Maßen des Grundbilds, vor den Zuschauern.
export function maleBanden(c, ort, firmen) {
  for (const seite of ['nord', 'sued']) {
    const name = firmen?.[seite]; if (!name) continue;
    const { farbe, motiv } = marke(name), ton = gedeckt(farbe, 0.12), banner = BANDEN[ort].banner;
    for (const f of flaechen(ort, seite)) {
      const b = Math.hypot(...f.rechts), h = Math.hypot(...f.runter);
      c.save(); c.lineJoin = 'round';
      if (banner) { // Tuch: unten leicht gewellt, mit Schnüren am Geländer
        const [x, y] = f.ecke;
        c.strokeStyle = TUSCHE; c.lineWidth = 1.2; c.beginPath(); for (const u of [0.02, 0.34, 0.66, 0.98]) { c.moveTo(x + b * u, y + 1); c.lineTo(x + b * u, y - 5); } c.stroke();
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y); c.lineTo(x + b - 1, y + h);
        for (let i = 4; i > 0; i--) c.quadraticCurveTo(x + b * (i - 0.5) / 4, y + h + (i % 2 ? 2 : -1.4), x + b * (i - 1) / 4 + (i === 1 ? 1 : 0), y + h);
        c.closePath();
      } else { umriss(c, f.form); if (f.loch) { f.loch.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); } }
      c.fillStyle = css(ton); c.fill('evenodd');
      if (banner) { c.lineWidth = 1.5; c.strokeStyle = TUSCHE; c.stroke(); }
      c.clip('evenodd');
      c.transform(f.rechts[0] / b, f.rechts[1] / b, f.runter[0] / h, f.runter[1] / h, ...f.ecke);
      const licht = c.createLinearGradient(0, 0, 0, h); licht.addColorStop(0, 'rgba(255,240,205,0.2)'); licht.addColorStop(0.5, 'rgba(255,240,205,0)'); licht.addColorStop(1, 'rgba(12,16,30,0.26)');
      c.fillStyle = licht; c.fillRect(-b, 0, 3 * b, h);
      if (banner) { c.fillStyle = 'rgba(12,16,30,0.1)'; for (const u of [0.17, 0.5, 0.83]) c.fillRect(b * u, 0, b * 0.05, h * 1.2); } // Falten
      schriftzug(c, name, motiv, b, h, '#f6f0e2');
      c.restore();
    }
  }
}

// Trikot in Vereinsfarben, 100 Einheiten hoch, Mitte = 0/0. Ohne Firma bleibt die Brust leer.
const RUMPF = 'M-17-48C-30-45-35-41-39-37L-37-14C-33-6-32 4-33 48C-14 51 14 51 33 48C32 4 33-6 37-14L39-37C35-41 30-45 17-48C10-39-10-39-17-48Z';
const AERMEL = 'M-38-38C-47-31-53-16-56-1L-37 5L-33-12Z';
function maleTrikot(c, v, firma, px) {
  const rumpf = new Path2D(RUMPF), aermel = new Path2D(AERMEL), hell = v.farbe1, zwei = v.farbe2;
  const teil = (p, farbe) => {
    c.fillStyle = css(farbe); c.fill(p);
    c.save(); c.clip(p);
    const g = c.createLinearGradient(-40, -30, 40, 30); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(8,12,26,.34)'); c.fillStyle = g; c.fillRect(-60, -55, 120, 110);
    c.restore();
    c.lineWidth = 2.4; c.strokeStyle = TUSCHE; c.stroke(p);
  };
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.05; c.shadowOffsetY = px * 0.025; c.fillStyle = TUSCHE; c.fill(rumpf); c.restore();
  for (const r of [1, -1]) { c.save(); c.scale(r, 1); teil(aermel, zwei); c.restore(); }
  teil(rumpf, hell);
  c.lineWidth = 5.5; c.strokeStyle = TUSCHE; c.beginPath(); c.moveTo(-17, -47); c.quadraticCurveTo(0, -34, 17, -47); c.stroke(); // Kragen
  c.lineWidth = 3; c.strokeStyle = css(zwei); c.stroke();
  c.lineWidth = 1; c.strokeStyle = 'rgba(12,16,30,.4)'; for (const [a, b, d, e] of [[-29, 14, -22, 34], [28, 8, 21, 30], [-14, 46, -11, 36], [12, 46, 15, 34]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 2, (b + e) / 2, d, e); c.stroke(); } // Falten
  if (!firma) return;
  const { farbe, motiv } = marke(firma), dunkel = misch(farbe, 0x0a1220, 0.12), worte = firma.split(' ');
  c.fillStyle = css(dunkel); c.beginPath(); c.roundRect(-29, -14, 58, 34, 3); c.fill(); // Aufdruck
  c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  c.fillStyle = '#fff'; c.save(); c.translate(-7.5, -12.5); c.scale(15 / 256, 15 / 256); c.fill(motiv); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  worte.slice(0, 2).forEach((w, i) => { c.font = `700 ${i ? 8.5 : 7}px ${SCHRIFT_ZAHL}`; c.fillText(w, 0, i ? 17 : 9, 54); });
}
// h = Höhe in Spielpixeln, x und y = Mitte
export function trikot(s, x, y, v, firma, h = 150) {
  const px = Math.round(h * SCHAERFE), feld = Math.ceil(px * 1.24), key = `trikot-${v.id}-${v.farbe1}-${v.farbe2}-${firma ?? ''}-${px}`;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, feld, feld), c = t.context;
    c.setTransform(px / 100, 0, 0, px / 100, feld / 2, feld / 2); maleTrikot(c, v, firma, px); t.refresh();
  }
  const o = s.add.container(x, y, [s.add.image(0, 0, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE), wappen(s, h * 0.18, -h * 0.25, v, h * 0.16)]); o.trikot = firma ?? 'leer';
  return o;
}
