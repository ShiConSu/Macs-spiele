// Selbsttest für Eigenarten der Profis und die Kapitänsbinde. Wird von tests.js mit ausgeführt.
import { CHARAKTERE, OHNE_BINDE, SYMBOL_TALENT } from '../daten/charakter.js';
import { EIGENHEITEN } from '../daten/nachwuchs.js';
import { neuesSpiel, eigenerVerein, wertAuf, belastung, besteElf, spielerVon } from './liga.js';
import { charakter, bindeText, lageFaktor, kapitaenFaktor, kapitaenVon, kapitaenDerElf, setzeKapitaen, kartenFaktoren } from './charakter.js';
import { eigenheit, lernFaktor } from './jugend.js';
import { starteSpieltag, meineSeite, meinSpiel, wertJetzt, bankVon, wechsle, spieltagSpielen } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { positionsStaerke } from './spieler.js';

const VON = Object.fromEntries(CHARAKTERE.map(c => [c.id, c]));
// Macht aus einem Spieler einen mit der gewünschten Eigenart: Der Vorname wird so lange geändert, bis sie passt.
export function mitCharakter(s, id) {
  for (let i = 0; i < 5000; i++) { const t = { ...s, vorname: 'Test' + i }; delete t.kopf; if (charakter(t).id === id) return t; }
  return null;
}

export function charakterTests(ok) {
  const nah = (a, b) => Math.abs(a - b) < 1e-9, st = neuesSpiel(4711), alle = Object.values(st.vereine).flatMap(v => v.kader);

  // Daten: Texte nennen die Zahlen, die wirklich gelten
  const pz = f => String(Math.round(Math.abs(f - 1) * 100)) + ' %';
  const falsch = CHARAKTERE.flatMap(c => [...[c.spiel, c.lernen, c.muede, c.tore, ...Object.values(c.wenn ?? {})].filter(f => f !== undefined).filter(f => !c.wirkung.includes(pz(f))).map(() => c.id),
    ...Object.values(c.kapitaen ?? {}).filter(f => !c.binde?.includes(pz(f))).map(() => c.id + ' Binde')]);
  ok('Charakter: zehn Eigenarten, jeder Wirkungstext nennt die geltende Zahl', CHARAKTERE.length === 10 && new Set(CHARAKTERE.map(c => c.id)).size === 10 && !falsch.length, falsch.join());
  ok('Charakter: ohne Binde-Wirkung kein Binde-Text und umgekehrt', CHARAKTERE.every(c => !!c.kapitaen === !!c.binde));
  ok('Charakter: auch jede Eigenheit aus der Jugend hat ein Symbol', EIGENHEITEN.every(e => SYMBOL_TALENT[e.id]));

  // Verteilung
  const zaehl = {}; for (const s of alle) zaehl[charakter(s).id] = (zaehl[charakter(s).id] ?? 0) + 1;
  ok('Charakter: jeder Profi hat eine Eigenart, keine ist selten oder erdrückend', CHARAKTERE.every(c => zaehl[c.id] > alle.length * 0.04 && zaehl[c.id] < alle.length * 0.18), JSON.stringify(zaehl));
  ok('Charakter: nur Eigenarten, die zur Position passen', alle.every(s => charakter(s).anteil[s.pos] > 0));
  const tw = [101, 102, 103, 104, 105, 106, 107, 108].map(z => charakter(eigenerVerein(neuesSpiel(z)).kader[0]).id);
  ok('Charakter: neue Karriere, andere Köpfe', new Set(tw).size > 2, tw.join());
  const kopie = importText(exportText(st));
  ok('Charakter: bleibt nach Speichern und Laden gleich, ohne neues Feld je Spieler', kopie.ok && eigenerVerein(kopie.stand).kader.every((s, i) => charakter(s).id === charakter(eigenerVerein(st).kader[i]).id && !('charakter' in s)));

  // Wirkung je Spieler
  const v = eigenerVerein(st), feld = v.kader.find(s => s.pos === 'MF'), als = id => mitCharakter(feld, id), roh = positionsStaerke(feld, 'MF');
  feld.frische = 100;
  ok('Charakter: Heißsporn stärker, Trainingsweltmeister schwächer im Spiel und schneller im Training', nah(wertAuf(als('heisssporn'), 'MF'), roh * VON.heisssporn.spiel) && nah(wertAuf(als('training'), 'MF'), roh * VON.training.spiel) && lernFaktor(als('training'), 'tec') === VON.training.lernen);
  ok('Charakter: Pferdelunge ermüdet langsamer', nah(belastung(als('lunge')) / belastung(als('ruhepol')), VON.lunge.muede));
  const L = (heim, vorsprung, pressing = 'normal') => ({ heim, vorsprung, pressing });
  ok('Charakter: Platzhirsch daheim stark, auswärts schwach', lageFaktor(als('platzhirsch'), L(true, 0), true) === VON.platzhirsch.wenn.daheim && lageFaktor(als('platzhirsch'), L(false, 0), true) === VON.platzhirsch.wenn.auswaerts);
  ok('Charakter: Nervenbündel hängt am Spielstand', lageFaktor(als('nerven'), L(true, 1), true) > 1 && lageFaktor(als('nerven'), L(true, -1), true) < 1 && lageFaktor(als('nerven'), L(true, 0), true) === 1);
  ok('Charakter: Terrier hängt am Pressing, Edeljoker an der Einwechslung', lageFaktor(als('terrier'), L(true, 0, 'hoch'), true) > 1 && lageFaktor(als('terrier'), L(true, 0, 'tief'), true) < 1 && lageFaktor(als('edeljoker'), L(true, 0), false) === VON.edeljoker.wenn.rein && lageFaktor(als('edeljoker'), L(true, 0), true) < 1);
  const heiss = { ...als('heisssporn'), id: 1 }, ruhe = { ...als('ruhepol'), id: 2 }, norm = { ...als('terrier'), id: 3 };
  ok('Charakter: Ruhepol beruhigt den Heißsporn neben sich', kartenFaktoren([heiss, norm])[1] === 2 && kartenFaktoren([heiss, norm, ruhe])[1] === 1.5 && kartenFaktoren([ruhe])[2] < 1);

  // Eigengewächse behalten ihre Eigenheit
  const eg = { ...feld, kopf: 5 };
  ok('Charakter: Eigengewächse behalten die Eigenheit aus der Jugend', charakter(eg).id === eigenheit(eg).id && charakter(eg).symbol && bindeText(eg) === OHNE_BINDE);

  // Kapitän
  besteElf(v);
  const elf = () => v.aufstellung.map(id => spielerVon(v, id)), auto = kapitaenDerElf(v), gibtAnf = elf().some(s => charakter(s).id === 'anfuehrer');
  ok('Kapitän: ohne Wahl trägt ein Anführer die Binde, nie ein Nervenbündel', elf().includes(auto) && (gibtAnf ? charakter(auto).id === 'anfuehrer' : charakter(auto).id !== 'nerven'), charakter(auto).id);
  const wahl = elf().find(s => s !== auto);
  ok('Kapitän: gewählter Spieler trägt die Binde, Unbekannte nicht', setzeKapitaen(v, wahl.id) && kapitaenDerElf(v) === wahl && !setzeKapitaen(v, 999999) && kapitaenDerElf(v) === wahl);
  ok('Kapitän: fehlt der Gewählte auf dem Platz, geht die Binde weiter', kapitaenVon(v, elf().filter(s => s !== wahl)) === auto);
  ok('Kapitän: Wahl bleibt gespeichert', eigenerVerein(importText(exportText(st)).stand).kapitaen === wahl.id);
  const alt = JSON.parse(JSON.stringify(st)); eigenerVerein(alt).kapitaen = 999999;
  const gel = importText(exportText(alt));
  ok('Kapitän: ist er weg, lädt der Spielstand trotzdem', gel.ok && eigenerVerein(gel.stand).kapitaen === undefined);
  setzeKapitaen(v, 0);
  ok('Kapitän: zurück auf automatisch', v.kapitaen === undefined && kapitaenDerElf(v) === auto);
  ok('Kapitän: Wirkung je Eigenart', kapitaenFaktor(als('anfuehrer'), L(false, -2)) === 1.02 && kapitaenFaktor(als('ruhepol'), L(false, 1)) === 1.03 && kapitaenFaktor(als('ruhepol'), L(false, 0)) === 1 && kapitaenFaktor(als('nerven'), L(false, -1)) < 1 && kapitaenFaktor(als('riecher'), L(true, 1, 'hoch')) === 1);

  // Im Spiel
  const sp0 = neuesSpiel(99); starteSpieltag(sp0);
  const se = meineSeite(sp0), sp = meinSpiel(sp0), i = sp.heim === sp0.eigen ? 0 : 1, bank = bankVon(sp0, se).find(s => s.pos !== 'TW'), v0 = eigenerVerein(sp0), platz = se.auf.findIndex(id => spielerVon(v0, id)?.pos === bank.pos);
  const vorher = wertJetzt(sp, i, bank, bank.pos); sp0.lauf.minute = 60; wechsle(sp0, se, platz, bank.id);
  ok('Charakter im Spiel: Stärke im Wechselfenster gilt auch nach der Einwechslung', nah(vorher, wertJetzt(sp, i, bank, bank.pos)));
  const s2 = neuesSpiel(7); for (let t = 0; t < 4; t++) spieltagSpielen(s2);
  ok('Charakter im Spiel: vier Spieltage laufen durch und lassen sich laden', importText(exportText(s2)).ok);
}
