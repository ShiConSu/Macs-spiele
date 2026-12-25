// Mini-Game „Die Schwalbenschule“: Regeln ohne Bildschirm, damit sie testbar sind.
// Sieben Sprünge mit je drei Aufgaben: am Bein abheben (Klick), Haltung im Flug (Klick), Schmerzensschrei (halten und loslassen).
// Jede Aufgabe bewertet eine Pfeife der Jury mit 0 bis 10. Die Summe entscheidet: Elfmeter, weiterspielen oder Gelbe Karte.
import { zufall } from './zufall.js';

export const SCHWALBE = {
  spruenge: 7,
  lauf: [1.4, 1.2, 1.05, 0.95, 0.85, 0.78, 0.72], tempo: 0.12, ziel: 0.86, // Sekunden Anlauf je Sprung, Schwankung (± Anteil, kein fester Rhythmus), Absprungpunkt (Anteil des Wegs)
  flug: [1.1, 1.02, 0.95, 0.9, 0.85, 0.8, 0.76], pose: [0.45, 0.74], // Sekunden in der Luft, wann der Ring passt (Anteil)
  genau: 0.02, daneben: 0.17,                     // Sekunden: bis hier 10 Punkte, ab hier 0 (mehrmals verschärft nach Proben)
  schrei: 0.7, zone: [0.45, 0.86], breite: 0.05, rand: 0.24, // Sekunden bis voll aufgedreht, Mitte des grünen Bereichs, halbe Breite, Abfall bis 0
  geduld: 1.3, wertung: 1.35,                     // so lange wartet die Jury auf den Schrei, so lange zeigt sie die Noten
  elfer: 23, karte: 12,                           // Punkte von 30
  kurve: 1, grenze: 1,                            // Anlauf: 1 = gleichmäßig, mehr = wird schneller; ab dieser Lautstärke ist es Theater
  stufen: { held: 0.8, glimpflich: 0.48 },
  // Varianten. regen: Auf nassem Rasen wird sie im Anlauf immer schneller. kopfweh: Die Jury verträgt nur leises Leiden.
  varianten: {
    regen: { kurve: 1.7, lauf: [1.7, 1.5, 1.35, 1.22, 1.12, 1.04, 0.98] },
    kopfweh: { zone: [0.2, 0.42], breite: 0.04, rand: 0.17, grenze: 0.6, schrei: 1.1 }
  }
};

export function neueSchule(seed, variante = '') {
  const w = { ...SCHWALBE, ...SCHWALBE.varianten[variante] }, r = zufall((seed ^ 0x5c4a) >>> 0), zwischen = ([a, b]) => a + r.zahl() * (b - a);
  return { w, nr: 0, phase: 'lauf', t: 0, gesamt: 0, noten: [0, 0, 0], laut: 0, schreit: false, gedrueckt: null, vorab: false, zeugnis: [], meldungen: [], fertig: false,
    plan: [...Array(SCHWALBE.spruenge)].map(() => ({ pose: zwischen(SCHWALBE.pose), zone: zwischen(w.zone), tempo: zwischen([1 - SCHWALBE.tempo, 1 + SCHWALBE.tempo]) })) };
}
const note = (fehler, genau, daneben) => Math.max(0, Math.min(10, Math.round(10 * (daneben - Math.abs(fehler)) / (daneben - genau))));
export const plan = p => p.plan[Math.min(p.nr, p.plan.length - 1)];
export const flugDauer = p => SCHWALBE.flug[Math.min(p.nr, SCHWALBE.flug.length - 1)];
export const laufDauer = p => p.w.lauf[Math.min(p.nr, p.w.lauf.length - 1)] * plan(p).tempo;
// Wo sie im Anlauf ist (0 bis 1) und wann sie genau am Bein ankommt
export const laufWeg = p => Math.min(1, p.t / laufDauer(p)) ** p.w.kurve;
export const absprungZeit = p => laufDauer(p) * SCHWALBE.ziel ** (1 / p.w.kurve);
const melde = (p, art, mehr) => p.meldungen.push({ art, ...mehr });
function phase(p, name) { p.phase = name; p.t = 0; p.gedrueckt = null; }

// Klick oder Taste
export function druecke(p) {
  if (p.fertig) return false;
  if (p.phase === 'flug' && p.gedrueckt !== null) p.vorab = true; // schon vor der Landung gedrückt: der Schrei beginnt beim Aufprall
  if (p.gedrueckt !== null) return false;
  const S = SCHWALBE, soll = absprungZeit(p);
  if (p.phase === 'lauf') {
    if (p.t < laufDauer(p) * 0.35) return false; // zu früh, sicher ein Versehen
    p.noten[0] = note(p.t - soll, S.genau, S.daneben); melde(p, 'absprung', { note: p.noten[0], frueh: p.t < soll }); phase(p, 'flug'); return true;
  }
  if (p.phase === 'flug') { p.gedrueckt = p.t; p.noten[1] = note(p.t - flugDauer(p) * plan(p).pose, S.genau, S.daneben); melde(p, 'pose', { note: p.noten[1], frueh: p.t < flugDauer(p) * plan(p).pose }); return true; }
  if (p.phase === 'schrei') { p.gedrueckt = p.t; p.schreit = true; melde(p, 'schrei'); return true; }
  return false;
}
export function lasse(p) {
  p.vorab = false; if (!p.schreit) return false;
  const S = p.w; p.schreit = false;
  p.noten[2] = p.laut >= S.grenze ? 0 : note(Math.max(0, Math.abs(p.laut - plan(p).zone) - S.breite), 0, S.rand); werte(p); return true;
}
function werte(p) {
  const zuLaut = p.laut >= p.w.grenze, roh = p.noten[0] + p.noten[1] + p.noten[2], summe = zuLaut ? Math.floor(roh / 2) : roh; // Theater: die Jury glaubt auch den Rest nur noch halb
  const urteil = zuLaut || summe < SCHWALBE.karte ? 'karte' : summe >= SCHWALBE.elfer ? 'elfer' : 'weiter';
  p.zeugnis.push({ noten: [...p.noten], summe, urteil, zuLaut }); phase(p, 'wertung'); melde(p, 'urteil', { urteil, summe, zuLaut });
}
export function schritt(p, dt) {
  if (p.fertig) return;
  const S = p.w; p.t += dt; p.gesamt += dt;
  if (p.phase === 'lauf' && p.t >= laufDauer(p)) { p.noten[0] = 0; melde(p, 'gestolpert'); phase(p, 'flug'); }
  else if (p.phase === 'flug' && p.t >= flugDauer(p)) { if (p.gedrueckt === null) p.noten[1] = 0; p.laut = 0; phase(p, 'schrei'); melde(p, 'gelandet'); if (p.vorab) { p.vorab = false; druecke(p); } }
  else if (p.phase === 'schrei') {
    if (p.schreit) { p.laut = Math.min(1, p.laut + dt / S.schrei); if (p.laut >= S.grenze) lasse(p); }
    else if (p.t >= S.geduld) { p.noten[2] = 0; werte(p); }
  } else if (p.phase === 'wertung' && p.t >= S.wertung) {
    p.nr++; p.noten = [0, 0, 0]; p.laut = 0; phase(p, 'lauf'); if (p.nr >= S.spruenge) p.fertig = true; else melde(p, 'neu');
  }
}
export const anteil = p => (p.zeugnis.length ? p.zeugnis.reduce((a, z) => a + z.summe, 0) / (30 * p.zeugnis.length) : 0);
export const ergebnis = p => (anteil(p) >= SCHWALBE.stufen.held ? 'held' : anteil(p) >= SCHWALBE.stufen.glimpflich ? 'glimpflich' : 'abgebrannt');
// Für die Mail: Elfmeter, weiterspielen, Gelbe Karten, Bestnoten, zu laut geschrien
export const bilanz = p => { const n = f => p.zeugnis.filter(f).length; return { anteil: Math.round(anteil(p) * 100), zahlen: [n(z => z.urteil === 'elfer'), n(z => z.urteil === 'weiter'), n(z => z.urteil === 'karte'), p.zeugnis.flatMap(z => z.noten).filter(x => x === 10).length, n(z => z.zuLaut)] }; };
