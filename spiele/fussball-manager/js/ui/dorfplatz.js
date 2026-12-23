// Zeichnet den Dorfplatz als Comic: Grundbild, gebaute Teile, Zuschauer, Flutlichtschein, Baustelle.
// Alles in den Maßen des Grundbilds (1440 × 810), einmal als Textur. Das Stadion nach dem Umzug: ui/stadionort.js, die Arena: ui/arenaort.js.
import { SCHAERFE } from './thema.js';
import { BILD_B, BILD_H, STADION_BILDER, teileFuer, lage, bauplatz, BAUPLATZ } from '../daten/stadionbild.js';

export const zz = i => { const t = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return t - Math.floor(t); }; // fester Zufall, Bild bleibt gleich
const rgb = n => [n >> 16, (n >> 8) & 255, n & 255];
const css = n => `rgb(${rgb(n).join(',')})`;
const misch = (a, b, t) => { const p = rgb(a), q = rgb(b); return p.reduce((s, w, i) => s * 256 + Math.round(w + (q[i] - w) * t), 0); };
export const zwischen = (a, b, t) => a + (b - a) * t;
const TUSCHE = '#12161d';
export const bildName = n => 'stadion_' + n;
export const dorfplatzGeladen = s => STADION_BILDER.every(n => s.textures.exists(bildName(n)));

// Grau gezeichnete Sitze in der Vereinsfarbe
export function gefaerbt(bild, farbe) {
  const k = document.createElement('canvas'); k.width = bild.width; k.height = bild.height;
  const c = k.getContext('2d'), dunkel = Math.max(...rgb(farbe)) < 110;
  c.drawImage(bild, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = css(misch(farbe, 0xffffff, dunkel ? 0.3 : 0.12)); c.fillRect(0, 0, k.width, k.height);
  c.globalCompositeOperation = 'destination-in'; c.drawImage(bild, 0, 0);
  return k;
}

// Eine Figur mit Tuscherand. x/y: Füße oder Sitzfläche, s: Größe (1 = hinten am Spielfeld)
export function mensch(c, x, y, s, nr, f, { sitzt = false, vonHinten = false } = {}) {
  const jacken = [f[0], f[0], f[0], f[1], 0x5b6b84, 0x8a4a3c, 0x37506f, 0xa9a08c, 0x3a4150, 0x6d7a5a], haut = [0xe6bd98, 0xd9a981, 0xb98058, 0x855a40], haare = [0x2b221c, 0x5a3d26, 0x8a6a3c, 0x77777a, 0x1d1d22];
  const w = 9 * s, h = (sitzt ? 9 : 17) * s, k = 3.7 * s, ko = y - h - k * 0.7, jacke = css(misch(jacken[Math.floor(zz(nr) * jacken.length)], 0x1a2436, 0.22));
  c.lineWidth = 0.9 * s; c.strokeStyle = TUSCHE; c.lineJoin = 'round';
  if (!sitzt) { c.fillStyle = '#2a303c'; c.beginPath(); c.rect(x - w * 0.36, y - h * 0.45, w * 0.72, h * 0.45); c.fill(); c.stroke(); }
  if (zz(nr + 41) > 0.86) for (const r of [-1, 1]) { c.beginPath(); c.moveTo(x + r * w * 0.4, y - h * 0.8); c.lineTo(x + r * w * 0.85, ko - k * 0.9); c.lineWidth = 3 * s; c.strokeStyle = TUSCHE; c.stroke(); c.lineWidth = 1.7 * s; c.strokeStyle = jacke; c.stroke(); } // jubelt
  c.lineWidth = 0.9 * s; c.strokeStyle = TUSCHE;
  c.fillStyle = jacke; c.beginPath(); c.roundRect(x - w / 2, y - h, w, sitzt ? h : h * 0.62, w * 0.3); c.fill(); c.stroke();
  const haar = css(misch(haare[Math.floor(zz(nr + 9) * haare.length)], 0x1a2436, 0.15));
  c.fillStyle = vonHinten ? haar : css(misch(haut[Math.floor(zz(nr + 77) * haut.length)], 0x1a2436, 0.14)); c.beginPath(); c.arc(x, ko, k, 0, 7); c.fill(); c.stroke();
  if (!vonHinten) { c.fillStyle = haar; c.beginPath(); c.arc(x, ko, k, Math.PI * 1.02, Math.PI * 1.98); c.fill(); }
  if (zz(nr + 23) > 0.62) { c.fillStyle = css(misch(f[zz(nr + 24) > 0.5 ? 0 : 1], 0x1a2436, 0.1)); c.beginPath(); c.roundRect(x - w * 0.42, y - h - 0.8 * s, w * 0.84, 2.4 * s, s); c.fill(); c.stroke(); } // Schal
}

// Sitzplätze: Reihen von oben nach unten als Höhe, linker Block von/bis, rechter Block von/bis (Bildmitte 720)
const SITZREIHEN = {
  tribuene: { y: [205.5, 220, 233.5, 248, 264], oben: [609, 712, 728, 831], fehlt: ['2-5', '2-6', '3-4', '3-5', '3-6'] },
  tribuene2: { y: [132.5, 144.5, 156.5, 169, 181.5, 194, 207, 220.5, 235, 249, 265], oben: [630, 713, 727, 811], fehlt: [] }
};
function sitzende(c, art, voll, f) {
  const r = SITZREIHEN[art], unten = [593, 711, 729, 847], n = r.y.length;
  r.y.forEach((y, i) => {
    const t = i / (n - 1), k = r.oben.map((x, j) => zwischen(x, unten[j], t)), s = zwischen(art === 'tribuene2' ? 0.8 : 0.92, 1.06, t);
    c.save(); if (i === n - 1) { c.beginPath(); c.rect(0, 0, BILD_B, 257); c.clip(); } // vorn verdeckt das Geländer die Beine
    for (let p = 0; p < 16; p++) {
      const j = p % 8, nr = 5000 + i * 40 + p; if (zz(nr * 1.7) >= voll || (p < 8 && r.fehlt.includes(`${i}-${j}`))) continue;
      const [a, b] = p < 8 ? [k[0], k[1]] : [k[2], k[3]];
      mensch(c, zwischen(a, b, (j + 0.5) / 8), y - 1.5 * s, s, nr, f, { sitzt: true });
    }
    c.restore();
  });
}

// Stehränge: vorderste und hinterste Reihe als Strecke (fern → nah), dazwischen gleichmäßig verteilt
const STEHREIHEN = {
  steh1: { vorn: [[256, 345], [74, 534]], hinten: [[190, 322], [-13, 492]], reihen: 3, seite: 1 },
  steh2: { vorn: [[1184, 343], [1358, 531]], hinten: [[1290, 282], [1515, 430]], reihen: 9, seite: -1 },
  steh3: { vorn: [[132, 746], [640, 746]], hinten: [[78, 779], [636, 779]], reihen: 3, vonHinten: true }
};
function stehende(c, art, voll, f, gespiegelt) {
  const r = STEHREIHEN[art], leute = [];
  for (let i = 0; i < r.reihen; i++) {
    const t = r.vonHinten ? i / (r.reihen - 1) : (i + 0.5) / r.reihen, von = [0, 1].map(k => zwischen(r.vorn[0][k], r.hinten[0][k], t)), bis = [0, 1].map(k => zwischen(r.vorn[1][k], r.hinten[1][k], t));
    const n = Math.round(Math.hypot(bis[0] - von[0], bis[1] - von[1]) / (r.vonHinten ? 19 : 13.5));
    for (let j = 0; j < n; j++) {
      const nr = 9000 + i * 97 + j * 3 + (gespiegelt ? 4000 : 0) + r.reihen * 700; if (zz(nr * 1.3) >= voll) continue;
      const u = (j + 0.5 + (zz(nr + 5) - 0.5) * 0.5) / n, x = zwischen(von[0], bis[0], u), y = zwischen(von[1], bis[1], u);
      leute.push([gespiegelt ? BILD_B - x : x, y, nr]);
    }
  }
  leute.sort((a, b) => a[1] - b[1]).forEach(([x, y, nr]) => mensch(c, x, y, 1 + (y - 318) / 555, nr, f, { vonHinten: r.vonHinten }));
}
// Ohne Stehränge stehen die Leute am hinteren Holzgeländer
function amGelaender(c, voll, f, tribuene) {
  c.save(); c.beginPath(); c.rect(0, 0, BILD_B, 285.5); c.clip();
  for (let i = 0; i < 46; i++) {
    const x = 352 + i * 16.2 + zz(i + 7300) * 7; if (zz(i + 7000) >= voll * 0.85 + 0.08 || (x > 674 && x < 762) || (tribuene && x > 545 && x < 895)) continue;
    mensch(c, x, 298, 1, 7600 + i, f);
  }
  c.restore();
}

const pfad = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
export function baustelle(c, p) {
  pfad(c, p); c.fillStyle = 'rgba(255,207,74,0.24)'; c.fill(); c.save(); c.setLineDash([13, 9]); c.lineWidth = 4; c.strokeStyle = '#ffcf4a'; c.stroke(); c.restore();
  const x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length + 14, s = 0.9 + Math.max(0, y - 280) / 600;
  c.save(); c.translate(Math.max(60, Math.min(BILD_B - 60, x)), Math.min(y, 786)); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = TUSCHE; c.lineWidth = 2.4;
  c.fillStyle = '#6b4e35'; c.beginPath(); c.moveTo(-58, 4); c.quadraticCurveTo(-44, -20, -30, -22); c.quadraticCurveTo(-14, -24, -2, 4); c.closePath(); c.fill(); c.stroke(); // Erdhaufen
  c.lineWidth = 1.4; c.beginPath(); c.moveTo(-44, -6); c.lineTo(-36, -12); c.moveTo(-30, -4); c.lineTo(-22, -12); c.stroke();
  c.lineWidth = 2.4; c.fillStyle = '#7a5b3c'; for (const b of [2, 46]) { c.beginPath(); c.rect(b, -24, 5, 30); c.fill(); c.stroke(); } // Absperrung
  c.save(); c.beginPath(); c.rect(-6, -26, 66, 13); c.fillStyle = '#efe9dc'; c.fill(); c.clip(); c.fillStyle = '#c8402f'; for (let i = -1; i < 5; i++) { c.beginPath(); c.moveTo(-6 + i * 18, -13); c.lineTo(3 + i * 18, -13); c.lineTo(12 + i * 18, -26); c.lineTo(3 + i * 18, -26); c.fill(); } c.restore();
  c.beginPath(); c.rect(-6, -26, 66, 13); c.stroke(); c.restore();
}

// o: { ausbau, bau: id, farbe1, farbe2, voll: {steh, sitz} 0–1 }
export function maleDorfplatz(s, c, B, H, o) {
  const a = o.ausbau, f = [o.farbe1, o.farbe2], bild = n => s.textures.get(bildName(n)).getSourceImage(), voll = o.voll ?? { steh: 0.35, sitz: 0.35 };
  c.save(); c.scale(B / BILD_B, H / BILD_H); c.imageSmoothingQuality = 'high';
  c.drawImage(bild('leer'), 0, 0, BILD_B, BILD_H);
  if (a.heizung) { // Rasenheizung: warme Bahnen unter dem Rasen
    c.save(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,176,96,0.2)';
    for (let i = 1; i < 12; i++) { const y = zwischen(320, 651, (i / 12) ** 1.35), t = (y - 320) / 331; c.beginPath(); c.moveTo(zwischen(366, 142, t), y); c.lineTo(zwischen(1078, 1300, t), y); c.stroke(); }
    c.restore();
  }
  for (const id of ['heim', 'internat', 'shop']) if (o.umrisse !== false && !a[id] && o.bau !== id) { pfad(c, BAUPLATZ[id][0]); c.save(); c.setLineDash([8, 9]); c.lineWidth = 2.4; c.strokeStyle = 'rgba(225,232,245,0.5)'; c.stroke(); c.restore(); }
  const tribuene = a.tribuene || a.dach;
  let steht = false;
  for (const t of teileFuer(a)) {
    if (t.name.startsWith('steh') && !steht) steht = true;
    const [x, y, b, h] = lage(t.name, t.gespiegelt), was = t.faerben ? gefaerbt(bild(t.name), o.farbe1) : bild(t.name);
    c.save(); if (t.gespiegelt) { c.translate(2 * x + b, 0); c.scale(-1, 1); } c.drawImage(was, x, y, b, h); c.restore();
    if (t.faerben) sitzende(c, t.name === 'sitze2' ? 'tribuene2' : 'tribuene', voll.sitz, f);
    if (t.name.startsWith('steh')) stehende(c, t.name, voll.steh, f, t.gespiegelt);
  }
  if (!steht) amGelaender(c, voll.steh, f, tribuene);
  if (a.flutlicht) {
    c.save(); c.globalCompositeOperation = 'screen';
    for (const x of [241, 1213]) { const g = c.createRadialGradient(x, 101, 0, x, 101, 120); g.addColorStop(0, 'rgba(255,240,195,0.6)'); g.addColorStop(0.35, 'rgba(255,235,180,0.16)'); g.addColorStop(1, 'rgba(255,235,180,0)'); c.fillStyle = g; c.fillRect(x - 120, 0, 240, 221); }
    c.translate(720, 480); c.scale(1, 0.42); const g = c.createRadialGradient(0, 0, 0, 0, 0, 620); g.addColorStop(0, 'rgba(235,245,190,0.2)'); g.addColorStop(1, 'rgba(235,245,190,0)'); c.fillStyle = g; c.fillRect(-620, -620, 1240, 1240);
    c.restore();
  }
  if (o.bau) for (const p of bauplatz(o.bau, a)) baustelle(c, p);
  c.restore();
}

// Als Phaser-Textur, nur neu gezeichnet, wenn sich etwas ändert.
export function comicTextur(s, name, B, H, o, { radius = 0, male = maleDorfplatz, danach = null } = {}) {
  const stand = male.name + JSON.stringify([B, H, o]), alt = s.textures.exists(name) ? s.textures.get(name) : null;
  if (alt?.arenaStand === stand) return;
  if (alt) s.textures.remove(name);
  const t = s.textures.createCanvas(name, B * SCHAERFE, H * SCHAERFE), c = t.getContext();
  c.scale(SCHAERFE, SCHAERFE); c.beginPath(); c.roundRect(0, 0, B, H, radius); c.clip();
  male(s, c, B, H, o); danach?.(c); t.arenaStand = stand; t.refresh();
}
