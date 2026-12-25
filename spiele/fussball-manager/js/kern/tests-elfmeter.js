// Selbsttest für das Elfmeterschießen zum Selberspielen (elfmeter.js). Wird von tests.js mit ausgeführt.
import { ELFER, TYPEN, NOTIZEN, ELFERTEXTE } from '../daten/elfmeter.js';
import { CHARAKTERE } from '../daten/charakter.js';
import { VEREINE } from '../daten/inhalte.js';
import { zufall } from './zufall.js';
import { neuesSpiel, saisonVorbei } from './liga.js';
import { spieltagSpielen, starteSpieltag, beendeSpieltag, startePokal, naechsteMinute, laufVorbei, beendePokal, meinSpiel } from './spieltag.js';
import { elferAufbauen, imPokal, pokalFaellig } from './pokal.js';
import { exportText, importText } from './speicher.js';
import { neuesElfer, wirSchiessen, dran, freie, entscheidend, daneben, schiesse, springe, gewonnen, SPALTEN } from './elfmeter.js';

const kopie = s => JSON.parse(JSON.stringify(s)), IDS = Object.keys(TYPEN).filter(k => k !== 'muede');
const mach = (k, mehr = 0) => { const r = zufall(k * 77 + 5), team = m => ({ torwart: { name: 'Keeper', wert: 8 }, schuetzen: Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `S${i}`, wert: r.normal(8 + m, 1.6), typ: r.wahl(IDS) })) }); return neuesElfer(k * 991, k % 2, team(mehr), team(0)); };
// Testspieler: blind klickt irgendwohin, denkt merkt sich die Zeichen des Torwarts und liest den Spickzettel
const blind = (p, r) => (wirSchiessen(p) ? [r.wahl(freie(p)), { s: r.ganz(-1, 1), hoch: r.zahl() < 0.5 }] : r.ganz(-1, 1));
function denkt(p) {
  const j = p.jetzt;
  if (wirSchiessen(p)) { const i = freie(p).reduce((a, b) => (p.wir.schuetzen[b].sicher > p.wir.schuetzen[a].sicher ? b : a)), stimmt = z => p.verlauf.reduce((a, v) => a + (v.sprung ? (v.sprung === v[z] ? 1 : -1) : 0), 0); return [i, { s: -(stimmt('koerper') >= stimmt('augen') ? j.koerper : j.augen), hoch: false }]; }
  const s = p.sie.schuetzen[j.i], w = SPALTEN.map((c, k) => (s.zettel[k] + 0.5) * (s.blick === 'neu' || !c ? 1 : (j.augen === c) === (s.blick === 'gucker') ? 3 : 0.6)); return w.indexOf(Math.max(...w)) - 1;
}
const spiele = (p, wer, r) => { while (!p.ende) { const z = wer(p, r); if (!(wirSchiessen(p) ? schiesse(p, ...z) : springe(p, z))) throw new Error('Zug abgelehnt'); } return p; };

export function elfmeterTests(ok) {
  ok('Elfmeter: jeder Charakter hat Haltung und Sprüche, Texte mit bekannten Platzhaltern', CHARAKTERE.every(c => TYPEN[c.id]) && Object.values(TYPEN).every(t => t.bild >= 0 && t.bild < 8 && t.sprueche.length > 1) && Object.values(NOTIZEN).every(l => l.length > 1) && Object.values(ELFERTEXTE).flat().every(t => !/\{(?!schuetze\}|keeper\}|ecke\})/.test(t)));
  const f = []; let reihen = 0;
  for (let k = 1; k <= 400; k++) {
    const p = spiele(mach(k), blind, zufall(k)), [a, b] = p.tore, n = p.folge.length, z = q => p.folge.filter(e => e[0] === q && e[1]).length;
    if (p.folge.some((e, i) => e[0] !== i % 2)) f.push(`${k}: Reihenfolge`); if (a === b || (n < 70 && (z(0) !== a || z(1) !== b))) f.push(`${k}: Tore`);
    if (n > 10) { reihen++; if (n % 2 || Math.abs(a - b) !== 1) f.push(`${k}: Verlängerung`); } else { const offen = [5 - Math.ceil(n / 2), 5 - Math.floor(n / 2)]; if (!(a + offen[0] < b || b + offen[1] < a)) f.push(`${k}: zu früh Schluss`); }
    if (gewonnen(p) !== (p.tore[p.ich] > p.tore[1 - p.ich])) f.push(`${k}: Sieger`);
  }
  ok('Elfmeter: abwechselnd, fünf je Seite, dann paarweise, Schluss genau wenn es entschieden ist', !f.length && reihen > 20, f.slice(0, 5));
  const p = mach(2); while (!wirSchiessen(p)) springe(p, 0); const vor = JSON.stringify(p);
  ok('Elfmeter: falsche Züge ändern nichts', springe(p, 0) === null && schiesse(p, 99, { s: 0 }) === null && schiesse(p, 0, { s: 5 }) === null && schiesse(p, 0) === null && JSON.stringify(p) === vor);
  const q = kopie(p), e1 = schiesse(p, 0, { s: 1, hoch: false }), e2 = schiesse(q, 0, { s: 1, hoch: false });
  ok('Elfmeter: gleicher Stand und gleiche Wahl ergeben denselben Schuss, jeder schießt nur einmal', JSON.stringify(e1) === JSON.stringify(e2) && p.wir.schuetzen[0].weg && !freie(p).includes(0));
  const lang = mach(4); let alle = lang.ich === 0 && !!schiesse(lang, 3, { s: 1 }); for (const l of [lang.wir, lang.sie]) for (const w of l.schuetzen) w.weg = true; alle &&= !freie(lang).length && !!springe(lang, 1) && freie(lang).length === 10;
  ok('Elfmeter: wenn alle dran waren, geht es von vorn los', alle);
  const d = mach(7); while (!wirSchiessen(d)) springe(d, 0); const s = d.wir.schuetzen[0], stark = { ...s, sicher: 0.9 }, schwach = { ...s, sicher: 0.2 };
  ok('Elfmeter: hoch geht öfter daneben als flach, der Sichere trifft das Tor eher', daneben(d, s, { s: 1, hoch: true }) > daneben(d, s, { s: 1, hoch: false }) && daneben(d, stark, { s: 1, hoch: true }) < daneben(d, schwach, { s: 1, hoch: true }));
  const e = kopie(d); e.folge = Array.from({ length: 10 + d.ich }, (_, i) => [i % 2, true]); e.tore = d.ich ? [6, 5] : [5, 5]; const nerven = { ...s, sicher: 0.5, druck: 2.2 }, ruhe = { ...s, sicher: 0.5, druck: 0 };
  ok('Elfmeter: beim entscheidenden Schuss zittert das Nervenbündel, der Ruhepol nicht', dran(e) === e.ich && (e.ich ? entscheidend(e) : true) && (!entscheidend(e) || daneben(e, nerven, { s: 1, hoch: true }) > daneben(e, ruhe, { s: 1, hoch: true })) && !entscheidend(mach(1)));
  // Der Torwart verrät sich: ein Zeichen stimmt meistens, das andere nur zufällig
  let echt = [0, 0], falsch = [0, 0]; for (let k = 1; k <= 1500; k++) { const x = mach(k), z = x.sie.ehrlich, g = z === 'koerper' ? 'augen' : 'koerper'; spiele(x, blind, zufall(k)); for (const v of x.verlauf) if (v.sprung) { echt[0]++; echt[1] += v[z] === v.sprung; falsch[0]++; falsch[1] += v[g] === v.sprung; } }
  ok('Elfmeter: das ehrliche Zeichen stimmt meist, das andere ist Theater', Math.abs(echt[1] / echt[0] - ELFER.zeichen) < 0.04 && Math.abs(falsch[1] / falsch[0] - 0.5) < 0.04, [echt[1] / echt[0], falsch[1] / falsch[0]]);
  const quote = (wer, N, mehr) => { let g = 0; for (let k = 1; k <= N; k++) g += gewonnen(spiele(mach(k, mehr), wer, zufall(k * 13))); return g / N; }, dumm = quote(blind, 1500), klug = quote(denkt, 1500);
  ok('Elfmeter: wahllos ist es ein Münzwurf, Mitdenken lohnt sich deutlich, ohne sicher zu sein', dumm > 0.4 && dumm < 0.54 && klug > 0.62 && klug < 0.82, [dumm, klug]);
  ok('Elfmeter: bessere Schützen gewinnen öfter', quote(denkt, 600, 3) > klug + 0.03);
  // Einbau: Pokalabend bis zum Elfmeterschießen, dann selbst gespielt oder ausgewürfelt
  let stand = null;
  for (let k = 1; k < 60 && !stand; k++) { const S = neuesSpiel(k, VEREINE.filter(v => v.stufe === 0)[k % 12].id); while (!pokalFaellig(S) && !saisonVorbei(S)) { starteSpieltag(S); beendeSpieltag(S); } if (!imPokal(S)) continue; startePokal(S); if (elferAufbauen(S)) break; while (!laufVorbei(S)) naechsteMinute(S); if (elferAufbauen(S)) stand = S; }
  ok('Elfmeter: Pokalspiel mit Elfmeterschießen gefunden', !!stand); if (!stand) return;
  const x = elferAufbauen(stand), auf = meinSpiel(stand).seiten[x.ich].auf.filter(Boolean);
  ok('Elfmeter: zehn Feldspieler oder weniger, alle stehen noch auf dem Platz, zweimal aufbauen ergibt dasselbe', x.wir.schuetzen.length === auf.length - 1 && x.wir.schuetzen.every(y => auf.includes(y.id) && y.spruch && y.art) && JSON.stringify(elferAufbauen(stand)) === JSON.stringify(x));
  const erneut = importText(exportText(kopie(stand))).stand; ok('Elfmeter: nach dem Neuladen steht dasselbe Elfmeterschießen an', JSON.stringify(elferAufbauen(erneut)) === JSON.stringify(x));
  const A = kopie(stand), B = kopie(stand); spiele(x, denkt); const a = beendePokal(A, { tore: x.tore, folge: x.folge }), b = beendePokal(B);
  ok('Elfmeter: das selbst gespielte Ergebnis entscheidet, wer weiterkommt, ohne eigenes Spiel wird gewürfelt', a.gewonnen === gewonnen(x) && a.meins.elf.join() === x.tore.join() && imPokal(A) === gewonnen(x) && b.meins.elf[0] !== b.meins.elf[1] && !A.lauf);
  spieltagSpielen(A); ok('Elfmeter: danach läuft die Saison weiter', A.spieltag > stand.spieltag && importText(exportText(A)).ok);
}
