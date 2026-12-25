// Minispiel „Der letzte Pass“: Regeln ohne Bildschirm, damit sie testbar sind.
// Der Trainer tippt an, wer den Ball bekommt (höchstens dreimal), und entscheidet, wann geschossen wird.
// Verteidiger stellen den Ballführenden und schieben in die Passwege. Die Torchance steht jederzeit fest und wird angezeigt.
import { SPIELZUEGE, ZUG } from '../daten/spielzuege.js';
import { zufall } from './zufall.js';

const klemme = (x, a, b) => Math.max(a, Math.min(b, x)), weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const TORMITTE = { x: ZUG.laenge, y: ZUG.breite / 2 };

// leute: vier eigene Spieler in der Reihenfolge des Spielzugs { id, name, tempo, pass, schuss } mit Faktoren um 1; gegner: { tempo, namen, schlaefer (Nummer, wer nicht aufpasst), weniger (so viele fehlen) }
export function neuerZug(seed, leute, gegner = {}, id = '') {
  const r = zufall((seed ^ 0x9a55) >>> 0), wahl = r.wahl(SPIELZUEGE), zug = SPIELZUEGE.find(z => z.id === id) ?? wahl, spiegel = r.zahl() < 0.5;
  const y = v => (spiegel ? ZUG.breite - v : v), wackel = n => (r.zahl() * 2 - 1) * n;
  const wir = zug.wir.map((q, i) => ({ id: i, name: 'Spieler', tempo: 1, pass: 1, schuss: 1, ...leute[i], x: q.x + wackel(1.5), y: y(q.y) + wackel(1.2), vx: 0, vy: 0,
    lauf: (q.lauf ?? []).map(([a, b]) => ({ x: a + wackel(1.5), y: klemme(y(b) + wackel(1.5), 1.5, ZUG.breite - 1.5) })), punkt: 0 }));
  const fehlt = gegner.weniger ? r.ganz(0, zug.sie.length - 1) : -1;
  const sie = zug.sie.filter((_, i) => i !== fehlt).map(([a, b], i) => ({ x: a + wackel(1.5), y: y(b) + wackel(1.5), vx: 0, vy: 0, mann: 1 + i % 3, name: gegner.namen?.[i] ?? 'Ein Verteidiger', tempo: (gegner.tempo ?? 1) * (1 + wackel(0.06)) }));
  // Jeder deckt den, der ihm am nächsten steht; ist einer übrig, sichert er die Mitte (mann 0)
  const frei = [1, 2, 3];
  for (const d of [...sie].sort((a, b) => b.x - a.x)) { const m = frei.sort((a, b) => weit(d, wir[a]) - weit(d, wir[b])).shift(); d.mann = m ?? 0; }
  const traege = r.ganz(0, sie.length - 1); sie[gegner.schlaefer ?? traege].tempo *= ZUG.schlaefer; // einer passt nicht auf: diese Lücke gilt es zu sehen
  const ball = { x: wir[0].x + 0.8, y: wir[0].y };
  return { zug: zug.id, name: zug.name, ruf: zug.ruf, s: r.s, t: 0, phase: 'bereit', wir, sie, tw: { x: ZUG.laenge - 2, y: TORMITTE.y, vx: 0, vy: 0 }, ball, hat: 0, von: -1, flug: null, plan: null, paesse: 0, seitPass: 9, kopf: false, meldungen: [], ende: null };
}
const melde = (p, art, mehr) => p.meldungen.push({ art, ...mehr });
const geh = (o, ziel, tempo, dt) => {
  const d = Math.hypot(ziel.x - o.x, ziel.y - o.y), w = Math.min(d, tempo * dt); if (d < 0.02) { o.vx = o.vy = 0; return d; }
  o.vx = (ziel.x - o.x) / d * w / dt; o.vy = (ziel.y - o.y) / d * w / dt; o.x += o.vx * dt; o.y += o.vy * dt; return d - w;
};
export const abseitslinie = p => Math.max(p.ball.x, ...p.sie.map(d => d.x));
export const amBall = p => (p.hat >= 0 ? p.wir[p.hat] : null);
const abstandLinie = (q, a, b) => { const l = Math.max(0.01, (b.x - a.x) ** 2 + (b.y - a.y) ** 2), t = klemme(((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l, 0, 1); return { d: Math.hypot(q.x - a.x - t * (b.x - a.x), q.y - a.y - t * (b.y - a.y)), t }; };

// Wie wahrscheinlich wird es ein Tor, wenn der Ballführende jetzt schießt?
export function torchance(p, s = amBall(p)) {
  if (!s) return 0;
  const S = ZUG.schuss, d = weit(s, TORMITTE), quer = Math.max(0, (TORMITTE.x - s.x) / Math.max(1, d));
  let c = S.max * Math.exp(-d / S.weite) * quer ** 1.3 * s.schuss;
  for (const g of p.sie) { const l = abstandLinie(g, s, TORMITTE); if (l.d < 1.2 && l.t > 0.03) c *= S.block; }
  if (p.sie.some(g => weit(g, s) < 2.2)) c *= S.eng;
  if (p.kopf) c *= S.kopf;
  const ideal = torwartPlatz(s); c *= 1 + S.twLuecke * Math.min(4, Math.max(0, weit(p.tw, ideal) - 0.4));
  return klemme(c, S.min, S.oben);
}
const torwartPlatz = b => { const d = Math.max(1, weit(b, TORMITTE)), vor = Math.min(3, d * 0.25); return { x: TORMITTE.x + (b.x - TORMITTE.x) / d * vor, y: TORMITTE.y + (b.y - TORMITTE.y) / d * vor }; };

// Wohin der Pass auf Spieler i geht: in seinen Lauf, nie ins Aus
function passZiel(p, i) {
  const e = p.wir[i], a = p.ball, w = weit(a, e), hoch = w >= ZUG.hochAb, tempo = hoch ? ZUG.hoch : ZUG.flach, ziel = e.lauf[Math.min(e.punkt, e.lauf.length - 1)] ?? TORMITTE;
  const richt = weit(e, ziel) > 1.5 ? ziel : { x: e.x + 1, y: e.y }, d = Math.max(0.1, weit(e, richt)), v = ZUG.lauf * e.tempo * 0.95; let t = w / tempo, x = e.x, y = e.y;
  for (let k = 0; k < 3; k++) { const vor = Math.min(v * t, weit(e, ziel) > 1.5 ? weit(e, ziel) : 1.5); x = klemme(e.x + (richt.x - e.x) / d * vor, 1, 60); y = klemme(e.y + (richt.y - e.y) / d * vor, 1, ZUG.breite - 1); t = Math.hypot(x - a.x, y - a.y) / tempo; }
  return { x, y, t, hoch, tempo };
}
// Steht jemand im Passweg? 0 = zu, 1 = frei. Nur für die Testspieler und den Tipp des Co-Trainers.
export function passweg(p, i) {
  const z = passZiel(p, i); let f = 1;
  for (const g of p.sie) { const l = abstandLinie(g, p.ball, z), nah = weit(g, p.ball) < 1.5 && l.t < 0.12; if (nah || (z.hoch && l.t < 0.72)) continue; f = Math.min(f, klemme((l.d - 0.6 - l.t * z.t * 1.6) / 1.8, 0, 1)); }
  return f;
}
export const kannPassen = (p, i) => !p.ende && p.phase !== 'bereit' && i !== p.hat && i >= 0 && i < p.wir.length && p.paesse < ZUG.paesse;

// Antippen eines Mitspielers. Ist der Ball noch unterwegs, wird der nächste Pass vorgemerkt (direkt weiterspielen).
export function passe(p, i) {
  if (!kannPassen(p, i)) return false;
  if (p.phase === 'flug') { if (p.flug.an === i) { p.plan = null; return false; } p.plan = { art: 'pass', i }; return true; }
  if (p.phase !== 'lauf') return false;
  const z = passZiel(p, i), s = amBall(p), r = zufall(p.s), streu = ZUG.streuung * Math.min(1.6, weit(p.ball, z) / 14) / s.pass;
  z.x = klemme(z.x + r.normal(0, streu), 1, 62); z.y = klemme(z.y + r.normal(0, streu), 0.5, ZUG.breite - 0.5); p.s = r.s;
  p.flug = { an: i, x0: p.ball.x, y0: p.ball.y, x: z.x, y: z.y, hoch: z.hoch, dauer: Math.max(0.12, weit(p.ball, z) / z.tempo), t: 0 };
  p.von = p.hat; p.hat = -1; p.phase = 'flug'; p.paesse++; p.plan = null; melde(p, 'pass', { hoch: z.hoch }); return true;
}
export function schiesse(p) {
  if (p.ende || p.phase === 'bereit') return false;
  if (p.phase === 'flug') { p.plan = { art: 'schuss' }; return true; }
  if (p.phase !== 'lauf') return false;
  const c = torchance(p), r = zufall(p.s), x = r.zahl(), art = x < c ? 'tor' : r.zahl() < 0.55 ? 'parade' : 'daneben', oben = r.zahl() < 0.5; p.s = r.s;
  const y = art === 'daneben' ? (oben ? ZUG.tor[0] - 1.5 : ZUG.tor[1] + 1.5) : p.tw.y > TORMITTE.y ? ZUG.tor[0] + 0.9 : ZUG.tor[1] - 0.9;
  p.schuetze = p.hat; schluss(p, art, { chance: c, y }); return true;
}
function schluss(p, art, mehr = {}) { p.phase = 'ende'; p.ende = { art, schuetze: p.schuetze ?? -1, vorlage: p.von, ...mehr }; melde(p, art, mehr); }

export function schritt(p, dt) {
  if (p.ende) return;
  if (p.phase !== 'bereit') dt *= ZUG.zeitlupe;
  p.t += dt;
  if (p.phase === 'bereit') { if (p.t >= ZUG.anlauf) { p.phase = 'lauf'; p.t = 0; melde(p, 'los'); } return; }
  const Z = ZUG, linie = abseitslinie(p) - 0.4, b = p.ball; p.seitPass += dt; if (p.seitPass > 0.8) p.kopf = false;
  // Wir: der Ballführende zieht aufs Tor, die anderen laufen ihre Wege und warten an der Abseitslinie
  p.wir.forEach((s, i) => {
    if (i === p.hat) { geh(s, { x: 60, y: s.y + (TORMITTE.y - s.y) * 0.35 }, Z.mitBall * s.tempo, dt); return; }
    if (p.flug?.an === i) { geh(s, p.flug, Z.lauf * s.tempo * 1.12, dt); return; }
    const z = s.lauf[s.punkt]; if (!z) { s.vx = s.vy = 0; return; }
    const ziel = { x: s.x > linie ? s.x : Math.min(z.x, linie), y: z.y };
    if (geh(s, ziel, Z.lauf * s.tempo * 0.9, dt) < 0.3 && ziel.x === z.x && s.punkt < s.lauf.length - 1) s.punkt++;
  });
  // Sie: der Nächste stellt den Ball, die anderen decken ihren Mann torseitig und rücken in den Passweg
  const wo = p.flug ?? b, jaeger = p.sie.reduce((a, g) => (weit(g, wo) - (g.x > wo.x ? 2 : 0) < weit(a, wo) - (a.x > wo.x ? 2 : 0) ? g : a));
  for (const g of p.sie) {
    if (g === jaeger) { geh(g, p.flug ?? { x: b.x + 0.4, y: b.y }, (p.flug ? Z.gegner : Z.stellen) * g.tempo, dt); continue; }
    const m = g.mann && g.mann !== p.hat ? p.wir[g.mann] : { x: 52, y: (b.y + TORMITTE.y) / 2 };
    geh(g, { x: Math.min(60, m.x + (TORMITTE.x - m.x) * 0.2 + (b.x - m.x) * 0.02), y: m.y + (TORMITTE.y - m.y) * 0.2 + (b.y - m.y) * 0.02 }, Z.gegner * g.tempo * 0.86, dt);
  }
  geh(p.tw, torwartPlatz(b), Z.torwart, dt);
  if (p.phase === 'flug') {
    const f = p.flug, q = (f.t += dt) / f.dauer; b.x = f.x0 + (f.x - f.x0) * Math.min(1, q); b.y = f.y0 + (f.y - f.y0) * Math.min(1, q);
    const dieb = (q > 0.12 && (!f.hoch || q > 0.75)) && p.sie.find(g => weit(g, b) < Z.abfangen);
    if (dieb && weit(dieb, b) < weit(p.wir[f.an], b)) { schluss(p, 'abgefangen', { gegner: dieb.name }); return; }
    if (q < 1) return;
    const e = p.wir[f.an], nah = p.sie.reduce((a, g) => (weit(g, b) < weit(a, b) ? g : a));
    if (weit(e, b) > Z.annahme || weit(nah, b) < weit(e, b) * 0.7) { schluss(p, 'abgefangen', { gegner: nah.name }); return; }
    p.hat = f.an; p.flug = null; p.phase = 'lauf'; p.kopf = f.hoch; p.seitPass = 0; melde(p, 'angekommen');
    const plan = p.plan; p.plan = null; if (plan?.art === 'schuss') schiesse(p); else if (plan) passe(p, plan.i);
    return;
  }
  const s = amBall(p); b.x = s.x + 0.8; b.y = s.y;
  const g = p.sie.find(x => weit(x, s) < Z.zweikampf); if (g && p.seitPass > 0.7) { p.schuetze = p.hat; schluss(p, 'gestellt', { gegner: g.name }); return; }
  if (p.t >= Z.dauer || s.x > 61) { p.schuetze = p.hat; schluss(p, 'vorbei'); }
}
