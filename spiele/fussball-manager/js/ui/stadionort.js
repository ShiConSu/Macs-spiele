// Zeichnet das Stadion nach dem Umzug als Comic: Grundbild, größere Ränge, neue Gebäude, Zuschauer, Geplantes.
// Figuren kommen aus ui/zuschauer.js, Lage der Teile und Reihen aus daten/stadionort.js.
import { gefaerbt, zwischen } from './dorfplatz.js';
import { maleBanden, maleVorplatz } from './werbung.js';
import { mensch, zz } from './zuschauer.js';
import { ORT_BILDER, ORT_TEILE, ortTeile, VORLAGE_B, SITZBLOECKE, TORSITZE, TORSTEHER, VORN } from '../daten/stadionort.js';
import { BILD_B, BILD_H } from '../daten/stadionbild.js';
import { geplanteTeile } from '../daten/baustelle.js';
import { maleGeplantes } from './baustelle.js';

export const ortBild = n => 'stadionort_' + n;
export const ortGeladen = s => ORT_BILDER.every(n => s.textures.exists(ortBild(n)));

const strecke = ([a, b], [c, d], t) => [zwischen(a, c, t), zwischen(b, d, t)];
// Haupttribüne: Reihe für Reihe von oben nach unten, das Geländer verdeckt die Beine der ersten Reihe
function haupttribuene(c, rang, voll, f) {
  for (const [k, r] of SITZBLOECKE[rang].entries()) {
    for (let i = 0; i < r.reihen; i++) {
      const t = i / (r.reihen - 1), y = zwischen(...r.y, t), [l, m] = strecke(r.oben, r.unten, t);
      c.save(); if (i === r.reihen - 1) { c.beginPath(); c.rect(0, 0, VORLAGE_B, r.kante); c.clip(); }
      for (let p = 0; p < 2 * r.plaetze; p++) {
        const nr = 21000 + k * 900 + i * 40 + p; if (zz(nr * 1.7) >= voll) continue;
        const x = zwischen(l, m, ((p % r.plaetze) + 0.5) / r.plaetze);
        mensch(c, p < r.plaetze ? x : VORLAGE_B - x, y - 1, zwischen(1.12, 1.35, t), nr, f, { sitzt: true });
      }
      c.restore();
    }
  }
}
function hinterTor(c, rang, voll, f, rechts) {
  const leute = [], dazu = (r, anzahl, dichte, start, sitzt) => {
    for (let i = 0; i < r.reihen; i++) {
      const t = i / (r.reihen - 1), von = strecke(r.hinten[0], r.vorn[0], t), bis = strecke(r.hinten[1], r.vorn[1], t), n = anzahl ?? Math.round(Math.hypot(bis[0] - von[0], bis[1] - von[1]) / 19);
      for (let j = 0; j < n; j++) {
        const nr = start + i * 60 + j + (rechts ? 3000 : 0); if (zz(nr * 1.3) >= dichte) continue;
        const [x, y] = strecke(von, bis, anzahl ? j / (n - 1) : (j + 0.5 + (zz(nr + 5) - 0.5) * 0.5) / n);
        leute.push([x, y, nr, sitzt]);
      }
    }
  };
  if (rang > 1) TORSITZE.forEach((r, k) => dazu(r, r.plaetze, voll.sitz, 26000 + k * 400, true));
  dazu(TORSTEHER[Math.min(2, rang)], null, voll.steh, 24000, false);
  leute.sort((a, b) => a[1] - b[1]).forEach(([x, y, nr, sitzt]) => mensch(c, rechts ? VORLAGE_B - x : x, y, zwischen(1.2, 1.6, (y - 700) / 310), nr, f, { sitzt }));
}
function vorn(c, rang, voll, f) {
  const r = VORN[rang], sitzt = !!r.plaetze;
  c.save(); c.beginPath(); c.rect(0, 0, VORLAGE_B, 1222); c.clip(); // die Mauer verdeckt den Rest
  for (let i = 0; i < r.reihen; i++) {
    const t = i / (r.reihen - 1), y = zwischen(...r.y, t);
    r.bloecke.forEach(([fern, nah], k) => {
      const [l, m] = strecke(fern, nah, t), n = r.plaetze?.[k] ?? Math.round((m - l) / 21);
      for (const rechts of l + m > VORLAGE_B - 40 ? [false] : [false, true]) for (let j = 0; j < n; j++) { // der mittlere Block steht nur einmal da
        const nr = 31000 + i * 200 + k * 40 + j + (rechts ? 1500 : 0); if (zz(nr * 1.9) >= (sitzt ? voll.sitz : voll.steh)) continue;
        const x = zwischen(l, m, (j + 0.5 + (sitzt ? 0 : (zz(nr + 5) - 0.5) * 0.5)) / n);
        mensch(c, rechts ? VORLAGE_B - x : x, y, sitzt ? 1.5 : 1.55, nr, f, { sitzt, vonHinten: true });
      }
    });
  }
  c.restore();
}

// o wie bei maleDorfplatz: { ausbau, nachher, farbe1, farbe2, voll: { steh, sitz } 0–1 }
export function maleStadionort(s, c, B, H, o) {
  const a = o.ausbau, f = [o.farbe1, o.farbe2], bild = n => s.textures.get(ortBild(n)).getSourceImage(), m = BILD_B / VORLAGE_B;
  c.save(); c.scale(B / BILD_B, H / BILD_H); c.imageSmoothingQuality = 'high';
  c.drawImage(bild('leer'), 0, 0, BILD_B, BILD_H);
  maleBanden(c, 1, o.firmen);
  for (const t of ortTeile(a)) {
    if (!t.leute) { c.drawImage(t.faerben ? gefaerbt(bild(t.name), o.farbe1) : bild(t.name), ...ORT_TEILE[t.name]); continue; }
    c.save(); c.scale(m, m);
    haupttribuene(c, a.rang, o.voll.sitz, f); hinterTor(c, a.rang, o.voll, f, false); hinterTor(c, a.rang, o.voll, f, true); vorn(c, a.rang, o.voll, f);
    c.restore();
  }
  maleVorplatz(c, 1, o.firmen);
  maleGeplantes(c, geplanteTeile(a, o.nachher), (k, t) => k.drawImage(bild(t.name), ...ORT_TEILE[t.name]));
  c.restore();
}
