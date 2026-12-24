// Selbsttest für die Ligapyramide und das Zahlenmodell: acht Ligen, Beträge je Liga, Auf- und Abstieg, Start weiter oben. Wird von tests.js mit ausgeführt.
import { ZWIELICHT } from '../daten/sponsoren.js';
import { LIGEN, BRANCHEN_LAND, BRANCHEN_REGION } from '../daten/inhalte.js';
import { neuesSpiel, spielplan, saisonVorbei, naechsteSaison, eigenerVerein, stufeVon, startLigen, vereinsDaten, tabelleSortiert, wochenGehaelter } from './liga.js';
import { lohnFuer, niveau, startKasse, pokalPraemie, bauKosten, platzSchritt } from './geld.js';
import { aktiveStufen } from './welt.js';
import { spieltagSpielen } from './spieltag.js';
import { kapazitaet, zuschauer } from './verein.js';
import { wechsleVerein } from './karriere.js';
import { exportText, importText } from './speicher.js';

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
  // Kaputte Spielstände
  const kaputt = f => { const s = kopie(K); f(s); return importText(exportText(s)).ok; };
  ok('Speichern: verdrehte Ligen werden abgelehnt', kaputt(() => {}) && !kaputt(s => { s.ligen[7].pop(); }) && !kaputt(s => { s.ligen[7][0] = s.ligen[6][0]; }) && !kaputt(s => { delete s.fern[s.ligen[7][0]]; }) && !kaputt(s => { s.fern[s.ligen[7][0]] = 1e9; }) && !kaputt(s => { s.verein.plaetze.steh = -5; }) && !kaputt(s => { delete s.vereine[s.ligen[1][0]]; }));
}
