// Selbsttest der Spielregeln. Läuft im Browser über window.__spiel.selbsttest und in Node (node kern/tests.js).
import { VEREINE, FORMATIONEN, SPERRE, GELD } from '../daten/inhalte.js';
import { zufall } from './zufall.js';
import { erzeugeSpieler, positionsStaerke, staerke, gehalt, marktwert } from './spieler.js';
import {
  neuesSpiel, spielplan, besteElf, setzeFormation, setzeSpieler, pruefeAufstellung, teamWerte, ersetzeAusfaelle, spielerVon,
  naechsteSaison, saisonVorbei, platz, wochenGehaelter, saisonFinanzen, eigenerVerein, ungelesen, plaetze
} from './liga.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, spieltagSpielen, testSpiel, meinSpiel, meineSeite, bankVon, wechsle, halbzeitAnsprache, tabelleLive, setzeLaufTaktik } from './spieltag.js';
import { WERTE } from '../daten.js';
import { speichern, laden, loeschen, alleplaetze, exportText, importText } from './speicher.js';

export function speicherAttrappe() {
  return { d: {}, setItem(k, v) { this.d[k] = String(v); }, getItem(k) { return this.d[k] ?? null; }, removeItem(k) { delete this.d[k]; } };
}
const kopie = x => JSON.parse(JSON.stringify(x));

export function regelTests() {
  const t = [], ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });

  // Spieler
  const s0 = neuesSpiel(42), alle = Object.values(s0.vereine).flatMap(v => v.kader);
  ok('Spieler: 8 Vereine mit je 18 Spielern', Object.keys(s0.vereine).length === 8 && Object.values(s0.vereine).every(v => v.kader.length === 18));
  ok('Spieler: alle Werte zwischen 1 und 20', alle.every(s => Object.values(s.werte).every(w => Number.isInteger(w) && w >= 1 && w <= 20)));
  ok('Spieler: Namen sind eindeutig und nicht gesperrt', new Set(alle.map(s => s.vorname + ' ' + s.name)).size === alle.length && !alle.some(s => SPERRE.includes(s.name)));
  ok('Spieler: Alter 18–34, Vertrag und Marktwert gesetzt', alle.every(s => s.alter >= 18 && s.alter <= 34 && s.vertrag.gehalt > 0 && s.vertrag.bis >= 2027 && s.marktwert > 0));
  const r = zufall(5), ziel = 12, probe = erzeugeSpieler(r, { id: 1, pos: 'MF', ziel, saison: 2027, vergeben: new Set() });
  ok('Spieler: erzeugte Stärke liegt nahe am Ziel', Math.abs(staerke(probe) - ziel) < 1, staerke(probe));
  const tw = alle.find(s => s.pos === 'TW'), st = alle.find(s => s.pos === 'ST');
  ok('Position: Feldspieler im Tor ist viel schwächer', positionsStaerke(st, 'TW') < staerke(st) * 0.5);
  ok('Position: fremde Feldposition kostet Stärke', positionsStaerke(st, 'AB') < positionsStaerke({ ...st, pos: 'AB' }, 'AB'));
  ok('Torwart hat hohen Torwartwert, Feldspieler niedrigen', tw.werte.tor >= 5 && alle.filter(s => s.pos !== 'TW').every(s => s.werte.tor <= 3));
  ok('Gehalt und Marktwert steigen mit der Stärke', gehalt(14) > gehalt(9) && marktwert({ ...probe, werte: { ...probe.werte, tec: 20, ueb: 20 } }) > marktwert(probe));

  // Formationen und Aufstellung
  ok('Formationen: je 11 Plätze, genau 1 Torwart', Object.values(FORMATIONEN).every(f => f.length === 11 && f.filter(p => p.pos === 'TW').length === 1));
  const v = eigenerVerein(s0);
  ok('Beste Elf: 11 verschiedene Spieler, gültig', pruefeAufstellung(v).ok && new Set(v.aufstellung).size === 11);
  ok('Beste Elf: Torwart steht im Tor', v.kader.find(s => s.id === v.aufstellung[plaetze(v).findIndex(p => p.pos === 'TW')]).pos === 'TW');
  const elfVorher = new Set(v.aufstellung); setzeFormation(v, '3-5-2');
  ok('Formation wechseln: dieselbe Elf bleibt auf dem Platz', v.formation === '3-5-2' && [...elfVorher].every(id => v.aufstellung.includes(id)) && pruefeAufstellung(v).ok);
  const bank = v.kader.find(s => !v.aufstellung.includes(s.id)), a3 = v.aufstellung[3];
  setzeSpieler(v, 3, bank.id);
  ok('Einwechseln: Bankspieler ersetzt Platz, Elf bleibt gültig', v.aufstellung[3] === bank.id && !v.aufstellung.includes(a3) && pruefeAufstellung(v).ok);
  const a5 = v.aufstellung[5]; setzeSpieler(v, 5, bank.id);
  ok('Tauschen: zwei Spieler der Elf tauschen die Plätze', v.aufstellung[5] === bank.id && v.aufstellung[3] === a5 && new Set(v.aufstellung).size === 11);
  const kaputt = kopie(v); kaputt.aufstellung[2] = kaputt.aufstellung[1];
  ok('Doppelter Spieler wird abgelehnt', !pruefeAufstellung(kaputt).ok);
  const offensiv = kopie(v); setzeFormation(offensiv, '4-3-3'); const defensiv = kopie(v); setzeFormation(defensiv, '5-3-2');
  ok('Formation wirkt: 4-3-3 greift stärker an als 5-3-2', teamWerte(offensiv).angriff > teamWerte(defensiv).angriff && teamWerte(defensiv).abwehr > teamWerte(offensiv).abwehr);

  // Spielplan und Saison
  const ids = VEREINE.map(x => x.id), plan = spielplan(ids);
  const hin = new Set(plan.slice(0, 7).flat().map(p => p.join('-'))), rueck = new Set(plan.slice(7).flat().map(p => p.join('-')));
  ok('Spielplan: 14 Spieltage, jedes Paar einmal hin und einmal zurück', plan.length === 14 && hin.size === 28 && rueck.size === 28 && [...hin].every(p => rueck.has(p.split('-').reverse().join('-'))));
  ok('Spielplan: jeder Verein pro Spieltag genau einmal', plan.every(tag => new Set(tag.flat()).size === 8));

  const s = neuesSpiel(7), kasse0 = s.kasse, lohn = wochenGehaelter(eigenerVerein(s));
  const erstes = spieltagSpielen(s);
  const heim = erstes.heim === s.eigen;
  ok('Kasse: Gehälter, Sponsor und Zuschauer exakt gebucht', s.kasse === kasse0 - lohn + GELD.sponsorJeSpieltag + (heim ? erstes.zuschauer * GELD.ticketpreis : 0), { vorher: kasse0, nachher: s.kasse });
  ok('Post: Spielbericht nach dem Spieltag', s.post[0].titel.startsWith('1. Spieltag') && ungelesen(s) === 2);
  const elf = new Set(eigenerVerein(s).aufstellung);
  ok('Frische: Aufgestellte verlieren, Bank bleibt voll', eigenerVerein(s).kader.every(x => elf.has(x.id) ? x.frische < 100 : x.frische === 100));
  while (!saisonVorbei(s)) spieltagSpielen(s);
  const tab = Object.values(s.tabelle);
  ok('Saison: alle Vereine haben 14 Spiele', tab.every(z => z.sp === 14));
  ok('Saison: Punkte passen zu Siegen und Remis', tab.every(z => z.pkt === z.s * 3 + z.u && z.s + z.u + z.n === 14));
  ok('Saison: Tore geschossen = Tore kassiert', tab.reduce((a, z) => a + z.tf, 0) === tab.reduce((a, z) => a + z.tg, 0));
  ok('Post: Halbzeitbilanz des Vorstands nach Spieltag 7', s.post.some(p => p.titel.startsWith('Halbzeitbilanz')));
  const f = saisonFinanzen(s);
  ok('Finanzen: Saisonbilanz passt zur Kasse', Math.round(kasse0 + f.saldo) === Math.round(s.kasse), f);
  ok('Frische bleibt zwischen 40 und 100', Object.values(s.vereine).every(x => x.kader.every(y => y.frische >= 40 && y.frische <= 100)));
  const sGleich = neuesSpiel(7); while (!saisonVorbei(sGleich)) spieltagSpielen(sGleich);
  ok('Gleicher Startwert ergibt gleiche Saison', JSON.stringify(sGleich.tabelle) === JSON.stringify(s.tabelle));
  const alt = eigenerVerein(s).kader.map(x => x.alter);
  naechsteSaison(s);
  ok('Neue Saison: Tabelle leer, alle ein Jahr älter, Saison +1', s.saison === 2028 && s.spieltag === 0 && Object.values(s.tabelle).every(z => z.sp === 0) && eigenerVerein(s).kader.every((x, i) => x.alter === alt[i] + 1));
  ok('Neue Saison: kein Vertrag ist abgelaufen', Object.values(s.vereine).every(x => x.kader.every(y => y.vertrag.bis >= 2028)));

  // Speichern, Export, Import
  const mem = speicherAttrappe(), s3 = neuesSpiel(11); spieltagSpielen(s3);
  speichern(s3, 2, mem); const s4 = laden(2, mem);
  ok('Speicherplatz: Speichern und Laden ergibt denselben Stand', s4 && JSON.stringify({ ...s4, plan: 0 }) === JSON.stringify({ ...s3, plan: 0 }));
  const info = alleplaetze(mem);
  ok('Speicherplätze: drei Plätze, nur Platz 2 belegt', info.length === 3 && !info[0] && info[1]?.spieltag === 1 && !info[2]);
  loeschen(2, mem);
  ok('Speicherplatz löschen', laden(2, mem) === null);
  const imp = importText(exportText(s3));
  ok('Export und Import ergeben denselben Stand', imp.ok && JSON.stringify({ ...imp.stand, plan: 0 }) === JSON.stringify({ ...s3, plan: 0 }));
  const bad = kopie(s3); bad.vereine.gru.kader[0].werte.tec = 99;
  ok('Import: manipulierter Wert wird abgelehnt', !importText(JSON.stringify({ format: 'macs-tabellenfuehrer', version: 2, stand: bad })).ok);
  ok('Import: fremde Datei wird abgelehnt', !importText('{"hallo":1}').ok && !importText('kein json').ok && !importText('x'.repeat(500001)).ok);
  mem.d['macs-fussball-manager-v2-platz1'] = '{"version":2,"spieltag":99}';
  ok('Kaputter Speicherstand wird verworfen', laden(1, mem) === null);

  // Wirkung: Taktik und Stärke
  const rr = zufall(99), sx = neuesSpiel(1), ev = eigenerVerein(sx); let off = 0, def = 0;
  for (let i = 0; i < 400; i++) {
    ev.taktik = 'off'; const a = testSpiel(sx, sx.eigen, 'mue', rr); off += a.th + a.tg;
    ev.taktik = 'def'; const b = testSpiel(sx, sx.eigen, 'mue', rr); def += b.th + b.tg;
  }
  ok('Offensiv bringt mehr Tore als Defensiv', off > def * 1.15, { offensiv: off, defensiv: def });
  let stark = 0, schwach = 0;
  for (let i = 0; i < 30; i++) { const sy = neuesSpiel(1000 + i); while (!saisonVorbei(sy)) spieltagSpielen(sy); stark += sy.tabelle.haf.pkt; schwach += sy.tabelle.lin.pkt; }
  ok('Favorit holt mehr Punkte als Außenseiter', stark > schwach * 1.4, { favorit: stark / 30, aussenseiter: schwach / 30 });
  ok('Platzberechnung liefert 1 bis 8', platz(sx) >= 1 && platz(sx) <= 8);

  // Spieltag 2.0: live, Wechsel, Halbzeit, Karten, Verletzungen
  const L = neuesSpiel(21); starteSpieltag(L);
  ok('Live: vier Partien laufen gleichzeitig', L.lauf.spiele.length === 4 && L.lauf.minute === 0);
  for (let m = 0; m < 30; m++) naechsteMinute(L);
  ok('Live: Minute zählt mit', L.lauf.minute === 30);
  const lt = tabelleLive(L), summe = lt.reduce((a, z) => a + z.sp, 0);
  ok('Live-Tabelle: jedes Team hat ein laufendes Spiel eingerechnet', summe === 8 && lt.reduce((a, z) => a + z.tf, 0) === L.lauf.spiele.reduce((a, sp) => a + sp.tore[0] + sp.tore[1], 0));
  const se = meineSeite(L), bank0 = bankVon(L, se), p2 = se.auf.findIndex(id => id) , altId = se.auf[p2];
  const w1 = wechsle(L, se, p2, bank0[0].id);
  ok('Wechsel: Bankspieler kommt, Ausgewechselter darf nicht zurück', w1.ok && se.auf[p2] === bank0[0].id && !bankVon(L, se).some(s => s.id === altId));
  let n = 1; while (n < WERTE.maxWechsel) { const fp = se.auf.findIndex(id => id); if (wechsle(L, se, fp, bankVon(L, se)[0].id).ok) n++; else break; }
  const zuViel = wechsle(L, se, se.auf.findIndex(id => id), bankVon(L, se)[0]?.id ?? 0);
  ok('Wechsel: höchstens 5 pro Spiel', se.wechsel === WERTE.maxWechsel && !zuViel.ok);
  setzeLaufTaktik(se, 'off');
  ok('Taktik live änderbar', se.taktik === 'off');
  ok('Halbzeitansprache geht nur zur Halbzeit', halbzeitAnsprache(L, 'lobend') === null);
  while (L.lauf.minute < 45) naechsteMinute(L);
  const ans = halbzeitAnsprache(L, 'fordernd');
  ok('Halbzeitansprache wirkt auf die Moral, nur einmal', ans && se.moral === ans.faktor && halbzeitAnsprache(L, 'wuetend') === null);
  // Speichern mitten im Spiel und weiterspielen ergibt dasselbe wie ohne Unterbrechung
  const mem2 = speicherAttrappe(); speichern(L, 3, mem2); const L2 = laden(3, mem2);
  ok('Laufender Spieltag wird mitgespeichert', L2 && L2.lauf && L2.lauf.minute === 45);
  while (L.lauf.minute < 90) naechsteMinute(L); while (L2.lauf.minute < 90) naechsteMinute(L2);
  ok('Weiterspielen nach Laden ergibt dasselbe Ergebnis', JSON.stringify(L.lauf.spiele.map(x => x.tore)) === JSON.stringify(L2.lauf.spiele.map(x => x.tore)));
  const meinE = meinSpiel(L), tv = JSON.parse(JSON.stringify(L.tabelle));
  beendeSpieltag(L);
  ok('Ende: Ergebnisse stehen in der Tabelle, Spieltag zählt weiter', !L.lauf && L.spieltag === 1 && Object.values(L.tabelle).every(z => z.sp === 1) && JSON.stringify(tv) !== JSON.stringify(L.tabelle));
  const eingewechselt = eigenerVerein(L).kader.find(s => s.id === bank0[0].id);
  ok('Ende: Eingewechselter verliert weniger Frische als ein Durchspieler', eingewechselt.frische > 100 - WERTE.frischeVerlust, eingewechselt.frische);
  ok('Ende: Spielbericht nennt das Ergebnis', L.post.some(p => p.titel.includes(`${meinE.tore[0]}:${meinE.tore[1]}`)));
  const kaputtLauf = kopie(L2); kaputtLauf.lauf.spiele[0].tore[0] = -1; mem2.d['macs-fussball-manager-v2-platz3'] = JSON.stringify(kaputtLauf);
  ok('Manipulierter laufender Spieltag wird verworfen', laden(3, mem2) && !laden(3, mem2).lauf);
  // Karten, Verletzungen und Sperren über viele Spieltage
  const K = neuesSpiel(77); let gelbe = 0, rote = 0, verl = 0, tore2 = 0, spiele2 = 0;
  for (let i = 0; i < 3; i++) { while (!saisonVorbei(K)) { starteSpieltag(K); while (K.lauf.minute < 90) naechsteMinute(K); for (const sp of K.lauf.spiele) { gelbe += sp.stat[0].gelb + sp.stat[1].gelb; rote += sp.stat[0].rot + sp.stat[1].rot; verl += sp.seiten[0].neueVerletzte.length + sp.seiten[1].neueVerletzte.length; tore2 += sp.tore[0] + sp.tore[1]; spiele2++; } beendeSpieltag(K); } naechsteSaison(K); }
  ok('Karten: im Schnitt 1–4 Gelbe pro Spiel, Rot selten', gelbe / spiele2 >= 1 && gelbe / spiele2 <= 4 && rote / spiele2 < 0.4, { gelb: (gelbe / spiele2).toFixed(2), rot: (rote / spiele2).toFixed(2) });
  ok('Verletzungen kommen vor, aber selten', verl > 0 && verl / spiele2 < 0.6, { jeSpiel: (verl / spiele2).toFixed(2) });
  ok('Tore pro Spiel zwischen 2 und 4', tore2 / spiele2 >= 2 && tore2 / spiele2 <= 4, (tore2 / spiele2).toFixed(2));
  const S = neuesSpiel(5), sv = eigenerVerein(S), opfer = spielerVon(sv, sv.aufstellung[3]); opfer.sperre = 1;
  ok('Gesperrter Spieler macht die Aufstellung ungültig', !pruefeAufstellung(sv).ok);
  const ersetzt = ersetzeAusfaelle(sv);
  ok('Ausfälle werden ersetzt, Aufstellung wieder gültig', ersetzt.length === 1 && !sv.aufstellung.includes(opfer.id) && pruefeAufstellung(sv).ok);
  besteElf(sv);
  ok('Beste Elf lässt Gesperrte draußen', !sv.aufstellung.includes(opfer.id));
  besteElf(ev);
  return t;
}

// In Node direkt ausführbar: node kern/tests.js
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests.js')) {
  const e = regelTests(), rot = e.filter(x => !x.ok);
  for (const x of e) console.log((x.ok ? 'OK   ' : 'ROT  ') + x.name + (x.info !== undefined && !x.ok ? ' ' + JSON.stringify(x.info) : ''));
  console.log(`${e.length - rot.length}/${e.length} grün`);
  process.exitCode = rot.length ? 1 : 0;
}
