// Selbsttest für das Minispiel „Der letzte Pass“. Wird von tests.js mit ausgeführt.
import { SPIELZUEGE, ZUG, ZUGTEXTE, MOMENTE } from '../daten/spielzuege.js';
import { neuerZug, schritt, passe, schiesse, torchance, passweg, kannPassen, amBall, abseitslinie } from './spielzug.js';
import { neuesSpiel, eigenerVerein } from './liga.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, meinSpiel, szeneAufbauen, szeneBeginnen, loeseSzene, laufVorbei, spieltagSpielen, momentVon } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { zufall } from './zufall.js';

const kopie = s => JSON.parse(JSON.stringify(s)), LEUTE = [{}, {}, {}, {}], DT = 1 / 60;
// Testspieler: blind tippt wahllos, sonst sucht er mit etwas Reaktionszeit den besten freien Mitspieler
function durchspielen(seed, zug, blind, leute = LEUTE) {
  const p = neuerZug(seed, leute, {}, zug), r = zufall(seed + 7); let wart = 0.5;
  for (let n = 0; n < 6000 && !p.ende; n++) {
    schritt(p, DT); if (p.phase !== 'lauf') { if (p.phase === 'flug') wart = 0.5; continue; }
    if ((wart -= DT) > 0) continue; wart = blind ? 0.6 : 0.15;
    if (blind) { const x = r.ganz(0, 4); if (x === 4) schiesse(p); else passe(p, x); continue; }
    const c = torchance(p), s = amBall(p), nah = Math.min(...p.sie.map(d => Math.hypot(d.x - s.x, d.y - s.y))); let best = -1, w = 0;
    p.wir.forEach((m, i) => { if (!kannPassen(p, i)) return; const v = Math.max(0, passweg(p, i) + r.normal(0, 0.2)) * (torchance(p, m) + 0.06); if (v > w) { w = v; best = i; } });
    if (c >= 0.45 || (c > w && nah < 2) || (p.paesse >= 3 && nah < 2.4) || p.t > 7) schiesse(p); else if (best >= 0 && w > c * 1.15 && (w > 0.22 || nah < 3)) passe(p, best);
  }
  return p;
}
const quote = (blind, leute, n = 60) => { let tore = 0; for (const z of SPIELZUEGE) for (let i = 0; i < n; i++) if (durchspielen(i * 7919 + 3, z.id, blind, leute).ende?.art === 'tor') tore++; return tore / n / SPIELZUEGE.length; };
// Spielt Spieltage, bis eine Szene wartet
function bisSzene(seed) {
  for (let k = 0; k < 10; k++) { const s = neuesSpiel(seed + k); starteSpieltag(s); while (!laufVorbei(s)) { const vor = kopie(s); naechsteMinute(s, { szenen: true }); if (meinSpiel(s).szene) return { s, vor }; } }
  return {};
}

export function spielzugTests(ok) {
  // Inhalte
  ok('Letzter Pass: sechs Spielzüge, je vier Mitspieler und drei bis vier Gegner auf dem Platz', SPIELZUEGE.length === 6 && new Set(SPIELZUEGE.map(z => z.id)).size === 6 && SPIELZUEGE.every(z => z.wir.length === 4 && z.sie.length >= 3 && z.sie.length <= 4 && z.wir.slice(1).every(w => w.lauf.length) && [...z.wir.map(w => [w.x, w.y]), ...z.sie].every(([x, y]) => x > 0 && x < ZUG.laenge && y > 0 && y < ZUG.breite)));
  const texte = Object.values(ZUGTEXTE).flat(), fremd = texte.flatMap(x => [...x.matchAll(/\{(\w+)\}/g)].map(m => m[1])).filter(k => !['spieler', 'vorlage', 'gegner'].includes(k));
  ok('Letzter Pass: Tickersätze nur mit bekannten Platzhaltern, kein Satz doppelt', !fremd.length && new Set(texte).size === texte.length);

  // Regeln
  const a = durchspielen(5, 'flanke'), b = durchspielen(5, 'flanke');
  ok('Letzter Pass: gleiche Szene, gleiche Klicks, gleiches Ergebnis', JSON.stringify(a) === JSON.stringify(b));
  const p = neuerZug(3, LEUTE, {}, 'rueckpass'); ok('Letzter Pass: vor dem Anpfiff der Szene geht weder Pass noch Schuss', !passe(p, 1) && !schiesse(p));
  while (p.phase === 'bereit') schritt(p, DT);
  ok('Letzter Pass: kein Pass zu sich selbst, der erste Pass zählt', !passe(p, 0) && passe(p, 1) && p.paesse === 1 && p.phase === 'flug');
  ok('Letzter Pass: Tippen im Flug wird vorgemerkt', passe(p, 2) && p.plan?.i === 2 && schiesse(p) && p.plan.art === 'schuss');
  p.phase = 'lauf'; p.hat = 1; p.flug = null; p.paesse = ZUG.paesse; ok('Letzter Pass: nach drei Pässen ist Schluss mit Passen', !passe(p, 2));
  const still = neuerZug(9, LEUTE, {}, 'konter'); let abseits = false; for (let n = 0; n < 6000 && !still.ende; n++) { schritt(still, DT); if (still.phase === 'lauf' && still.wir.some((w, i) => i !== still.hat && w.x > abseitslinie(still) + 1.5)) abseits = true; }
  ok('Letzter Pass: wer nichts tut, verliert den Ball, und niemand läuft ins Abseits', ['gestellt', 'vorbei'].includes(still.ende?.art) && !abseits, still.ende);
  const alle = SPIELZUEGE.flatMap(z => Array.from({ length: 40 }, (_, i) => durchspielen(i * 31 + 1, z.id, i % 2 === 0)));
  ok('Letzter Pass: jede Szene endet, meist in wenigen Sekunden, Torchance immer zwischen 3 und 88 %', alle.every(x => x.ende && x.t <= ZUG.dauer + 0.1 && (x.ende.chance === undefined || (x.ende.chance >= ZUG.schuss.min && x.ende.chance <= ZUG.schuss.oben))));

  // Schwierigkeit: wahllos tippen lohnt nie, mit Hinsehen etwa so gut wie der Würfel, bessere Spieler helfen
  const blind = quote(true), normal = quote(false), stark = quote(false, LEUTE.map(() => ({ tempo: 1.1, pass: 1.2, schuss: 1.2 }))), schwach = quote(false, LEUTE.map(() => ({ tempo: 0.9, pass: 0.85, schuss: 0.85 })));
  ok('Letzter Pass: wahllos tippen bringt unter 15 % Tore, hinsehen mehr als doppelt so viele', blind < 0.15 && normal > blind * 2 && normal > 0.22 && normal < 0.45, { blind, normal });
  ok('Letzter Pass: bessere Spieler treffen öfter', stark > normal && normal > schwach, { stark, normal, schwach });

  // Im Spieltag
  const { s, vor } = bisSzene(500), sp = s && meinSpiel(s);
  ok('Letzter Pass: aus einer eigenen Großchance wird eine Szene, noch ohne Schuss und Tor', !!sp?.szene && sp.tore.join() === meinSpiel(vor).tore.join() && s.lauf.szenen >= 1); if (!s) return;
  const q = szeneAufbauen(s), kader = eigenerVerein(s).kader;
  ok('Letzter Pass: es spielen vier verschiedene eigene Spieler, der Schütze der Chance ist dabei', new Set(q.wir.map(w => w.spieler)).size === 4 && q.wir.every(w => kader.some(k => k.id === w.spieler && k.name === w.name)) && q.wir.some(w => w.spieler === sp.szene.id));
  ok('Letzter Pass: zweimal aufbauen ergibt dieselbe Szene', JSON.stringify(q) === JSON.stringify(szeneAufbauen(s)));
  const T = kopie(s), schuetze = q.wir[1], geber = q.wir[0], e = loeseSzene(T, { art: 'tor', schuetze: schuetze.spieler, vorlage: geber.spieler, zug: q.zug }), t = meinSpiel(T), i = sp.szene.seite;
  ok('Letzter Pass: Tor zählt mit Schütze und Vorlage', t.tore[i] === sp.tore[i] + 1 && t.tore_liste.at(-1).id === schuetze.spieler && e[0].art === 'tor' && e[0].zug.vorlage === geber.name && !t.szene && T.letzterZug === q.zug);
  const V = kopie(s), ev = loeseSzene(V, { art: 'abgefangen', schuetze: undefined, vorlage: undefined, gegner: q.sie[0].name, zug: q.zug });
  ok('Letzter Pass: Ballverlust zählt nicht als Schuss', ev[0].art === 'zugVorbei' && meinSpiel(V).stat[i].schuesse === sp.stat[i].schuesse && meinSpiel(V).tore.join() === sp.tore.join());
  const C = kopie(s), ec = loeseSzene(C); ok('Letzter Pass: der Co-Trainer würfelt wie bei jeder anderen Chance', ec.length === 1 && !ec[0].zug && !meinSpiel(C).szene && meinSpiel(C).stat[i].schuesse === sp.stat[i].schuesse + 1);
  ok('Letzter Pass: ohne offene Szene passiert nichts doppelt', loeseSzene(C).length === 0);
  // Warum gerade jetzt?
  ok('Letzter Pass: jeder Moment hat einen Grund und mindestens zwei passende Spielzüge', MOMENTE.length === 6 && MOMENTE.every(m => m.text && m.titel && m.zuege.length >= 2 && m.zuege.every(z => SPIELZUEGE.some(x => x.id === z))));
  ok('Letzter Pass: die Szene nennt ihren Grund ohne offene Platzhalter und spielt einen passenden Spielzug', q.grund.length > 20 && !/[{}]/.test(q.grund) && q.kapitaen && MOMENTE.find(m => m.id === sp.szene.grund).zuege.includes(q.zug), q.grund);
  const M = neuesSpiel(77); starteSpieltag(M); const ms = meinSpiel(M), wo = ms.heim === M.eigen ? 0 : 1, lage = (tore, m, mehr = {}) => { Object.assign(ms, { tore: wo ? [tore[1], tore[0]] : tore, tore_liste: [], karten: [] }, mehr); return momentVon(M, ms, wo, m)?.grund ?? ''; };
  ok('Letzter Pass: normale Spielminuten haben keinen Moment', lage([0, 0], 20) === '' && lage([1, 0], 60) === '' && lage([3, 0], 85) === '' && lage([0, 3], 85) === '');
  ok('Letzter Pass: Schlussphase, Führung, Wiederanpfiff, Gegentor und Platzverweis werden erkannt', lage([0, 0], 80) === 'schluss' && lage([0, 1], 80) === 'schluss' && lage([1, 0], 80) === 'deckel' && lage([0, 0], 48) === 'anpfiff'
    && lage([0, 1], 30, { tore_liste: [{ minute: 27, seite: 1 - wo }] }) === 'antwort' && lage([0, 0], 30, { karten: [{ minute: 25, seite: 1 - wo, art: 'rot' }] }) === 'rot' && lage([0, 0], 30, { karten: [{ minute: 25, seite: wo, art: 'rot' }] }) === '');
  const RO = kopie(s); meinSpiel(RO).szene.grund = 'rot'; const ro = szeneAufbauen(RO); ok('Letzter Pass: in Überzahl steht ein Verteidiger weniger auf dem Platz', ro.sie.length === SPIELZUEGE.find(z => z.id === ro.zug).sie.length - 1);
  const NE = kopie(s), geg = meinSpiel(NE).seiten[1 - i], frisch = geg.auf[3]; Object.assign(meinSpiel(NE).szene, { grund: 'wechsel', neu: frisch }); const ne = szeneAufbauen(NE); ok('Letzter Pass: der eben Eingewechselte steht auf dem Platz, wird genannt und passt nicht auf', ne.neu === 0 && ne.grund.startsWith(ne.sie[0].name) && ne.sie[0].tempo < 0.6);
  // Speichern
  const S = kopie(s); szeneBeginnen(S); const g = importText(exportText(S)), k = kopie(s); meinSpiel(k).szene.id = 999999; const kaputt = importText(exportText(k));
  ok('Letzter Pass: offene Szene übersteht Speichern und Laden, auch mittendrin', g.ok && meinSpiel(g.stand)?.szene?.begonnen === true && JSON.stringify(szeneAufbauen(g.stand)) === JSON.stringify(q), g.grund);
  ok('Letzter Pass: Szene mit fremdem Spieler verwirft nur den Spieltag', kaputt.ok && !kaputt.stand.lauf);
  const O = neuesSpiel(501); O.ohneSzenen = true; O.letzterZug = 'quatsch'; const o = importText(exportText(O)); ok('Letzter Pass: Abschalten wird gemerkt, Unsinn wird bereinigt', o.ok && o.stand.ohneSzenen === true && o.stand.letzterZug === undefined);
  const E = kopie(s); beendeSpieltag(E); ok('Letzter Pass: Spieltag lässt sich auch mit offener Szene beenden', !E.lauf);
  // Häufigkeit und Simulation
  let szenen = 0, hoechstens = 0, spiele = 0; for (let n = 0; n < 40; n++) { const x = neuesSpiel(900 + n); starteSpieltag(x); while (!laufVorbei(x)) naechsteMinute(x, { szenen: true }); spiele++; szenen += x.lauf.szenen ?? 0; hoechstens = Math.max(hoechstens, x.lauf.szenen ?? 0); }
  ok('Letzter Pass: im Schnitt knapp eine Szene je Spiel, nie mehr als zwei', szenen / spiele > 0.4 && szenen / spiele < 1.3 && hoechstens <= 2, szenen / spiele);
  const N = neuesSpiel(502); starteSpieltag(N); let je = false; while (!laufVorbei(N)) { naechsteMinute(N); je ||= !!meinSpiel(N).szene; } spieltagSpielen(N); ok('Letzter Pass: ohne Bildschirm entstehen keine Szenen', !je);
}
