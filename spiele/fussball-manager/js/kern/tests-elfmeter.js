// Selbsttest für das Elfmeterschießen zum Selberspielen (elfmeter.js). Wird von tests.js mit ausgeführt.
import { TORWARTMASKEN } from '../daten/elfermaske.js';
import { ELFER, POSEN, TYPEN, NOTIZEN, ELFERTEXTE, STRAFSTOSS } from '../daten/elfmeter.js';
import { CHARAKTERE } from '../daten/charakter.js';
import { VEREINE } from '../daten/inhalte.js';
import { zufall } from './zufall.js';
import { neuesSpiel, saisonVorbei } from './liga.js';
import { spieltagSpielen, starteSpieltag, beendeSpieltag, startePokal, naechsteMinute, laufVorbei, beendePokal, meinSpiel, loeseStrafstoss, verlaengerungSteht } from './spieltag.js';
import { elferAufbauen, strafstossAufbauen, imPokal, pokalFaellig } from './pokal.js';
import { exportText, importText } from './speicher.js';
import { neuesElfer, wirSchiessen, dran, freie, entscheidend, ruhe, wackeln, fadenkreuz, gruen, flugziel, lage, fanglage, trifft, beruehrt, reichweiteSie, ankunft, reichweite, gegnerziel, spalte, schiesse, springe, gewonnen, SPALTEN } from './elfmeter.js';

const kopie = s => JSON.parse(JSON.stringify(s)), IDS = Object.keys(TYPEN).filter(k => k !== 'muede');
const mach = (k, mehr = 0) => { const r = zufall(k * 77 + 5), team = m => ({ torwart: { name: 'Keeper', wert: 8 }, schuetzen: Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `S${i}`, wert: r.normal(8 + m, 1.6), typ: r.wahl(IDS) })) }); return neuesElfer(k * 991, k % 2, team(mehr), team(0)); };
// Testspieler: blind klickt irgendwohin, denkt merkt sich die Zeichen des Torwarts und liest den Spickzettel
const blind = (p, r) => (wirSchiessen(p) ? [r.wahl(freie(p)), { x: r.zahl() * 2 - 1, y: r.zahl() }, r.zahl()] : [{ x: r.zahl() * 2 - 1, y: r.zahl() }, r.normal(0, 0.2)]);
const denkt = (p, r) => geschickt(p, r, 0.07), fahrig = (p, r) => geschickt(p, r, 0.14);
function geschickt(p, r, patzer) {
  const j = p.jetzt;
  if (wirSchiessen(p)) { const i = freie(p).reduce((a, b) => (p.wir.schuetzen[b].sicher > p.wir.schuetzen[a].sicher ? b : a)), stimmt = z => p.verlauf.reduce((a, v) => a + (v.sprung ? (v.sprung === v[z] ? 1 : -1) : 0), 0); const ziel = { x: -0.78 * (stimmt('koerper') >= stimmt('augen') ? j.koerper : j.augen), y: 0.2 }, kraft = Math.max(0, Math.min(1, 0.75 + r.normal(0, patzer * 0.7))), z = fadenkreuz(p, p.wir.schuetzen[i], ziel, r.zahl() * 20), folgt = 1 - 5 * patzer; return [i, { x: z.x + (ziel.x - z.x) * folgt, y: z.y + (ziel.y - z.y) * folgt }, kraft]; }
  const s = p.sie.schuetzen[j.i], w = SPALTEN.map((c, k) => (s.zettel[k] + 0.5) * (s.blick === 'neu' || !c ? 1 : (j.augen === c) === (s.blick === 'gucker') ? 3 : 0.6)); return [{ x: 0.75 * (w.indexOf(Math.max(...w)) - 1), y: 0.33 }, r.normal(0, patzer)];
}
const spiele = (p, wer, r) => { while (!p.ende) { const z = wer(p, r); if (!(wirSchiessen(p) ? schiesse(p, ...z) : springe(p, ...z))) throw new Error('Zug abgelehnt'); } return p; };

export function elfmeterTests(ok) {
  ok('Elfmeter: jeder Charakter hat Haltung und Sprüche, Texte mit bekannten Platzhaltern', CHARAKTERE.every(c => TYPEN[c.id]) && Object.values(TYPEN).every(t => t.bild >= 0 && t.bild < 8 && t.sprueche.length > 1) && Object.values(NOTIZEN).every(l => l.length > 1) && Object.values(ELFERTEXTE).flat().every(t => !/\{(?!schuetze\}|keeper\}|ecke\})/.test(t)));
  const f = []; let reihen = 0;
  for (let k = 1; k <= 1000; k++) {
    const p = spiele(mach(k), blind, zufall(k)), [a, b] = p.tore, n = p.folge.length, z = q => p.folge.filter(e => e[0] === q && e[1]).length;
    if (p.folge.some((e, i) => e[0] !== i % 2)) f.push(`${k}: Reihenfolge`); if (a === b || (n < 70 && (z(0) !== a || z(1) !== b))) f.push(`${k}: Tore`);
    if (n > 10) { reihen++; if (n % 2 || Math.abs(a - b) !== 1) f.push(`${k}: Verlängerung`); } else { const offen = [5 - Math.ceil(n / 2), 5 - Math.floor(n / 2)]; if (!(a + offen[0] < b || b + offen[1] < a)) f.push(`${k}: zu früh Schluss`); }
    if (gewonnen(p) !== (p.tore[p.ich] > p.tore[1 - p.ich])) f.push(`${k}: Sieger`);
  }
  ok('Elfmeter: abwechselnd, fünf je Seite, dann paarweise, Schluss genau wenn es entschieden ist', !f.length && reihen > 20, f.slice(0, 5));
  const mitte = { x: 0, y: 0.4 }, ecke = { x: 0.8, y: 0.2 };
  const p = mach(2); while (!wirSchiessen(p)) springe(p, mitte); const vor = JSON.stringify(p);
  ok('Elfmeter: falsche Züge ändern nichts', springe(p, mitte) === null && schiesse(p, 99, mitte, 0.5) === null && schiesse(p, 0, { x: NaN, y: 0 }, 0.5) === null && schiesse(p, 0) === null && schiesse(p, 0, mitte) === null && JSON.stringify(p) === vor);
  const q = kopie(p), e1 = schiesse(p, 0, ecke, 0.7), e2 = schiesse(q, 0, ecke, 0.7);
  ok('Elfmeter: gleicher Stand und gleiche Wahl ergeben denselben Schuss, jeder schießt nur einmal', JSON.stringify(e1) === JSON.stringify(e2) && p.wir.schuetzen[0].weg && !freie(p).includes(0));
  const lang = mach(4); let alle = lang.ich === 0 && !!schiesse(lang, 3, ecke, 0.7); for (const l of [lang.wir, lang.sie]) for (const w of l.schuetzen) w.weg = true; alle &&= !freie(lang).length && !!springe(lang, ecke) && freie(lang).length === 10;
  ok('Elfmeter: wenn alle dran waren, geht es von vorn los', alle);
  const d = mach(4), s = d.wir.schuetzen[0], schuss = (x, y) => schiesse(kopie(d), 0, { x, y }, 0.7).art;
  ok('Elfmeter: Pfosten, Latte und daneben genau dort, wo das Fadenkreuz stand', schuss(1, 0.4) === 'pfosten' && schuss(-1, 0.4) === 'pfosten' && schuss(0.5, 1) === 'latte' && schuss(1.1, 0.4) === 'daneben' && schuss(0.5, 1.1) === 'daneben' && ['tor', 'gehalten'].includes(schuss(0.9, 0.2)));
  // Halten ist Geometrie: Der Torwart hält genau dann, wenn Handschuhe oder Körper den Ball berühren
  const falsch0 = []; let nVon = 0, nDrin = 0;
  for (let k = 1; k <= 300; k++) { const x = mach(k), r = zufall(k * 3); while (!x.ende) { const wir = wirSchiessen(x), e = wir ? schiesse(x, ...blind(x, r)) : springe(x, ...blind(x, r)); if (['pfosten', 'latte', 'daneben'].includes(e.art)) continue; nVon++; const nah = Math.hypot((e.ziel.x - e.hand.x) * ELFER.tor[0], (e.ziel.y - e.hand.y) * ELFER.tor[1]) <= e.reich - 15; if (nah) nDrin++; if (nah && e.drin) falsch0.push(k); if (e.drin === !!beruehrt(e.hand, e.ziel, e.reich)) falsch0.push(-k); } }
  ok('Elfmeter: kein Ball geht rein, den der Torwart erreicht hat, und keiner wird ohne Berührung gehalten', !falsch0.length && nDrin > 100, [falsch0.slice(0, 5), nVon, nDrin]);
  // Umrisse der gemalten Posen: Raster vollständig, Handschuhe am richtigen Ort, der ganze Körper hält mit
  const hand = { x: 0.7, y: 0.3 }, l = lage(hand), px = (x, y) => ({ x: x / ELFER.tor[0], y: y / ELFER.tor[1] });
  ok('Elfmeter: jede Pose hat einen Umriss, darin liegen Handschuhe und Füße', Object.entries(TORWARTMASKEN).length === 4 && Object.entries(TORWARTMASKEN).every(([k, m]) => POSEN[k] && m.z.split(' ').every(z => /^[0-9a-f]+$/.test(z) && parseInt(z.slice(0, 1), 16) >= 0 && z.length * 4 < m.b + 4) && Math.abs(m.b * 8 - POSEN[k].x) < 420));
  ok('Elfmeter: im Flug halten Handschuhe, Körper und Beine, die falsche Ecke bleibt frei', l.seite === 1 && !!trifft(l, hand) && beruehrt(hand, hand, 50) === 'hand' && beruehrt(hand, px(150, 60), 50) === 'koerper' && beruehrt(hand, px(70, 20), 50) === 'fuss' && beruehrt(hand, { x: -0.7, y: 0.3 }, 100) === '' && beruehrt(hand, px(100, 200), 50) === '' && beruehrt({ x: -0.7, y: 0.3 }, px(-150, 60), 50) === 'koerper');
  ok('Elfmeter: im Stehen halten Bauch, Kopf und beide Beine', [[0, 150], [0, 200]].every(q => beruehrt({ x: 0, y: 0.1 }, px(...q), 30) === 'koerper') && [-50, 50].every(q => beruehrt({ x: 0, y: 0.45 }, px(q, 20), 40) === 'fuss'));
  ok('Elfmeter: ein gefangener Ball ist immer an der gemalten Figur', Array.from({ length: 400 }, (_, i) => { const r = zufall(i + 1), h = { x: r.zahl() * 1.6 - 0.8, y: r.zahl() * 0.9 }, w = r.zahl() * 6.28, z = { x: h.x + 80 * r.zahl() * Math.cos(w) / ELFER.tor[0], y: Math.max(0.03, Math.min(0.97, h.y + 80 * r.zahl() * Math.sin(w) / ELFER.tor[1])) }; return beruehrt(h, z, 82) !== 'hand' || !!trifft(fanglage(h, z), z); }).every(Boolean));
  ok('Elfmeter: weich geschossen kommt ihr Torwart weiter, fest geschossen kürzer, zu viel Kraft lässt den Ball steigen', reichweiteSie(d, s, 0.3) > reichweiteSie(d, s, 0.76) && reichweiteSie(d, s, 0.76) > reichweiteSie(d, s, gruen(d, s)[1]) && flugziel(d, s, ecke, gruen(d, s)[1]).y === ecke.y && flugziel(d, s, ecke, 1).y > ecke.y + 0.4 && schiesse(kopie(d), 0, { x: 0.8, y: 0.5 }, 1).art === 'daneben' && [ecke, { x: -0.8, y: 0.2 }].every(z => !schiesse(kopie(d), 0, z, 0.12).drin));
  const stark = { ...s, sicher: 0.9 }, schwach = { ...s, sicher: 0.2 }, weg = Math.max(...Array.from({ length: 300 }, (_, i) => { const z = fadenkreuz(d, schwach, mitte, i / 17); return Math.hypot((z.x - mitte.x) * ELFER.tor[0], (z.y - mitte.y) * ELFER.tor[1]); }));
  const breit = w => gruen(d, w)[1] - gruen(d, w)[0]; ok('Elfmeter: gute Schützen haben einen viel breiteren grünen Bereich, er bleibt immer im Balken', breit(stark) > 3 * breit(schwach) && [0, 0.5, 1].every(q => { const [von, bis] = gruen(d, { ...s, sicher: q }); return von > 0.5 && bis < 0.95 && bis - von > 0.03; }));
  ok('Elfmeter: beim Sicheren wandert das Fadenkreuz weniger, und es bleibt in seinem Kreis', wackeln(d, stark) < wackeln(d, schwach) && weg <= 1.42 * wackeln(d, schwach) && weg > 0.6 * wackeln(d, schwach));
  const e = kopie(d); e.folge = Array.from({ length: 10 }, (_, i) => [i % 2, true]); e.tore = [5, 5]; schiesse(e, 0, ecke, 0.7); const nerven = { ...s, sicher: 0.5, druck: 2.2 }, ruhig = { ...s, sicher: 0.5, druck: 0 };
  ok('Elfmeter: beim entscheidenden Schuss zittert das Nervenbündel, der Ruhepol nicht', dran(e) === 1 && entscheidend(e) && !entscheidend(d) && ruhe(e, nerven) < 0.2 && ruhe(e, ruhig) === 0.5);
  const g = kopie(d); schiesse(g, 0, ecke, 0.7); const seite = [1, 2, 3, 4, 5, 6, 7, 8].map(k => { const x = mach(k * 2); schiesse(x, 0, ecke, 0.7); return x; }).find(x => spalte(x.jetzt.ziel.x)), z = seite.jetzt.ziel, dort = { x: spalte(z.x) * 0.7, y: z.y };
  ok('Elfmeter: wer pünktlich springt, kommt ganz hin, wer zu spät springt, nur ein Stück, wer zu früh springt, wird ausgeguckt', ankunft(ecke, 0).x === ecke.x && ankunft(ecke, 0.2).x < ecke.x && ankunft(ecke, 0.35).x < ankunft(ecke, 0.2).x && reichweite(g) > 0 && gegnerziel(seite, dort, -0.4).x === -z.x && gegnerziel(seite, dort, 0).x === z.x);
  // Der Torwart verrät sich: ein Zeichen stimmt meistens, das andere nur zufällig
  let echt = [0, 0], falsch = [0, 0]; for (let k = 1; k <= 1500; k++) { const x = mach(k), z = x.sie.ehrlich, g = z === 'koerper' ? 'augen' : 'koerper'; spiele(x, blind, zufall(k)); for (const v of x.verlauf) if (v.sprung) { echt[0]++; echt[1] += v[z] === v.sprung; falsch[0]++; falsch[1] += v[g] === v.sprung; } }
  ok('Elfmeter: das ehrliche Zeichen stimmt meist, das andere ist Theater', Math.abs(echt[1] / echt[0] - ELFER.zeichen) < 0.04 && Math.abs(falsch[1] / falsch[0] - 0.5) < 0.04, [echt[1] / echt[0], falsch[1] / falsch[0]]);
  const quote = (wer, N, mehr) => { let n = 0; for (let k = 1; k <= N; k++) n += gewonnen(spiele(mach(k, mehr), wer, zufall(k * 13))); return n / N; }, dumm = quote(blind, 1000), mittel = quote(fahrig, 1000), klug = quote(denkt, 1000);
  ok('Elfmeter: wahllos verliert man meist, mit Übung gewinnt man deutlich öfter, aber nie sicher', dumm < 0.35 && mittel > dumm + 0.15 && klug > mittel + 0.05 && klug > 0.6 && klug < 0.85, [dumm, mittel, klug]);
  const besser = quote(fahrig, 1000, 4); ok('Elfmeter: bessere Schützen gewinnen öfter', besser > mittel + 0.04, [besser, mittel]);
  // Einbau: Pokalabend bis zum Elfmeterschießen, dann selbst gespielt oder ausgewürfelt
  let stand = null;
  for (let k = 1; k < 60 && !stand; k++) { const S = neuesSpiel(k, VEREINE.filter(v => v.stufe === 0)[k % 12].id); while (!pokalFaellig(S) && !saisonVorbei(S)) { starteSpieltag(S); beendeSpieltag(S); } if (!imPokal(S)) continue; startePokal(S); if (elferAufbauen(S)) break; while (!laufVorbei(S)) naechsteMinute(S); if (elferAufbauen(S)) stand = S; }
  ok('Elfmeter: Pokalspiel mit Elfmeterschießen gefunden', !!stand); if (!stand) return;
  const x = elferAufbauen(stand), auf = meinSpiel(stand).seiten[x.ich].auf.filter(Boolean);
  ok('Elfmeter: zehn Feldspieler oder weniger, alle stehen noch auf dem Platz, zweimal aufbauen ergibt dasselbe', x.wir.schuetzen.length === auf.length - 1 && x.wir.schuetzen.every(y => auf.includes(y.id) && y.spruch && y.art) && JSON.stringify(elferAufbauen(stand)) === JSON.stringify(x));
  const erneut = importText(exportText(kopie(stand))).stand; ok('Elfmeter: nach dem Neuladen steht dasselbe Elfmeterschießen an', JSON.stringify(elferAufbauen(erneut)) === JSON.stringify(x));
  const A = kopie(stand), B = kopie(stand); spiele(x, denkt, zufall(3)); const a = beendePokal(A, { tore: x.tore, folge: x.folge }), b = beendePokal(B);
  ok('Elfmeter: das selbst gespielte Ergebnis entscheidet, wer weiterkommt, ohne eigenes Spiel wird gewürfelt', a.gewonnen === gewonnen(x) && a.meins.elf.join() === x.tore.join() && imPokal(A) === gewonnen(x) && b.meins.elf[0] !== b.meins.elf[1] && !A.lauf);
  spieltagSpielen(A); ok('Elfmeter: danach läuft die Saison weiter', A.spieltag > stand.spieltag && importText(exportText(A)).ok);
  strafstossTests(ok);
}

// Einzelner Elfmeter im laufenden Spiel
function strafstossTests(ok) {
  const funde = [[], []], fehler = []; let spieleZahl = 0;
  for (let k = 1; k < 90 && funde.some(f => f.length < 6); k++) {
    const S = neuesSpiel(k, VEREINE.filter(v => v.stufe === k % 8)[k % 12].id); starteSpieltag(S); S.lauf.zufall = k * 7919;
    const sp = meinSpiel(S), ich = sp.heim === S.eigen ? 0 : 1; spieleZahl++;
    while (!laufVorbei(S)) { const vorher = S.lauf.elfer, e = naechsteMinute(S); if (vorher && S.lauf.elfer === vorher) fehler.push('nicht aufgelöst'); if (e.some(x => x.art === 'elfmeter') !== !!S.lauf.elfer || e.some(x => x.art === 'elfmeter' && x.spiel !== sp)) fehler.push('Ereignis'); if (S.lauf.elfer) funde[S.lauf.elfer.seite === ich ? 0 : 1].push(kopie(S)); }
  }
  ok('Elfmeter im Spiel: kommen für uns und gegen uns vor, nur in der eigenen Partie, und werden sonst von selbst entschieden', funde.every(f => f.length >= 6) && !fehler.length, [funde.map(f => f.length), fehler.slice(0, 3), spieleZahl]);
  const [wir, sie] = funde.map(f => f[0]); if (!wir || !sie) return;
  const p = strafstossAufbauen(wir), sp = meinSpiel(wir), x = p.ich;
  ok('Elfmeter im Spiel: genau ein Schuss, Spielstand läuft mit, alte Elfmeter des Torwarts sind bekannt', wirSchiessen(p) && !wirSchiessen(strafstossAufbauen(sie)) && p.tore.join() === sp.tore.join() && p.verlauf.length === STRAFSTOSS.merkt && JSON.stringify(strafstossAufbauen(wir)) === JSON.stringify(p));
  ok('Elfmeter im Spiel: nach dem Neuladen steht er noch aus, kaputte Angaben werden verworfen', importText(exportText(wir)).stand.lauf.elfer.seed === wir.lauf.elfer.seed && (() => { const K = kopie(wir); K.lauf.elfer.seite = 7; const e = importText(exportText(K)); return !e.stand?.lauf; })());
  // Selbst geschossen: Tor, Schütze und Statistik passen
  const A = kopie(wir), q = strafstossAufbauen(A), i = freie(q)[0]; let e = null; for (let n = 1; n < 40 && !e?.drin; n++) { const z = strafstossAufbauen(A); e = schiesse(z, i, { x: (n % 2 ? 1 : -1) * 0.8, y: 0.5 }, 0.76); if (e.drin && (!z.ende || z.tore[x] !== sp.tore[x] + 1)) e = null; A.lauf.elfer.seed++; }
  const vor = meinSpiel(A).stat[x].schuesse, folge = loeseStrafstoss(A, e), a = meinSpiel(A), tor = a.tore_liste.at(-1);
  ok('Elfmeter im Spiel: das eigene Tor zählt für den gewählten Schützen', e?.drin && folge[0].art === 'tor' && folge[0].selbst && a.tore[x] === sp.tore[x] + 1 && tor.id === q.wir.schuetzen[i].id && tor.name === q.wir.schuetzen[i].name && a.stat[x].schuesse === vor + 1 && !A.lauf.elfer && !loeseStrafstoss(A, e).length);
  const B = kopie(sie), z = strafstossAufbauen(B), h = springe(z, { x: z.jetzt.ziel.x, y: z.jetzt.ziel.y }, 0), y = loeseStrafstoss(B, h), b = meinSpiel(B);
  ok('Elfmeter im Spiel: gehalten oder vorbei ändert den Spielstand nicht', !h.drin && y[0].art === 'elferaus' && b.tore.join() === meinSpiel(sie).tore.join());
  const auto = funde.flat().map(f => { const K = kopie(f), t = meinSpiel(K).tore.reduce((c, d) => c + d), w = loeseStrafstoss(K); return w.length === 1 && meinSpiel(K).tore.reduce((c, d) => c + d) - t === (w[0].art === 'tor' ? 1 : 0); });
  ok('Elfmeter im Spiel: der Co-Trainer liefert immer genau ein Ergebnis', auto.every(Boolean));
  const spaet = kopie(wir); spaet.lauf.elfer.minute = 85; meinSpiel(spaet).tore = [1, 1]; const klar = kopie(spaet); meinSpiel(klar).tore = [4, 0];
  ok('Elfmeter im Spiel: spät und knapp zählen die Nerven, sonst nicht', entscheidend(strafstossAufbauen(spaet)) && !entscheidend(strafstossAufbauen(klar)));
  // Pokal: vorne in der letzten Aktion, der Gegner bekommt Elfmeter. Trifft er, geht es in die Verlängerung, sonst sind wir weiter.
  let basis = null; for (let k = 1; k < 80 && !basis; k++) { const S = neuesSpiel(k, VEREINE.filter(v => v.stufe === 0)[k % 12].id); while (!pokalFaellig(S) && !saisonVorbei(S)) { starteSpieltag(S); beendeSpieltag(S); } if (imPokal(S)) { startePokal(S); basis = S; } }
  const ende = (tore, seite, drin, minute = 90, verl = -1) => { const K = kopie(basis), l = K.lauf, m = meinSpiel(K), ich = m.heim === K.eigen ? 0 : 1; l.minute = minute; l.plus = minute === 90 ? 3 : 0; l.nach = [1, 3]; l.verl = verl; for (const s of l.spiele) { s.nach = [1, 3]; s.tore = [2, 0]; if (verl === 1) s.nv = s === m; } m.tore = ich ? [tore[1], tore[0]] : [...tore]; const q = seite ? 1 - ich : ich; l.elfer = { seite: q, minute, plus: l.plus, seed: 5 }; const offen = !laufVorbei(K); loeseStrafstoss(K, { seite: q, drin, womit: drin ? '' : 'hand', id: 0 }); return { K, m, offen, vorbei: laufVorbei(K), steht: verlaengerungSteht(l) }; };
  if (basis) {
    const aus = ende([1, 0], 1, true), hielt = ende([1, 0], 1, false), sieg = ende([0, 0], 0, true), rest = ende([0, 0], 0, false), nv = ende([1, 1], 0, true, 120, 1), nvAus = ende([1, 1], 0, false, 120, 1);
    ok('Elfmeter im Pokal: Ausgleich mit der letzten Aktion führt in die Verlängerung, ein Sieg vom Punkt beendet das Spiel', [aus, hielt, sieg, rest, nv, nvAus].every(q => q.offen) && !aus.vorbei && aus.steht && hielt.vorbei && sieg.vorbei && !rest.vorbei && rest.steht && nv.vorbei && !elferAufbauen(nv.K) && nvAus.vorbei && !!elferAufbauen(nvAus.K));
    naechsteMinute(aus.K); ok('Elfmeter im Pokal: die Verlängerung läuft danach wirklich an', aus.m.nv && aus.K.lauf.minute === 91 && aus.K.lauf.verl === 1);
    let pokale = 0, passt = 0, elfer = 0; for (let k = 1; k <= 60; k++) { const K = kopie(basis), m = meinSpiel(K); K.lauf.zufall = k * 7919; let zurueck = true; while (!laufVorbei(K)) { if (naechsteMinute(K).some(e => e.art === 'elfmeter')) { elfer++; zurueck &&= !!importText(exportText(K)).stand?.lauf?.elfer; } } const remis = m.tore[0] === m.tore[1], e = beendePokal(K); pokale++; if (zurueck && !K.lauf && e.meins.th === m.tore[0] && e.meins.tg === m.tore[1] && !!e.meins.elf === remis && (!remis || m.nv)) passt++; }
    ok('Elfmeter im Pokal: ganze Pokalspiele laufen sauber durch, auch mit Neuladen vor dem Schuss', elfer > 5 && passt === pokale, { elfer, passt, pokale });
  } else ok('Elfmeter im Pokal: Pokalspiel gefunden', false);
  beendeSpieltag(A); spieltagSpielen(A); ok('Elfmeter im Spiel: danach läuft die Saison weiter', !A.lauf && importText(exportText(A)).ok);
}
