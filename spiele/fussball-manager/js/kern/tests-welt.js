// Selbsttest für die Ligapyramide und das Zahlenmodell: acht Ligen, Beträge je Liga, Auf- und Abstieg, Start weiter oben. Wird von tests.js mit ausgeführt.
import { ZWIELICHT } from '../daten/sponsoren.js';
import { LIGEN, BRANCHEN_LAND, BRANCHEN_REGION } from '../daten/inhalte.js';
import { neuesSpiel, spielplan, saisonVorbei, naechsteSaison, eigenerVerein, stufeVon, startLigen, vereinsDaten, tabelleSortiert, wochenGehaelter } from './liga.js';
import { lohnFuer, niveau, startKasse, pokalPraemie, bauKosten, platzSchritt } from './geld.js';
import { aktiveStufen } from './welt.js';
import { spieltagSpielen } from './spieltag.js';
import { autoVerlaengert, vertragsWarnung, vertraegeZumSaisonende } from './transfer.js';
import { zufall } from './zufall.js';
import { staerke } from './spieler.js';
import { TRANSFER } from '../daten.js';
import { kapazitaet, zuschauer } from './verein.js';
import { wechsleVerein } from './karriere.js';
import { exportText, importText, speichern, loeschen, platzInfo } from './speicher.js';
import { erspielteLiga, freieLiga, merkeLiga } from './freischaltung.js';
import { FREI_SCHLUESSEL } from '../daten.js';

const kopie = x => JSON.parse(JSON.stringify(x));
const steigt = l => l.every((x, i) => !i || x > l[i - 1]);
// Jeder Verein steht genau an einer Stelle: mit Kader in der eigenen Liga und den Nachbarligen, sonst nur mit seiner Stärke.
const fensterOk = s => {
  const nah = aktiveStufen(s).flatMap(i => s.ligen[i]), fern = s.ligen.flat().filter(id => !nah.includes(id));
  return Object.keys(s.vereine).length === nah.length && nah.every(id => s.vereine[id]?.aufstellung.length === 11 && s.fern[id] === undefined)
    && Object.keys(s.fern).length === fern.length && fern.every(id => s.fern[id] > 0 && !s.vereine[id]);
};
// Setzt den eigenen Verein in der Abschlusstabelle nach ganz oben oder ganz unten
const setzeEnde = (s, oben) => { const z = s.tabelle[s.eigen]; z.pkt = oben ? 999 : 0; z.tf = oben ? 999 : 0; z.tg = oben ? 0 : 999; };

export function weltTests(ok) {
  // Spielplan
  const serie = n => { const p = spielplan([...Array(n).keys()]); let m = 0; for (let t = 0; t < n; t++) { let lauf = 0, vor = null; for (const tag of p) { const heim = tag.some(x => x[0] === t); lauf = heim === vor ? lauf + 1 : 1; vor = heim; m = Math.max(m, lauf); } } return m; };
  ok('Spielplan: Heim- und Auswärtsspiele wechseln sich ab (höchstens drei am Stück)', [16, 18].every(n => serie(n) <= 3), [16, 18].map(serie));
  // Beträge
  ok('Beträge: Lohn, Startkasse, Pokalprämie, Baukosten und Zuschauer wachsen mit jeder Liga', [st => lohnFuer(niveau(st), niveau(st)), startKasse, st => pokalPraemie(st, 0), st => bauKosten(st, 'tribuene'), st => LIGEN[st].zuschauer, st => platzSchritt(st, 'tribuene') * 1000 + st].every(f => steigt(LIGEN.map((_, st) => f(st)))));
  ok('Beträge: Kreisliga zahlt Taschengeld, die 1. Liga sechsstellig je Woche', lohnFuer(niveau(0), niveau(0)) < 100 && lohnFuer(niveau(7), niveau(7)) >= 5e4 && lohnFuer(niveau(7), niveau(7)) <= 2e5, [0, 7].map(st => lohnFuer(niveau(st), niveau(st))));
  ok('Beträge: in jeder Liga verdient der Stärkere mehr, aber nicht das Hundertfache', LIGEN.every((_, st) => { const n = niveau(st), a = lohnFuer(n - 3, n), b = lohnFuer(n + 3, n); return b > 5 * a && b < 60 * a; }));
  // Start in jeder Liga
  const starts = startLigen().map((ids, st) => ({ st, s: neuesSpiel(2100 + st, ids[3]) }));
  ok('Start: eine Karriere kann in jeder der acht Ligen beginnen', starts.every(({ st, s }) => stufeVon(s) === st && s.eigen === startLigen()[st][3] && s.plan.length === 2 * (s.ligen[st].length - 1) && fensterOk(s)));
  ok('Start: der Kader ist bezahlbar (weniger als die halbe Startkasse je Woche) und das Stadion passt zur Liga', starts.every(({ st, s }) => wochenGehaelter(eigenerVerein(s)) < startKasse(st) / 2 && kapazitaet(s).steh + kapazitaet(s).sitz >= LIGEN[st].zuschauer * 0.5), starts.map(({ s }) => [wochenGehaelter(eigenerVerein(s)), s.kasse, kapazitaet(s)]));
  ok('Start: Spielstände bleiben unter 600 kB und sind gültig', starts.every(({ s }) => { const x = exportText(s); return x.length < 6e5 && importText(x).ok; }));
  ok('Zuschauer: in der 1. Liga kommen Zehntausende, in der Kreisliga höchstens ein paar Hundert', (() => { const z = st => { const s = starts[st].s; return zuschauer(s, s.ligen[st].find(id => id !== s.eigen)).gesamt; }; return z(0) < 400 && z(7) > 15000; })());
  const namen = s => [...Object.values(s.verein.sponsoren), ...Object.values(s.verein.sponsorAngebote).flat()].filter(Boolean).map(a => a.name.split(' ')[0]);
  ok('Sponsoren: oben werben Firmen aus dem ganzen Land, in der Mitte aus der Region', namen(starts[7].s).length > 0 && namen(starts[7].s).every(b => [...BRANCHEN_LAND, ...ZWIELICHT[2]].includes(b)) && namen(starts[4].s).every(b => [...BRANCHEN_REGION, ...ZWIELICHT[1]].includes(b)));
  // Ein Spieltag ganz oben: Fernsehgeld zählt im Verlauf mit
  const O = starts[7].s; spieltagSpielen(O);
  ok('Fernsehgeld: kommt ab der 3. Liga jeden Spieltag und zählt im Verlauf mit', O.buchungen.some(b => b.art === 'fernsehen' && b.betrag === LIGEN[7].tv) && O.verein.verlauf[0].saldo === O.buchungen.filter(b => !['transfers', 'sonstiges', 'aktionen', 'praemie', 'scout'].includes(b.art)).reduce((a, b) => a + b.betrag, 0), [O.verein.verlauf[0], O.buchungen]);
  // Tore der Ligen im Hintergrund
  const K = starts[0].s; for (let i = 0; i < 6; i++) spieltagSpielen(K);
  const fern = K.ligen.slice(2).flat().map(id => K.tabelle[id]), tore = fern.reduce((a, z) => a + z.tf, 0) / (fern.reduce((a, z) => a + z.sp, 0) / 2);
  ok('Ferne Ligen: spielen mit, rund drei Tore je Spiel', fern.every(z => z.sp === 6) && tore > 2.4 && tore < 3.6, tore);
  // Auf- und Abstieg verschiebt das Fenster
  const fertig = seed => { const s = neuesSpiel(seed, startLigen()[4][2]); for (let i = 0; i < 40 && !saisonVorbei(s); i++) spieltagSpielen(s); s.karriere.entlassen = false; return s; };
  const M = fertig(2150), A = kopie(M), U = kopie(M);
  setzeEnde(A, true); setzeEnde(U, false);
  const lohnVor = wochenGehaelter(eigenerVerein(U)), kapVor = kapazitaet(A);
  naechsteSaison(A); naechsteSaison(U);
  ok('Aufstieg aus der Regionalliga: 3. Liga, neue Nachbarligen mit Kadern, die Kreisliga bleibt im Hintergrund', stufeVon(A) === 5 && fensterOk(A) && A.ligen[6].every(id => A.vereine[id]) && !A.vereine[A.ligen[3][0]] && A.plan.length === 34);
  ok('Aufstieg: das Stadion bleibt stehen, neue Kader haben gültige Verträge', kapazitaet(A).steh >= kapVor.steh && kapazitaet(A).sitz >= kapVor.sitz && Object.values(A.vereine).every(v => v.kader.every(s => s.vertrag.bis >= A.saison)));
  ok('Abstieg aus der Regionalliga: Oberliga, Abstiegsklausel senkt die Gehälter, Brief sagt es', stufeVon(U) === 3 && fensterOk(U) && wochenGehaelter(eigenerVerein(U)) < lohnVor && U.post.some(p => p.text.includes('Abstiegsklauseln')), [lohnVor, wochenGehaelter(eigenerVerein(U))]);
  ok('Auf- und Abstieg: beide Stände lassen sich speichern und laden', importText(exportText(A)).ok && importText(exportText(U)).ok);
  ok('Auf- und Abstieg: Ligen behalten ihre Größe, kein Verein doppelt', [A, U].every(s => s.ligen.every((l, i) => l.length === startLigen()[i].length) && new Set(s.ligen.flat()).size === 138));
  // Vereinswechsel in eine andere Liga
  const W = kopie(M), ziel = W.ligen[5][0]; W.karriere.entlassen = true; W.karriere.angebote = [ziel]; wechsleVerein(W, ziel);
  ok('Vereinswechsel: neues Fenster rund um die neue Liga', W.eigen === ziel && stufeVon(W) === 5 && fensterOk(W));
  // Entlassen, wenn die eigene Liga (30 Spieltage) fertig ist und die neue (34) noch läuft, und umgekehrt
  for (const [von, nach] of [[2, 3], [3, 2]]) {
    const E = neuesSpiel(2160 + von, startLigen()[von][5]); for (let i = 0; i < 40 && !saisonVorbei(E); i++) spieltagSpielen(E);
    const neu = E.ligen[nach][0]; E.karriere.entlassen = true; E.karriere.angebote = [neu];
    const w = wechsleVerein(E, neu), g1 = importText(exportText(E)).ok; for (let i = 0; i < 40 && !saisonVorbei(E); i++) spieltagSpielen(E);
    const sp = E.ligen[nach].every(id => E.tabelle[id].sp === E.plan.length); E.karriere.entlassen = false; naechsteSaison(E); spieltagSpielen(E);
    ok(`Vereinswechsel am Saisonende (Liga ${von + 1} zu Liga ${nach + 1}): Saison geht sauber zu Ende, die nächste beginnt`, w.ok && g1 && sp && E.spieltag === 1 && fensterOk(E) && importText(exportText(E)).ok, [w.ok, g1, sp]);
  }
  { // Entlassen am 32. Spieltag, die neue Liga hat nach 30 schon Schluss
    const E = neuesSpiel(2170, startLigen()[3][5]); for (let i = 0; i < 32; i++) spieltagSpielen(E);
    const neu = E.ligen[2][0]; E.karriere.entlassen = true; E.karriere.angebote = [neu]; wechsleVerein(E, neu);
    ok('Vereinswechsel: neue Liga ist schon fertig, dann endet die Saison ohne Prämie und ohne Urteil', saisonVorbei(E) && E.abschluss?.praemie === 0 && !E.karriere.entlassen && E.ligen.every(l => l.every(id => E.tabelle[id].sp === 2 * (l.length - 1))) && importText(exportText(E)).ok);
  }
  // Pokal nach dem Vereinswechsel: Vereine ohne Kader dürfen nicht mehr gelost werden
  const wechselNach = (tage, nach, kaputt) => {
    const E = neuesSpiel(2190 + tage + nach, startLigen()[2][5]); for (let i = 0; i < tage; i++) { spieltagSpielen(E); E.karriere.entlassen = false; }
    const alt = kopie(E.pokal), neu = E.ligen[nach][0]; E.karriere.entlassen = true; E.karriere.angebote = [neu]; wechsleVerein(E, neu);
    const luecke = alt.dabei.some(id => !E.vereine[id]), sauber = E.pokal.dabei.length === alt.dabei.length && new Set(E.pokal.dabei).size === alt.dabei.length && E.pokal.dabei.every(id => E.vereine[id]);
    if (kaputt) E.pokal = alt; // Spielstand von vor der Korrektur
    const S = importText(exportText(E)); if (!S.ok) return { luecke, sauber, sieger: 'Laden geht nicht' };
    try { for (let i = 0; i < 40 && !saisonVorbei(S.stand); i++) { spieltagSpielen(S.stand); S.stand.karriere.entlassen = false; } } catch (e) { return { luecke, sauber, sieger: e.message }; }
    return { luecke, sauber, ok: !!S.stand.vereine[S.stand.pokal.sieger], eigenDabei: tage > 0 || S.stand.pokal.spiele[0].some(x => x.heim === neu || x.gast === neu) };
  };
  for (const [tage, nach, wann] of [[0, 3, 'vor der Saison eine Liga höher'], [12, 4, 'mitten in der Saison zwei Ligen höher'], [12, 1, 'mitten in der Saison eine Liga tiefer']]) {
    const a = wechselNach(tage, nach), b = wechselNach(tage, nach, true);
    ok(`Pokal nach Vereinswechsel ${wann}: nur Vereine mit Kader, Pokal läuft bis zum Sieger, auch bei alten Spielständen`, a.luecke && a.sauber && a.ok && a.eigenDabei && b.luecke && b.ok, [a, b]);
  }
  { // Jobangebot nach dem Aufstieg annehmen: Auf der Transferliste stehen dann Spieler des neuen eigenen Vereins
    const J = neuesSpiel(2193, startLigen()[2][5]), neu = J.ligen[3].find(id => J.vereine[id].kader.some(x => J.markt.liste.some(l => l.id === x.id))), liste = kopie(J.markt.liste);
    J.karriere.angebote = [neu]; const w = wechsleVerein(J, neu), eigene = new Set(J.vereine[neu].kader.map(x => x.id)), A = kopie(J); A.markt.liste.push(...liste.filter(l => eigene.has(l.id)));
    const alt = importText(exportText(A));
    ok('Vereinswechsel vor der Saison: Spielstand lässt sich laden, auch einer von vor der Korrektur, eigene Spieler stehen nicht mehr auf der Transferliste', w.ok && importText(exportText(J)).ok && !J.markt.liste.some(l => eigene.has(l.id)) && A.markt.liste.some(l => eigene.has(l.id)) && alt.ok && !alt.stand.markt.liste.some(l => eigene.has(l.id)), [w, alt.grund]);
  }
  { // Startligen: frei wird nur, wohin man selbst aufgestiegen ist
    const daten = {}, mem = { getItem: k => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; }, removeItem: k => { delete daten[k]; } };
    const O = neuesSpiel(2195, startLigen()[7][3]); speichern(O, 1, mem);
    ok('Startliga: ohne Aufstieg ist nur die Kreisliga frei, auch wenn ein alter Spielstand oben begonnen hat', freieLiga(mem) === 0 && platzInfo(1, mem).erspielt === 0);
    const A5 = kopie(A); A5.chronik.at(-1).bewegung = 'auf'; // setzeEnde ändert die Tabelle erst nach dem Saisonabschluss
    speichern(A5, 2, mem); const nachher = freieLiga(mem); loeschen(2, mem);
    ok('Startliga: der Aufstieg in die 3. Liga schaltet sie frei, auch nach dem Löschen des Spielstands', erspielteLiga(A5) === 5 && nachher === 5 && freieLiga(mem) === 5 && merkeLiga(2, mem) === 5 && erspielteLiga(U) === 0);
    ok('Startliga: ein verdrehter Eintrag im Speicher zählt nicht', ['99', '-1', 'x', '2.5'].every(x => { daten[FREI_SCHLUESSEL] = x; return freieLiga(mem) === 0; }));
  }
  { // Brief vor teuren automatischen Verlängerungen
    const V = neuesSpiel(2196, startLigen()[4][5]), e = eigenerVerein(V); e.kader.sort((a, b) => staerke(b) - staerke(a)); e.kader.length = 17;
    e.kader.forEach(s => { s.alter = Math.min(s.alter, 28); s.vertrag = { gehalt: 100, bis: V.saison + 2 }; }); e.kader.slice(0, 5).forEach(s => { s.vertrag.bis = V.saison; });
    V.spieltag = 12; const frueh = vertragsWarnung(V); V.spieltag = V.plan.length - TRANSFER.warnungVorEnde;
    const liste = autoVerlaengert(V), da = vertragsWarnung(V), brief = V.post[0], W2 = kopie(V);
    ok('Vertragswarnung: Brief kurz vor Saisonende nennt Namen und Mehrkosten, sonst kommt keiner', !frueh && da && liste.length === 4 && brief.von === 'Kassenwart' && liste.some(x => brief.text.includes(x.s.name)) && !/[{}]|undefined|NaN/.test(brief.text), [frueh, da, liste.length, brief.text]);
    eigenerVerein(W2).kader.forEach(s => { s.alter++; }); vertraegeZumSaisonende(W2, zufall(5), W2.saison);
    ok('Vertragswarnung: genau diese Spieler verlängert das Spiel danach zum angekündigten Gehalt', liste.every(x => eigenerVerein(W2).kader.find(s => s.id === x.s.id)?.vertrag.gehalt === x.neu) && !eigenerVerein(W2).kader.some(s => s.id === e.kader.filter(q => q.vertrag.bis === V.saison && !liste.some(x => x.s.id === q.id))[0].id));
    e.kader.forEach(s => { s.vertrag.bis = V.saison + 2; }); ok('Vertragswarnung (Gegenprobe): ohne auslaufende Verträge kein Brief', !vertragsWarnung(V));
  }
  // Kaputte Spielstände
  const kaputt = f => { const s = kopie(K); f(s); return importText(exportText(s)).ok; };
  ok('Speichern: verdrehte Ligen werden abgelehnt', kaputt(() => {}) && !kaputt(s => { s.ligen[7].pop(); }) && !kaputt(s => { s.ligen[7][0] = s.ligen[6][0]; }) && !kaputt(s => { delete s.fern[s.ligen[7][0]]; }) && !kaputt(s => { s.fern[s.ligen[7][0]] = 1e9; }) && !kaputt(s => { s.verein.plaetze.steh = -5; }) && !kaputt(s => { delete s.vereine[s.ligen[1][0]]; }));
}
