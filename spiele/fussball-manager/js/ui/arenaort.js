// Zeichnet die Arena als Comic: Bild der Stufe, Sitze in Vereinsfarbe, Zuschauer, Dach, Geplantes. Figuren kommen aus ui/zuschauer.js.
import { gefaerbt, zwischen } from './dorfplatz.js';
import { maleBanden, maleVorplatz } from './werbung.js';
import { mensch, zz } from './zuschauer.js';
import { ARENA_BILDER, ARENA_TEILE, ARENA_TOP, ARENA_PARKHAUS, UNTERRANG, OBERRANG, LUKEN, BALKON, OBERKANTE } from '../daten/arenaort.js';
import { VORLAGE_B } from '../daten/stadionort.js';
import { BILD_B, BILD_H } from '../daten/stadionbild.js';
import { geplanteTeile } from '../daten/baustelle.js';
import { maleGeplantes } from './baustelle.js';

export const arenaBild = n => 'arenaort_' + n;
export const arenaortGeladen = s => ARENA_BILDER.every(n => s.textures.exists(arenaBild(n)));

// Punkt auf einem Linienzug, t = 0 bis 1 nach Länge
function auf(linie, t) {
  const l = linie.slice(1).map((p, i) => Math.hypot(p[0] - linie[i][0], p[1] - linie[i][1]));
  let rest = t * l.reduce((s, x) => s + x, 0), i = 0;
  while (i < l.length - 1 && rest > l[i]) rest -= l[i++];
  const u = rest / l[i]; return [zwischen(linie[i][0], linie[i + 1][0], u), zwischen(linie[i][1], linie[i + 1][1], u)];
}
function rang(c, r, voll, f, start, frei) {
  const leute = [];
  r.bloecke.forEach((b, k) => {
    for (let i = 0; i < r.reihen; i++) for (let j = 0; j < b.plaetze; j++) {
      const u = (j + 0.5) / b.plaetze, t = i / (r.reihen - 1), p = auf(b.hinten, u), q = auf(b.vorn, u), x = zwischen(p[0], q[0], t), y = zwischen(p[1], q[1], t);
      if (frei(x, y)) for (const rechts of [0, 1]) { const nr = start + k * 400 + i * 20 + j + rechts * 5000; if (zz(nr * 1.7) < voll) leute.push([rechts ? VORLAGE_B - x : x, y, nr]); }
    }
  });
  leute.sort((a, b) => a[1] - b[1]).forEach(([x, y, nr]) => mensch(c, x, y, zwischen(0.88, 1.2, (y - 560) / 540), nr, f, { sitzt: true }));
}

// o wie bei maleDorfplatz. In der Arena sitzen alle, darum zählt die Auslastung aller Plätze zusammen.
export function maleArenaort(s, c, B, H, o) {
  const a = o.ausbau, f = [o.farbe1, o.farbe2], n = a.arenaRang, bild = x => s.textures.get(arenaBild(x)).getSourceImage(), m = BILD_B / VORLAGE_B, voll = (o.voll.steh + o.voll.sitz) / 2;
  c.save(); c.scale(B / BILD_B, H / BILD_H); c.imageSmoothingQuality = 'high';
  c.drawImage(bild('arena' + n), 0, 0, BILD_B, BILD_H);
  maleBanden(c, 2, o.firmen); maleVorplatz(c, 2, o.firmen);
  c.drawImage(gefaerbt(bild('sitze' + n), o.farbe1), ...ARENA_TEILE['sitze' + n]);
  c.save(); c.scale(m, m);
  c.save();
  if (n > 1) { // nur unterhalb des Balkons zeichnen
    c.beginPath(); BALKON.forEach(p => c.lineTo(...p)); [...BALKON].reverse().forEach(([x, y]) => c.lineTo(VORLAGE_B - x, y)); c.lineTo(VORLAGE_B, 1200); c.lineTo(0, 1200); c.closePath(); c.clip();
  }
  rang(c, UNTERRANG, voll, f, 41000, () => true); c.restore();
  if (n > 1) rang(c, OBERRANG, voll, f, 52000, (x, y) => !LUKEN.some(([lx, ly, r]) => Math.hypot(x - lx, y - ly) < r));
  c.restore();
  if (n > 2) c.drawImage(bild('dach'), ...ARENA_TEILE.dach);
  // Nach dem Dach, denn das Dachbild bringt den alten Hintergrund mit. Verdeckte Stellen sind schon ausgeschnitten
  for (const [k, lage] of Object.entries(ARENA_TOP)) if (a[k] > 2) c.drawImage(bild(`${k}3_${n}`), ...lage);
  if (a.parkplatz > 1) c.drawImage(bild('parkhaus'), ...ARENA_PARKHAUS);
  const geplant = geplanteTeile(a, o.nachher);
  if (geplant.length) {
    c.save();
    if (n > 1 && geplant[0].name !== 'rang') { // Oberrang und Dach stehen vor den Gebäuden
const links = [[0, 0], [0, BILD_H], [OBERKANTE[0][0] * m, BILD_H], ...OBERKANTE.map(([x, y]) => [x * m, y * m])];
      c.beginPath(); [...links, ...links.map(([x, y]) => [BILD_B - x, y]).reverse()].forEach(q => c.lineTo(...q)); c.clip();
    }
    maleGeplantes(c, geplant, (k, t) => {
      if (t.name === 'rang') { k.fillStyle = '#e9e2d0'; k.fill(); } // der Umriss ist noch der aktuelle Pfad
      else if (t.name === 'parkhaus') k.drawImage(bild('parkhaus'), ...ARENA_PARKHAUS);
      else k.drawImage(bild(`${t.name}_${n}`), ...ARENA_TOP[t.name.slice(0, -1)]);
    });
    c.restore();
  }
  c.restore();
}
