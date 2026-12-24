// Regeltests zur Halbzeit: Ansprache nach Stimmung, Gegner-Rätsel, Kniffe, Speichern.
import { ANSPRACHE, LAUNEN, HALBZEIT, SCHWAECHEN, MUSTER, KNIFFE } from '../daten/halbzeit.js';
import { neuesSpiel, spielerVon, eigenerVerein } from './liga.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, istHalbzeit, laufVorbei, meinSpiel, meineSeite, bankVon, wechsle, setzeSchluss } from './spieltag.js';
import { halbzeitAnsprache, kabinenLaune, kabinenZitat, redeErgebnis, analyse, setzeMittel, kniffKarten, spieleKniff, planWirkung, torFolge, praemieBetrag, freibierBetrag } from './halbzeit.js';
import { exportText, importText } from './speicher.js';
import { BELOHNUNG } from './rekorde.js';

const kopie = x => JSON.parse(JSON.stringify(x)), nah = (a, b) => Math.abs(a - b) < 0.0011;
const zurHalbzeit = seed => { const X = neuesSpiel(seed); starteSpieltag(X); while (!istHalbzeit(X.lauf)) naechsteMinute(X); return X; };
// Löst das Rätsel nur mit dem, was auf dem Schirm steht: Welche Schwächen passen zu genau einem Irrtum?
const loese = a => a.optionen.filter(o => { const id = SCHWAECHEN.find(x => x.mittel === o.mittel).id; return a.zeugen.filter(z => z.ja !== (z.id === id)).length === 1; });

export function halbzeitTests(ok) {
  const H = zurHalbzeit(1600);
  // ---------- Ansprache ----------
  const arten = Object.keys(ANSPRACHE), beste = Object.entries(LAUNEN).map(([id, l]) => [id, arten.filter(a => l.wirkung[a] === Math.max(...Object.values(l.wirkung)))]);
  ok('Ansprache: jede Stimmung hat genau eine beste und mindestens eine schädliche Ansprache, jede Ansprache ist irgendwo die beste', beste.every(([id, b]) => b.length === 1 && Object.values(LAUNEN[id].wirkung).some(w => w < 1)) && new Set(beste.map(([, b]) => b[0])).size === arten.length, beste);
  const lage = (tore, schuesse, karten = {}, spaet = false) => {
    const X = kopie(H), sp = meinSpiel(X), i = sp.heim === X.eigen ? 0 : 1;
    sp.tore[i] = tore[0]; sp.tore[1 - i] = tore[1]; sp.stat[i].schuesse = schuesse[0]; sp.stat[1 - i].schuesse = schuesse[1]; Object.assign(sp.stat[i], { gelb: 0, rot: 0 }, karten);
    sp.tore_liste = Array.from({ length: tore[1] }, () => ({ minute: spaet ? 44 : 10, seite: 1 - i, name: 'X', id: 0 }));
    return X;
  };
  const faelle = [['hitzig', lage([1, 0], [3, 1], { gelb: 2 })], ['geknickt', lage([0, 2], [2, 3])], ['geknickt', lage([0, 1], [2, 2], {}, true)], ['gluecklos', lage([0, 0], [4, 1])], ['bequem', lage([2, 0], [4, 1])], ['bequem', lage([1, 0], [1, 3])], ['hungrig', lage([1, 0], [4, 1])], ['schlaefrig', lage([0, 0], [0, 1])], ['wartend', lage([1, 1], [2, 2])]];
  ok('Ansprache: die Stimmung folgt aus Spielstand, Schüssen, Karten und spätem Gegentor', faelle.every(([soll, X]) => kabinenLaune(X) === soll && LAUNEN[soll].zitate.includes(kabinenZitat(X))), faelle.map(([s, X]) => [s, kabinenLaune(X)]));
  { const X = lage([2, 0], [4, 1]), m = meineSeite(X).moral, e = halbzeitAnsprache(X, 'fordernd'), Y = lage([2, 0], [4, 1]); Y.reden = ['lobend', 'fordernd'];
    const y = halbzeitAnsprache(Y, 'fordernd');
    ok('Ansprache: wirkt sofort auf die Moral, nur einmal, Ergebnis bleibt lesbar', e.faktor === 1.06 && nah(meineSeite(X).moral, m * 1.06) && halbzeitAnsprache(X, 'ruhig') === null && redeErgebnis(X).faktor === 1.06);
    ok('Ansprache: Wiederholung bringt nur die halbe Wirkung, gemerkt werden zwei', y.faktor === 1.03 && y.muede && Y.reden.length === 2 && !e.muede);
    const Z = lage([2, 0], [4, 1]); Z.reden = ['lobend'];
    ok('Ansprache (Gegenprobe): die falsche Ansprache schadet auch bei Wiederholung voll', halbzeitAnsprache(Z, 'lobend').faktor === LAUNEN.bequem.wirkung.lobend); }
  // ---------- Rätsel ----------
  ok('Rätsel: bei jedem Muster bleibt mit genau einem Irrtum nur die Lösung übrig', MUSTER.every(m => { const l = ['A', 'B', 'C'].filter(w => m.aussagen.filter(a => (a[1] === '+') !== (a[0] === w)).length === 1); return l.length === 1 && l[0] === m.loesung; }));
  let loesbar = 0, sauber = 0; const N = 40, gesehen = new Set(), launen = new Set(), karten = new Set(); let drei = 0;
  for (let n = 0; n < N; n++) {
    const X = zurHalbzeit(1700 + n), hz = meineSeite(X).hz, a = analyse(X), l = loese(a), loesung = SCHWAECHEN.find(x => x.id === hz.schwaeche).mittel;
    if (l.length === 1 && l[0].mittel === loesung && a.zeugen.filter(z => z.irrt).length === 1) loesbar++;
    if (new Set(a.zeugen.map(z => z.text)).size === 3 && a.zeugen.every(z => !/[{}]|undefined/.test(z.text)) && new Set(a.optionen.map(o => o.mittel)).size === 3 && a.richtig === undefined) sauber++;
    gesehen.add(hz.schwaeche); launen.add(kabinenLaune(X));
    if (n % 2) for (const id of meineSeite(X).auf) if (id) meineSeite(X).kond[id] = 55; // müde Mannschaft: Eistonne möglich
    const k = kniffKarten(X); k.forEach(x => karten.add(x.id));
    if (k.length === 3 && new Set(k.map(x => x.id)).size === 3 && k.every(x => x.moeglich && !/[{}]|undefined/.test(x.plus + x.minus + x.folge))) drei++;
  }
  ok('Rätsel: in 40 Spielen immer durch Nachdenken lösbar, genau ein Beobachter irrt sich', loesbar === N, loesbar);
  ok('Rätsel: Texte vollständig, keine Aussage doppelt, Lösung vorher nicht verraten', sauber === N, sauber);
  ok('Halbzeit: Abwechslung bei Schwächen, Stimmungen und Kniffen', gesehen.size >= 6 && launen.size >= 5 && karten.size === Object.keys(KNIFFE).length, [[...gesehen], [...launen], [...karten]]);
  ok('Kniffe: immer drei verschiedene spielbare Karten mit fertigen Texten', drei === N, drei);
  const S = kopie(H); S.verein.personal.scout = 2; S.verein.stab.scout = { wer: 'adler', auftrag: 'gegner', seit: S.verein.zaehler - 1, nutzen: 0 };
  ok('Rätsel: Scout mit Auftrag „Gegner ausspähen“ verrät, wer sich irrt (Gegenprobe: ohne nicht)', analyse(S).sicher && !analyse(H).sicher);
  ok('Halbzeit: nach dem Neuladen gleiches Rätsel, gleiche Karten, gleiches Zitat', JSON.stringify(analyse(kopie(H))) === JSON.stringify(analyse(H)) && JSON.stringify(kniffKarten(kopie(H))) === JSON.stringify(kniffKarten(kopie(H))) && kabinenZitat(kopie(H)) === kabinenZitat(H));
  const loesung = SCHWAECHEN.find(x => x.id === meineSeite(H).hz.schwaeche).mittel, falsch = SCHWAECHEN.find(x => x.mittel !== loesung).mittel;
  { const W = kopie(H), F = kopie(H), w = setzeMittel(W, loesung), f = setzeMittel(F, falsch), pw = (X, m) => planWirkung(meineSeite(X), m); setzeSchluss(meineSeite(W), true);
    ok('Rätsel: richtig bringt, falsch kostet, nur ein Versuch, Wirkung erst nach der Pause', w.treffer && !f.treffer && pw(W, 45).angriff === 1 && nah(pw(W, 60).angriff, HALBZEIT.treffer) && nah(pw(F, 60).angriff, HALBZEIT.daneben) && !setzeMittel(F, loesung).ok);
    ok('Schlussoffensive (Taktik) wirkt zusätzlich ab Minute 75', nah(pw(W, 74).abwehr, 1) && nah(pw(W, 75).abwehr, 0.8) && nah(pw(W, 80).angriff, HALBZEIT.treffer * 1.15)); }
  // ---------- Kniffe ----------
  const mit = id => { const X = kopie(H), se = meineSeite(X), leute = eigenerVerein(X).kader; se.hz.karten = [{ id, spieler: id === 'joker' ? bankVon(X, se).find(s => s.pos !== 'TW').id : id === 'fokus' ? se.auf.find(x => spielerVon(eigenerVerein(X), x).pos === 'ST') : 0 }]; return { X, se, leute }; };
  { const { X, se } = mit('praemie'), m = se.moral; const e = spieleKniff(X, 'praemie');
    ok('Kniff Siegprämie: Moral +4 %, danach ist kein zweiter Kniff möglich', e.ok && nah(se.moral, m * 1.04) && !spieleKniff(X, 'praemie').ok);
    const geld = (sieg, an) => { BELOHNUNG.an = false; try { const Q = mit('praemie').X, sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; sp.tore[i] = sieg ? 19 : 0; sp.tore[1 - i] = sieg ? 0 : 19; if (an) spieleKniff(Q, 'praemie'); const k = Q.kasse; beendeSpieltag(Q); return Q.kasse - k; } finally { BELOHNUNG.an = true; } };
    ok('Kniff Siegprämie: kostet bei Sieg genau den Betrag auf der Karte, bei Niederlage nichts', geld(true, true) - geld(true, false) === -praemieBetrag(H) && geld(false, true) === geld(false, false)); }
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
  ok('Halbzeit (Gegenprobe): vor der Pause wirkt keine Entscheidung', !setzeMittel(V, loesung).ok && !kniffKarten(V).length && !spieleKniff(V, 'praemie').ok && !halbzeitAnsprache(V, 'lobend'));
  // Kluge Entscheidungen lohnen sich, falsche kosten Punkte
  let klug = 0, nichts = 0, dumm = 0;
  for (let n = 0; n < 60; n++) {
    const X = zurHalbzeit(1900 + n), l = LAUNEN[kabinenLaune(X)].wirkung, [A, B, C] = [X, X, X].map(kopie);
    const extrem = f => arten.reduce((a, z) => (f(l[z], l[a]) ? z : a)), m = SCHWAECHEN.find(x => x.id === meineSeite(X).hz.schwaeche).mittel;
    halbzeitAnsprache(A, extrem((p, q) => p > q)); setzeMittel(A, m); halbzeitAnsprache(C, extrem((p, q) => p < q)); setzeMittel(C, SCHWAECHEN.find(x => x.mittel !== m).mittel);
    const diff = Q => { while (!laufVorbei(Q)) naechsteMinute(Q); const sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; return sp.tore[i] - sp.tore[1 - i]; };
    klug += diff(A); nichts += diff(B); dumm += diff(C);
  }
  ok('Halbzeit: gute Entscheidungen verbessern das Torverhältnis, schlechte verschlechtern es', klug > nichts && nichts > dumm, { klug, nichts, dumm });
  // ---------- Speichern ----------
  const SV = kopie(H); kniffKarten(SV); halbzeitAnsprache(SV, 'ruhig'); setzeMittel(SV, loesung); spieleKniff(SV, kniffKarten(SV)[0].id);
  const e1 = importText(exportText(SV)), kaputt = kopie(SV); meineSeite(kaputt).hz.kniff = 'zaubertrank'; const e2 = importText(exportText(kaputt));
  ok('Speichern: Entscheidungen überstehen Export und Import, unbekannte Kniffe verwerfen nur das laufende Spiel', e1.ok && JSON.stringify(meineSeite(e1.stand).hz) === JSON.stringify(meineSeite(SV).hz) && e1.stand.reden.length === 1 && e2.ok && !e2.stand.lauf);
  const alt = kopie(H); meineSeite(alt).hz = { schwaeche: 'tempo', tipp: ['tempo', 'seite'], mittel: '', fokus: 0, joker: 0, jokerAktiv: false, praemie: false }; const e3 = importText(exportText(alt));
  ok('Speichern: laufendes Spiel von vor dem Umbau lädt und bekommt Rätsel und Karten', e3.ok && !!e3.stand.lauf && kniffKarten(e3.stand).length === 3 && loese(analyse(e3.stand)).length === 1);
}
