// Mini-Game „Brand am Grillstand“: Regeln ohne Bildschirm, damit sie testbar sind.
// Feuer wächst, beschädigt Dinge und springt auf Nachbarn über. Der Schlauch löscht, braucht aber Pausen zum Nachfüllen.
// Der Grill brennt mit Fett: Wasser lässt ihn auflodern, nur der Deckel hilft.
import { zufall } from './zufall.js';

export const BRAND = {
  dauer: 30,          // Sekunden, dann kommt die Feuerwehr
  wachsen: 0.17,      // Glut je Sekunde
  schaden: 0.13,      // Schaden je Sekunde bei voller Glut
  springen: 0.11,     // Hitze je Sekunde auf Nachbarn, bei 1 fängt der Nachbar Feuer
  reichweite: 235,    // so weit springt Feuer
  loeschen: 0.95,     // Glut je Sekunde in der Mitte des Strahls
  strahl: 95,         // Radius der Wirkung
  verbrauch: 0.21, nachfuellen: 0.34, // Tank je Sekunde
  neu: [3, 6, 9, 12, 15, 18, 21, 24],       // Funkenflug zu diesen Sekunden
  fett: [6, 17],                 // dann fängt der Grill Feuer
  stufen: { held: 0.85, glimpflich: 0.5 },
  // Varianten: andere Lage, andere beste Reihenfolge. sturm: Feuer springt nur nach rechts, dafür weit und schnell, und Funken kommen paarweise. haxe: Der Grill flammt ständig auf.
  varianten: {
    sturm: { wind: true, wachsen: 0.2, springen: 1.1, reichweite: 420, neu: [4, 4.1, 10, 10.1, 16, 16.1, 22, 22.1], fett: [13] },
    haxe: { neu: [5, 11, 17], fett: [2.5, 7.5, 12.5, 17.5, 22.5], fettwachsen: 0.14, fettsprung: 0.4 }
  }
};
// Orte im Bild (1280 × 720)
export const ORTE = [
  { id: 'schild', name: 'Wurstschild', x: 759, y: 145 }, { id: 'dach', name: 'Dach', x: 985, y: 90 },
  { id: 'klappeL', name: 'Klappe', x: 585, y: 212 }, { id: 'klappeR', name: 'Klappe', x: 865, y: 200 },
  { id: 'regal', name: 'Regal', x: 880, y: 335 }, { id: 'tuer', name: 'Tür', x: 1093, y: 340 },
  { id: 'frontL', name: 'Theke', x: 655, y: 510 }, { id: 'frontR', name: 'Theke', x: 880, y: 520 },
  { id: 'grill', name: 'Grill', x: 340, y: 455, fett: true }
];
const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function neuerBrand(seed = 1, variante = '') {
  const b = { w: { ...BRAND, ...BRAND.varianten[variante] }, t: 0, tank: 1, leer: false, r: zufall(seed), punkte: ORTE.map(o => ({ ...o, glut: 0, hitze: 0, schaden: 0 })), stichflammen: 0, deckel: 0, fertig: false, neu: 0, fett: 0, meldungen: [] };
  zuende(b, 'frontR', 0.35); zuende(b, 'klappeL', 0.25);
  return b;
}
const punkt = (b, id) => b.punkte.find(p => p.id === id);
function zuende(b, id, glut = 0.18) { const p = punkt(b, id); if (p.glut <= 0) { p.glut = glut; p.hitze = 0; b.meldungen.push({ art: 'feuer', id }); } }

export function deckelDrauf(b) {
  const g = punkt(b, 'grill');
  if (b.fertig || g.glut <= 0) return false;
  g.glut = 0; g.hitze = 0; b.deckel++; b.meldungen.push({ art: 'deckel', id: 'grill' });
  return true;
}

// Ein kleiner Zeitschritt. ziel = { x, y } oder null, wenn nicht gespritzt wird. Liefert, ob Wasser fließt.
export function schritt(b, dt, ziel) {
  if (b.fertig) return false;
  const { w } = b; b.t += dt;
  // Tank: leer gespritzt → erst wieder ab einem Viertel
  if (b.tank <= 0) b.leer = true; else if (b.tank >= 0.25) b.leer = false;
  const nass = !!ziel && !b.leer;
  b.tank = Math.max(0, Math.min(1, b.tank + (nass ? -BRAND.verbrauch : BRAND.nachfuellen) * dt));
  for (const p of b.punkte) {
    const d = nass ? Math.hypot(p.x - ziel.x, p.y - ziel.y) : 1e9, treffer = Math.max(0, 1 - d / BRAND.strahl);
    if (p.fett) {
      if (treffer > 0.15 && p.glut > 0) { // Wasser ins Fett: Stichflamme, Funken auf die Nachbarn
        p.glut = Math.min(1, p.glut + 1.6 * dt); p.stich = (p.stich ?? 0) + dt;
        if (p.stich > 0.45) { p.stich = 0; p.glut = 0; // das Fett ist danach verpufft
          b.stichflammen++; b.meldungen.push({ art: 'stich', id: p.id }); zuende(b, 'klappeL', 0.4); zuende(b, 'frontL', 0.4); }
      }
    } else if (treffer > 0) {
      const vorher = p.glut;
      p.glut = Math.max(0, p.glut - BRAND.loeschen * Math.min(1, treffer * 1.6) * dt); p.hitze = Math.max(0, p.hitze - 2 * dt);
      if (vorher > 0 && p.glut === 0) b.meldungen.push({ art: 'aus', id: p.id });
    }
    if (p.glut > 0) {
      p.glut = Math.min(1, p.glut + (p.fett && w.fettwachsen || w.wachsen) * dt);
      p.schaden = Math.min(1, p.schaden + p.glut * BRAND.schaden * dt * (1 + p.glut));
      if (p.glut > 0.55) for (const n of b.punkte) if (n !== p && !n.fett && n.glut <= 0 && abstand(n, p) < w.reichweite && (!w.wind || n.x > p.x)) { n.hitze += p.glut * (p.fett && w.fettsprung || w.springen) * dt; if (n.hitze >= 1) zuende(b, n.id); }
    }
  }
  if (b.neu < w.neu.length && b.t >= w.neu[b.neu]) { // Funkenflug, bei Sturm kommt er von links
    b.neu++; const frei = b.punkte.filter(p => !p.fett && p.glut <= 0).sort((x, y) => (w.wind ? x.x - y.x : 0)).slice(0, w.wind ? 3 : undefined);
    if (frei.length) zuende(b, b.r.wahl(frei).id, 0.22);
  }
  if (b.fett < w.fett.length && b.t >= w.fett[b.fett]) { b.fett++; zuende(b, 'grill', 0.3); }
  if (b.t >= BRAND.dauer || (b.neu >= w.neu.length && b.fett >= w.fett.length && b.punkte.every(p => p.glut <= 0))) b.fertig = true;
  return nass;
}
// Gerettet: 1 = alles heil. Schaden zählt doppelt, weil ein halb verkohlter Stand keiner mehr ist.
export const gerettet = b => Math.max(0, 1 - 2 * b.punkte.reduce((s, p) => s + p.schaden, 0) / b.punkte.length);
export const ergebnis = b => { const g = gerettet(b); return g >= BRAND.stufen.held ? 'held' : g >= BRAND.stufen.glimpflich ? 'glimpflich' : 'abgebrannt'; };
// Für die Mail: Anteil in Prozent und Zahlen in der Reihenfolge von zahlen (daten/medien.js)
export function bilanz(b) {
  const d = b.punkte.filter(p => !p.fett), verkohlt = d.filter(p => p.schaden >= 0.4).length, heil = d.filter(p => p.schaden < 0.08).length;
  return { anteil: Math.round(gerettet(b) * 100), zahlen: [heil, d.length - heil - verkohlt, verkohlt, b.deckel, b.stichflammen] };
}
