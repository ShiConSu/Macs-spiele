// Tests für Tickertexte, Wappen und Tonliste
import { TICKER } from '../daten/ticker.js';
import { VEREINE } from '../daten/vereine.js';
import { MOTIV_VON, ZEICHEN_VON, MOTIVE } from '../daten/wappen.js';
import { waehleSatz, fuelleSatz, lagen, torLagen, buehne, pruefeGesagt } from './ticker.js';
import { zufall } from './zufall.js';
import { neuesSpiel } from './liga.js';
import { exportText, importText } from './speicher.js';
import { bauplan } from '../ui/wappen.js';
import { SYMBOLE } from '../ui/symbole.js';
import { TONLISTE, stimmung } from '../ui/klang.js';

export function tickerTests(ok) {
  const alle = Object.entries(TICKER).flatMap(([art, g]) => Object.entries(g).flatMap(([lage, l]) => l.map(x => ({ art, lage, x }))));
  ok('Ticker: über 350 Sätze, keiner doppelt', alle.length > 350 && new Set(alle.map(s => s.x)).size === alle.length, alle.length);
  const erlaubt = { wechsel: ['raus'], nachspielzeit: ['nach'], umstellung: ['text'], kiTaktik: ['text'], konferenz: ['heimort', 'fuer', 'gegenort', 'stand'] };
  const lang = { ort: 'Schwarzwalden', gegnerort: 'Schwarzwalden', heimort: 'Schwarzwalden', fuer: 'Schwarzwalden', gegenort: 'Schwarzwalden', spieler: 'Brinkschulte', raus: 'Brinkschulte', tore: '10 : 10', min: 90, stand: '10:10', nach: '4 Minuten', text: 'Ausgeglichen' };
  const fremd = alle.filter(s => [...s.x.matchAll(/\{(\w+)\}/g)].some(([, k]) => !(['ort', 'gegnerort', 'spieler', 'tore', 'min'].includes(k) && !(['spieler'].includes(k) && ['anpfiff', 'ruhe', 'selten', 'halbzeit', 'abpfiff', 'nachspielzeit', 'umstellung', 'kiTaktik'].includes(s.art))) && !erlaubt[s.art]?.includes(k)));
  ok('Ticker: nur Platzhalter, die beim Ereignis gefüllt werden', !fremd.length, fremd[0]?.x);
  const zuLang = alle.filter(s => fuelleSatz(s.x, lang).length > 98);
  ok('Ticker: kein Satz sprengt zwei Zeilen', !zuLang.length, zuLang[0]?.x);
  ok('Ticker: jede Ereignisart hat allgemeine Sätze', Object.values(TICKER).every(g => g.immer?.length >= 4));

  // Gedächtnis
  const st = {}, r = zufall(3), n = TICKER.torWir.immer.length, erste = Array.from({ length: n }, () => waehleSatz(st, r, 'torWir'));
  ok('Ticker: kein Torsatz kommt wieder, bevor alle dran waren', new Set(erste).size === n);
  const folge = [...erste, ...Array.from({ length: 200 }, () => waehleSatz(st, r, 'torWir'))], abstand = Math.floor(n / 2);
  ok('Ticker: auch danach nie zweimal kurz hintereinander', folge.every((x, i) => !folge.slice(Math.max(0, i - abstand), i).includes(x)));
  ok('Ticker: das Gedächtnis wächst nicht über die Satzzahl hinaus', st.gesagt['torWir.immer'].length <= n);
  // Eine ganze Saison ruhiger Minuten: 34 Spiele mit je 13 Sätzen
  const sa = {}, r2 = zufall(8), spiele = Array.from({ length: 34 }, () => Array.from({ length: 13 }, (_, i) => waehleSatz(sa, r2, 'ruhe', lagen({ tore: i > 6 ? [1, 0] : [0, 0], seite: i % 2, minute: 4 + i * 6, stufe: 7 }))));
  ok('Ticker: in keinem Spiel steht derselbe Satz zweimal', spiele.every(s => new Set(s).size === s.length));
  ok('Ticker: zwei Spiele hintereinander teilen sich fast keine Sätze', spiele.slice(1).reduce((a, s, i) => a + s.filter(x => spiele[i].includes(x)).length, 0) / 33 < 2.5);

  // Lage
  const oft = (art, l, stand = {}) => { const q = zufall(4); return Array.from({ length: 400 }, () => { const x = waehleSatz(stand, q, art, l); return Object.keys(TICKER[art]).find(k => TICKER[art][k].includes(x)); }); };
  const a = oft('torWir', ['ausgleich']);
  ok('Ticker: passende Lage kommt oft, unpassende nie', a.filter(x => x === 'ausgleich').length > 30 && a.every(x => x === 'ausgleich' || x === 'immer'));
  ok('Ticker: Aluminium nur auf Ansage', !oft('chance', lagen({ tore: [0, 0], seite: 0, minute: 90, stufe: 7 })).includes('alu') && TICKER.chance.alu.includes(waehleSatz({}, r, 'chance', ['alu'], true)));
  const tl = (tore, seite, minute = 50, eigene = 1) => torLagen({ tore, seite, minute, eigene }).join();
  ok('Ticker: Tore werden richtig eingeordnet', tl([1, 0], 0) === 'fuehrung,rueckstand' && tl([1, 1], 1) === 'ausgleich' && tl([2, 1], 1) === 'anschluss' && tl([0, 2], 1) === 'ausbau' && tl([4, 1], 0) === 'klar' && tl([1, 3], 0, 88, 3) === 'dreierpack,spaet' && tl([2, 0], 0, 5, 2) === 'doppelpack,frueh,ausbau');
  ok('Ticker: Kreisliga bekommt keine Flutlicht-Kurve, 1. Liga keine Bratwurst', buehne(0) === 'klein' && buehne(4) === 'mittel' && buehne(7) === 'gross' && !lagen({ tore: [0, 0], seite: 0, minute: 30, stufe: 0 }).includes('gross'));

  // Speichern
  ok('Ticker: ungültiges Gedächtnis wird bereinigt', JSON.stringify(pruefeGesagt({ 'ruhe.immer': [1, 1, 9999, -1, 'x', 2], 'quatsch.immer': [1], 'ruhe.nix': [1], 'foul.immer': 'x' })) === '{"ruhe.immer":[1,2]}' && JSON.stringify(pruefeGesagt([1])) === '{}');
  const s = neuesSpiel(5); waehleSatz(s, r, 'foul');
  const zurueck = importText(exportText(s)), kaputt = importText(exportText({ ...s, gesagt: { 'foul.immer': [500], boese: 1 } }));
  ok('Ticker: Gedächtnis überlebt Sichern und Laden', zurueck.ok && JSON.stringify(zurueck.stand.gesagt) === JSON.stringify(s.gesagt) && kaputt.ok && JSON.stringify(kaputt.stand.gesagt) === '{"foul.immer":[]}');

  // Wappen
  const bp = VEREINE.map(v => JSON.stringify(bauplan(v)));
  ok('Wappen: jeder Verein hat ein Motiv, das es gibt', VEREINE.every(v => MOTIVE[ZEICHEN_VON[MOTIV_VON[v.id]]]) && Object.keys(ZEICHEN_VON).length === 64 && Object.keys(ZEICHEN_VON).every(m => Object.values(MOTIV_VON).includes(m)) && Object.keys(MOTIV_VON).length === VEREINE.length);
  ok('Wappen: alle Vereine sehen verschieden aus', new Set(bp).size === VEREINE.length);
  const hell = h => { const [x, y, z] = [h >> 16, (h >> 8) & 255, h & 255].map(c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
  ok('Wappen: das Motiv hebt sich vom Grund ab', VEREINE.every(v => { const p = bauplan(v), [x, y] = [hell(p.figur), hell(p.grund)].sort((c, d) => d - c); return (x + 0.05) / (y + 0.05) >= 4; }));
  // Symbole: jedes Zeichen, das der Ticker setzt, ist gezeichnet und wird beim Laden angenommen
  ok('Symbole: alle Tickerzeichen vorhanden', ['ball', 'gelb', 'rot', 'gelbrot', 'wechsel', 'verletzt', 'pfiff', 'uhr', 'ecke', 'parade', 'chance', 'foul', 'konferenz', 'taktik', 'publikum', 'kabine'].every(a => SYMBOLE.includes(a)) && SYMBOLE.every(a => a.length <= 16));
  // Töne
  ok('Töne: keiner doppelt, je drei Stadiongrößen', new Set(TONLISTE).size === TONLISTE.length && ['klein', 'mittel', 'gross'].every(g => TONLISTE.includes(`atmo_${g}`) && TONLISTE.includes(`jubel_${g}`)));
  ok('Töne: enge Schlussphase ist lauter als ein klarer Rückstand', stimmung({ tore: [1, 1], minute: 89 }) > stimmung({ tore: [1, 1], minute: 40 }) && stimmung({ tore: [0, 3], minute: 89 }) < stimmung({ tore: [0, 0], minute: 10 }));
}
