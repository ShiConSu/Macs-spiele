// Porträts der Talente. Sind die gemalten Bilder (talent_0 bis talent_23) noch nicht da, zeichnet der Code einfache Platzhalter.
import { EIGENHEITEN } from '../daten/nachwuchs.js';

const HAUT = ['#e8b48c', '#c98a5e', '#f0c6a0', '#8d5a3a', '#dca57a', '#a86f48'], HAAR = ['#5a3820', '#1d1a1c', '#c98f3c', '#2b1c14', '#a4512a', '#3c3f4a'], RAND = '#14100e', G = 256;

function zeichne(c, kopf) {
  const art = EIGENHEITEN[kopf % EIGENHEITEN.length].id, haut = HAUT[kopf % 6], haar = HAAR[(kopf * 5 + (kopf >> 3)) % 6], m = G / 2;
  const form = (farbe, weg, dicke = 5) => { c.beginPath(); weg(); c.fillStyle = farbe; c.fill(); if (dicke) { c.lineWidth = dicke; c.strokeStyle = RAND; c.stroke(); } };
  const strich = (weg, farbe = RAND, dicke = 5) => { c.beginPath(); weg(); c.lineWidth = dicke; c.strokeStyle = farbe; c.lineCap = 'round'; c.stroke(); };
  const g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, '#2c4a6e'); g.addColorStop(1, '#16273f'); c.fillStyle = g; c.fillRect(0, 0, G, G);
  form('#c9ced6', () => { c.moveTo(28, G + 6); c.quadraticCurveTo(36, 196, 96, 190); c.lineTo(160, 190); c.quadraticCurveTo(220, 196, 228, G + 6); }); // Trikot
  form(haut, () => c.rect(108, 160, 40, 42));
  const breit = art === 'schnitzel' ? 66 : art === 'ausdauer' ? 47 : 55;
  if (art === 'stimmung') for (const [x, y] of [[74, 84], [92, 58], [128, 46], [164, 58], [182, 84]]) form(haar, () => c.arc(x, y, 26, 0, 7));
  else form(haar, () => c.ellipse(m, 92, breit + 7, 58, 0, Math.PI, 0));
  for (const x of [m - breit, m + breit]) form(haut, () => c.ellipse(x, 124, 10, 15, 0, 0, 7));
  form(haut, () => c.ellipse(m, 120, breit, 62, 0, 0, 7));
  if (art !== 'stimmung') form(haar, () => { c.moveTo(m - breit, 104); c.quadraticCurveTo(m - 40, 48 + kopf % 3 * 5, m, 58); c.quadraticCurveTo(m + 44, 50, m + breit, 104); c.quadraticCurveTo(m + 20 - kopf % 4 * 14, 70, m - breit, 104); });
  if (art === 'spaet' || art === 'strasse') for (const x of [-34, -10, 16, 40]) strich(() => { c.moveTo(m + x, 64); c.lineTo(m + x * 1.35 + 5, 36); }, haar, 11);
  // Gesicht
  for (const x of [m - 21, m + 21]) {
    if (art === 'stimmung') strich(() => c.arc(x, 122, 9, Math.PI, 0));
    else if (art === 'spaet') { form('#ffffff', () => c.ellipse(x, 120, 10, 5, 0, 0, 7), 3); form(RAND, () => c.arc(x, 121, 3.5, 0, 7), 0); }
    else { form('#ffffff', () => c.ellipse(x, 118, 10, 12, 0, 0, 7), 3); form(RAND, () => c.arc(x + 2, 120, 5, 0, 7), 0); }
    strich(() => { c.moveTo(x - 11, art === 'fleiss' ? (x < m ? 97 : 104) : 100); c.lineTo(x + 11, art === 'fleiss' ? (x < m ? 104 : 97) : 100); }, haar, 6);
  }
  strich(() => c.arc(m, 135, 6, 0.3, 2.8), RAND, 4);
  if (art === 'stimmung') form('#7a2a26', () => { c.arc(m, 150, 20, 0, Math.PI); c.closePath(); }); else if (art === 'spaet') form('#7a2a26', () => c.ellipse(m, 160, 8, 10, 0, 0, 7), 4); else strich(() => c.arc(m, 148, 15, 0.35, Math.PI - (art === 'strasse' ? 0.9 : 0.35)));
  // Das Erkennungszeichen der Eigenheit
  if (art === 'fleiss') form('#f4f4ee', () => c.roundRect(m - breit - 2, 80, breit * 2 + 4, 15, 6));
  if (art === 'strasse') form('#c23a30', () => { c.moveTo(m - 58, 88); c.quadraticCurveTo(m, 6, m + 58, 88); c.quadraticCurveTo(m, 66, m - 58, 88); });
  if (art === 'schule') { for (const x of [m - 22, m + 22]) strich(() => c.arc(x, 119, 18, 0, 7)); strich(() => { c.moveTo(m - 4, 118); c.lineTo(m + 4, 118); }); strich(() => { c.moveTo(m + 50, 84); c.lineTo(m + 74, 116); }, '#e0a020', 8); }
  if (art === 'ausdauer') { strich(() => { c.moveTo(104, 194); c.lineTo(m, 226); c.lineTo(152, 194); }, '#c23a30', 5); form('#e8e8e0', () => c.arc(m, 232, 14, 0, 7)); }
  if (art === 'schnitzel') { form('#d9a05a', () => c.ellipse(188, 214, 38, 15, -0.2, 0, 7)); form('#a8662c', () => c.ellipse(184, 200, 42, 12, -0.2, 0, 7)); form('#e0b070', () => c.ellipse(184, 188, 36, 14, -0.2, Math.PI - 0.2, -0.2)); }
  if (art === 'handy') { strich(() => c.arc(m, 188, 44, 0.3, Math.PI - 0.3), '#3aa0c8', 12); form('#1a2230', () => c.roundRect(188, 150, 38, 66, 7)); form('#8fd0ee', () => c.rect(194, 158, 26, 46), 0); }
}
export const talentName = kopf => 'talent_' + kopf;
export function talentTextur(sz, kopf) {
  const n = talentName(kopf);
  if (!sz.textures.exists(n)) { const t = sz.textures.createCanvas(n, G, G); zeichne(t.getContext(), kopf); t.refresh(); }
  return n;
}
// Porträt in Breite b und Höhe h, oben und unten beschnitten, wenn es flacher ist als das Bild. Ohne Kopf bleibt die Fläche leer.
export function talentBild(sz, kopf, x, y, b, h) {
  if (kopf === undefined) return [];
  const i = sz.add.image(x, y, talentTextur(sz, kopf)).setOrigin(0), s = Math.max(b / i.width, h / i.height), ob = Math.max(0, (i.height - h / s) * 0.35), li = Math.max(0, (i.width - b / s) / 2);
  i.setScale(s).setCrop(li, ob, b / s, h / s).setPosition(x - li * s, y - ob * s); i.kopf = kopf;
  return [i];
}
