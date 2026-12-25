// Selbsttest für das Minispiel „Der letzte Pass“. Wird von tests.js mit ausgeführt.
import { SPIELZUEGE, ZUG, ZUGTEXTE, MOMENTE, STAERKEN, ROLLEN } from '../daten/spielzuege.js';
import { neuerZug, laufe, laufZurueck, laufFelder, dribbelFelder, passe, dribble, schiesse, torchance, kannPassen, imAbseits, abseitslinie, passWert, dribbelWert, wirdErreicht, danach, besterPlan, schritte } from './spielzug.js';
import { neuesSpiel, eigenerVerein } from './liga.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, meinSpiel, szeneAufbauen, szeneBeginnen, loeseSzene, laufVorbei, spieltagSpielen, momentVon } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { zufall } from './zufall.js';

const kopie = s => JSON.parse(JSON.stringify(s)), LEUTE = ['spielmacher', 'sprinter', 'dribbler', 'kopfball'].map(staerke => ({ staerke })), alleMit = mehr => LEUTE.map(l => ({ ...l, ...mehr }));
// Testspieler: blind klickt irgendetwas Erlaubtes an, sonst schaut er sich je Zug acht Laufwege an und nimmt den besten nächsten Ball
function durchspielen(seed, zug, blind, leute = LEUTE) {
  const p = neuerZug(seed, leute, {}, zug), r = zufall(seed + 7);
  for (let n = 0; n < 30 && !p.ende; n++) {
    const letzter = p.zugNr === ZUG.zuege;
    if (blind) { const i = r.ganz(0, 3), f = laufFelder(p, i), x = r.zahl(); if (f.length && r.zahl() < 0.6) laufe(p, i, r.wahl(f)); if (letzter || x < 0.25) schiesse(p); else if (x < 0.7) passe(p, r.ganz(0, 3)); else { const d = dribbelFelder(p); if (d.length) dribble(p, r.wahl(d)); } continue; }
    let best = null; if (letzter || torchance(p) >= 0.4) { schiesse(p); continue; }
    for (let k = 0; k < 8; k++) {
      const q = kopie(p), i = r.ganz(0, 3), f = laufFelder(q, i).filter(x => x.c >= q.wir[i].c), l = f.length ? r.wahl(f) : null; if (l) laufe(q, i, l);
      q.wir.forEach((w, z) => { if (kannPassen(q, z)) { const v = danach(q, { i: z }), wert = passWert(q, z).wert * (v && v + 0.03 * w.c); if (wert > (best?.wert ?? 0)) best = { wert, i, l, z }; } });
      for (const g of dribbelFelder(q)) { const v = danach(q, { f: g }), wert = dribbelWert(q, g) * (v && v + 0.03 * g.c); if (wert > (best?.wert ?? 0)) best = { wert, i, l, g }; }
    }
    if (!best) { schiesse(p); continue; } if (best.l) laufe(p, best.i, best.l); if (best.g) dribble(p, best.g); else passe(p, best.z);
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
  const feld = ([c, r]) => c >= 0 && c < ZUG.spalten && r >= 0 && r < ZUG.reihen;
  ok('Letzter Pass: sechs Spielzüge, je vier Mitspieler und vier bis fünf Gegner auf eigenen Feldern', SPIELZUEGE.length === 6 && new Set(SPIELZUEGE.map(z => z.id)).size === 6 && SPIELZUEGE.every(z => { const alle = [...z.wir.map(w => w.f), ...z.sie]; return z.wir.length === 4 && z.sie.length >= 4 && z.sie.length <= 5 && alle.every(feld) && new Set(alle.map(String)).size === alle.length; }));
  const texte = Object.values(ZUGTEXTE).flat(), fremd = texte.flatMap(x => [...x.matchAll(/\{(\w+)\}/g)].map(m => m[1])).filter(k => !['spieler', 'vorlage', 'gegner'].includes(k));
  ok('Letzter Pass: Tickersätze nur mit bekannten Platzhaltern, kein Satz doppelt', !fremd.length && new Set(texte).size === texte.length);

  // Regeln
  const a = durchspielen(5, 'flanke'), b = durchspielen(5, 'flanke');
  ok('Letzter Pass: gleiche Szene, gleiche Klicks, gleiches Ergebnis', JSON.stringify(a) === JSON.stringify(b));
  const p = neuerZug(3, LEUTE, {}, 'flanke'), start = JSON.stringify(p), ziel = laufFelder(p, 2)[0];
  ok('Letzter Pass: zwei Mitspieler laufen je höchstens zwei Felder, der Mann am Ball nicht, zurücknehmen geht', laufFelder(p, 2).every(f => schritte(f, p.wir[2]) <= ZUG.lauf) && !laufFelder(p, 0).length && !laufe(p, 2, { c: 0, r: 0 }) && laufe(p, 2, ziel) && !laufFelder(p, 2).length && laufe(p, 1, laufFelder(p, 1)[0]) && !laufFelder(p, 3).length && laufZurueck(p) && laufZurueck(p) && JSON.stringify(p) === start);
  const mit = (staerke, id) => neuerZug(3, LEUTE.map((l, i) => (i === id ? { staerke } : { staerke: 'x' })), {}, 'flanke'), wert = (staerke, f, id = 0) => f(mit(staerke, id));
  ok('Letzter Pass: Sprinter laufen ein Feld weiter', laufFelder(mit('sprinter', 2), 2).some(f => schritte(f, p.wir[2]) === ZUG.lauf + 1));
  const hoch = q => { q.sie[0].c = 4; q.sie[0].r = 2; Object.assign(q.wir[0], { c: 3, r: 2 }); Object.assign(q.wir[1], { c: 5, r: 2 }); return passWert(q, 1); }, vorbei = q => { q.sie[0].schlaeft = false; Object.assign(q.wir[0], { c: 3, r: 2 }); Object.assign(q.sie[0], { c: 4, r: 2 }); return dribbelWert(q, { c: 4, r: 1 }); };
  ok('Letzter Pass: Spielmacher spielt hohe Bälle sicherer, Dribbler kommt eher vorbei, Kopfballstarke treffen nach hohen Bällen besser', wert('spielmacher', hoch).hoch && wert('spielmacher', hoch).wert > wert('x', hoch).wert && wert('dribbler', vorbei) > wert('x', vorbei) && wert('kopfball', q => torchance(q, q.wir[2], true), 2) > wert('x', q => torchance(q, q.wir[2], true), 2));
  const rollen = SPIELZUEGE.flatMap(z => [1, 2, 3, 4].map(n => neuerZug(n * 71, LEUTE, {}, z.id)));
  ok('Letzter Pass: immer genau ein Jäger, höchstens ein Abwehrchef, jeder Manndecker hat einen anderen Mann', rollen.every(q => { const m = q.sie.filter(g => g.rolle === 'mann').map(g => g.mann); return q.sie.every(g => ROLLEN[g.rolle]) && q.sie.filter(g => g.rolle === 'jaeger').length === 1 && q.sie.filter(g => g.rolle === 'chef').length <= 1 && m.every(x => x > 0) && new Set(m).size === m.length; }));
  ok('Letzter Pass: der Jäger läuft höchstens zwei Felder, die anderen eins', rollen.every(q => q.sie.every(g => schritte(g, g.absicht) <= (g.rolle === 'jaeger' ? ZUG.jaeger : 1))));
  const wohin = p.sie.map(g => ({ ...g.absicht })), sicher = p.wir.findIndex((w, i) => kannPassen(p, i) && !wirdErreicht(p, w)); p.wir.forEach(w => { w.pass = 99; }); passe(p, sicher);
  ok('Letzter Pass: Gegner laufen genau dorthin, wohin ihre Pfeile zeigten', p.ende || p.sie.every((g, i) => (g.c === wohin[i].c && g.r === wohin[i].r) || p.wir.some(w => w.c === wohin[i].c && w.r === wohin[i].r)), wohin);
  const M1 = neuerZug(8, LEUTE, {}, 'steil'); M1.sie.forEach(g => { g.absicht = { c: g.c, r: g.r }; }); M1.sie[0].absicht = { c: M1.wir[0].c, r: M1.wir[0].r }; const weg = dribbelFelder(M1).find(f => f.c < M1.wir[0].c && !wirdErreicht(M1, f)), M2 = kopie(M1); dribble(M1, weg);
  M2.wir[1].pass = 99; M2.sie[0].absicht = { c: M2.wir[1].c, r: M2.wir[1].r }; M2.wir[0].pass = 99; const da = danach(M2, { i: 1 }); passe(M2, 1);
  ok('Letzter Pass: Wer dem Pfeil ausweicht, behält den Ball, wer ihn dort annimmt, verliert ihn', !M1.ende && da === 0 && (M2.ende?.art === 'gestellt' || M2.ende?.art === 'abgefangen'), [M1.ende, M2.ende]);
  const A = neuerZug(4, LEUTE, {}, 'konter'); A.wir[1].c = 6; A.sie.forEach(g => { g.c = 4; }); const imA = imAbseits(A, 1) && !passe(A, 1); A.wir[1].c = 4; const hinter = laufFelder(A, 1).find(f => f.c === 6); laufe(A, 1, hinter);
  ok('Letzter Pass: Abseits gilt beim Start des Laufs, ein Steilpass in den Lauf ist erlaubt', imA && abseitslinie(A) === 4 && A.wir[1].c === 6 && kannPassen(A, 1));
  const alle = SPIELZUEGE.flatMap(z => Array.from({ length: 40 }, (_, i) => durchspielen(i * 31 + 1, z.id, i % 2 === 0)));
  ok('Letzter Pass: jede Szene endet nach höchstens vier Zügen, nie stehen zwei auf einem Feld, Torchance immer in den Grenzen', alle.every(x => x.ende && x.zugNr <= ZUG.zuege + 1 && (x.ende.chance === undefined || (x.ende.chance >= ZUG.schuss.min && x.ende.chance <= ZUG.schuss.oben)) && (x.ende.art === 'gestellt' || new Set([...x.wir, ...x.sie].map(f => f.c * 9 + f.r)).size === x.wir.length + x.sie.length)));
  // Schwierigkeit: wahllos tippen lohnt nie, mit Hinsehen etwa so gut wie der Würfel, bessere Spieler helfen
  const blind = quote(true), normal = quote(false), stark = quote(false, alleMit({ tempo: 1.1, pass: 1.2, schuss: 1.2 })), schwach = quote(false, alleMit({ tempo: 0.9, pass: 0.85, schuss: 0.85 }));
  ok('Letzter Pass: wahllos klicken bringt unter 10 % Tore, einen Zug vorausdenken etwa so viele wie der Würfel', blind < 0.1 && normal > 0.2 && normal < 0.45, { blind, normal });
  ok('Letzter Pass: bessere Spieler treffen öfter', stark > normal && normal > schwach, { stark, normal, schwach });
  ok('Letzter Pass: derselbe Spielzug beginnt immer wieder anders', new Set(Array.from({ length: 20 }, (_, n) => { const x = neuerZug(n * 53, LEUTE, {}, 'steil'); return [...x.wir, ...x.sie].map(f => f.c * 9 + f.r).join(); })).size >= 15);
  const plaene = SPIELZUEGE.flatMap(z => [1, 2, 3, 4, 5].map(n => besterPlan(neuerZug(n * 53, LEUTE, {}, z.id)).wert));
  ok('Letzter Pass: für jeden Spielzug gibt es einen guten Plan', plaene.every(w => w > 0.2) && plaene.reduce((x, w) => x + w, 0) / plaene.length > 0.38, plaene.map(w => w.toFixed(2)));

  // Im Spieltag
  const { s, vor } = bisSzene(500), sp = s && meinSpiel(s);
  ok('Letzter Pass: aus einer eigenen Großchance wird eine Szene, noch ohne Schuss und Tor', !!sp?.szene && sp.tore.join() === meinSpiel(vor).tore.join() && s.lauf.szenen >= 1); if (!s) return;
  const q = szeneAufbauen(s), kader = eigenerVerein(s).kader;
  ok('Letzter Pass: es spielen vier verschiedene eigene Spieler, der Schütze der Chance ist dabei', new Set(q.wir.map(w => w.spieler)).size === 4 && q.wir.every(w => kader.some(k => k.id === w.spieler && k.name === w.name)) && q.wir.some(w => w.spieler === sp.szene.id));
  ok('Letzter Pass: die Stärke ist der beste Wert aus dem Kader', q.wir.every(w => { const x = kader.find(k => k.id === w.spieler).werte, st = STAERKEN.find(y => y.id === w.staerke); return ['tec', 'tmp', 'ueb', 'kra'].every(k => x[k] <= x[st.wert]); }));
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
  const NE = kopie(s), geg = meinSpiel(NE).seiten[1 - i], frisch = geg.auf[3]; Object.assign(meinSpiel(NE).szene, { grund: 'wechsel', neu: frisch }); const ne = szeneAufbauen(NE); ok('Letzter Pass: der eben Eingewechselte steht auf dem Platz, wird genannt und passt nicht auf', ne.neu === 0 && ne.grund.startsWith(ne.sie[0].name) && ne.sie[0].schlaeft && ne.sie[0].absicht.c === ne.sie[0].c && ne.sie[0].absicht.r === ne.sie[0].r);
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
