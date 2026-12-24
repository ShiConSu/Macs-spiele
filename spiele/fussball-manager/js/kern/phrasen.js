// Mini-Game „Das Phrasenschwein“: Regeln ohne Bildschirm, damit sie testbar sind.
// Neun Reporterfragen. Jede wird mit einer leeren Fußballphrase abgewehrt: das richtige Ende wählen (auch bei berühmten Zitaten) oder drei Satzteile in die
// richtige Reihenfolge tippen (Kette). Schnelle Antworten bringen mehr Münzen. Ein Versprecher wird zur Schlagzeile.
import { zufall } from './zufall.js';
import { PHRASEN, ZITATE, KETTEN, FRAGEN } from '../daten/phrasen.js';

export const PHRASE = {
  fragen: 9, zitate: [2, 5, 8], ketten: [3, 6],     // Nummern (ab 0) der Fragen mit berühmtem Zitat oder mit Satzkette
  karten: [3, 3, 3, 4, 4, 4, 4, 4, 4],              // Antworten je Frage; eine Kette hat immer vier Teile
  zeit: [6.5, 6, 7.5, 9.5, 5, 6.8, 8.5, 4.5, 6.3],  // Sekunden Geduld der Reporter
  schnell: 0.4, langsam: 6,                         // bis zu diesem Anteil der Zeit 10 Punkte, danach fallend bis 6
  pause: 1.3, pauseFalsch: 2.1,                     // so lange steht das Ergebnis (Versprecher länger, damit man ihn lesen kann)
  stufen: { held: 0.85, glimpflich: 0.5 }
};

function mische(r, liste) { const a = [...liste]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r.zahl() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }
// zuletzt: Anfänge der Phrasen aus früheren Runden, sie kommen erst wieder, wenn die anderen aufgebraucht sind
export function neueRunde(seed, zuletzt = []) {
  const r = zufall((seed ^ 0x9f3b) >>> 0), alt = new Set(zuletzt), ordne = (liste, name) => { const a = mische(r, liste); return [...a.filter(x => !alt.has(name(x))), ...a.filter(x => alt.has(name(x)))]; };
  const phrasen = ordne(PHRASEN, p => p[0]), zitate = ordne(ZITATE, p => p[0]), ketten = ordne(KETTEN, k => k[0][0]), fragen = mische(r, FRAGEN);
  const plan = [...Array(PHRASE.fragen)].map((_, i) => {
    const frage = fragen[i], reporter = i % 3;
    if (PHRASE.ketten.includes(i)) { const [teile, fremd] = ketten.shift(); return { art: 'kette', frage, reporter, teile, fremd, id: teile[0], karten: mische(r, [...teile, fremd]) }; }
    const zitat = PHRASE.zitate.includes(i), [anfang, ende, falsch] = (zitat ? zitate : phrasen).shift();
    return { art: 'ende', zitat, frage, reporter, anfang, ende, id: anfang, karten: mische(r, [ende, ...mische(r, falsch).slice(0, PHRASE.karten[i] - 1)]) };
  });
  return { nr: 0, phase: 'frage', t: 0, gesamt: 0, gelegt: [], serie: 0, beste: 0, zeugnis: [], meldungen: [], fertig: false, plan };
}
export const aufgabe = p => p.plan[Math.min(p.nr, p.plan.length - 1)];
export const geduld = p => PHRASE.zeit[Math.min(p.nr, PHRASE.zeit.length - 1)];
// Die Lücke steht im Anfang: „Der Ball ist …“, aber „zusammen…“ ohne Leerzeichen
export const satz = (anfang, ende) => anfang.slice(0, -1) + ende;
export const gesagt = p => { const a = aufgabe(p); return a.art === 'kette' ? p.gelegt.join(' ') : p.gelegt.length ? satz(a.anfang, p.gelegt[0]) : a.anfang; };
const melde = (p, art, mehr) => p.meldungen.push({ art, ...mehr });

// Karte antippen (Nummer ab 0)
export function waehle(p, i) {
  const a = aufgabe(p), k = a.karten[i];
  if (p.fertig || p.phase !== 'frage' || k === undefined || p.gelegt.includes(k)) return false;
  p.gelegt.push(k);
  const richtig = a.art === 'kette' ? k === a.teile[p.gelegt.length - 1] : k === a.ende;
  if (!richtig) werte(p, 'versprecher', i);
  else if (a.art === 'kette' && p.gelegt.length < a.teile.length) melde(p, 'teil', { karte: i });
  else werte(p, 'phrase', i);
  return true;
}
function werte(p, urteil, karte = -1) {
  const u = p.t / geduld(p), punkte = urteil !== 'phrase' ? 0 : Math.round(10 - (10 - PHRASE.langsam) * Math.max(0, (u - PHRASE.schnell) / (1 - PHRASE.schnell)));
  p.serie = urteil === 'phrase' ? p.serie + 1 : 0; p.beste = Math.max(p.beste, p.serie);
  p.zeugnis.push({ urteil, punkte, satz: urteil === 'versprecher' && aufgabe(p).art === 'ende' ? gesagt(p) : '' }); p.phase = 'wertung'; p.t = 0; melde(p, 'urteil', { urteil, punkte, karte });
}
export function schritt(p, dt) {
  if (p.fertig) return;
  p.t += dt; p.gesamt += dt;
  if (p.phase === 'frage') { if (p.t >= geduld(p)) werte(p, 'stumm'); }
  else if (p.t >= (p.zeugnis[p.zeugnis.length - 1].urteil === 'phrase' ? PHRASE.pause : PHRASE.pauseFalsch)) {
    p.nr++; p.gelegt = []; p.phase = 'frage'; p.t = 0; if (p.nr >= PHRASE.fragen) p.fertig = true; else melde(p, 'neu');
  }
}
// Voll wird das Schwein über alle Fragen, nicht nur über die beantworteten
export const fuellung = p => p.zeugnis.reduce((a, z) => a + z.punkte, 0) / (10 * PHRASE.fragen);
export const ergebnis = p => (fuellung(p) >= PHRASE.stufen.held ? 'held' : fuellung(p) >= PHRASE.stufen.glimpflich ? 'glimpflich' : 'abgebrannt');
// Schlagzeile: der letzte falsch beendete Satz, sonst Wortsalat (Kette) oder Verstummen, sonst das Lob fürs Nichtssagen
export function schlagzeile(p) {
  const v = p.zeugnis.filter(z => z.satz).pop(); if (v) return `Trainer: „${v.satz}“`;
  if (p.zeugnis.some(z => z.urteil === 'versprecher')) return 'Trainer redet wirr: Niemand versteht ein Wort';
  return p.zeugnis.some(z => z.urteil === 'stumm') ? 'Trainer verstummt mitten im Interview' : 'Trainer redet lange und sagt nichts';
}
// Für die Mail: Phrasen gesessen, davon blitzschnell, Versprecher, verstummt
export const bilanz = p => { const n = f => p.zeugnis.filter(f).length; return { anteil: Math.round(fuellung(p) * 100), titel: schlagzeile(p), zahlen: [n(z => z.urteil === 'phrase'), n(z => z.punkte === 10), n(z => z.urteil === 'versprecher'), n(z => z.urteil === 'stumm')] }; };
