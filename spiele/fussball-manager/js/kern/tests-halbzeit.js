// Regeltests zur Halbzeit: Ansprache mit Barometer, Bericht des Co-Trainers, Kniffe, Speichern.
import { HALBZEIT, KNIFFE } from '../daten/halbzeit.js';
import { REDE, LAUNEN, SAETZE } from '../daten/ansprachen.js';
import { LAGEN, THEMEN } from '../daten/spiellagen.js';
import { neuesSpiel, spielerVon, eigenerVerein } from './liga.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, istHalbzeit, laufVorbei, meinSpiel, meineSeite, bankVon, wechsle, setzeSchluss } from './spieltag.js';
import { kabine, sageSatz, stufeBei, kabinenLaune, kabinenZitat, bericht, lageZahlen, passtLage, setzeMittel, kniffKarten, spieleKniff, planWirkung, torFolge, praemieBetrag, freibierBetrag } from './halbzeit.js';
import { exportText, importText } from './speicher.js';
import { BELOHNUNG } from './rekorde.js';

const kopie = x => JSON.parse(JSON.stringify(x)), nah = (a, b) => Math.abs(a - b) < 0.0011;
const zurHalbzeit = seed => { const X = neuesSpiel(seed); starteSpieltag(X); while (!istHalbzeit(X.lauf)) naechsteMinute(X); return X; };
const lageVon = X => LAGEN.find(l => l.id === meineSeite(X).hz.lage);
const falscherPlan = X => bericht(X).antworten.find(a => a.id !== lageVon(X).best && a.id !== lageVon(X).ok && !a.gestrichen).id;

export function halbzeitTests(ok) {
  const H = zurHalbzeit(1600);
  // ---------- Ansprache ----------
  const lage = (tore, schuesse, karten = {}, spaet = false) => {
    const X = kopie(H), sp = meinSpiel(X), i = sp.heim === X.eigen ? 0 : 1;
    sp.tore[i] = tore[0]; sp.tore[1 - i] = tore[1]; sp.stat[i].schuesse = schuesse[0]; sp.stat[1 - i].schuesse = schuesse[1]; Object.assign(sp.stat[i], { gelb: 0, rot: 0 }, karten);
    sp.tore_liste = Array.from({ length: tore[1] }, () => ({ minute: spaet ? 44 : 10, seite: 1 - i, name: 'X', id: 0 }));
    return X;
  };
  const faelle = [['hitzig', lage([1, 0], [3, 1], { gelb: 2 })], ['geknickt', lage([0, 2], [2, 3])], ['geknickt', lage([0, 1], [2, 2], {}, true)], ['gluecklos', lage([0, 0], [4, 1])], ['bequem', lage([2, 0], [4, 1])], ['bequem', lage([1, 0], [1, 3])], ['hungrig', lage([1, 0], [4, 1])], ['schlaefrig', lage([0, 0], [0, 1])], ['wartend', lage([1, 1], [2, 2])]];
  ok('Ansprache: die Stimmung folgt aus Spielstand, Schüssen, Karten und spätem Gegentor', faelle.every(([soll, X]) => kabinenLaune(X) === soll && LAUNEN[soll].zitate.includes(kabinenZitat(X))), faelle.map(([s, X]) => [s, kabinenLaune(X)]));
  const arten = Object.keys(REDE.arten), sag = (X, art) => sageSatz(X, kabine(X).saetze.find(s => s.art === art).id);
  const saetze = arten.flatMap(a => SAETZE[a]);
  ok('Ansprache: mindestens zwanzig Sätze je Art, keiner doppelt, jeder mit Reaktion, kurz genug', arten.every(a => SAETZE[a].length >= 20) && new Set(saetze.map(s => s[0])).size === saetze.length && saetze.every(([t, r]) => t.length <= 62 && r.length > 9 && r.length <= 84 && !/[{}]/.test((t + r).replaceAll('{name}', ''))), saetze.filter(([t, r]) => t.length > 62 || r.length > 84));
  ok('Ansprache: Barometer deckt 0 bis 100 ab, genau eine Stufe ist das Ziel und die beste', stufeBei(0) === REDE.stufen[0] && stufeBei(100) === REDE.stufen.at(-1) && REDE.stufen.filter(s => s.ziel).length === 1 && REDE.stufen.every(s => s.ziel || s.moral < REDE.stufen.find(z => z.ziel).moral));
  { const X = lage([0, 0], [2, 2]), se = meineSeite(X), m = se.moral, k = kabine(X), vor = k.temp, e = sag(X, 'heiss'), k2 = kabine(X);
    ok('Ansprache: drei Sätze liegen aus, vorher wirkt nichts, danach folgt die Moral dem Barometer', k.saetze.length === 3 && k.moral === 0 && e.temp - vor >= REDE.arten.heiss.von && e.temp - vor <= REDE.arten.heiss.bis && nah(se.moral, m * stufeBei(e.temp).moral) && k2.rest === REDE.saetze - 1);
    ok('Ansprache: nach dem Satz kommt seine Reaktion und ein neuer Satz derselben Art', k2.zitat === e.folge && k2.saetze[2].id !== k.saetze[2].id && k2.saetze[2].art === 'heiss' && k2.saetze[0].id === k.saetze[0].id);
    for (let i = 1; i < REDE.saetze; i++) sag(X, i % 2 ? 'kuehl' : 'warm'); const z = kabine(X), alt = se.moral;
    ok('Ansprache: höchstens fünf Sätze, es zählt nur der letzte Stand', z.rest === 0 && nah(se.moral, m * stufeBei(z.temp).moral) && !sageSatz(X, z.saetze[0].id).ok && se.moral === alt); }
  { const an = w => { const X = lage([0, 0], [2, 2]), k = kabine(X); return sageSatz(X, k.saetze[2].id, w).temp - k.temp; }, A = REDE.arten.heiss;
    ok('Ansprache: der gestoppte Zeiger bestimmt die Wirkung innerhalb der Spanne, Unsinn bleibt in den Grenzen', an(0) === A.von && an(1) === A.bis && an(0.4) === Math.round(A.von + (A.bis - A.von) * 0.4) && an(7) === A.bis && an(-3) === A.von && an(NaN) === A.von); }
  { const frueh = []; for (const id in LAUNEN) for (const art of arten) { const l = LAUNEN[id], mal = l.eigen?.art === art ? l.eigen.mal : 1, i = REDE.stufen.findIndex(z => z.ziel), von = l.start - REDE.streuung + Math.round(REDE.arten[art].von * mal), bis = l.start + REDE.streuung + Math.round(REDE.arten[art].bis * mal); if (bis > REDE.stufen[i - 1].bis && von <= REDE.stufen[i].bis) frueh.push([id, art, von, bis]); }
    ok('Ansprache: kein erster Satz kann schon ins Ziel führen, es braucht immer mehrere Anläufe', !frueh.length, frueh); }
  { const span = (tore, schuesse, karten, art) => kabine(lage(tore, schuesse, karten)).saetze.find(s => s.art === art).spanne;
ok('Ansprache: Niedergeschlagene reagieren auf Geschrei schwächer, Schläfrige stärker (Gegenprobe: Ratlose normal)', span([0, 2], [2, 3], {}, 'heiss')[1] < REDE.arten.heiss.bis && span([0, 0], [0, 1], {}, 'heiss')[1] > REDE.arten.heiss.bis && span([1, 1], [2, 2], {}, 'heiss')[1] === REDE.arten.heiss.bis); }
  { const X = lage([1, 1], [2, 2]), gehoert = [], doppelt = []; for (let n = 0; n < 12; n++) { X.lauf.zufall += 991; Object.assign(meineSeite(X).hz, { temp: -1, hand: [], gesagt: [], rede: 0 }); const da = kabine(X).saetze.map(s => s.id); da.forEach(id => { if (gehoert.slice(-15).includes(id)) doppelt.push(id); }); gehoert.push(...da); }
    ok('Ansprache: in fünf Spielen hintereinander liegt kein Satz zweimal aus', !doppelt.length && X.reden.length <= REDE.gemerkt, doppelt); }
  { const X = lage([1, 1], [2, 2]), a = kabine(kopie(X)), b = kabine(kopie(X)); sag(X, 'warm'); const Y = kopie(X), c = kabine(X), d = kabine(Y);
    ok('Ansprache: Neuladen ändert weder Barometer noch Sätze', JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(c) === JSON.stringify(d) && sag(X, 'heiss').temp === sag(Y, 'heiss').temp); }
  // ---------- Bericht des Co-Trainers ----------
  const heil = t => typeof t === 'string' && t.length > 9 && !/[{}]|undefined|NaN|einer von ihnen/.test(t);
  const kaputteLage = LAGEN.filter(l => { const m = Object.keys(l.optionen), n = Object.keys(l.nein); return m.length !== 4 || !m.includes(l.best) || n.length !== 3 || n.includes(l.best) || n.some(x => !m.includes(x)) || (l.ok && !n.includes(l.ok)) || m.some(x => !['angriff', 'abwehr'].includes(l.optionen[x].teil)); }).map(l => l.id);
  ok('Co-Trainer: mindestens 45 Fälle, jeder mit vier Maßnahmen, einer besten und drei begründeten anderen', LAGEN.length >= 45 && new Set(LAGEN.map(l => l.id)).size === LAGEN.length && !kaputteLage.length, kaputteLage);
  const starr = THEMEN.filter(t => t.faelle.length < 2 || new Set(t.faelle.map(f => f.best)).size !== t.faelle.length).map(t => t.id);
  ok('Co-Trainer: dieselbe Beobachtung zum Gegner verlangt in jedem Fall etwas anderes, Auswendiglernen hilft nicht', !starr.length, starr);
  let sauber = 0, passt = 0; const N = 40, gesehen = new Set(), launen = new Set(), karten = new Set(), stellen = [0, 0, 0, 0]; let drei = 0;
  for (let n = 0; n < N; n++) {
    const X = zurHalbzeit(1700 + n), e = lageZahlen(X), a = bericht(X), l = lageVon(X);
    if (heil(a.text) && a.antworten.length === 4 && new Set(a.antworten.map(o => o.id)).size === 4 && a.antworten.every(o => heil(o.text)) && a.antworten.some(o => o.id === l.best) && a.richtig === undefined && a.grund === undefined) sauber++;
    if (passtLage(l, e)) passt++;
    stellen[a.antworten.findIndex(o => o.id === l.best)]++;
    gesehen.add(l.id); launen.add(kabinenLaune(X));
    if (n % 2) for (const id of meineSeite(X).auf) if (id) meineSeite(X).kond[id] = 55; // müde Mannschaft: Eistonne möglich
    const k = kniffKarten(X); k.forEach(x => karten.add(x.id));
    if (k.length === 3 && new Set(k.map(x => x.id)).size === 3 && k.every(x => x.moeglich && !/[{}]|undefined/.test(x.plus + x.minus + x.folge))) drei++;
  }
  ok('Co-Trainer: in 40 Spielen vollständiger Text, vier verschiedene Antworten, Lösung vorher nicht verraten', sauber === N, sauber);
  ok('Co-Trainer: der Bericht passt zu Spielstand, Ballbesitz, Frische, Formation und Taktik des Gegners', passt === N, passt);
  ok('Co-Trainer: die richtige Antwort steht nicht immer an derselben Stelle', stellen.every(x => x >= 4), stellen);
  ok('Halbzeit: Abwechslung bei Lagen, Stimmungen und Kniffen', gesehen.size >= 15 && launen.size >= 5 && karten.size === Object.keys(KNIFFE).length, [[...gesehen], [...launen], [...karten]]);
  ok('Kniffe: immer drei verschiedene spielbare Karten mit fertigen Texten', drei === N, drei);
  { const alle = []; for (const l of LAGEN) { const X = kopie(H); bericht(X); meineSeite(X).hz.lage = l.id; const a = bericht(X); if (!heil(a.text) || a.text.length > 320 || a.antworten.some(o => o.text.length > 74)) alle.push([l.id, a.text.length]); for (const o of a.antworten) { const Y = kopie(X), note = setzeMittel(Y, o.id).note, g = bericht(Y), soll = o.id === l.best ? 'treffer' : o.id === l.ok ? 'vertretbar' : 'daneben'; if (note !== soll || g.note !== soll || !heil(g.grund) || (g.warum + g.grund).length > 235 || (soll === 'treffer') !== (g.warum === '') || (g.warum && !heil(g.warum))) alle.push([l.id, o.id, (g.warum + g.grund).length]); } }
    ok('Co-Trainer: jeder Fall hat vollständige und nicht zu lange Texte, jede Maßnahme ein Urteil mit Begründung', !alle.length, alle); }
  { const X = kopie(H), folge = []; for (let n = 0; n < 24; n++) { meineSeite(X).hz.lage = ''; X.lauf.zufall += 991; bericht(X); folge.push(meineSeite(X).hz.lage); }
    ok('Co-Trainer: kein Fall kommt innerhalb von acht Spielen wieder, kein Thema innerhalb von vier', folge.every((id, i) => !folge.slice(Math.max(0, i - 8), i).includes(id) && !folge.slice(Math.max(0, i - 4), i).some(x => x.split('-')[0] === id.split('-')[0])) && X.lagen.length <= HALBZEIT.lagenGemerkt, folge); }
  const S = kopie(H); S.verein.personal.scout = 2; S.verein.stab.scout = { wer: 'adler', auftrag: 'gegner', seit: S.verein.zaehler - 1, nutzen: 0 };
  { const a = bericht(S), weg = a.antworten.filter(o => o.gestrichen);
    ok('Co-Trainer: Scout mit Auftrag „Gegner ausspähen“ streicht genau eine falsche Antwort (Gegenprobe: ohne nicht)', weg.length === 1 && weg[0].id !== lageVon(S).best && weg[0].id !== lageVon(S).ok && !setzeMittel(S, weg[0].id).ok && bericht(kopie(H)).antworten.every(o => !o.gestrichen)); }
  bericht(H);
  const plan = lageVon(H).best, falsch = falscherPlan(H);
  { const R = zurHalbzeit(1600), Q = kopie(R), W = kopie(H), raus = meineSeite(W).hz.wer.schnell; const vorher = bericht(W).text; meineSeite(W).auf[meineSeite(W).auf.indexOf(raus)] = null;
    ok('Halbzeit: nach dem Neuladen gleicher Bericht, gleiche Karten, gleiches Zitat, auch nach einem Wechsel', JSON.stringify(bericht(R)) === JSON.stringify(bericht(Q)) && JSON.stringify(kniffKarten(kopie(H))) === JSON.stringify(kniffKarten(kopie(H))) && kabinenZitat(kopie(H)) === kabinenZitat(H) && bericht(W).text === vorher); }
  { const mitPlan = (id, note) => { const X = kopie(H); meineSeite(X).hz.lage = id; const l = lageVon(X), e = setzeMittel(X, note === 'best' ? l.best : note === 'ok' ? l.ok : falscherPlan(X)); return { X, e, w: m => planWirkung(meineSeite(X), m) }; };
    const an = mitPlan('kette-1', 'best'), ab = mitPlan('zehner-1', 'best'), mittel = mitPlan('kette-1', 'ok'), f = mitPlan('kette-1', 'nein');
    ok('Co-Trainer: beste Maßnahme stärkt Angriff oder Abwehr, vertretbare etwas, falsche schwächt, erst nach der Pause, nur ein Versuch', an.w(45).angriff === 1 && nah(an.w(60).angriff, HALBZEIT.treffer) && an.w(60).abwehr === 1 && nah(ab.w(60).abwehr, HALBZEIT.treffer) && ab.w(60).angriff === 1 && nah(mittel.w(60).angriff, HALBZEIT.vertretbar) && nah(f.w(60).angriff, HALBZEIT.daneben) && !setzeMittel(f.X, 'tief').ok);
    setzeSchluss(meineSeite(an.X), true);
    ok('Schlussoffensive (Taktik) wirkt zusätzlich ab Minute 75', nah(an.w(74).abwehr, 1) && nah(an.w(75).abwehr, 0.8) && nah(an.w(80).angriff, HALBZEIT.treffer * 1.15)); }
  // ---------- Kniffe ----------
  const mit = id => { const X = kopie(H), se = meineSeite(X), leute = eigenerVerein(X).kader; se.hz.karten = [{ id, spieler: id === 'joker' ? bankVon(X, se).find(s => s.pos !== 'TW').id : id === 'fokus' ? se.auf.find(x => spielerVon(eigenerVerein(X), x).pos === 'ST') : 0 }]; return { X, se, leute }; };
  { const { X, se } = mit('praemie'), m = se.moral; const e = spieleKniff(X, 'praemie');
    ok('Kniff Siegprämie: Moral +4 %, danach ist kein zweiter Kniff möglich', e.ok && nah(se.moral, m * 1.04) && !spieleKniff(X, 'praemie').ok);
    const geld = (sieg, an) => { BELOHNUNG.an = false; try { const Q = mit('praemie').X, sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; sp.tore[i] = sieg ? 19 : 0; sp.tore[1 - i] = sieg ? 0 : 19; if (an) spieleKniff(Q, 'praemie'); const tag = Q.spieltag + 1; beendeSpieltag(Q); return Q.buchungen.filter(b => b.art === 'gehaelter' && b.spieltag === tag && b.saison === H.saison).reduce((q, b) => q + b.betrag, 0); /* nur die Gehälter mit der Prämie, Zuschauer schwanken mit dem Spielverlauf */ } finally { BELOHNUNG.an = true; } };
    ok('Kniff Siegprämie: kostet bei Sieg genau den Betrag auf der Karte, bei Niederlage nichts', geld(true, true) - geld(true, false) === -praemieBetrag(H) && geld(false, true) === geld(false, false) && geld(false, false) < 0); }
  { const { X, se } = mit('joker'), id = se.hz.karten[0].spieler, vorher = se.wechsel, e = spieleKniff(X, 'joker');
    ok('Kniff Joker: kommt sofort ins Spiel, verbraucht einen Wechsel, Angriff +7 % solange er spielt', e.ok && se.auf.includes(id) && se.wechsel === vorher + 1 && nah(planWirkung(se, 60).angriff, 1.07) && (se.auf[se.auf.indexOf(id)] = null, planWirkung(se, 60).angriff === 1));
    const { X: Y, se: sy } = mit('joker'), j = sy.hz.karten[0].spieler; wechsle(Y, sy, sy.auf.length - 1, j);
    ok('Kniff Joker (Gegenprobe): wer ihn selbst einwechselt, kann die Karte nicht mehr spielen', !kniffKarten(Y)[0].moeglich && !spieleKniff(Y, 'joker').ok && sy.hz.kniff === ''); }
  { const { X, se } = mit('fokus'), id = se.hz.karten[0].spieler, k = se.kond[id]; spieleKniff(X, 'fokus');
    ok('Kniff Alle Bälle auf einen: Angriff +5 %, kostet ihn 15 Frische', nah(planWirkung(se, 60).angriff, 1.05) && nah(se.kond[id], k - 15)); }
  { const { X, se } = mit('eis'); se.auf.forEach((id, i) => { se.kond[id] = 40 + i * 4; }); const vor = { ...se.kond }; spieleKniff(X, 'eis'); const plus = se.auf.filter(id => se.kond[id] === vor[id] + 25);
    ok('Kniff Eistonne: genau die fünf müdesten Feldspieler bekommen 25 Frische', plus.length === 5 && se.auf.filter(id => se.kond[id] !== vor[id]).length === 5 && plus.every(id => vor[id] <= 60)); }
  { let gut = 0; const n = 60; for (let i = 0; i < n; i++) { const { X, se } = mit('disco'), m = se.moral; X.lauf.zufall = (X.lauf.zufall + i * 7919) >>> 0; const e = spieleKniff(X, 'disco'); if (e.gut) gut++; if (!nah(se.moral, m * (e.gut ? 1.07 : 0.96))) gut = -999; }
    ok('Kniff Kabinen-Disco: klappt in gut der Hälfte der Fälle, Moral passt zum Ausgang', gut >= 24 && gut <= 48, gut); }
  { const { X, se } = mit('freibier'), k = X.kasse; spieleKniff(X, 'freibier');
    ok('Kniff Freibier: kostet sofort, Angriff +5 %', X.kasse === k - freibierBetrag(H) && nah(planWirkung(se, 60).angriff, 1.05)); }
  { const { X, se } = mit('socken'), sp = meinSpiel(X), i = sp.seiten.indexOf(se); spieleKniff(X, 'socken'); const Y = kopie(X), sy = meineSeite(Y), m = se.moral;
    torFolge(sp.seiten, i, 60, false); const nachTor = se.moral; torFolge(sp.seiten, 1 - i, 70, false); torFolge(meinSpiel(Y).seiten, 1 - i, 60, false);
    ok('Kniff Glückssocken: nur das erste Tor nach der Pause zählt, für uns +12 %, gegen uns −3 %', nah(nachTor, m * 1.12) && se.moral === nachTor && nah(sy.moral, m * 0.97)); }
  // Vor der Pause geht nichts
  const V = neuesSpiel(1600); starteSpieltag(V);
  ok('Halbzeit (Gegenprobe): vor der Pause wirkt keine Entscheidung', !setzeMittel(V, plan).ok && bericht(V) === null && !kniffKarten(V).length && !spieleKniff(V, 'praemie').ok && kabine(V) === null && !sageSatz(V, 'warm-0').ok);
  // Kluge Entscheidungen lohnen sich, falsche kosten Punkte
  let klug = 0, nichts = 0, dumm = 0;
  const mitte = 69, rede = (X, besser) => { for (;;) { const k = kabine(X); if (!k.rest || (besser && k.stufe.ziel && k.moral)) return; const wo = s => Math.max(0, Math.min(1, (mitte - k.temp - s.spanne[0]) / (s.spanne[1] - s.spanne[0]))), weg = s => Math.abs(k.temp + s.spanne[0] + (s.spanne[1] - s.spanne[0]) * wo(s) - mitte), s = k.saetze.reduce((a, z) => ((besser ? weg(z) < weg(a) : weg(z) > weg(a)) ? z : a)); sageSatz(X, s.id, besser ? wo(s) : 0.5); } };
  for (let n = 0; n < 60; n++) {
    const X = zurHalbzeit(1900 + n); bericht(X); const [A, B, C] = [X, X, X].map(kopie);
    rede(A, true); setzeMittel(A, lageVon(A).best); rede(C, false); setzeMittel(C, falscherPlan(C));
    const diff = Q => { while (!laufVorbei(Q)) naechsteMinute(Q); const sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; return sp.tore[i] - sp.tore[1 - i]; };
    klug += diff(A); nichts += diff(B); dumm += diff(C);
  }
  ok('Halbzeit: gute Entscheidungen verbessern das Torverhältnis, schlechte verschlechtern es', klug > nichts && nichts > dumm, { klug, nichts, dumm });
  // ---------- Speichern ----------
  const SV = kopie(H); kniffKarten(SV); sag(SV, 'kuehl'); setzeMittel(SV, falsch); spieleKniff(SV, kniffKarten(SV)[0].id);
  const e1 = importText(exportText(SV)), kaputt = kopie(SV); meineSeite(kaputt).hz.kniff = 'zaubertrank'; const e2 = importText(exportText(kaputt));
  ok('Speichern: Entscheidungen überstehen Export und Import, unbekannte Kniffe verwerfen nur das laufende Spiel', e1.ok && JSON.stringify(meineSeite(e1.stand).hz) === JSON.stringify(meineSeite(SV).hz) && e1.stand.reden.length === 4 && e1.stand.lagen.length === 1 && e2.ok && !e2.stand.lauf);
  const alt = kopie(H); delete alt.lagen; meineSeite(alt).hz = { schwaeche: 'tempo', tipp: ['tempo', 'seite'], mittel: 'Steilpässe', rede: 1.06, redeMuede: false, fokus: 0, joker: 0, jokerAktiv: false, praemie: false }; alt.lauf.ansprache = 'lobend'; alt.reden = ['lobend']; const e3 = importText(exportText(alt)), wAlt = planWirkung(meineSeite(alt), 60);
  ok('Speichern: laufendes Spiel von vor dem Umbau lädt und bekommt Bericht und Karten', e3.ok && !!e3.stand.lauf && wAlt.angriff === 1 && kniffKarten(e3.stand).length === 3 && heil(bericht(e3.stand).text) && !bericht(e3.stand).gewaehlt && !e3.stand.reden && kabine(e3.stand).rest === REDE.saetze && kabine(e3.stand).saetze.length === 3);
  const krumm = kopie(SV); meineSeite(krumm).hz.lage = 'gibtsnicht'; const e4 = importText(exportText(krumm)), krumm2 = kopie(SV); krumm2.lagen = ['x']; const e5 = importText(exportText(krumm2));
  meineSeite(krumm).hz.lage = 'konter1'; meineSeite(krumm).hz.mittel = 'konter'; const e6 = importText(exportText(krumm)); while (e6.ok && !laufVorbei(e6.stand)) naechsteMinute(e6.stand);
  ok('Speichern: Bericht einer früheren Fassung kostet kein laufendes Spiel, es gibt einfach einen neuen; falsche Merkliste verwirft nur sich selbst', e4.ok && !!e4.stand.lauf && heil(bericht(e4.stand).text) && !bericht(e4.stand).gewaehlt && e6.ok && laufVorbei(e6.stand) && e5.ok && !!e5.stand.lauf && !e5.stand.lagen);
}
