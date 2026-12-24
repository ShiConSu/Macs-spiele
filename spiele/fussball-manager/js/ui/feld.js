// Spielfeld mit elf Spielern, für die Aufstellung im Büro und das Wechseln im Spiel.
// Jeder Spieler: dunkler Kreis mit seiner Stärke heute, der Ring zeigt die Frische, darunter der Name.
import { T, F } from './thema.js';
import { zahl, fett, passend, frischeFarbe, runde1, tippflaeche, karte } from '../ui.js';
import { binde } from './eigenart.js';

// leute: je Platz { x, y (0–1, y = 0 ist das gegnerische Tor), pos, name, wert, frische, fremd, gelb, rot, gewaehlt, kapitaen }
export function zeichneFeld(s, x, y, b, h, leute, tippe) {
  const o = [], g = s.add.graphics(); o.push(g);
  g.fillStyle(F.rasen1).fillRoundedRect(x, y, b, h, 12);
  for (let i = 1; i < 8; i += 2) g.fillStyle(F.rasen2).fillRoundedRect(x + i * b / 8, y, b / 8, h, i === 7 ? { tl: 0, bl: 0, tr: 12, br: 12 } : 0);
  g.lineStyle(2, 0xffffff, 0.35).strokeRect(x + 12, y + 12, b - 24, h - 24).lineBetween(x + b / 2, y + 12, x + b / 2, y + h - 12).strokeCircle(x + b / 2, y + h / 2, 48);
  g.strokeRect(x + 12, y + h / 2 - 90, 70, 180).strokeRect(x + b - 82, y + h / 2 - 90, 70, 180);
  // Spieler einer Reihe gleichmäßig über die ganze Höhe verteilen
  const reihen = {};
  leute.forEach((p, i) => (reihen[p.y] ??= []).push(i));
  const ort = leute.map((p, i) => {
    const reihe = reihen[p.y], n = reihe.length, rand = n > 4 ? 44 : n > 3 ? 60 : n > 2 ? 100 : 150;
    return { r: n > 4 ? 22 : 25, px: x + 56 + (1 - p.y - 0.08) / 0.78 * (b - 116), py: n === 1 ? y + h / 2 - 10 : y + rand + reihe.indexOf(i) * (h - 2 * rand - 20) / (n - 1) };
  });
  // Ein Name darf so breit sein, wie der nächste Spieler auf gleicher Höhe (Kreis oder Name) Platz lässt
  const platz = i => Phaser.Math.Clamp(Math.min(...ort.filter((q, k) => k !== i && Math.abs(q.py - ort[i].py) < 90 && q.px !== ort[i].px).map(q => Math.abs(q.px - ort[i].px) - 6)), 84, 140);
  leute.forEach((p, i) => {
    const { px, py, r } = ort[i];
    const leer = p.wert === undefined;
    const kreis = s.add.graphics();
    if (p.gewaehlt) kreis.fillStyle(F.akzent, 1).fillCircle(px, py, r + 6);
    kreis.fillStyle(F.grund, leer ? 0.55 : 1).fillCircle(px, py, r + 2).lineStyle(4, F.spur, leer ? 0.6 : 1).strokeCircle(px, py, r);
    if (!leer && p.frische > 0) { kreis.lineStyle(4, frischeFarbe(p.frische), 1).beginPath(); kreis.arc(px, py, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(0.9999, p.frische / 100)); kreis.strokePath(); }
    o.push(kreis, zahl(s, px, py, leer ? p.pos : runde1(p.wert), 28, leer ? T.schlecht : T.text).setOrigin(0.5));
    const name = passend(fett(s, px, py + r + 12, p.name, 24, p.fremd || leer ? T.gelb : T.text, { stroke: '#0f3a22', strokeThickness: 4 }).setOrigin(0.5), platz(i));
    if (px + name.width / 2 > x + b - 6) name.setX(x + b - 6 - name.width / 2);
    if (px - name.width / 2 < x + 6) name.setX(x + 6 + name.width / 2);
    o.push(name);
    if (p.kapitaen) o.push(...binde(s, px - r - 4, py - r + 4));
    if (p.gelb) o.push(...karte(s, px + r + 4, py - r + 4, 'gelb'));
    if (p.rot) o.push(...karte(s, px + r + 4, py - r + 4, 'rot'));
    o.push(tippflaeche(s, px - 40, py - r - 6, 80, r * 2 + 28, () => tippe(i)));
  });
  return o;
}
