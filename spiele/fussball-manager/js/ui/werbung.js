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

// Zeichen und Name in ein Feld der Breite b und Höhe h, Ursprung links oben, wie mit dem Pinsel aufgemalt. Lange Namen werden schmaler.
function schriftzug(c, name, motiv, b, h) {
  const g = h * 0.66, luft = g * 1.2, frei = b - h * 0.9 - luft;
  c.font = `600 ${h * 0.64}px ${SCHRIFT_ZAHL}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const lang = c.measureText(name).width, m = Math.min(1, frei / lang), x = (b - luft - lang * m) / 2;
  c.save(); c.translate(x, (h - g) / 2); c.scale(g / 256, g / 256); c.fill(motiv); c.restore();
  c.save(); c.translate(x + luft, h * 0.72); c.scale(m, 1); c.fillText(name, 0, 0); c.restore();
}

// firmen: { nord, sued } mit Firmennamen oder null. Aufruf in den Maßen des Grundbilds, vor den Zuschauern.
// Die Farbe liegt wie Lasur auf dem Bild: Die gemalten Schilder mit ihren Flecken und Rändern scheinen durch.
export function maleBanden(c, ort, firmen, grundbild, seiten = ['nord', 'sued']) {
  for (const seite of seiten) {
    const name = firmen?.[seite]; if (!name) continue;
    const { farbe, motiv } = marke(name), ton = misch(gedeckt(farbe, 0.16), 0x2a2620, 0.12), banner = BANDEN[ort].banner;
    for (const f of flaechen(ort, seite)) {
      const b = Math.hypot(...f.rechts), h = Math.hypot(...f.runter), [x, y] = f.ecke;
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      if (banner) { // Leinentuch am Geländer: hängt leicht durch, Körnung und Flecken kommen aus dem Grundbild
        c.strokeStyle = 'rgba(38,32,28,0.8)'; c.lineWidth = 0.9; c.beginPath(); for (const u of [0.02, 0.98]) { c.moveTo(x + b * u, y + 1); c.lineTo(x + b * u, y - 5); } c.stroke();
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + b / 2, y + 1.6, x + b, y); c.lineTo(x + b - 1.2, y + h - 0.6); c.quadraticCurveTo(x + b * 0.7, y + h + 1.8, x + b / 2, y + h + 0.8); c.quadraticCurveTo(x + b * 0.25, y + h + 2, x + 0.8, y + h); c.closePath();
        c.fillStyle = '#a39c86'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = 'rgba(38,32,28,0.85)'; c.stroke();
        c.save(); c.clip(); c.globalCompositeOperation = 'soft-light'; c.drawImage(grundbild, 600, 222, 300, 44, x - 2, y - 2, b + 4, h + 6);
        c.globalCompositeOperation = 'multiply'; const s = c.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(70,66,70,0.4)'); s.addColorStop(0.3, 'rgba(70,66,70,0)'); s.addColorStop(1, 'rgba(70,66,70,0.25)'); c.fillStyle = s; c.fillRect(x, y, b, h + 3);
        c.restore();
      } else umriss(c, f.form);
      c.clip(); if (seite !== 'name') c.globalCompositeOperation = 'multiply';
      c.transform(f.rechts[0] / b, f.rechts[1] / b, f.runter[0] / h, f.runter[1] / h, x, y);
      c.fillStyle = seite === 'name' ? 'rgba(232,220,192,0.78)' : css(ton, 0.92); schriftzug(c, seite === 'name' ? firmen.schild : name, motiv, b, h);
      c.restore();
    }
  }
}

// Bus und Stadionname: nach den Rängen aufrufen, weil deren Teile die Mauer neu malen
export const maleVorplatz = (c, ort, firmen) => maleBanden(c, ort, firmen, null, ['bus', 'name']);

// Trikot in Vereinsfarben, 100 Einheiten hoch, Mitte = 0/0. Ohne Firma bleibt die Brust leer.
const RUMPF = 'M-17-48C-30-45-35-41-39-37L-37-14C-33-6-32 4-33 48C-14 51 14 51 33 48C32 4 33-6 37-14L39-37C35-41 30-45 17-48C10-39-10-39-17-48Z';
const AERMEL = 'M-38-38C-47-31-53-16-56-1L-37 5L-33-12Z';
function maleTrikot(c, v, firma, px, aermelFirma) {
  const rumpf = new Path2D(RUMPF), aermel = new Path2D(AERMEL), hell = gedeckt(v.farbe1, 0.1), zwei = gedeckt(v.farbe2, 0.1);
  const teil = (p, farbe) => {
    c.fillStyle = css(farbe); c.fill(p);
    c.save(); c.clip(p);
    const g = c.createLinearGradient(-40, -30, 40, 30); g.addColorStop(0, 'rgba(255,240,210,.12)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(8,12,26,.34)'); c.fillStyle = g; c.fillRect(-60, -55, 120, 110);
    c.restore();
    c.lineWidth = 1.7; c.strokeStyle = TUSCHE; c.stroke(p);
  };
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.05; c.shadowOffsetY = px * 0.025; c.fillStyle = TUSCHE; c.fill(rumpf); c.restore();
  for (const r of [1, -1]) { c.save(); c.scale(r, 1); teil(aermel, zwei); c.restore(); }
  teil(rumpf, hell);
  c.lineWidth = 4.6; c.strokeStyle = TUSCHE; c.beginPath(); c.moveTo(-17, -47); c.quadraticCurveTo(0, -34, 17, -47); c.stroke(); // Kragen
  c.lineWidth = 3; c.strokeStyle = css(zwei); c.stroke();
  c.lineWidth = 1; c.strokeStyle = 'rgba(12,16,30,.4)'; for (const [a, b, d, e] of [[-29, 14, -22, 34], [28, 8, 21, 30], [-14, 46, -11, 36], [12, 46, 15, 34]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 2, (b + e) / 2, d, e); c.stroke(); } // Falten
  const dunkelAuf = f => [16, 8, 0].reduce((a, n, i) => a + ((f >> n) & 255) * [0.3, 0.59, 0.11][i], 0) > 150, druck = f => (dunkelAuf(f) ? 'rgba(24,26,36,.84)' : 'rgba(255,250,238,.88)');
  if (aermelFirma) for (const r of [-1, 1]) { c.save(); c.translate(r * 44.5, -15); c.rotate(r * -0.3); c.scale(11 / 256, 11 / 256); c.translate(-128, -128); c.fillStyle = druck(zwei); c.fill(marke(aermelFirma).motiv); c.restore(); }
  if (!firma) return;
  // Aufdruck direkt auf dem Stoff, hell oder dunkel je nach Trikotfarbe
  const { motiv } = marke(firma);
  c.fillStyle = druck(hell); c.save(); c.translate(-7, -15); c.scale(14 / 256, 14 / 256); c.fill(motiv); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  firma.split(' ').slice(0, 2).forEach((w, i) => { c.font = `600 ${i ? 9.5 : 7.5}px ${SCHRIFT_ZAHL}`; c.fillText(w, 0, i ? 16.5 : 7, 54); });
}
// h = Höhe in Spielpixeln, x und y = Mitte
export function trikot(s, x, y, v, firma, h = 150, aermel = null) {
  const px = Math.round(h * SCHAERFE), feld = Math.ceil(px * 1.24), key = `trikot-${v.id}-${v.farbe1}-${v.farbe2}-${firma ?? ''}-${aermel ?? ''}-${px}`;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, feld, feld), c = t.context;
    c.setTransform(px / 100, 0, 0, px / 100, feld / 2, feld / 2); maleTrikot(c, v, firma, px, aermel); t.refresh();
  }
  const o = s.add.container(x, y, [s.add.image(0, 0, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE), wappen(s, h * 0.18, -h * 0.25, v, h * 0.16)]); o.trikot = firma ?? 'leer';
  return o;
}
