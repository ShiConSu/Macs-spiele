// Der eigene Trainer im Bild (geladen in szenen/Laden.js). Zwei Fassungen je Figur:
// trainer_ID = ganzes Feld mit gemaltem Hintergrund, trainer_ID_frei = Büste ohne Hintergrund, die in anderen Bildern stehen kann.
import { F, SCHAERFE } from './thema.js';
import { spielsymbol } from './symbole.js';
import { trainerTyp } from '../kern/trainer.js';

export const trainerTextur = id => 'trainer_' + id;
export const buestenTextur = (id, laune = '') => `trainer_${id}_frei${laune && '_' + laune}`; // laune: '', 'jubel' oder 'aerger'
const hex = f => '#' + f.toString(16).padStart(6, '0');
// Einmal gezeichnete Fläche als Bild, x/y = links oben. male(c, b, h) rechnet in Spielpixeln.
function gemalt(s, name, x, y, b, h, male) {
  if (!s.textures.exists(name)) {
    const t = s.textures.createCanvas(name, Math.round(b * SCHAERFE), Math.round(h * SCHAERFE)), c = t.getContext();
    c.scale(SCHAERFE, SCHAERFE); c.imageSmoothingQuality = 'high'; male(c, b, h); t.refresh();
  }
  return s.add.image(x, y, name).setOrigin(0).setDisplaySize(b, h);
}
const quelle = (s, name) => (s.textures.exists(name) ? s.textures.get(name).getSourceImage() : null);
// Fehlt das Bild, steht dort die Farbe des Typs mit seinem Symbol
const ersatz = (s, t, x, y, g) => spielsymbol(s, x, y, t.symbol, g);

// Sammelkarte: Figur bis an den Rand, runde Ecken, unten ein dunkler Verlauf für den Namen
export function trainerKarte(s, id, x, y, b, h, { r = 10, verlauf = true } = {}) {
  const t = trainerTyp(id), q = quelle(s, trainerTextur(id));
  const o = [gemalt(s, `trainerkarte-${id}-${b}-${h}-${verlauf}-${!!q}`, x, y, b, h, c => {
    c.beginPath(); c.roundRect(0, 0, b, h, r); c.clip(); c.fillStyle = hex(t.farbe); c.fillRect(0, 0, b, h);
    if (q) { const m = b / q.width; c.drawImage(q, 0, 45, q.width, h / m, 0, 0, b, h); }
    if (!verlauf) return;
    const v = c.createLinearGradient(0, h - 80, 0, h); v.addColorStop(0, 'rgba(7,12,21,0)'); v.addColorStop(0.55, 'rgba(7,12,21,.82)'); v.addColorStop(1, 'rgba(7,12,21,.95)'); c.fillStyle = v; c.fillRect(0, h - 80, b, 80);
  })];
  return q ? o : [...o, ersatz(s, t, x + b / 2, y + h / 2, b * 0.5)];
}
// Rundes Abzeichen mit dem Gesicht, x/y = Mitte. alt = vergilbt mit Goldrand (Urkunde), dann hochoval.
export function trainerMedaillon(s, id, x, y, d, { alt = false } = {}) {
  const t = trainerTyp(id), q = quelle(s, trainerTextur(id)), h = alt ? d * 1.2 : d, rand = alt ? 4 : 2;
  const o = [gemalt(s, `trainermedaillon-${id}-${d}-${alt}-${!!q}`, x - d / 2, y - h / 2, d, h, c => {
    const oval = w => { c.beginPath(); c.ellipse(d / 2, h / 2, d / 2 - w, h / 2 - w, 0, 0, 2 * Math.PI); };
    oval(0); c.fillStyle = alt ? '#b98a2f' : '#eef3ff'; c.fill(); if (alt) { oval(1.5); c.strokeStyle = '#e9c877'; c.lineWidth = 1; c.stroke(); }
    oval(rand); c.clip(); c.fillStyle = hex(t.farbe); c.fillRect(0, 0, d, h);
    if (q) { const qb = 410, qh = qb * h / d; c.drawImage(q, (q.width - qb) / 2, 70, qb, qh, 0, 0, d, h); }
    if (alt) { c.globalCompositeOperation = 'color'; c.globalAlpha = 0.6; c.fillStyle = '#8a6a3a'; c.fillRect(0, 0, d, h); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f6ecd2'; c.fillRect(0, 0, d, h); }
  })];
  return q ? o : [...o, ersatz(s, t, x, y, d * 0.5)];
}
// Freigestellte Büste, steht mit der Unterkante auf y. x = Mitte, b = Breite, hoch = größte Höhe, laune = Jubel oder Ärger.
export function trainerBueste(s, id, x, y, b, hoch = Infinity, laune = '') {
  if (laune && !quelle(s, buestenTextur(id, laune))) laune = ''; // Bild fehlt: das normale Gesicht
  const q = quelle(s, buestenTextur(id, laune));
  if (!q) { const t = trainerTyp(id); return [s.add.circle(x, y - b / 2, b * 0.4, t.farbe), ersatz(s, t, x, y - b / 2, b * 0.4)]; }
  const h = Math.round(Math.min(hoch, b * q.height / q.width)), w = Math.round(h * q.width / q.height);
  return [gemalt(s, `trainerbueste-${id}-${laune}-${w}`, x, y, w, h, c => c.drawImage(q, 0, 0, w, h)).setOrigin(0.5, 1)];
}
// Bühne in der Farbe des Typs mit Scheinwerferlicht, darauf die Büste. Ist die Büste höher als die Bühne, ragt der Kopf oben heraus.
export function trainerBuehne(s, id, x, y, b, h, breite, r = 12) {
  const t = trainerTyp(id);
  return [gemalt(s, `trainerbuehne-${id}-${b}-${h}`, x, y, b, h, c => {
    c.beginPath(); c.roundRect(0, 0, b, h, [r, r, 0, 0]); c.clip(); c.fillStyle = hex(t.farbe); c.fillRect(0, 0, b, h);
    const l = c.createRadialGradient(b / 2, h * 0.45, 0, b / 2, h * 0.45, b * 0.62); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.fillRect(0, 0, b, h);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -2; i < 9; i += 2) { const u = b / 7; c.beginPath(); c.moveTo(i * u, h); c.lineTo((i + 1) * u, h); c.lineTo((i + 3) * u, 0); c.lineTo((i + 2) * u, 0); c.fill(); }
    const v = c.createLinearGradient(0, h * 0.5, 0, h); v.addColorStop(0, 'rgba(7,12,21,0)'); v.addColorStop(1, 'rgba(7,12,21,.55)'); c.fillStyle = v; c.fillRect(0, 0, b, h);
  }), ...trainerBueste(s, id, x + b / 2, y + h, breite)];
}
// Comic-Sprechblase, Unterkante bei u. zeiger = x-Richtung zum Sprecher (1 = rechts, -1 = links)
export function sprechblase(s, x, u, b, h, zeiger = 1) {
  const g = s.add.graphics(), kante = zeiger > 0 ? x + b : x, m = u - h * 0.45;
  g.fillStyle(0x070c15, 1).fillRoundedRect(x - 2, u - h - 2, b + 4, h + 4, 14).fillTriangle(kante - zeiger * 2, m - 11, kante - zeiger * 2, m + 11, kante + zeiger * 21, m - 13);
  return g.fillStyle(F.weiss, 1).fillRoundedRect(x, u - h, b, h, 12).fillTriangle(kante - zeiger * 3, m - 8, kante - zeiger * 3, m + 8, kante + zeiger * 16, m - 11);
}
