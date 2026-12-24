// Mini-Game „Sichtungstag“: Regeln ohne Bildschirm, damit sie testbar sind.
// In jeder Runde jonglieren mehrere Kinder gleichzeitig. Genau eines ist ein echtes Talent: Sein Ball steigt immer gleich hoch und fällt nie.
// Bei allen anderen schwankt die Höhe, manchmal fällt der Ball herunter. Wer das Talent schnell anklickt, bekommt mehr Punkte.
import { zufall } from './zufall.js';

export const SICHTEN = {
  runden: 6, kinder: [4, 5, 5, 6, 6, 6],
  zeit: [13, 13, 12, 12, 12, 12],                   // Sekunden je Runde
  schwankt: [0.42, 0.34, 0.28, 0.24, 0.21, 0.18],   // so stark schwankt die Höhe bei allen anderen (Anteil)
  faellt: [0.09, 0.07, 0.05, 0.04, 0.03, 0.03],     // Chance je Berührung, dass der Ball herunterfällt
  ruhig: 0.015, hoehe: [100, 150], schwere: 1500,   // Schwankung beim Talent, Höhe in Bildpunkten, Fallbeschleunigung
  holen: 1.2, aufloesung: 2.1,                      // Ball holen, Auflösung zeigen (Sekunden)
  voll: [4, 5, 5, 5, 6, 6], spaet: 6, zweiter: 0.5, // so lange (je Runde, mit Störungen länger) gibt es 10 Punkte, danach sinken sie bis auf diesen Wert; zweiter Versuch zählt halb
  stufen: { held: 0.78, glimpflich: 0.45 }
};
const dauer = h => Math.sqrt(8 * h / SICHTEN.schwere);
const mische = (r, liste) => { const a = [...liste]; for (let i = a.length - 1; i > 0; i--) { const k = r.ganz(0, i); [a[i], a[k]] = [a[k], a[i]]; } return a; };

// frei: Köpfe, die in der eigenen Jugend noch niemand hat. Die Talente der sechs Runden bekommen verschiedene davon, sie können später Kandidaten sein.
export function neueSichtung(seed, frei, alle = frei) {
  const S = SICHTEN, r = zufall((seed ^ 0x3e21) >>> 0), stars = mische(r, frei).slice(0, S.runden), rest = alle.filter(k => !stars.includes(k));
  const p = { nr: 0, phase: 'zeigen', t: 0, r, versuche: 0, punkte: [], gefunden: [], daneben: 0, meldungen: [], fertig: false, gruppen: [], kinder: [] };
  for (let i = 0; i < S.runden; i++) p.gruppen.push(mische(r, [{ kopf: stars[i], talent: true }, ...mische(r, rest).slice(0, S.kinder[i] - 1).map(kopf => ({ kopf, talent: false }))]));
  stelleAuf(p); return p;
}
function stelleAuf(p) {
  const S = SICHTEN, r = p.r; p.phase = 'zeigen'; p.t = 0; p.versuche = 0;
  p.kinder = p.gruppen[p.nr].map(k => { const basis = S.hoehe[0] + r.zahl() * (S.hoehe[1] - S.hoehe[0]), h = k.talent ? basis : basis * 0.95; return { ...k, basis, h, u: r.zahl() * 0.6, seite: r.zahl() < 0.5 ? 1 : -1, unten: 0, raus: false, gipfel: [], kontakt: 0 }; });
}
// Nächste Höhe: beim Talent fast gleich, sonst mal drüber, mal drunter (nie unmerklich wenig)
function naechste(p, k) {
  const S = SICHTEN, r = p.r; if (k.talent) return k.basis * (1 + (r.zahl() * 2 - 1) * S.ruhig);
  if (r.zahl() < 0.7) k.seite = -k.seite;
  return k.basis * (1 + k.seite * S.schwankt[p.nr] * (0.5 + 0.5 * r.zahl()));
}
export const ballhoehe = k => (k.unten > 0 ? 0 : 4 * k.h * k.u * (1 - k.u));
export function schritt(p, dt) {
  if (p.fertig) return;
  const S = SICHTEN; p.t += dt;
  for (const k of p.kinder) {
    k.kontakt += dt;
    if (k.raus) continue;
    if (k.unten > 0) { k.unten -= dt; if (k.unten <= 0) { k.unten = 0; k.u = 0; k.kontakt = 0; k.h = naechste(p, k); } continue; }
    k.u += dt / dauer(k.h);
    if (k.u < 1) continue;
    k.gipfel.push(k.h); if (k.gipfel.length > 9) k.gipfel.shift(); k.kontakt = 0; p.meldungen.push({ art: 'kontakt', kind: p.kinder.indexOf(k) });
    if (!k.talent && p.phase === 'zeigen' && p.t > 1 && p.r.zahl() < S.faellt[p.nr]) { k.unten = S.holen; k.u = 0; k.kontakt = 0; p.meldungen.push({ art: 'faellt', kind: p.kinder.indexOf(k) }); continue; }
    k.u = (k.u - 1) * dauer(k.h) / dauer(k.h = naechste(p, k));
  }
  if (p.phase === 'zeigen' && p.t >= S.zeit[p.nr]) { p.meldungen.push({ art: 'zeit' }); werte(p, 0); }
  else if (p.phase === 'aufloesung' && p.t >= S.aufloesung) { p.nr++; if (p.nr >= S.runden) { p.nr = S.runden - 1; p.fertig = true; } else { stelleAuf(p); p.meldungen.push({ art: 'neu' }); } }
}
// Was das Talent jetzt wert ist
export function wert(p) {
  const S = SICHTEN, spaet = Math.max(0, p.t - S.voll[p.nr]) / (S.zeit[p.nr] - S.voll[p.nr]);
  return Math.round((10 - (10 - S.spaet) * Math.min(1, spaet)) * (p.versuche ? S.zweiter : 1));
}
function werte(p, punkte) { p.punkte.push(punkte); p.phase = 'aufloesung'; p.t = 0; }
export function waehle(p, i) {
  const k = p.kinder[i]; if (p.fertig || p.phase !== 'zeigen' || !k || k.raus) return false;
  if (k.talent) { const n = wert(p); p.gefunden.push(k.kopf); p.meldungen.push({ art: 'talent', kind: i, punkte: n }); werte(p, n); return true; }
  k.raus = true; k.kontakt = 0; p.daneben++; p.versuche++; p.meldungen.push({ art: 'daneben', kind: i, letzter: p.versuche >= 2 });
  if (p.versuche >= 2) werte(p, 0);
  return true;
}
export const anteil = p => (p.punkte.length ? p.punkte.reduce((a, b) => a + b, 0) / (10 * p.punkte.length) : 0);
export const ergebnis = p => { const a = anteil(p); return a >= SICHTEN.stufen.held ? 'held' : a >= SICHTEN.stufen.glimpflich ? 'glimpflich' : 'abgebrannt'; };
export const bilanz = p => ({ anteil: Math.round(anteil(p) * 100), gefunden: [...p.gefunden], daneben: p.daneben });

// Störungen: Was durchs Bild läuft und den Blick vom Ball zieht. Runde 1 ist frei, am Ende sind es zwei. Sie ändern nichts an den Bällen, verdecken sie aber kurz.
// breit: halbe Breite der verdeckten Fläche in Bildpunkten, dauer: Sekunden im Bild. Der Irrläufer (ein fremder Ball) verdeckt nichts, er verwirrt nur.
export const STOERUNG = {
  runden: [0, 1, 1, 1, 2, 2], ab: [1.3, 2.1], pause: 0.5, rand: 230,
  arten: { schwalbe: { dauer: 3, breit: 105 }, wurst: { dauer: 3.4, breit: 100 }, rauch: { dauer: 4.4, breit: 170 }, eltern: { dauer: 2.3, breit: 150 }, ball: { dauer: 3.4, breit: 0 } }
};
export function neueStoerungen(seed) {
  const T = STOERUNG, r = zufall((seed ^ 0x51c7) >>> 0), arten = Object.keys(T.arten); let topf = [];
  return T.runden.map(n => {
    const liste = []; let t = T.ab[0] + r.zahl() * (T.ab[1] - T.ab[0]);
    while (liste.length < n) {
      if (!topf.some(a => !liste.some(l => l.art === a))) topf = [...topf, ...mische(r, arten)];
      const art = topf.splice(topf.findIndex(a => !liste.some(l => l.art === a)), 1)[0];
      liste.push({ art, ab: t, bis: t + T.arten[art].dauer, seite: r.zahl() < 0.5 ? 1 : -1, ort: 330 + r.zahl() * 620 }); t += T.arten[art].dauer + T.pause;
    }
    return liste;
  });
}
// Mitte der Störung zur Zeit t (Sekunden in der Runde), null = nicht im Bild
export function stoerort(s, t) {
  if (t < s.ab || t >= s.bis) return null; if (s.art === 'eltern') return s.ort;
  const w = (t - s.ab) / (s.bis - s.ab), a = -STOERUNG.rand, b = 1280 + STOERUNG.rand; return s.seite > 0 ? a + (b - a) * w : b + (a - b) * w;
}
export const verdeckt = (liste, t, x) => liste.some(s => { const m = stoerort(s, t); return m !== null && Math.abs(m - x) < STOERUNG.arten[s.art].breit; });
