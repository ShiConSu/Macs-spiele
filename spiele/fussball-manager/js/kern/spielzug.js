// Minispiel „Der letzte Pass“: Regeln ohne Bildschirm, damit sie testbar sind. Rundenweise auf Feldern, ohne Zeitdruck.
// Ein Zug: Erst dürfen bis zu zwei Mitspieler ohne Ball laufen, dann kommt der Ball (Pass, Dribbling oder Schuss). Danach laufen die Gegner,
// und zwar genau dorthin, wo sie es vorher angezeigt haben (absicht). Wer den Ball hat und von einem Gegner erreicht wird, verliert ihn.
import { SPIELZUEGE, ZUG, STAERKEN } from '../daten/spielzuege.js';
import { zufall } from './zufall.js';

const kann = Object.fromEntries(STAERKEN.map(x => [x.id, x])), klemme = (x, a, b) => Math.max(a, Math.min(b, x)), [FB, FH] = ZUG.feld, HINTEN = ZUG.spalten - 1, MITTE = (ZUG.reihen - 1) / 2;
export const schritte = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)); // Entfernung in Feldern, schräg zählt wie gerade
const gleich = (a, b) => a.c === b.c && a.r === b.r, ort = f => ({ x: (f.c + 0.5) * FB, y: (f.r + 0.5) * FH }), TOR = { x: ZUG.spalten * FB, y: ZUG.reihen * FH / 2 };
// Das Feld direkt vor dem Tor gehört dem Torwart, dort darf niemand hin
const drin = f => f.c >= 0 && f.c <= HINTEN && f.r >= 0 && f.r < ZUG.reihen && !(f.c === HINTEN && f.r === MITTE), weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Wer steht im Weg von a nach b (Meter)?
const imWeg = (g, a, b, breite = ZUG.imWeg) => { const q = ort(g), l = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1, t = ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l; return t > 0.02 && t < 0.98 && Math.hypot(q.x - a.x - t * (b.x - a.x), q.y - a.y - t * (b.y - a.y)) < breite; };

// leute: vier eigene Spieler in der Reihenfolge des Spielzugs { name, tempo, pass, schuss, staerke } mit Faktoren um 1; gegner: { namen, schlaefer (Nummer, wer nicht aufpasst), weniger (so viele fehlen) }
export function neuerZug(seed, leute, gegner = {}, id = '') {
  const r = zufall((seed ^ 0x9a55) >>> 0), wahl = r.wahl(SPIELZUEGE), zug = SPIELZUEGE.find(z => z.id === id) ?? wahl, spiegel = r.zahl() < 0.5, fehlt = gegner.weniger ? r.ganz(0, zug.sie.length - 1) : -1;
  const feld = ([c, z]) => ({ c, r: spiegel ? ZUG.reihen - 1 - z : z });
  const wir = zug.wir.map((q, i) => ({ name: 'Spieler', tempo: 1, pass: 1, schuss: 1, ...leute[i], ...feld(q.f) }));
  const sie = zug.sie.filter((_, i) => i !== fehlt).map((q, i) => ({ ...feld(q), name: gegner.namen?.[i] ?? 'Ein Verteidiger', rolle: 'mann', mann: 0, schlaeft: i === gegner.schlaefer }));
  // Zwei Gegner und ein Mitspieler fangen ein Feld versetzt an, damit derselbe Spielzug nicht immer gleich zu lösen ist
  const mische = l => l.map(x => [r.zahl(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const versetze = (v, geht) => { const n = mische([-1, 0, 1].flatMap(c => [-1, 0, 1].map(z => ({ c: v.c + c, r: v.r + z })))).find(f => drin(f) && geht(f) && ![...wir, ...sie].some(x => gleich(x, f))); if (n) Object.assign(v, n); };
  for (const v of mische([...sie]).slice(0, 2)) versetze(v, f => f.c > wir[0].c && schritte(f, wir[0]) > 1);
  versetze(wir[r.ganz(1, 3)], f => f.c <= Math.max(wir[0].c, ...sie.map(g => g.c)));
  // Rollen: Der Nächste am Ball ist der Jäger, der Hinterste in der Mitte der Abwehrchef, die anderen decken je einen Mann. Sind sie zu dritt, gibt es keinen Chef.
  const wach = sie.filter(g => !g.schlaeft); [...wach].sort((x, y) => schritte(x, wir[0]) - schritte(y, wir[0]))[0].rolle = 'jaeger';
  if (sie.length > 3) { const rest = wach.filter(g => g.rolle === 'mann'); rest.sort((x, y) => y.c - x.c || Math.abs(x.r - MITTE) - Math.abs(y.r - MITTE))[0].rolle = 'chef'; }
  const paare = sie.filter(g => g.rolle === 'mann').flatMap(g => [1, 2, 3].map(m => ({ g, m, d: schritte(g, wir[m]) }))).sort((x, y) => x.d - y.d), vergeben = new Set();
  for (const { g, m } of paare) if (!g.mann && !vergeben.has(m)) { g.mann = m; vergeben.add(m); }
  const p = { zug: zug.id, name: zug.name, ruf: zug.ruf, s: r.s, zugNr: 1, wir, sie, hat: 0, von: -1, hoch: false, laeufe: [], ende: null };
  zeigeAbsicht(p); return p;
}

// ---------- Gegner ----------
// Jäger: zwei Felder zum Ball. Manndecker: ein Feld, torseitig neben seinen Mann. Abwehrchef: ein Feld, in die Linie zwischen Ball und Tor.
// Für alle gilt: Steht der Ball auf dem Nachbarfeld, greifen sie ihn an.
function zeigeAbsicht(p) {
  const ball = p.wir[p.hat], belegt = [], rang = g => (g.rolle === 'jaeger' ? 0 : schritte(g, ball) <= 1 ? 1 : 2);
  for (const g of [...p.sie].sort((a, b) => rang(a) - rang(b))) {
    const m = p.wir[g.mann], angriff = g.rolle === 'jaeger' || schritte(g, ball) <= 1;
    const ziel = g.schlaeft ? g : angriff ? ball : g.rolle === 'chef' ? { c: klemme(ball.c + 2, 4, HINTEN - 1), r: Math.round((ball.r + MITTE) / 2) } : g.mann === p.hat ? ball : { c: Math.min(HINTEN, m.c + 1), r: m.r + Math.sign(MITTE - m.r) * (m.c >= HINTEN - 1 ? 1 : 0) };
    const geh = (f, n) => { let q = { c: f.c, r: f.r }; for (; n > 0; n--) q = { c: q.c + Math.sign(ziel.c - q.c), r: q.r + Math.sign(ziel.r - q.r) }; return q; };
    const frei = q => drin(q) && !belegt.some(b => gleich(b, q)) && !p.wir.some((w, i) => i !== p.hat && gleich(w, q)), weg = g.rolle === 'jaeger' ? [ZUG.jaeger, 1] : [1], da = weg.map(n => geh(g, n)).find(frei) ?? { c: g.c, r: g.r };
    g.absicht = da; belegt.push(da);
  }
  // Wer auf das Feld eines Mitspielers wollte, der selbst stehen bleibt, bleibt auch stehen
  for (let n = 0; n < p.sie.length; n++) for (const g of p.sie) if (p.sie.some(o => o !== g && gleich(o, g.absicht) && gleich(o, o.absicht))) g.absicht = { c: g.c, r: g.r };
}

// ---------- Was geht gerade? ----------
export const abseitslinie = p => Math.max(p.wir[p.hat].c, ...p.sie.map(g => g.c));
// Felder, auf die Mitspieler i laufen darf. Im Abseits darf er ankommen, aber dann erst wieder angespielt werden, wenn er zu Beginn eines Zuges nicht mehr drin steht.
export function laufFelder(p, i) {
  const s = p.wir[i], n = kann[s.staerke]?.lauf ?? ZUG.lauf, aus = []; if (p.ende || p.laeufe.length >= ZUG.laeufe || p.laeufe.some(l => l.i === i) || i === p.hat) return aus;
  for (let c = s.c - n; c <= s.c + n; c++) for (let r = s.r - n; r <= s.r + n; r++) { const f = { c, r }; if (drin(f) && !gleich(f, s) && ![...p.wir, ...p.sie].some(x => gleich(x, f))) aus.push(f); }
  return aus;
}
export function dribbelFelder(p) {
  const s = p.wir[p.hat], aus = []; if (p.ende) return aus;
  for (let c = s.c - 1; c <= s.c + 1; c++) for (let r = s.r - 1; r <= s.r + 1; r++) { const f = { c, r }; if (drin(f) && !gleich(f, s) && ![...p.wir, ...p.sie].some(x => gleich(x, f))) aus.push(f); }
  return aus;
}
export const imAbseits = (p, i) => (p.laeufe.find(l => l.i === i)?.von.c ?? p.wir[i].c) > abseitslinie(p);
const bedraengt = (p, f) => p.sie.some(g => !g.schlaeft && schritte(g, f) <= 1);
// Wie sicher kommt der Pass an, und muss er hoch gespielt werden?
export function passWert(p, i) {
  const a = p.wir[p.hat], b = p.wir[i], hoch = p.sie.some(g => imWeg(g, ort(a), ort(b))), P = ZUG.pass, w = weit(ort(a), ort(b));
  return { hoch, wert: klemme(((hoch ? kann[a.staerke]?.hoch ?? P.hoch : P.flach) - P.jeMeter * Math.max(0, w - 10)) * Math.min(1.05, a.pass ** (hoch ? 0.7 : 0.4)), 0.1, 0.99) };
}
export const dribbelWert = (p, f) => (f.c > p.wir[p.hat].c && bedraengt(p, p.wir[p.hat]) ? klemme((kann[p.wir[p.hat].staerke]?.zweikampf ?? ZUG.zweikampf) * p.wir[p.hat].tempo, 0.1, 0.95) : 1);
export function torchance(p, s = p.wir[p.hat], kopf = p.hoch) {
  const S = ZUG.schuss, o = ort(s), d = weit(o, TOR), quer = (TOR.x - o.x) / d; let c = S.max * Math.exp(-d / S.weite) * quer ** 1.8 * s.schuss;
  for (const g of p.sie) if (imWeg(g, o, TOR, 2.6)) c *= S.block;
  if (bedraengt(p, s)) c *= S.eng;
  return klemme(kopf ? c * (kann[s.staerke]?.kopf ?? S.kopf) : c, S.min, S.oben);
}
// Läuft ein Gegner gleich auf dieses Feld?
export const wirdErreicht = (p, f) => p.sie.find(g => gleich(g.absicht, f)) ?? null;

// ---------- Züge ----------
export function laufe(p, i, f) { if (!laufFelder(p, i).some(x => gleich(x, f))) return false; p.laeufe.push({ i, von: { c: p.wir[i].c, r: p.wir[i].r } }); Object.assign(p.wir[i], { c: f.c, r: f.r }); return true; }
export function laufZurueck(p) { if (!p.laeufe.length || p.ende) return false; const l = p.laeufe.pop(); Object.assign(p.wir[l.i], l.von); return true; }
export const kannPassen = (p, i) => !p.ende && i !== p.hat && i >= 0 && i < p.wir.length && !imAbseits(p, i);
const wurf = p => { const r = zufall(p.s), x = r.zahl(); p.s = r.s; return x; };
const schluss = (p, art, mehr = {}) => { p.ende = { art, schuetze: p.hat, vorlage: p.von, ...mehr }; return p.ende; };
export function passe(p, i) {
  if (!kannPassen(p, i)) return false;
  const { hoch, wert } = passWert(p, i), a = p.wir[p.hat], b = p.wir[i];
  if (wurf(p) >= wert) { const g = [...p.sie].sort((x, y) => imWeg(y, ort(a), ort(b)) - imWeg(x, ort(a), ort(b)) || schritte(x, b) - schritte(y, b))[0]; schluss(p, 'abgefangen', { gegner: g?.name ?? '' }); return true; }
  p.von = p.hat; p.hat = i; p.hoch = hoch; sieLaufen(p); return true;
}
export function dribble(p, f) {
  if (!dribbelFelder(p).some(x => gleich(x, f))) return false;
  const s = p.wir[p.hat], nah = [...p.sie].sort((x, y) => schritte(x, s) - schritte(y, s))[0];
  if (wurf(p) >= dribbelWert(p, f)) { schluss(p, 'gestellt', { gegner: nah?.name ?? '' }); return true; }
  Object.assign(s, { c: f.c, r: f.r }); p.hoch = false; sieLaufen(p); return true;
}
export function schiesse(p) {
  if (p.ende) return false;
  const c = torchance(p), art = wurf(p) < c ? 'tor' : wurf(p) < 0.55 ? 'parade' : 'daneben'; schluss(p, art, { chance: c, oben: wurf(p) < 0.5 }); return true;
}
function sieLaufen(p) {
  const s = p.wir[p.hat], dieb = wirdErreicht(p, s);
  // Steht jetzt einer von uns im Weg, bleibt der Gegner stehen, und wer auf dessen Feld wollte, auch
  const steht = new Set(p.sie.filter(g => p.wir.some(w => w !== s && gleich(w, g.absicht)))); for (let n = -1; n !== steht.size;) { n = steht.size; for (const g of p.sie) if ([...steht].some(o => o !== g && gleich(o, g.absicht))) steht.add(g); }
  for (const g of p.sie) if (!steht.has(g)) Object.assign(g, { c: g.absicht.c, r: g.absicht.r });
  if (dieb) { schluss(p, 'gestellt', { gegner: dieb.name }); return; }
  p.zugNr++; p.laeufe = []; if (p.zugNr > ZUG.zuege) { schluss(p, 'vorbei'); return; }
  zeigeAbsicht(p);
}

// Was wäre nach diesem Pass oder Dribbling, wenn er ankommt? Liefert die Torchance im nächsten Zug, 0 = der Gegner ist sofort da.
export function danach(p, { i = null, f = null }) {
  const n = kopie(p); if (i !== null) { n.hoch = passWert(n, i).hoch; n.hat = i; } else { Object.assign(n.wir[n.hat], { c: f.c, r: f.r }); n.hoch = false; }
  if (wirdErreicht(n, n.wir[n.hat])) return 0; n.zugNr = 0; sieLaufen(n); return torchance(n);
}

// ---------- Der Co-Trainer rechnet mit ----------
// Sucht mit begrenzter Breite den besten Plan. Liefert die Torchance, die er damit erreicht (Pässe und Dribblings eingerechnet), und den ersten Zug.
const kopie = p => ({ ...p, wir: p.wir.map(w => ({ ...w })), sie: p.sie.map(g => ({ ...g })), laeufe: [...p.laeufe] });
// Lohnende Laufziele: wo wäre die Torchance gut, oder wo zieht der Lauf einen Gegner mit?
const ziele = (p, i, n) => laufFelder(p, i).map(f => ({ i, f, w: torchance(p, { ...p.wir[i], ...f }, false) - (wirdErreicht(p, f) ? 0.3 : 0) + 0.01 * f.c })).sort((a, b) => b.w - a.w).slice(0, n);
export function besterPlan(start, breite = 16) {
  let best = { wert: torchance(start), weg: [{ art: 'schuss' }] }, reihe = [{ p: kopie(start), wert: 1, weg: [] }];
  for (let z = start.zugNr; z < ZUG.zuege; z++) {
    const neu = new Map();
    for (const k of reihe) {
      const je = k.p.wir.map((_, i) => ziele(k.p, i, 5)), einzeln = je.flat(), laeufe = [[], ...einzeln.map(l => [l]), ...einzeln.flatMap(l => einzeln.filter(m => m.i > l.i && !gleich(l.f, m.f)).map(m => [l, m]))];
      for (const l of laeufe) {
        const q = kopie(k.p); for (const x of l) laufe(q, x.i, x.f);
        const zuege = q.wir.map((_, i) => i).filter(i => kannPassen(q, i) && !wirdErreicht(q, q.wir[i])).map(i => ({ art: 'pass', i, w: passWert(q, i) }));
        for (const f of dribbelFelder(q)) if (!wirdErreicht(q, f)) zuege.push({ art: 'dribbling', f, w: { wert: dribbelWert(q, f) } });
        for (const a of zuege) {
          const n = kopie(q); if (a.art === 'pass') { n.von = n.hat; n.hat = a.i; n.hoch = a.w.hoch; } else { Object.assign(n.wir[n.hat], a.f); n.hoch = false; }
          sieLaufen(n); if (n.ende) continue;
          const wert = k.wert * a.w.wert, c = wert * torchance(n), weg = [...k.weg, { laeufe: l, ...a }];
          if (c > best.wert) best = { wert: c, weg: [...weg, { art: 'schuss' }] };
          const schluessel = n.hat + '|' + n.wir.map(w => w.c * 9 + w.r).join() + '|' + n.sie.map(g => g.c * 9 + g.r).join(), da = neu.get(schluessel);
          if (!da || da.wert < wert) neu.set(schluessel, { p: n, wert, weg, note: c + wert * 0.02 * n.wir[n.hat].c + wert * 0.15 * Math.max(...n.wir.map(w => torchance(n, w, false))) });
        }
      }
    }
    reihe = [...neu.values()].sort((a, b) => b.note - a.note).slice(0, breite);
  }
  return best;
}
