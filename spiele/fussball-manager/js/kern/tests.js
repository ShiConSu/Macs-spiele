// Selbsttest der Spielregeln. Läuft im Browser über window.__spiel.selbsttest und in Node (node kern/tests.js).
import { BANDEN, flaechen } from '../daten/banden.js';
import { stabWert } from './stab.js';
import { stabTests } from './tests-stab.js';
import { weltTests } from './tests-welt.js';
import { zentraleTests } from './tests-zentrale.js';
import { zeitungTests } from './tests-zeitung.js';
import { nachwuchsTests } from './tests-nachwuchs.js';
import { eigengewaechsTests } from './tests-eigengewaechs.js';
import { tickerTests } from './tests-ticker.js';
import { minispielTests } from './tests-minispiele.js';
import { VEREINE, FORMATIONEN, SPERRE } from '../daten/inhalte.js';
import { zufall } from './zufall.js';
import { erzeugeSpieler, positionsStaerke, staerke, gehalt, marktwert } from './spieler.js';
import {
  neuesSpiel, spielplan, besteElf, setzeFormation, setzeSpieler, pruefeAufstellung, teamWerte, ersetzeAusfaelle, spielerVon,
  naechsteSaison, saisonVorbei, platz, wochenGehaelter, saisonFinanzen, eigenerVerein, ungelesen, plaetze, saisonAbschluss as saisonAbschlussLiga
} from './liga.js';
import { istHalbzeit, laufVorbei, nachspielzeit, verlaengerung, minutenText, torMinute, MINUTEN_FAKTOR } from './spieltag.js';
import { starteSpieltag, naechsteMinute, beendeSpieltag, spieltagSpielen, testSpiel, meinSpiel, meineSeite, bankVon, wechsle, halbzeitAnsprache, tabelleLive, setzeLaufTaktik, kabinenBild } from './spieltag.js';
import { WERTE, TRANSFER, VEREIN } from '../daten.js';
import { kapazitaet, zuschauer as zuschauerVon, setzePreis, bauen, bestellen, spieltagFinanzen, saisonwechselVerein, setzePersonal, aktionPlanen, personalKosten, auslastung, ausbauNutzen } from './verein.js';
import { sponsorAnnehmen, angebote, zwielichtig, wunschVon, sponsorenSpieltag, sponsorenGeld, sponsorenFans, sponsorenPruefen, vertragsEnde, bandenFirmen, nachfordern, pokerChance, kannNachfordern, POKER } from './sponsoren.js';
import { FIRMEN, WUENSCHE, ZWIELICHT, FIRMENZEICHEN, ANTWORTEN } from '../daten/sponsoren.js';
import { BRANCHEN, BRANCHEN_REGION, BRANCHEN_LAND } from '../daten/inhalte.js';
import { fenster, marktListe, schaetzung, scoute, istGescoutet, gehaltsWunsch, bieten, verlaengern, setzeAufListe, angeboteErzeugen, angebotAnnehmen, angebotAblehnen, absageGrund, unverkaeuflich, besitzer, ablose } from './transfer.js';
import { speichern, laden, loeschen, alleplaetze, exportText, importText } from './speicher.js';
import { TRAINING } from '../daten.js';
import { setzeTraining, trainingsWoche, trainingslager, lagerMoeglich, jahresPlus, lerne, veraenderung } from './training.js';
import { neuerJahrgang, jahrgangsGroesse, talentSchaetzung, hochziehen, entlassen, jugendWoche } from './jugend.js';
import { entwickle } from './spieler.js';
import { LIGEN, aufsteiger, absteiger } from '../daten/inhalte.js';
import { POKAL, KARRIERE } from '../daten.js';
import { stufeVon, ligaIds, tabelleSortiert, ligenWechsel, schnittStaerke, basisStaerke } from './liga.js';
import { pokalRunde, imPokal, neuerPokal, pokalFaellig, pokalTage, elfmeterSchiessen } from './pokal.js';
import { planSetzen, planWirkung, schwaecheTipp, praemieBetrag, spielerAufPlatz, analyse, setzeSchluss } from './spieltag.js';
import { belastung, nachEinsatz, erholen } from './liga.js';
import { HALBZEIT } from '../daten/inhalte.js';
import { startePokal, beendePokal, verlaengerungSteht, maxWechselJetzt, spielAus, spielLaeuft, tauschePlaetze, stelleUm, setzePressing, setzeHaerte, istPokal } from './spieltag.js';
import { neuesEreignis, entscheide, neuePresse, antworte, serie, geldWert, geldVon, medien, presseLage, wirkungText, sonderZustellen, medienNeueSaison } from './medien.js';
import { EREIGNISSE } from '../daten/medien.js';
import { MEDIEN } from '../daten.js';
import { rekorde, rekordeSpiel, rekordeTransfer, akteZeilen, bestenliste, trainerBilanz, erfolgeAnzahl, BUCHFUEHRUNG, BELOHNUNG, AKTE_MAX } from './rekorde.js';
import { ERFOLGE } from '../daten/erfolge.js';
import { einzel, einzelWerte, setzeEinzel, entferneEinzel } from './training.js';
import { jugend, setzeMentor, mentorKandidaten, sichtung, sichtungMoeglich, sichtungsKosten, waehleKandidat, jugendSpiel } from './jugend.js';
import { VORSTAND } from '../daten.js';
import { preisGrenzen, bauKosten, bestellMenge, shirtEinkauf, stabLohn, aktionPreis, lagerPreis, pokalPraemie, pleiteBei, startKasse, zielGeld, vorstandGeld, rundeGeld, niveau, platzSchritt } from './geld.js';
import { ELF_VORSPRUNG, neuerKader } from './welt.js';
import { alleNamen, leererMarkt } from './transfer.js';
import { startLigen, vereinsDaten } from './liga.js';
import { zielWaehlbar, zielFuer, waehleZiel, zielArt, neuerWunsch, vorstandSpieltag, wunschMoeglich, antragChance, antragStellen, antragMoeglich, WUNSCH_ARTEN } from './vorstand.js';
import { karriere, vertrauenSpieltag, karriereSaisonende, entlassen as trainerEntlassen, wechsleVerein, angebotAblehnen as jobAblehnen } from './karriere.js';

export function speicherAttrappe() {
  return { d: {}, setItem(k, v) { this.d[k] = String(v); }, getItem(k) { return this.d[k] ?? null; }, removeItem(k) { delete this.d[k]; } };
}
const kopie = x => JSON.parse(JSON.stringify(x));
// Baut einen Spielstand im Format vor dem großen Umbau nach (drei Ligen mit je acht Vereinen, ohne Plätze, Fern-Stärken und Modellnummer).
function altesSpiel(seed, tage) {
  const s = neuesSpiel(seed), r = zufall(seed), alt = startLigen().slice(0, 3).map(l => l.filter(id => vereinsDaten(id).alt)), vergeben = alleNamen(s);
  s.ligen = alt; s.fern = {}; s.verein.stadion.steh = 2; s.verein.stadion.flutlicht = 1;
  s.vereine = Object.fromEntries(alt.flat().map(id => [id, s.vereine[id] ?? neuerKader(s, r, id, vergeben)]));
  s.markt = leererMarkt(); s.tabelle = Object.fromEntries(alt.flat().map(id => [id, { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pkt: 0 }]));
  s.plan = spielplan(alt[0]); neuerPokal(s);
  for (let i = 0; i < tage; i++) spieltagSpielen(s);
  delete s.fern; delete s.modell; delete s.verein.plaetze; delete s.verein.anhang; if (s.verein.bau) s.verein.bau = null;
  return kopie(s);
}
const naechstesSpielTest = s => { const p = s.plan[s.spieltag].find(x => x.includes(s.eigen)); return { zuhause: p[0] === s.eigen }; };

function saisonAbschlussNeu(stand) { stand.spieltag = stand.plan.length; return saisonAbschlussLiga(stand); }
function naechsteSaisonNach(stand) { while (!saisonVorbei(stand)) spieltagSpielen(stand); naechsteSaison(stand); }

// Die Tests sind in Teile gegliedert. In Node laufen alle, mit „node kern/tests.js 1,2“ nur diese Teile (so lassen sie sich nebeneinander starten).
// Im Browser laufen nur die schnellen Teile, damit der Selbsttest nicht minutenlang rechnet.
export const TEILE_BROWSER = [2, 3, 6, 15, 16, 18, 19];
export function regelTests(teile = typeof window === 'undefined' ? null : TEILE_BROWSER) {
  const nurNode = typeof window === 'undefined';
  const teil = (n, fn) => { if (teile && !teile.includes(n)) return; try { fn(); } catch (e) { ok(`Teil ${n} läuft durch`, false, `${e.message} ${e.stack?.split('\n')[1]?.trim() ?? ''}`); } };
  const t = [], ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });

  teil(1, () => {
  // Spieler
  const s0 = neuesSpiel(42), alle = Object.values(s0.vereine).flatMap(v => v.kader);
  ok('Spieler: 32 Vereine mit Kader, eigener mit 18, alle zwischen 16 und 25 Spielern', Object.keys(s0.vereine).length === 32 && eigenerVerein(s0).kader.length === 18 && Object.values(s0.vereine).every(v => v.kader.length >= 16 && v.kader.length <= 25));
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
  const ids = VEREINE.filter(x => x.stufe === 0).map(x => x.id), plan = spielplan(ids);
  const hin = new Set(plan.slice(0, 15).flat().map(p => p.join('-'))), rueck = new Set(plan.slice(15).flat().map(p => p.join('-')));
  ok('Spielplan: 30 Spieltage bei 16 Vereinen, jedes Paar einmal hin und einmal zurück', plan.length === 30 && hin.size === 120 && rueck.size === 120 && [...hin].every(p => rueck.has(p.split('-').reverse().join('-'))));
  ok('Spielplan: jeder Verein pro Spieltag genau einmal', plan.every(tag => new Set(tag.flat()).size === 16));

  const s = neuesSpiel(7), kasse0 = s.kasse, lohn = wochenGehaelter(eigenerVerein(s));
  starteSpieltag(s); const einsatz = meineSeite(s).einsatz; const erstes = beendeSpieltag(s);
  const heim = erstes.heim === s.eigen;
  const bu = s.buchungen, bsumme = bu.reduce((x, b) => x + b.betrag, 0);
  ok('Kasse: jede Bewegung ist gebucht, Gehälter und Sponsor dabei', Math.abs(s.kasse - kasse0 - bsumme) < 1e-6 && bu.some(b => b.art === 'gehaelter' && b.betrag === -lohn) && bu.some(b => b.art === 'sponsor' && b.betrag > 0) && (!heim || bu.some(b => b.art === 'zuschauer' && b.betrag > 0)), { vorher: kasse0, nachher: s.kasse });
  ok('Post: Spielbericht nach dem Spieltag', s.post.some(p => p.titel.startsWith('1. Spieltag') && !p.gelesen));
  ok('Frische: Eingesetzte verlieren, Bank bleibt voll', eigenerVerein(s).kader.every(x => einsatz[x.id] && einsatz[x.id][1] > einsatz[x.id][0] ? x.frische < 100 : x.frische === 100));
  while (!saisonVorbei(s)) spieltagSpielen(s);
  const tab = Object.values(s.tabelle);
  ok('Saison: alle 138 Vereine haben ihre 30 oder 34 Spiele', tab.length === 138 && s.ligen.every(l => l.every(id => s.tabelle[id].sp === 2 * (l.length - 1))));
  ok('Saison: Punkte passen zu Siegen und Remis', tab.every(z => z.pkt === z.s * 3 + z.u && z.s + z.u + z.n === z.sp));
  ok('Saison: Tore geschossen = Tore kassiert', tab.reduce((a, z) => a + z.tf, 0) === tab.reduce((a, z) => a + z.tg, 0));
  ok('Post: Halbzeitbilanz des Vorstands nach der Hinrunde', s.post.some(p => p.titel.startsWith('Halbzeitbilanz')));
  const f = saisonFinanzen(s);
  ok('Finanzen: Saisonbilanz passt zur Kasse', Math.round(kasse0 + f.saldo) === Math.round(s.kasse), f);
  ok('Frische bleibt zwischen 40 und 100', Object.values(s.vereine).every(x => x.kader.every(y => y.frische >= 40 && y.frische <= 100)));
  const sGleich = neuesSpiel(7); while (!saisonVorbei(sGleich)) spieltagSpielen(sGleich);
  ok('Gleicher Startwert ergibt gleiche Saison', JSON.stringify(sGleich.tabelle) === JSON.stringify(s.tabelle));
  const alt = Object.fromEntries(eigenerVerein(s).kader.map(x => [x.id, x.alter]));
  naechsteSaison(s);
  ok('Neue Saison: Tabelle leer, alle ein Jahr älter, Saison +1', s.saison === 2028 && s.spieltag === 0 && Object.values(s.tabelle).every(z => z.sp === 0) && eigenerVerein(s).kader.every(x => x.alter === alt[x.id] + 1));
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
  ok('Import: fremde Datei wird abgelehnt', !importText('{"hallo":1}').ok && !importText('kein json').ok && !importText('x'.repeat(2500001)).ok);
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
  for (let i = 0; i < 6; i++) { const sy = neuesSpiel(1000 + i); while (!saisonVorbei(sy)) spieltagSpielen(sy); stark += sy.tabelle.haf.pkt; schwach += sy.tabelle.lin.pkt; }
  ok('Favorit holt mehr Punkte als Außenseiter', stark > schwach * 1.4, { favorit: stark / 6, aussenseiter: schwach / 6 });
  ok('Platzberechnung liefert 1 bis 16', platz(sx) >= 1 && platz(sx) <= 16);

  // Spieltag 2.0: live, Wechsel, Halbzeit, Karten, Verletzungen
  const L = neuesSpiel(21); starteSpieltag(L);
  ok('Live: acht Partien laufen gleichzeitig', L.lauf.spiele.length === 8 && L.lauf.minute === 0);
  for (let m = 0; m < 30; m++) naechsteMinute(L);
  ok('Live: Minute zählt mit', L.lauf.minute === 30);
  const lt = tabelleLive(L), summe = lt.reduce((a, z) => a + z.sp, 0);
  ok('Live-Tabelle: jedes Team hat ein laufendes Spiel eingerechnet', summe === 16 && lt.reduce((a, z) => a + z.tf, 0) === L.lauf.spiele.reduce((a, sp) => a + sp.tore[0] + sp.tore[1], 0));
  const se = meineSeite(L), bank0 = bankVon(L, se), p2 = se.auf.findIndex(id => id) , altId = se.auf[p2];
  const w1 = wechsle(L, se, p2, bank0[0].id);
  ok('Wechsel: Bankspieler kommt, Ausgewechselter darf nicht zurück', w1.ok && se.auf[p2] === bank0[0].id && !bankVon(L, se).some(s => s.id === altId));
  let n = 1; while (n < WERTE.maxWechsel) { const fp = se.auf.findIndex(id => id); if (wechsle(L, se, fp, bankVon(L, se)[0].id).ok) n++; else break; }
  const zuViel = wechsle(L, se, se.auf.findIndex(id => id), bankVon(L, se)[0]?.id ?? 0);
  ok('Wechsel: höchstens 5 pro Spiel', se.wechsel === WERTE.maxWechsel && !zuViel.ok);
  setzeLaufTaktik(se, 'off');
  ok('Taktik live änderbar', se.taktik === 'off');
  ok('Halbzeitansprache geht nur zur Halbzeit', halbzeitAnsprache(L, 'lobend') === null);
  while (!istHalbzeit(L.lauf)) naechsteMinute(L);
  const ans = halbzeitAnsprache(L, 'fordernd');
  ok('Halbzeitansprache wirkt auf die Moral, nur einmal', ans && se.moral === ans.faktor && halbzeitAnsprache(L, 'wuetend') === null);
  { // Kabinenbild: jede der 9 Kombinationen kommt vor und passt zu Stufe und Spielstand
    const sp = meinSpiel(L), i = sp.heim === L.eigen ? 0 : 1, altTore = [...sp.tore], altLigen = L.ligen, gesehen = new Set();
    let stimmt = true;
    for (const [st, b] of [[0, 0], [2, 0], [3, 1], [5, 1], [6, 2], [7, 2]]) {
      const ligen = [...altLigen]; const j = altLigen.findIndex(l => l.includes(L.eigen)); [ligen[st], ligen[j]] = [ligen[j], ligen[st]]; L.ligen = ligen;
      for (const [ich, du, st2] of [[2, 0, 'gut'], [1, 1, 'mittel'], [0, 3, 'schlecht']]) {
        sp.tore[i] = ich; sp.tore[1 - i] = du; const k = kabinenBild(L); gesehen.add(k);
        if (k !== `kabine_${['kreis', 'profi', 'bundes'][b]}_${st2}`) stimmt = false;
      }
    }
    L.ligen = altLigen; sp.tore[0] = altTore[0]; sp.tore[1] = altTore[1];
    ok('Kabinenbild: 9 Bilder je nach Liga und Halbzeitstand', stimmt && gesehen.size === 9, [...gesehen]);
  }
  // Speichern mitten im Spiel und weiterspielen ergibt dasselbe wie ohne Unterbrechung
  const mem2 = speicherAttrappe(); speichern(L, 3, mem2); const L2 = laden(3, mem2);
  ok('Laufender Spieltag wird mitgespeichert', L2 && L2.lauf && L2.lauf.minute === 45);
  while (!laufVorbei(L)) naechsteMinute(L); while (!laufVorbei(L2)) naechsteMinute(L2);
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
  for (let i = 0; i < 2; i++) { while (!saisonVorbei(K)) { starteSpieltag(K); while (!laufVorbei(K)) naechsteMinute(K); for (const sp of K.lauf.spiele) { gelbe += sp.stat[0].gelb + sp.stat[1].gelb; rote += sp.stat[0].rot + sp.stat[1].rot; verl += sp.seiten[0].neueVerletzte.length + sp.seiten[1].neueVerletzte.length; tore2 += sp.tore[0] + sp.tore[1]; spiele2++; } beendeSpieltag(K); } naechsteSaison(K); }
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

  });
  teil(2, () => { // ---------- Transfermarkt und Verträge (Meilenstein 3) ----------
  const M = neuesSpiel(21), me = eigenerVerein(M);
  ok('Transfer: Sommerfenster zu Saisonbeginn offen, Vereinslose da, Post vom Sportdirektor', fenster(M) === 'sommer' && M.markt.vereinslos.length > 0 && M.post.some(p => p.titel.startsWith('Transferfenster')));
  const tws = marktListe(M, { pos: 'TW' }), jung = marktListe(M, { alter: 'jung' }), billig = marktListe(M, { sortierung: 'preis' });
  ok('Transfer: Filter nach Position und Alter, Sortierung nach Preis', tws.length > 0 && tws.every(e => e.s.pos === 'TW') && jung.length > 0 && jung.every(e => e.s.alter <= 23) && billig.every((e, i) => !i || billig[i - 1].preis <= e.preis));
  ok('Transfer: Markt zeigt keine eigenen Spieler', !marktListe(M).some(e => me.kader.includes(e.s)));
  const fremde = marktListe(M).filter(e => !istGescoutet(M, e.s));
  ok('Scout: Schätzung enthält immer die wahre Stärke', fremde.length > 50 && fremde.every(e => { const g = schaetzung(M, e.s); return g.von <= staerke(e.s) && staerke(e.s) <= g.bis && g.bis - g.von <= 4; }));
  const k0 = M.kasse, spaeher = fremde[0].s, sc = scoute(M, spaeher);
  ok('Scout: kostet 60 € und macht den Wert genau', sc.ok && M.kasse === k0 - 60 && schaetzung(M, spaeher).genau && schaetzung(M, spaeher).von === staerke(spaeher) && !scoute(M, spaeher).ok);
  // Vereinslosen holen: zu wenig → Absage, knapp → Gegenangebot, Wunsch → Unterschrift
  const frei = M.markt.vereinslos.find(s => !absageGrund(M, s)), wunsch = gehaltsWunsch(M, frei, true, 2), k1 = M.kasse;
  const t1 = bieten(M, frei, { gehalt: Math.floor(wunsch * 0.5), laufzeit: 2 }), t2 = bieten(M, frei, { gehalt: Math.floor(wunsch * 0.9), laufzeit: 2 }), t3 = bieten(M, frei, { gehalt: wunsch, laufzeit: 2 });
  ok('Verhandlung: viel zu wenig Gehalt wird abgelehnt, knapp gibt Gegenangebot', !t1.ok && !t1.gegen && !t2.ok && t2.gegen?.gehalt === wunsch);
  ok("Vereinsloser unterschreibt ablösefrei bis Saison + Laufzeit − 1", t3.ok && me.kader.includes(frei) && !M.markt.vereinslos.includes(frei) && frei.vertrag.bis === M.saison + 1 && frei.vertrag.gehalt === wunsch && M.kasse === k1);
  // Spieler eines Computer-Vereins kaufen
  const B = neuesSpiel(33), bv = eigenerVerein(B); B.kasse = 1e6;
  const ziel2 = marktListe(B).find(e => e.verein && !unverkaeuflich(B, e.s) && !absageGrund(B, e.s) && e.preis > 0);
  const verkaeufer = besitzer(B, ziel2.s), preis = ziel2.preis, lohn = gehaltsWunsch(B, ziel2.s, true, 3), k2 = B.kasse;
  const b1 = bieten(B, ziel2.s, { betrag: Math.floor(preis * 0.5), gehalt: lohn, laufzeit: 3 }), b2 = bieten(B, ziel2.s, { betrag: Math.floor(preis * 0.85), gehalt: lohn, laufzeit: 3 });
  ok('Verhandlung: Verein lehnt Billigangebot ab und nennt bei knappem Angebot seine Forderung', !b1.ok && !b1.gegen && !b2.ok && b2.gegen?.betrag === preis);
  const b3 = bieten(B, ziel2.s, { betrag: preis, gehalt: lohn, laufzeit: 3 });
  ok('Kauf: Ablöse wird abgebucht, Spieler wechselt, alter Verein bleibt aufstellbar', b3.ok && B.kasse === k2 - preis && bv.kader.includes(ziel2.s) && !verkaeufer.kader.includes(ziel2.s) && !verkaeufer.aufstellung.includes(ziel2.s.id) && pruefeAufstellung(verkaeufer).ok && B.markt.transfers[0].betrag === preis);
  ok('Finanzen: Transfers und Scout erscheinen in der Saisonübersicht', saisonFinanzen(B).transfers === -preis && saisonFinanzen(M).scout === -60);
  { // Torhüter: jeder Verein hat nur 2, trotzdem kaufbar; Verkäufer holt sofort Ersatz und bleibt aufstellbar
    const W = neuesSpiel(34), wv = eigenerVerein(W); W.kasse = 1e7;
    const tws = marktListe(W, { pos: 'TW' }).filter(e => e.verein);
    const kaufbar = tws.filter(e => !unverkaeuflich(W, e.s));
    const e = kaufbar.find(x => !absageGrund(W, x.s)) ?? kaufbar[0], alt = besitzer(W, e.s);
    const k = bieten(W, e.s, { betrag: e.preis, gehalt: gehaltsWunsch(W, e.s, true, 2) * 2, laufzeit: 2 });
    const twAlt = alt.kader.filter(s => s.pos === 'TW'), gesperrtOk = tws.filter(x => unverkaeuflich(W, x.s)).every(x => W.vereine[x.verein].kader.filter(s => s.pos === 'TW').length < 2);
    ok('Torhüter: kaufbar, Verkäufer holt Ersatz und hat wieder 2 Torhüter', tws.length > 0 && kaufbar.length === tws.length && gesperrtOk && k.ok && wv.kader.includes(e.s) && twAlt.length === 2 && !twAlt.includes(e.s) && pruefeAufstellung(alt).ok, { tws: tws.length, kaufbar: kaufbar.length, k: k.grund, tw: twAlt.length });
  }
  const nach3 = marktListe(B).find(e => e.verein && !unverkaeuflich(B, e.s) && !absageGrund(B, e.s) && e.s !== ziel2.s);
  for (let i = 0; i < TRANSFER.maxVersuche; i++) bieten(B, nach3.s, { betrag: 0, gehalt: 1, laufzeit: 2 });
  ok('Verhandlung: nach drei gescheiterten Versuchen bricht der Spieler ab', bieten(B, nach3.s, { betrag: 1e5, gehalt: 1e5, laufzeit: 2 }).endgueltig === true);
  const Z = kopie(B), star = Object.values(Z.vereine).find(v => v.id !== Z.eigen).kader[0]; for (const k of Object.keys(star.werte)) star.werte[k] = 20;
  ok('Absage: zu starke Spieler finden den Verein zu klein', absageGrund(Z, star).includes('zu klein'));
  const V = kopie(B), vv = eigenerVerein(V); while (vv.kader.length < TRANSFER.kaderMax) vv.kader.push({ ...vv.kader[0], id: 90000 + vv.kader.length });
  ok('Kader: höchstens 25 Spieler', bieten(V, V.markt.vereinslos[0], { gehalt: 1e5, laufzeit: 1 }).grund.includes('voll'));
  const G = kopie(B); G.spieltag = 4;
  ok('Fenster: außerhalb des Fensters kein Kauf', fenster(G) === null && bieten(G, G.markt.vereinslos[0], { gehalt: 1e5, laufzeit: 1 }).grund.includes('geschlossen'));
  // Verkaufen
  const ersatzspieler = bv.kader.find(s => !bv.aufstellung.includes(s.id)), stammspieler = spielerVon(bv, bv.aufstellung[5]);
  setzeAufListe(B, stammspieler, 800);
  for (let i = 0; i < 40 && !B.markt.angebote.some(a => a.spieler === stammspieler.id); i++) angeboteErzeugen(B);
  const ang = B.markt.angebote.find(a => a.spieler === stammspieler.id), k3 = B.kasse, kaeufer = ang && B.vereine[ang.von];
  ok('Verkauf: gelisteter Spieler bekommt Angebote, Post kommt', !!ang && B.post.some(p => p.titel.startsWith('Angebot')));
  const ann = angebotAnnehmen(B, ang.nr);
  ok('Verkauf: Geld kommt, Spieler weg, eigene Elf bleibt gültig', ann.ok && B.kasse === k3 + ang.betrag && kaeufer.kader.includes(stammspieler) && !bv.kader.includes(stammspieler) && pruefeAufstellung(bv).ok && !B.markt.eigeneListe.length);
  B.markt.angebote.push({ nr: 9001, spieler: ersatzspieler.id, von: kaeufer.id, betrag: 1000 });
  ok('Verkauf: Angebot ablehnen entfernt es', B.markt.angebote.some(a => a.nr === 9001) && angebotAblehnen(B, 9001) && !B.markt.angebote.some(a => a.nr === 9001));
  const W = kopie(B), wv = eigenerVerein(W); wv.kader = wv.kader.slice(0, TRANSFER.kaderMin); besteElf(wv); W.markt.angebote = [{ nr: 1, spieler: wv.kader[0].id, von: kaeufer.id, betrag: 1000 }];
  ok('Verkauf: Kader fällt nie unter 16', !angebotAnnehmen(W, 1).ok && wv.kader.length === TRANSFER.kaderMin);
  // Verlängern
  const vl = bv.kader[0], vw = gehaltsWunsch(B, vl, false, 3), vz = verlaengern(B, vl, { gehalt: vw - 5, laufzeit: 3 }), vo = verlaengern(B, vl, { gehalt: vw, laufzeit: 3 });
  ok('Verlängerung: Gehaltswunsch zählt, Vertrag läuft dann Saison + 3', !vz.ok && vo.ok && vl.vertrag.bis === B.saison + 3 && vl.vertrag.gehalt === vw);
  // Saisonwechsel über drei Spielzeiten
  const C = neuesSpiel(64), cv = eigenerVerein(C); let winter = false, fensterPosts = 0, idsOk = true, kaderOk = true;
  const geht = cv.kader.find(s => !cv.aufstellung.includes(s.id)), bleibt = cv.kader.find(s => s !== geht && s.vertrag.bis === C.saison);
  for (const s of cv.kader) s.vertrag.bis = Math.max(s.vertrag.bis, C.saison + 1);
  geht.vertrag.bis = C.saison; if (bleibt) verlaengern(C, bleibt, { gehalt: 1e4, laufzeit: 2 });
  for (let i = 0; i < 3; i++) {
    while (!saisonVorbei(C)) { spieltagSpielen(C); if (C.post.some(p => p.titel.includes('Winter'))) winter = true; }
    fensterPosts += C.post.filter(p => p.titel.startsWith('Transferfenster') && p.text.includes(String(C.saison))).length;
    const saison1 = C.saison;
    naechsteSaison(C);
    if (i === 0) ok('Saisonende: Spieler ohne neuen Vertrag geht, verlängerter bleibt', !cv.kader.includes(geht) && (!bleibt || cv.kader.includes(bleibt)) && C.post.some(p => p.text.includes(geht.name)), saison1);
    const ids = [...Object.values(C.vereine).flatMap(v => v.kader), ...C.markt.vereinslos].map(s => s.id);
    idsOk = idsOk && new Set(ids).size === ids.length;
    kaderOk = kaderOk && Object.values(C.vereine).every(v => v.kader.length >= TRANSFER.kaderMin && v.kader.length <= TRANSFER.kaderMax && pruefeAufstellung(v).ok);
  }
  ok('Drei Spielzeiten: alle Kader 16–25 und aufstellbar, Spieler-Ids eindeutig', kaderOk && idsOk);
  ok('Drei Spielzeiten: Karriereende spätestens mit 36, Jugend rückt nach', Object.values(C.vereine).every(v => v.kader.every(s => s.alter < TRANSFER.karriereEndeSpaet)) && Object.values(C.vereine).some(v => v.kader.some(s => s.alter <= 19)));
  ok('Drei Spielzeiten: Winterfenster öffnet nach der Hinrunde', winter);
  // Speichern mit Markt
  const E = kopie(B), imp = importText(exportText(E));
  ok('Speichern: Transfermarkt übersteht Export und Import', imp.ok && JSON.stringify(imp.stand.markt) === JSON.stringify(E.markt));
  const X1 = kopie(B); X1.markt.angebote = [{ nr: 1, spieler: Object.values(X1.vereine).find(v => v.id !== X1.eigen).kader[0].id, von: kaeufer.id, betrag: 1 }];
  const X2 = kopie(B); X2.markt.vereinslos.push(kopie(bv.kader[0]));
  const X3 = kopie(B); X3.markt.versuche = { 5: 'viel' };
  ok('Speichern: manipulierter Markt wird abgelehnt', !importText(exportText(X1)).ok && !importText(exportText(X2)).ok && !importText(exportText(X3)).ok);
  const alt = kopie(B); delete alt.markt; const altImp = importText(exportText(alt));
  ok('Speichern: Spielstand ohne Markt (Meilenstein 2) lädt mit leerem Markt', altImp.ok && Array.isArray(altImp.stand.markt.vereinslos) && altImp.stand.markt.vereinslos.length === 0);
  ok('Transfer: Ablöse eines Stammspielers höher als die eines Ergänzungsspielers gleichen Werts', (() => { const v2 = Object.values(B.vereine).find(v => v.id !== B.eigen), a = spielerVon(v2, v2.aufstellung[1]), bank = v2.kader.find(s => !v2.aufstellung.includes(s.id)); return ablose(B, a) / Math.max(1, a.marktwert) > ablose(B, bank) / Math.max(1, bank.marktwert) || B.markt.liste.some(l => l.id === bank.id); })());
  });

  teil(3, () => { // ---------- Geld, Marketing, Stadion (Meilenstein 4) ----------
  const V = neuesSpiel(91), vv = V.verein, gegner = Object.keys(V.vereine).find(id => id !== V.eigen);
  ok('Verein: Start mit Hauptsponsor, je drei Bandenangeboten, Grundausbau des Stadions', vv.sponsoren.haupt && vv.sponsorAngebote.bande1.length === 3 && vv.sponsorAngebote.bande2.length === 3 && kapazitaet(V).steh === VEREIN.basisSteh && kapazitaet(V).sitz === VEREIN.basisSitz && vv.preise.steh === LIGEN[0].steh && vv.fans === VEREIN.fansStart);
  const z8 = zuschauerVon(V, gegner).steh; setzePreis(V, 'steh', 9); const z14 = zuschauerVon(V, gegner).steh; setzePreis(V, 'steh', 4); const z5 = zuschauerVon(V, gegner).steh;
  ok('Eintritt: teurer = weniger Zuschauer, billiger = mehr', z14 < z8 && z5 >= z8, { z5, z8, z14 });
  setzePreis(V, 'steh', 999); const hoch = vv.preise.steh; setzePreis(V, 'steh', -5);
  ok('Eintritt: Preise bleiben in sinnvollen Grenzen', hoch === preisGrenzen(0, 'steh')[1] && vv.preise.steh === preisGrenzen(0, 'steh')[0]);
  setzePreis(V, 'steh', LIGEN[0].steh); vv.fans = 100; vv.anhang = 300; setzePreis(V, 'sitz', 4); setzePreis(V, 'steh', 2);
  const voll = zuschauerVon(V, gegner);
  ok('Stadion: Zuschauer nie mehr als Plätze, „ausverkauft“ wird erkannt', voll.gesamt === VEREIN.basisSteh + VEREIN.basisSitz && voll.ausverkauft && voll.wunsch > voll.gesamt);
  setzePreis(V, 'steh', LIGEN[0].steh); setzePreis(V, 'sitz', LIGEN[0].sitz); vv.fans = VEREIN.fansStart; vv.anhang = 90;
  const k0 = V.kasse, b1 = bauen(V, 'steh'), b2 = bauen(V, 'shop');
  ok('Ausbau: kostet sofort, nur eine Baustelle gleichzeitig', b1.ok && V.kasse === k0 - bauKosten(0, 'steh') && vv.bau.id === 'steh' && !b2.ok);
  const tage = vv.bau.rest; for (let i = 1; i < tage; i++) spieltagSpielen(V); const halb = vv.stadion.steh; spieltagSpielen(V);
  ok('Ausbau: nach der Bauzeit fertig, 50 Plätze mehr, Post vom Platzwart', halb === 0 && vv.stadion.steh === 1 && kapazitaet(V).steh === VEREIN.basisSteh + 50 && !vv.bau && V.post.some(p => p.titel.startsWith('Stehplätze')));
  const arm = kopie(V); arm.kasse = 100;
  ok('Ausbau: ohne Geld kein Bau', !bauen(arm, 'tribuene').ok && arm.kasse === 100);
  // Fanartikel
  const F = kopie(V), fv = F.verein, l0 = fv.lager, kf = F.kasse, be = bestellen(F);
  ok('Fanartikel: Bestellung kostet Einkaufspreis, Lager wächst', be.ok && fv.lager === l0 + bestellMenge(0) && F.kasse === kf - bestellMenge(0) * shirtEinkauf(0));
  const vorL = fv.lager, gF = spieltagFinanzen(F, { zuhause: true, gegner }, 'remis', zufall(3));
  ok('Fanartikel: beim Heimspiel verkauft, Erlös gebucht', gF.verkauft > 0 && fv.lager <= vorL - gF.verkauft + bestellMenge(0) && F.buchungen.some(b => b.art === 'fanartikel' && b.betrag === gF.verkauft * fv.preise.shirt));
  const L = kopie(V); L.verein.lager = 0; L.verein.autoBestellen = false;
  ok('Fanartikel: leeres Lager verkauft nichts', spieltagFinanzen(L, { zuhause: true, gegner }, 'remis', zufall(3)).verkauft === 0 && L.verein.lager === 0);
  // Sponsoren
  const S = neuesSpiel(98), sv = S.verein, ang = sv.sponsorAngebote.bande1.find(a => a.art === 'erfolg');
  const an = sponsorAnnehmen(S, 'bande1', ang.nr);
  ok('Sponsor: Angebot annehmen ergibt Vertrag mit Laufzeit', an.ok && sv.sponsoren.bande1.betrag === ang.betrag && sv.sponsoren.bande1.bis === S.saison + ang.laufzeit - 1 && !sv.sponsorAngebote.bande1.length);
  const S1 = kopie(S), S2 = kopie(S);
  spieltagFinanzen(S1, { zuhause: false, gegner }, 'sieg', zufall(4)); spieltagFinanzen(S2, { zuhause: false, gegner }, 'niederlage', zufall(4));
  const praemien = Object.values(S.verein.sponsoren).filter(Boolean).reduce((a, x) => a + x.praemie, 0);
  ok('Sponsor: Siegprämie nur bei Sieg', saisonFinanzen(S1).sponsor - saisonFinanzen(S2).sponsor === praemien && praemien > 0);
  ok('Fans: Sieg hebt, Niederlage senkt die Stimmung', S1.verein.fans > S.verein.fans && S2.verein.fans < S.verein.fans);
  const A = neuesSpiel(92); A.verein.sponsoren.bande2 = null; A.verein.sponsorAngebote.bande2 = [];
  spieltagSpielen(A); const angeboten = A.verein.sponsorAngebote.bande2.length; spieltagSpielen(A); spieltagSpielen(A);
  ok('Sponsor: leerer Platz bekommt Angebote, nach 2 Spieltagen unterschreibt der Assistent', angeboten === 3 && A.verein.sponsoren.bande2 && A.post.some(p => p.titel.startsWith('Neuer Sponsor')));
  const E = kopie(A); E.verein.sponsoren.haupt.bis = E.saison; E.spieltag = E.plan.length; E.abschluss = { platz: 3, praemie: 0, ziel: 4 };
  naechsteSaison(E);
  ok('Sponsor: Vertrag endet mit der Saison, neue Angebote kommen', !E.verein.sponsoren.haupt && E.verein.sponsorAngebote.haupt.length === 3);
  // Sponsoren: Angebote, Wünsche, Laune
  const beste = (liste, q) => liste.map(a => [a.betrag + q * a.praemie, a.art]).sort((a, b) => b[0] - a[0])[0][1];
  const reihen = LIGEN.map((_, st) => { const s = neuesSpiel(400 + st, startLigen()[st][3]), r = zufall(st); let l; do l = angebote(s, r, 'haupt'); while (l.some(a => zwielichtig(a.name))); return l; });
  ok('Sponsor: jedes der drei Angebote ist je nach Siegquote das beste, in jeder Liga', reihen.every(l => beste(l, 0.2) === 'sicher' && beste(l, 0.45) === 'ausgewogen' && beste(l, 0.7) === 'erfolg'), reihen.map(l => [0.2, 0.45, 0.7].map(q => beste(l, q))));
  const viele = []; { const s = neuesSpiel(99), r = zufall(5); for (let i = 0; i < 300; i++) viele.push(angebote(s, r, 'bande1')); }
  ok('Sponsor: drei Firmen mit drei verschiedenen Wünschen, zwielichtige kommen vor, aber nie als Wahl des Assistenten', viele.every(l => new Set(l.map(a => wunschVon(a.name))).size === 3 && !zwielichtig(l[1].name)) && viele.filter(l => l.some(a => zwielichtig(a.name))).length > 40);
  ok('Sponsor: jede Branche hat Wunsch, Farbe und Zeichen', [...BRANCHEN, ...BRANCHEN_REGION, ...BRANCHEN_LAND, ...ZWIELICHT.flat()].every(b => FIRMEN[b] && WUENSCHE[FIRMEN[b][0]] && FIRMENZEICHEN[FIRMEN[b][2]]));
  const W = neuesSpiel(98), w0 = W.verein.sponsoren, spiel = { ergebnis: 'remis', heim: false, tore: 0, karten: 0, minuten: {} };
  w0.haupt.name = 'Fliesen Test'; w0.haupt.laune = 50; sponsorenSpieltag(W, spiel); const nett = w0.haupt.laune;
  w0.haupt.laune = 50; sponsorenSpieltag(W, { ...spiel, karten: 4 });
  ok('Sponsor: erfüllter Wunsch hebt die Laune, verfehlter senkt sie', nett > 50 && w0.haupt.laune < 50 && w0.haupt.zuletzt === 'nein');
  const voll2 = sponsorenGeld(W, true); w0.haupt.laune = VEREIN.sponsorLaune.kuerztUnter; sponsorenSpieltag(W, { ...spiel, karten: 4 });
  ok('Sponsor: verärgert zahlt er weniger, mit Brief', w0.haupt.gekuerzt && sponsorenGeld(W, true) < voll2 && W.post[0].titel.includes('zahlt weniger') && !W.post[0].text.includes('{'));
  w0.haupt.laune = VEREIN.sponsorLaune.zahltWiederAb; sponsorenSpieltag(W, spiel);
  ok('Sponsor: gute Laune bringt das volle Geld zurück', !w0.haupt.gekuerzt && sponsorenGeld(W, true) === voll2);
  w0.haupt.laune = 5; sponsorenSpieltag(W, { ...spiel, karten: 4 });
  ok('Sponsor: ganz schlechte Laune beendet den Vertrag, neue Angebote liegen sofort vor', !w0.haupt && W.verein.sponsorAngebote.haupt.length === 3 && W.post[0].titel.includes('steigt aus'));
  const enden = laune => { const s = neuesSpiel(98), n = s.verein.sponsoren.haupt.name; s.verein.sponsoren.haupt.laune = laune; vertragsEnde(s, 'haupt'); sponsorenPruefen(s, zufall(7)); return [n, s.verein.sponsorAngebote.haupt, s]; };
  const [treuName, treuListe, treuStand] = enden(90), [sauerName, sauerListe] = enden(40);
  ok('Sponsor: zufriedene Firmen wollen verlängern, unzufriedene nicht (Gegenprobe)', treuListe[1].treu && treuListe[1].name === treuName && treuStand.verein.sponsorTreue === undefined && sauerListe.every(a => !a.treu && a.name !== sauerName));
  const Zw = neuesSpiel(98), za = Zw.verein.sponsorAngebote.bande1[0], f0 = Zw.verein.fans; za.name = 'Inkasso Test'; sponsorAnnehmen(Zw, 'bande1', za.nr);
  ok('Sponsor: zwielichtige Firma kostet Fans', Zw.verein.fans === f0 - VEREIN.zwielicht.fans.bande && sponsorenFans(Zw) > 0 && sponsorenFans(neuesSpiel(98)) === 0);
  const Br = neuesSpiel(98), l1 = Br.verein.sponsoren.haupt.laune; medien(Br).ereignis = null; neuesEreignis(Br, zufall(1), 'trikotdesign'); entscheide(Br, 0);
  ok('Sponsorbrief: die Antwort ändert die Laune des Hauptsponsors', Br.verein.sponsoren.haupt.laune === l1 + 12);
  // Werbung im Stadionbild
  const Bf = kopie(neuesSpiel(98)); ok('Banden: ohne Vertrag leer, sonst Nord und Süd mit der richtigen Firma', bandenFirmen(Bf).nord === null && (sponsorAnnehmen(Bf, 'bande2', Bf.verein.sponsorAngebote.bande2[0].nr), bandenFirmen(Bf).nord === null && bandenFirmen(Bf).sued === Bf.verein.sponsoren.bande2.name));
  ok('Banden: jeder Ort hat Flächen im Bild, rechts gespiegelt und immer von links nach rechts lesbar', BANDEN.length === 3 && [0, 1, 2].every(o => ['nord', 'sued'].every(s => { const l = flaechen(o, s); return l.length >= 2 && l.every(f => f.rechts[0] > 0 && f.runter[1] > 0 && f.form.every(([x, y]) => x > 0 && x < 1440 && y > 0 && y < 810)) && l.filter(f => f.form.every(p => p[0] < 720)).length * 2 === l.length; })));
  // Nachfordern: über viele Karrieren trifft die angezeigte Chance zu
  const zaehle = id => { const z = { ja: 0, nein: 0, weg: 0, soll: 0 }; for (let i = 0; i < 400; i++) { const s = kopie(sv0); s.seed = i * 7717; const a = s.verein.sponsorAngebote.bande1[1]; z.soll += pokerChance(s, a, id); z[nachfordern(s, 'bande1', a.nr, id).art]++; } return z; };
  const sv0 = neuesSpiel(98), zw = zaehle('wenig'), zv = zaehle('viel');
  ok('Nachfordern: Ausgang passt zur angezeigten Chance; wenig verliert nie, viel verliert das Angebot', Math.abs(zw.ja - zw.soll) < 40 && Math.abs(zv.ja - zv.soll) < 40 && zw.weg === 0 && zw.nein > 0 && zv.nein === 0 && zv.weg > 0, { zw, zv });
  const poker = (id, art) => { for (let i = 0; i < 200; i++) { const s = kopie(sv0); s.seed = i * 7717; const a = s.verein.sponsorAngebote.bande1[1], vor = a.betrag, e = nachfordern(s, 'bande1', a.nr, id); if (e.art === art) return { s, a, vor }; } };
  const pj = poker('viel', 'ja'), pw = poker('viel', 'weg');
  ok('Nachfordern: ja bringt mehr Geld, dann ist Schluss mit Verhandeln, auch bei den anderen Firmen', pj.a.betrag === rundeGeld(pj.vor * 1.35) && !kannNachfordern(pj.s, 'bande1') && kannNachfordern(pj.s, 'bande2') && pj.s.verein.sponsorAngebote.bande1.every(a => !nachfordern(pj.s, 'bande1', a.nr, 'wenig').ok));
  sponsorAnnehmen(pj.s, 'bande1', pj.a.nr);
  ok('Nachfordern: die Firma startet ungeduldiger, aber über der Kürzungsgrenze', pj.s.verein.sponsoren.bande1.laune === VEREIN.sponsorLaune.start - 22 && POKER.every(p => VEREIN.sponsorLaune.start - p.laune > VEREIN.sponsorLaune.kuerztUnter));
  pw.s.verein.sponsorAngebote.bande1[0].name = 'Inkasso Test'; const pwL = importText(exportText(pw.s)); for (let i = 0; i < 2; i++) sponsorenPruefen(pw.s, zufall(i));
  ok('Nachfordern: verlorenes Angebot fehlt auch nach dem Laden, der Assistent nimmt die übrige seriöse Firma', pwL.ok && pwL.stand.verein.sponsorAngebote.bande1.length === 2 && !kannNachfordern(pwL.stand, 'bande1') && pw.s.verein.sponsoren.bande1 && !zwielichtig(pw.s.verein.sponsoren.bande1.name));
  const Ch = kopie(sv0), ca = Ch.verein.sponsorAngebote.bande1[1], c0 = pokerChance(Ch, ca, 'mittel'); Ch.verein.fans = 95; const c1 = pokerChance(Ch, ca, 'mittel'); ca.treu = true;
  ok('Nachfordern: zufriedene Fans und Treue erhöhen die Chance', c1 > c0 && pokerChance(Ch, ca, 'mittel') > c1);
  ok('Nachfordern: jeder Wunsch hat eigene Antworten', Object.keys(WUENSCHE).every(w => ANTWORTEN[w]?.ja && ANTWORTEN[w]?.weg));
  const Alt = kopie(neuesSpiel(98)); for (const k of ['laune', 'gekuerzt', 'zuletzt']) delete Alt.verein.sponsoren.haupt[k];
  const altS = importText(exportText(Alt)), Boese = kopie(neuesSpiel(98)); Boese.verein.sponsoren.haupt.laune = 'super';
  const Neu = kopie(neuesSpiel(98)); Neu.verein.sponsoren.haupt.laune = 33.5; Neu.verein.sponsoren.haupt.gekuerzt = true; const neuS = importText(exportText(Neu));
  ok('Speichern: alte Verträge bekommen Laune, neue behalten sie, unsinnige werden abgelehnt', altS.ok && altS.stand.verein.sponsoren.haupt.laune === VEREIN.sponsorLaune.start && neuS.ok && JSON.stringify(neuS.stand.verein.sponsoren) === JSON.stringify(Neu.verein.sponsoren) && !(importText(exportText(Boese)).stand?.verein.sponsoren.haupt?.laune === 'super'));
  // Personal
  const P = neuesSpiel(93); setzePersonal(P, 'physio', 3); setzePersonal(P, 'co', 3); setzePersonal(P, 'scout', 3);
  starteSpieltag(P); const pv = eigenerVerein(P), bankP = pv.kader.filter(s => !pv.aufstellung.includes(s.id));
  const opferP = bankP[0], muede = bankP[1]; meineSeite(P).neueVerletzte.push({ id: opferP.id, dauer: 4 }); muede.frische = 50;
  const kP = P.kasse; beendeSpieltag(P);
  ok('Personal: Physio verkürzt Verletzungen (4 → 1 Spieltag)', opferP.verletzt === 1);
  ok('Personal: Co-Trainer lässt Spieler schneller erholen', muede.frische === Math.min(100, Math.round(50 + 50 * (WERTE.erholung + stabWert({ verein: { personal: { co: 3 }, stab: {}, zaehler: 0 } }, 'erholung')) + WERTE.bankErholung)), muede.frische);
  // Frische: Erholung je Woche als Anteil der fehlenden Frische, Belastbarkeit aus Tempo und Kraft
  const dauer = (tmp, kra) => { const x = { frische: 100, werte: { tmp, kra } }; for (let i = 0; i < 15; i++) { nachEinsatz(x, 90); erholen(x); } return x.frische; };
  ok('Frische: Wer jede Woche durchspielt, pendelt sich ein (statt auf 40 % zu fallen), robuste Spieler höher', dauer(10, 10) >= 70 && dauer(10, 10) <= 85 && dauer(18, 18) > dauer(10, 10) && dauer(3, 3) < dauer(10, 10) && dauer(3, 3) > WERTE.frischeMin, [dauer(3, 3), dauer(10, 10), dauer(18, 18)]);
  ok('Frische (Gegenprobe): Belastung reicht von 0,7 (Tempo/Kraft 20) bis 1,3 (1)', Math.abs(belastung({ werte: { tmp: 20, kra: 20 } }) - 0.7) < 1e-9 && Math.abs(belastung({ werte: { tmp: 1, kra: 1 } }) - 1.3) < 1e-9);
  ok('Personal: Gehälter des Personals werden gebucht', P.buchungen.some(b => b.art === 'personal' && b.betrag === -personalKosten(P)) && personalKosten(P) === 3 * stabLohn(0, 3));
  const fremdP = Object.values(P.vereine).find(v => v.id !== P.eigen).kader[0], ksc = P.kasse; scoute(P, fremdP);
  ok('Personal: Profi-Scout kostet weniger', P.kasse === ksc - VEREIN.scoutKosten[3]);
  const P0 = neuesSpiel(94); starteSpieltag(P0); const b0 = eigenerVerein(P0).kader.find(s => !eigenerVerein(P0).aufstellung.includes(s.id)); meineSeite(P0).neueVerletzte.push({ id: b0.id, dauer: 4 }); setzePersonal(P0, 'physio', 0); beendeSpieltag(P0);
  ok('Personal: ohne Physio bleibt es bei 4 Spieltagen', b0.verletzt === 4);
  const T = neuesSpiel(95), anderer = Object.keys(T.vereine).find(id => id !== T.eigen); let ohne = 0, mit = 0;
  setzePersonal(T, 'tw', 0); for (let i = 0; i < 600; i++) ohne += testSpiel(T, anderer, T.eigen, zufall(1000 + i)).th;
  setzePersonal(T, 'tw', 3); for (let i = 0; i < 600; i++) mit += testSpiel(T, anderer, T.eigen, zufall(1000 + i)).th;
  ok('Personal: Torwarttrainer senkt die Gegentore', mit < ohne, { ohne, mit });
  // Zinsen und Aktionen
  const Zi = neuesSpiel(96); Zi.kasse = -10000; spieltagFinanzen(Zi, { zuhause: false, gegner }, 'remis', zufall(5));
  ok('Zinsen: ein Minus kostet Dispozinsen', Zi.buchungen.some(b => b.art === 'zinsen' && b.betrag < 0));
  const Ak = neuesSpiel(97), pa = aktionPlanen(Ak, 'familientag'), kak = Ak.kasse; spieltagFinanzen(Ak, { zuhause: true, gegner }, 'remis', zufall(6));
  ok('Aktion: Familientag kostet beim Heimspiel Geld und braucht danach Pause', pa.ok && Ak.buchungen.some(b => b.art === 'aktionen' && b.betrag === -aktionPreis(0, 'familientag')) && Ak.verein.aktion === '' && !aktionPlanen(Ak, 'familientag').ok && kak > Ak.kasse - 1e6);
  // Speichern
  const Sv = kopie(V), si = importText(exportText(Sv));
  ok('Speichern: Vereinsdaten überstehen Export und Import', si.ok && JSON.stringify(si.stand.verein) === JSON.stringify(Sv.verein));
  const X1 = kopie(V); X1.verein.personal.co = 7; const X2 = kopie(V); X2.verein.preise.steh = 999; const X3 = kopie(V); X3.verein.stadion.dach = 1; X3.verein.bau = { id: 'dach', rest: 2, kosten: 1, plus: 0 };
  ok('Speichern: manipulierte Vereinsdaten werden abgelehnt', !importText(exportText(X1)).ok && !importText(exportText(X2)).ok && !importText(exportText(X3)).ok);
  const alt3 = kopie(V); delete alt3.verein; const ai = importText(exportText(alt3));
  ok('Speichern: Spielstand ohne Vereinsdaten (Meilenstein 3) bekommt Stadion und Sponsoren', ai.ok && ai.stand.verein && ai.stand.verein.sponsoren.haupt && kapazitaet(ai.stand).steh === VEREIN.basisSteh);
  });

  teil(4, () => { // ---------- Meilenstein 5: Training, Jugend, Saisonwechsel ----------
  const N = neuesSpiel(301), ne = eigenerVerein(N);
  ok('Training: neues Spiel startet ausgewogen/normal mit Jugendjahrgang (16–17 Jahre), leerer Statistik und Chronik',
    N.training.schwerpunkt === 'ausgewogen' && N.training.intensitaet === 'normal' && N.jugend.spieler.length === TRAINING.jahrgang && N.jugend.spieler.every(x => x.alter >= 16 && x.alter <= 17)
    && Object.keys(N.statistik).length === 0 && N.chronik.length === 0 && ne.kader.every(x => N.saisonstart[x.id] === staerke(x)));
  ok('Training: Jahresfortschritt nach Alter (jung mit Talent viel, über 30 nichts)', jahresPlus({ alter: 20, talent: 5 }) > jahresPlus({ alter: 25, talent: 5 }) && jahresPlus({ alter: 25, talent: 5 }) > jahresPlus({ alter: 29, talent: 5 }) && jahresPlus({ alter: 31, talent: 5 }) === 0);
  const lp = { werte: { tec: 10 } }; lerne(lp, 'tec', 0.6); const l1 = lp.werte.tec; lerne(lp, 'tec', 0.6); const l20 = { werte: { tec: 20 } }; lerne(l20, 'tec', 2.5);
  ok('Training: Bruchteile sammeln sich, ein voller Punkt hebt den Wert, höchstens 20', l1 === 10 && lp.werte.tec === 11 && Math.abs(lp.fort.tec - 0.2) < 1e-9 && l20.werte.tec === 20);
  // gleicher junger Kader, verschiedene Pläne, gleicher Zufall
  const jung = seed => { const J = neuesSpiel(seed); for (const x of eigenerVerein(J).kader) { x.alter = 19; x.talent = 5; x.verletzt = 0; } return J; };
  const summe = (J, ks) => eigenerVerein(J).kader.filter(x => x.pos !== 'TW').reduce((a, x) => a + ks.reduce((b, k) => b + x.werte[k] + (x.fort?.[k] || 0), 0), 0);
  const woche = (J, n, minuten = null) => { const rr = zufall(77); for (let i = 0; i < n; i++) trainingsWoche(J, rr, minuten, { ohneRisiko: true }); return J; };
  const A0 = jung(302), At = kopie(A0); setzeTraining(At, { schwerpunkt: 'technik' }); woche(At, 14);
  const gTec = summe(At, ['tec', 'ueb']) - summe(A0, ['tec', 'ueb']), gKon = summe(At, ['tmp', 'kra']) - summe(A0, ['tmp', 'kra']);
  ok('Training: Schwerpunkt Technik bringt Technik und Übersicht mehr als Tempo und Kraft', gTec > 2 * gKon && gKon > 0, { gTec, gKon });
  const alles = J => summe(J, ['tec', 'ueb', 'tmp', 'kra']);
  const mk = o => { const x = kopie(A0); setzeTraining(x, o); return woche(x, 14); };
  const Hh = mk({ intensitaet: 'hart' }), Hn = mk({ intensitaet: 'normal' }), Hl = mk({ intensitaet: 'locker' }), He = mk({ schwerpunkt: 'erholung' });
  ok('Training: hart bringt mehr als normal, normal mehr als locker, Erholung nichts', alles(Hh) > alles(Hn) && alles(Hn) > alles(Hl) && alles(He) === alles(A0), [alles(A0), alles(Hl), alles(Hn), alles(Hh)]);
  const F1 = kopie(A0); for (const x of eigenerVerein(F1).kader) x.frische = 70; setzeTraining(F1, { intensitaet: 'hart' }); trainingsWoche(F1, zufall(3), null, { ohneRisiko: true });
  const F2 = kopie(A0); for (const x of eigenerVerein(F2).kader) x.frische = 70; setzeTraining(F2, { schwerpunkt: 'erholung' }); trainingsWoche(F2, zufall(3), null);
  ok('Training: hart kostet Frische, Erholung bringt Frische', eigenerVerein(F1).kader.every(x => x.frische === 64) && eigenerVerein(F2).kader.every(x => x.frische === 78));
  // Belastungssteuerung: wer mindestens 45 Minuten gespielt hat, trainiert mit eigener Intensität
  const F3 = kopie(A0), k3 = eigenerVerein(F3).kader, min3 = Object.fromEntries(k3.map((x, i) => [x.id, i % 2 ? 90 : 10]));
  for (const x of k3) x.frische = 70; setzeTraining(F3, { intensitaet: 'hart', stamm: 'locker' }); trainingsWoche(F3, zufall(3), min3, { ohneRisiko: true });
  ok('Training: Stammspieler trainieren locker (+4), die anderen hart (−6)', k3.every((x, i) => x.frische === (i % 2 ? 74 : 64)), k3.slice(0, 4).map(x => x.frische));
  const F4 = kopie(A0); delete setzeTraining(F4, { intensitaet: 'hart' }).stamm; const k4 = eigenerVerein(F4).kader; for (const x of k4) x.frische = 70; trainingsWoche(F4, zufall(3), min3, { ohneRisiko: true });
  ok('Training (Gegenprobe): ältere Spielstände ohne Stamm-Intensität trainieren alle gleich', k4.every(x => x.frische === 64));
  const R1 = kopie(A0), R2 = kopie(A0); setzeTraining(R1, { intensitaet: 'hart' }); setzeTraining(R2, { intensitaet: 'locker' }); let v1 = 0, v2 = 0;
  for (let i = 0; i < 30; i++) { v1 += trainingsWoche(R1, zufall(500 + i)).length; v2 += trainingsWoche(R2, zufall(500 + i)).length; for (const x of [...eigenerVerein(R1).kader, ...eigenerVerein(R2).kader]) x.verletzt = 0; }
  ok('Training: hartes Training verletzt Spieler, lockeres nicht', v1 > 0 && v2 === 0, { v1, v2 });
  const alle90 = Object.fromEntries(eigenerVerein(A0).kader.map(x => [x.id, 90])), alle0 = Object.fromEntries(eigenerVerein(A0).kader.map(x => [x.id, 0]));
  ok('Training: wer spielt, lernt mehr als die Bank', alles(woche(kopie(A0), 14, alle90)) > alles(woche(kopie(A0), 14, alle0)));
  const C3 = kopie(A0); setzePersonal(C3, 'co', 3); const C0 = kopie(A0); setzePersonal(C0, 'co', 0);
  ok('Training: guter Co-Trainer bringt mehr Fortschritt', alles(woche(C3, 14)) > alles(woche(C0, 14)));
  const Ki = kopie(A0), fremd = Object.keys(Ki.vereine).find(id => id !== Ki.eigen), vorKi = JSON.stringify(Ki.vereine[fremd]); woche(Ki, 5);
  ok('Training: Computer-Vereine bleiben vom eigenen Training unberührt', JSON.stringify(Ki.vereine[fremd]) === vorKi);
  const pj = { alter: 20, talent: 5, pos: 'MF', werte: { tec: 10, ueb: 10, tmp: 10, kra: 10, tor: 2 } }, pa = { alter: 33, talent: 3, pos: 'MF', werte: { tec: 10, ueb: 10, tmp: 10, kra: 10, tor: 2 } };
  entwickle(zufall(1), pj, true); entwickle(zufall(1), pa, true);
  ok('Saisonwechsel: eigene Junge wachsen nicht von selbst (nur im Training), Alte lassen nach', pj.werte.tec === 10 && pj.alter === 21 && pa.werte.tec < 10);
  // Trainingslager
  const Lg = neuesSpiel(303), k0 = Lg.kasse, lg = trainingslager(Lg, zufall(4));
  ok('Trainingslager: in der Vorbereitung buchbar, kostet Geld, nur einmal', lg.ok && Lg.kasse === k0 - lagerPreis(0) && !lagerMoeglich(Lg).ok && Lg.training.teamgeist === TRAINING.lagerTeamgeist);
  starteSpieltag(Lg); const moral = meineSeite(Lg).moral; beendeSpieltag(Lg);
  ok('Trainingslager: Teamgeist stärkt die Elf und läuft nach drei Spieltagen aus', moral === TRAINING.teamgeist && Lg.training.teamgeist === TRAINING.lagerTeamgeist - 1 && !lagerMoeglich(Lg).ok);
  for (let i = 1; i < 15; i++) spieltagSpielen(Lg);
  ok('Trainingslager: in der Winterpause wieder möglich', Lg.spieltag === 15 && Lg.training.teamgeist === 0 && lagerMoeglich(Lg).ok);
  // Jugend
  const J1 = neuesSpiel(304); J1.jugend.spieler = [];
  const g0 = jahrgangsGroesse(J1); J1.verein.stadion.internat = 1; setzePersonal(J1, 'jugend', 2);
  ok('Jugend: Jahrgang hat 3 Talente, mit Internat und gutem Jugendtrainer 5', g0 === 3 && jahrgangsGroesse(J1) === 5);
  const schnittJugend = stufe => { const J = neuesSpiel(305); setzePersonal(J, 'jugend', stufe); let sum = 0, n = 0; for (let i = 0; i < 40; i++) { J.jugend.spieler = []; for (const x of neuerJahrgang(J, zufall(900 + i))) { sum += staerke(x) + x.talent; n++; } } return sum / n; };
  ok('Jugend: besserer Jugendtrainer bringt bessere Talente', schnittJugend(3) > schnittJugend(0) + 1);
  const J3 = neuesSpiel(306); setzePersonal(J3, 'jugend', 3); setzePersonal(J1, 'jugend', 0);
  ok('Jugend: Profi-Jugendtrainer schätzt das Talent genau, sonst höchstens ± 2 Sterne', J3.jugend.spieler.every(x => talentSchaetzung(J3, x).sterne === x.talent) && J1.jugend.spieler.every(x => Math.abs(talentSchaetzung(J1, x).sterne - x.talent) <= 2));
  const Hz = neuesSpiel(307), tal = Hz.jugend.spieler[0], kz = eigenerVerein(Hz).kader.length, hz = hochziehen(Hz, tal.id);
  ok('Jugend: Hochziehen gibt einen Profivertrag über 3 Jahre', hz.ok && eigenerVerein(Hz).kader.length === kz + 1 && !Hz.jugend.spieler.includes(tal) && tal.vertrag.bis === Hz.saison + 3 && tal.vertrag.gehalt > 0);
  const Hv = neuesSpiel(308); while (eigenerVerein(Hv).kader.length < TRANSFER.kaderMax) eigenerVerein(Hv).kader.push({ ...kopie(eigenerVerein(Hv).kader[5]), id: ++Hv.naechsteId });
  ok('Jugend: Hochziehen scheitert bei vollem Kader, Entlassen geht', !hochziehen(Hv, Hv.jugend.spieler[0].id).ok && entlassen(Hv, Hv.jugend.spieler[0].id).ok && Hv.jugend.spieler.length === TRAINING.jahrgang - 1);
  const Jw = neuesSpiel(309); for (const x of Jw.jugend.spieler) x.talent = 5; const vorJ = Jw.jugend.spieler.map(x => staerke(x)); for (let i = 0; i < 30; i++) jugendWoche(Jw, zufall(i));
  ok('Jugend: Talente lernen jede Woche dazu', Jw.jugend.spieler.every((x, i) => staerke(x) > vorJ[i]));
  // Statistik, Rückblick, Chronik, Saisonwechsel
  const Sz = neuesSpiel(310); spieltagSpielen(Sz);
  const toreTag = Sz.ergebnisse[0].reduce((a, e) => a + e.th + e.tg, 0), toreStat = Object.values(Sz.statistik).reduce((a, w) => a + w[1], 0), einsaetze = Object.values(Sz.statistik).reduce((a, w) => a + w[0], 0);
  ok('Statistik: Tore und Einsätze je Spieler werden gezählt', toreStat === toreTag && einsaetze >= 8 * 11, { toreTag, toreStat, einsaetze });
  while (!saisonVorbei(Sz)) spieltagSpielen(Sz);
  const ab = Sz.abschluss;
  ok('Rückblick: Torjäger absteigend sortiert, Schlagzeile mit Vereinsnamen, Chronik-Eintrag', ab.torjaeger.length === 5 && ab.torjaeger.every((t, i, a) => !i || a[i - 1].tore >= t.tore) && ab.schlagzeile.includes('Grünwiese') && Sz.chronik.length === 1 && Sz.chronik[0].platz === ab.platz && ab.dauerbrenner.wert >= 1);
  const Sv5 = kopie(Sz), sv5 = importText(exportText(Sv5));
  ok('Speichern: Rückblick, Training, Jugend, Statistik und Chronik überstehen Export und Import', sv5.ok && ['abschluss', 'training', 'jugend', 'statistik', 'chronik', 'saisonstart'].every(k => JSON.stringify(sv5.stand[k]) === JSON.stringify(Sv5[k])));
  const altJ = Sz.jugend.spieler.map(x => ({ id: x.id, alter: x.alter })), tw = eigenerVerein(Sz).kader.filter(x => x.pos === 'TW');
  Sz.jugend.spieler = Sz.jugend.spieler.filter(x => x.pos !== 'TW'); const ersatzTW = { ...kopie(Sz.jugend.spieler[0]), id: ++Sz.naechsteId, pos: 'TW', alter: 18, vorname: 'Ersatz', name: 'Torwart' }; Sz.jugend.spieler.push(ersatzTW);
  eigenerVerein(Sz).kader = eigenerVerein(Sz).kader.filter(x => x !== tw[1]); besteElf(eigenerVerein(Sz));
  naechsteSaison(Sz);
  ok('Saisonwechsel: Lücke im Kader füllt zuerst ein Talent aus der Jugend', eigenerVerein(Sz).kader.some(x => x.id === ersatzTW.id) && !Sz.jugend.spieler.some(x => x.id === ersatzTW.id));
  ok('Saisonwechsel: Jugend wird älter, neuer Jahrgang kommt, Post vom Jugendtrainer, Statistik neu', altJ.every(a => { const x = Sz.jugend.spieler.find(y => y.id === a.id); return !x || x.alter === a.alter + 1; }) && Sz.jugend.spieler.some(x => !altJ.some(a => a.id === x.id)) && Sz.post.some(p => p.titel.startsWith('Jugend:')) && Object.keys(Sz.statistik).length === 0 && eigenerVerein(Sz).kader.every(x => veraenderung(Sz, x) === 0));
  for (const x of Sz.jugend.spieler) x.alter = 18; naechsteSaisonNach(Sz);
  ok('Saisonwechsel: mit 19 geht ein Jugendspieler ohne Profivertrag', Sz.jugend.spieler.every(x => x.alter <= 17) && Sz.post.some(p => p.text.includes('Ohne Profivertrag verlassen uns')));
  const M1 = kopie(N); M1.training.schwerpunkt = 'doping'; const M2 = kopie(N); M2.jugend.spieler[0].alter = 25; const M3 = kopie(N); eigenerVerein(M3).kader[0].fort = { tec: 3 }; const M4 = kopie(Sv5); M4.chronik[0].platz = 99;
  ok('Speichern: manipulierte Trainings-, Jugend- und Chronikdaten werden abgelehnt', [M1, M2, M3, M4].every(x => !importText(exportText(x)).ok));
  const alt4 = kopie(N); for (const k of ['training', 'jugend', 'statistik', 'chronik', 'saisonstart']) delete alt4[k]; const a4 = importText(exportText(alt4));
  ok('Speichern: Spielstand aus Meilenstein 4 bekommt Training, Jugendjahrgang und Chronik', a4.ok && a4.stand.training.schwerpunkt === 'ausgewogen' && a4.stand.jugend.spieler.length === TRAINING.jahrgang && Array.isArray(a4.stand.chronik) && Object.keys(a4.stand.saisonstart).length === eigenerVerein(a4.stand).kader.length);
  });

  // ---------- Meilenstein 6: Ligapyramide, Pokal, Karriere ----------
  teil(5, () => {
  const P = neuesSpiel(601), alleIds = VEREINE.map(x => x.id);
  ok('Ligen: acht Ligen mit 16 oder 18 Vereinen, jeder Verein genau einmal, eigener in der Kreisliga', P.ligen.map(l => l.length).join() === '16,16,16,18,18,18,18,18' && new Set(P.ligen.flat()).size === 138 && stufeVon(P) === 0);
  ok('Ligen: Spielplan gehört zur eigenen Liga, Ziel liegt zwischen 1 und 16', P.plan.flat(2).every(id => ligaIds(P).includes(id)) && P.ziel >= 1 && P.ziel <= 16);
  ok('Ligen: höhere Liga ist im Schnitt stärker', P.ligen.map(l => l.reduce((a, id) => a + (P.fern[id] ?? schnittStaerke(P.vereine[id]) - ELF_VORSPRUNG), 0) / l.length).every((x, i, a) => !i || x > a[i - 1] + 0.8));
  spieltagSpielen(P);
  ok('Ligen: alle 138 Vereine spielen jeden Spieltag, 16 Ergebnisse der eigenen Liga und der Nachbarliga', alleIds.every(id => P.tabelle[id].sp === 1) && P.ergebnisse[0].length === 16);
  while (!saisonVorbei(P)) spieltagSpielen(P);
  ok('Ligen: am Saisonende hat jede Liga alle Spiele und stimmige Tore', P.ligen.every((l, st) => { const t = tabelleSortiert(P, st); return t.length === l.length && t.every(z => z.sp === 2 * (l.length - 1) && z.pkt === z.s * 3 + z.u) && t.reduce((a, z) => a + z.tf - z.tg, 0) === 0; }));
  const oben = [0, 1, 2, 3, 4, 5, 6].map(st => tabelleSortiert(P, st).slice(0, aufsteiger(st)).map(z => z.id)), unten = [1, 2, 3, 4, 5, 6, 7].map(st => tabelleSortiert(P, st).slice(-absteiger(st)).map(z => z.id));
  const Pw = kopie(P); ligenWechsel(Pw);
  ok('Auf- und Abstieg: je nach Liga steigen zwei oder drei auf und ab, die Ligen bleiben gleich groß', oben.every((ids, st) => ids.every(id => Pw.ligen[st + 1].includes(id))) && unten.every((ids, i) => ids.every(id => Pw.ligen[i].includes(id))) && oben[0].length === 2 && oben[6].length === 3 && Pw.ligen.every((l, i) => l.length === P.ligen[i].length) && new Set(Pw.ligen.flat()).size === 138);
  // eigener Aufstieg
  const Q = neuesSpiel(602); while (!saisonVorbei(Q)) spieltagSpielen(Q);
  const qt = Q.tabelle[Q.eigen]; qt.pkt = 99; qt.s = 33; qt.u = 0; qt.n = 0; qt.sp = 30; // eigener Verein wird Meister
  Q.spieltag = Q.plan.length - 1; delete Q.abschluss; // Saisonabschluss neu berechnen
  const Qr = kopie(Q); Qr.spieltag = Qr.plan.length; saisonAbschlussNeu(Qr);
  ok('Aufstieg: Meister der Kreisliga steigt auf, Post vom Vorstand, Prämie, Ruf steigt', Qr.abschluss.bewegung === 'auf' && Qr.karriere.ruf > KARRIERE.rufStart && naechsteSaison(Qr) && stufeVon(Qr) === 1 && Qr.post.some(p => p.titel.startsWith('Aufstieg in die Bezirksliga')) && Qr.plan.flat(2).every(id => ligaIds(Qr).includes(id)));
  const fs0 = Qr.kasse; spieltagSpielen(Qr);
  ok('Aufstieg: in der Bezirksliga gibt es noch kein Fernsehgeld', !Qr.buchungen.some(b => b.art === 'fernsehen') && saisonFinanzen(Qr).fernsehen === 0, { vorher: fs0 });
  ok('Aufstieg: Pokal startet neu mit 32 Vereinen, die ganze eigene Liga ist dabei', Qr.pokal.runde === 0 && Qr.pokal.dabei.length === 32 && Qr.ligen[1].every(id => Qr.pokal.dabei.includes(id)) && Qr.pokal.dabei.every(id => Qr.vereine[id]));
  // Pokal
  const K = neuesSpiel(603); spieltagSpielen(K); const vorPokal = K.pokal.runde; while (K.spieltag < pokalTage(K)[0]) spieltagSpielen(K);
  ok('Pokal: zum ersten Termin läuft die 1. Runde mit 16 Partien, 16 kommen weiter', vorPokal === 0 && K.pokal.runde === 1 && K.pokal.spiele[0].length === 16 && K.pokal.dabei.length === 16);
  const KH = neuesSpiel(631); while (!saisonVorbei(KH)) spieltagSpielen(KH); const alleRunden = [...K.pokal.spiele.flat(), ...KH.pokal.spiele.flat()];
  ok('Pokal: Klassentieferer hat Heimrecht, Unentschieden gehen ins Elfmeterschießen', alleRunden.some(x => stufeVon(KH, x.heim) !== stufeVon(KH, x.gast)) && alleRunden.every(x => stufeVon(KH, x.heim) <= stufeVon(KH, x.gast) && (x.th !== x.tg || (x.elf && x.elf[0] !== x.elf[1]))));
  const eigenePokal = K.pokal.spiele[0].find(x => x.heim === K.eigen || x.gast === K.eigen);
  ok('Pokal: eigenes Spiel steht in der Post, Sieg bringt Prämie', !!eigenePokal && K.post.some(p => p.titel.startsWith('Pokal: ') && p.text.startsWith('1. Runde im Verbandspokal')) && (imPokal(K) === K.buchungen.some(b => b.art === 'praemie' && b.betrag === pokalPraemie(0, 0))));
  while (!saisonVorbei(K)) spieltagSpielen(K);
  ok('Pokal: Vereine aus zwei Ligen, fünf Runden, am Ende gibt es genau einen Sieger', K.pokal.spiele[1].length === 8 && new Set(K.pokal.spiele[0].map(x => stufeVon(K, x.gast))).size > 1 && K.pokal.runde === 5 && K.pokal.spiele[4].length === 1 && !!K.pokal.sieger);
  let aussenseiter = 0, spiele = 0;
  for (let i = 0; i < 40; i++) { const Ks = neuesSpiel(700 + i); Ks.spieltag = 5; Ks.pokal.runde = 1; Ks.pokal.dabei = [...Ks.ligen[0].slice(0, 8), ...Ks.ligen[1].slice(0, 8)]; const e = pokalRunde(Ks, zufall(i)); for (const x of e.spiele) if (stufeVon(Ks, x.heim) !== stufeVon(Ks, x.gast)) { spiele++; if (Ks.pokal.dabei.includes(x.heim) && stufeVon(Ks, x.heim) < stufeVon(Ks, x.gast)) aussenseiter++; } }
  ok('Pokal: Außenseiter gewinnen manchmal, aber selten', spiele > 50 && aussenseiter > 0 && aussenseiter < spiele * 0.42, { aussenseiter, spiele });
  // Vertrauen und Entlassung
  const V = neuesSpiel(604), v0 = karriere(V).vertrauen; V.spieltag = 1;
  vertrauenSpieltag(V, 'sieg'); const v1s = karriere(V).vertrauen; vertrauenSpieltag(V, 'niederlage'); vertrauenSpieltag(V, 'niederlage');
  ok('Vorstand: Sieg bringt Vertrauen, Niederlage kostet Vertrauen', v1s === v0 + KARRIERE.langeSaison.sieg && karriere(V).vertrauen === v1s - 2 * KARRIERE.langeSaison.niederlage);
  karriere(V).vertrauen = KARRIERE.warnung + 1; vertrauenSpieltag(V, 'niederlage'); vertrauenSpieltag(V, 'niederlage');
  ok('Vorstand: unter 25 Vertrauen gibt es genau eine Warnung', V.post.filter(p => p.titel.startsWith('Der Vorstand ist unruhig')).length === 1);
  const Pl = neuesSpiel(605); Pl.kasse = pleiteBei(0) - 1; vertrauenSpieltag(Pl, 'sieg');
  ok('Pleite: Trainer wird entlassen und bekommt 3 Angebote aus gleicher oder tieferer Liga', karriere(Pl).entlassen && karriere(Pl).angebote.length === 3 && karriere(Pl).angebote.every(id => id !== Pl.eigen && stufeVon(Pl, id) <= stufeVon(Pl)) && Pl.post.some(p => p.titel === 'Sie sind entlassen'));
  ok('Entlassen: Angebote können nicht alle abgelehnt werden', !jobAblehnen(Pl, karriere(Pl).angebote[0]).ok && karriere(Pl).angebote.length === 3);
  const neuId = karriere(Pl).angebote[0], w = wechsleVerein(Pl, neuId);
  ok('Vereinswechsel: neuer Verein, neue Kasse, Spielplan seiner Liga, Station in der Laufbahn', w.ok && Pl.eigen === neuId && Pl.kasse === startKasse(stufeVon(Pl)) && Pl.plan.flat(2).includes(neuId) && Pl.plan.flat(2).every(id => ligaIds(Pl).includes(id)) && karriere(Pl).stationen.length === 2 && !karriere(Pl).entlassen && karriere(Pl).vertrauen === KARRIERE.vertrauenNeu);
  spieltagSpielen(Pl);
  ok('Vereinswechsel: mit dem neuen Verein geht die Saison normal weiter', Pl.tabelle[neuId].sp === 1 && Pl.post.some(p => p.titel.startsWith('1. Spieltag') && p.titel.includes(VEREINE.find(x => x.id === neuId).kurz)));
  ok('Vereinswechsel: fremdes oder abgelaufenes Angebot geht nicht', !wechsleVerein(Pl, 'nor').ok);
  // Saisonbewertung und Anfragen
  const Z = neuesSpiel(606); Z.spieltag = Z.plan.length; karriere(Z).vertrauen = 20;
  karriereSaisonende(Z, { platz: 16, ziel: 3, bewegung: '', pokalSieg: false });
  ok('Saisonende: klar verfehltes Ziel führt zur Entlassung', karriere(Z).entlassen && karriere(Z).angebote.length === 3);
  const G = neuesSpiel(607); G.spieltag = G.plan.length; karriere(G).ruf = 60;
  karriereSaisonende(G, { platz: 1, ziel: 4, bewegung: 'auf', pokalSieg: true });
  naechsteSaison(G); const angebot = karriere(G).angebote[0];
  ok('Saisonende: starke Saison bringt Ruf und Anfragen von Vereinen eine Liga höher', !karriere(G).entlassen && karriere(G).angebote.length >= 1 && karriere(G).ruf > 60 && G.post.some(p => p.titel.startsWith('Anfrage von')) && karriere(G).angebote.every(id => stufeVon(G, id) === Math.min(7, stufeVon(G) + 1)));
  ok('Anfragen: vor dem ersten Spieltag kann der Trainer ablehnen', jobAblehnen(G, angebot).ok && !karriere(G).angebote.includes(angebot));
  const G2 = neuesSpiel(607); G2.spieltag = G2.plan.length; karriere(G2).ruf = 80; karriereSaisonende(G2, { platz: 1, ziel: 4, bewegung: 'auf', pokalSieg: false }); naechsteSaison(G2); spieltagSpielen(G2);
  ok('Anfragen: nach dem ersten Spieltag sind sie verfallen', karriere(G2).angebote.length === 0);
  // Speichern und ältere Spielstände
  const S6 = neuesSpiel(608); for (let i = 0; i < 6; i++) spieltagSpielen(S6); karriere(S6).ruf = 50;
  const i6 = importText(exportText(S6));
  ok('Speichern: Ligen, Pokal und Karriere überstehen Export und Import', i6.ok && ['ligen', 'pokal', 'karriere', 'tabelle', 'ergebnisse'].every(k => JSON.stringify(i6.stand[k]) === JSON.stringify(S6[k])));
  const B1 = kopie(S6); B1.ligen[0][1] = B1.ligen[1][0]; const B2 = kopie(S6); B2.karriere.vertrauen = 200; const B3 = kopie(S6); B3.pokal.sieger = 'gru'; const B4 = kopie(S6); B4.ligen[2].push('gru');
  ok('Speichern: manipulierte Ligen, Pokal- und Karrieredaten werden abgelehnt', [B1, B2, B3, B4].every(x => !importText(exportText(x)).ok));
  // Spielstände vor dem großen Umbau: drei Ligen mit je acht Vereinen, alte Beträge
  const O = altesSpiel(609, 6), oIds = Object.keys(O.vereine), io = importText(exportText(O)), os = io.stand;
  ok('Alter Spielstand: lädt, behält Liga, Tabelle und Spieltag, bekommt neue Beträge und einen Brief', io.ok && os.modell === 2 && os.ligen.length === 3 && os.plan.length === 14 && os.spieltag === 6 && JSON.stringify(os.tabelle) === JSON.stringify(O.tabelle) && os.post.some(p => p.titel.startsWith('Neue Zahlen')), io.grund);
  ok('Alter Spielstand: Kasse, Gehälter und Plätze sind umgerechnet', os.kasse === Math.round(O.kasse * 0.5) && eigenerVerein(os).kader.every(x => x.vertrag.gehalt === gehalt(staerke(x), niveau(0))) && kapazitaet(os).steh === VEREIN.basisSteh + 2 * platzSchritt(0, 'steh') && os.verein.stadion.flutlicht === 1);
  const os2 = importText(exportText(os));
  ok('Alter Spielstand: wird nur einmal umgerechnet', os2.ok && os2.stand.kasse === os.kasse && os2.stand.post.filter(p => p.titel.startsWith('Neue Zahlen')).length === 1);
  while (!saisonVorbei(os)) { spieltagSpielen(os); os.karriere.entlassen = false; }
  ok('Alter Spielstand: die laufende Saison endet nach 14 Spieltagen, Pokal inklusive', oIds.every(id => os.tabelle[id].sp === 14) && !!os.pokal.sieger);
  const eigeneVorher = eigenerVerein(os).kader.length, vorLigen = kopie(os.ligen); naechsteSaison(os);
  const iw = importText(exportText(os));
  ok('Alter Spielstand: zum Saisonwechsel wachsen die Ligen auf 138 Vereine und 30 Spieltage', os.ligen.map(l => l.length).join() === '16,16,16,18,18,18,18,18' && os.plan.length === 30 && eigeneVorher >= 16 && new Set(os.ligen.flat()).size === 138 && vorLigen.flat().every(id => os.ligen.slice(0, 3).flat().includes(id)) && os.post.some(p => p.titel.startsWith('Der Verband ordnet')) && iw.ok, iw.grund);
  // Meilenstein 5: nur die Kreisliga, ohne Ligen, Pokal und Karriere
  const A5 = altesSpiel(610, 6), kreis = A5.ligen[0];
  for (const id of Object.keys(A5.vereine)) if (!kreis.includes(id)) { delete A5.vereine[id]; delete A5.tabelle[id]; }
  delete A5.ligen; delete A5.pokal; delete A5.karriere;
  A5.ergebnisse = A5.ergebnisse.map(tag => tag.filter(e => kreis.includes(e.heim)));
  A5.markt = undefined; A5.medien = undefined;
  const m5 = importText(exportText(A5));
  ok('Speichern: Spielstand aus Meilenstein 5 bekommt zwei weitere Ligen, Pokal und Karriere', m5.ok && m5.stand.ligen.length === 3 && m5.stand.ligen.every(l => l.length === 8) && oIds.every(id => m5.stand.tabelle[id].sp === 6) && m5.stand.ergebnisse.every(tag => tag.length === 12) && m5.stand.pokal.runde === 2 && m5.stand.karriere.vertrauen === KARRIERE.vertrauenStart, m5.grund);
  if (m5.ok) { spieltagSpielen(m5.stand); ok('Speichern: umgewandelter Spielstand spielt normal weiter', oIds.every(id => m5.stand.tabelle[id].sp === 7)); }
  });
  // ---------- Meilenstein 7: Ereignisse, Presse, Zeitung ----------
  teil(6, () => {
  const rr = zufall(77), M = neuesSpiel(710);
  ok('Medien: neues Spiel ohne offene Ereignisse und mit leerer Zeitung', medien(M).ereignis === null && medien(M).presse === null && medien(M).zeitung.length === 0 && medien(M).moral === 1);
  const kasse0 = M.kasse, fans0 = M.verein.fans, e1 = neuesEreignis(M, rr, 'platzwart');
  ok('Ereignis: kommt als Post mit Standardwahl im Text', e1 && M.post[0].nr === e1.nr && M.post[0].titel === 'Der Platzwart streikt' && M.post[0].text.includes('sonst gilt: Aussitzen'));
  ok('Ereignis: höchstens eins offen', neuesEreignis(M, rr) === null);
  const r1 = entscheide(M, 0);
  ok('Ereignis: Entscheidung wirkt (Geld, Fans) und steht im Post', r1.ok && M.kasse === kasse0 - 120 && M.verein.fans === fans0 + 1 && M.post.find(p => p.nr === e1.nr).text.includes('Entschieden: Wünsche erfüllen') && medien(M).ereignis === null);
  ok('Ereignis: ohne offene Frage keine Entscheidung', !entscheide(M, 0).ok);
  ok('Ereignis: höhere Liga zahlt und kostet mehr', (() => { const H = kopie(M); [H.ligen[0], H.ligen[1]] = [H.ligen[1], H.ligen[0]]; return geldWert(H, -400) < geldWert(M, -400) && geldWert(M, -400) === -120; })());
  // Moral und Frische fürs nächste Spiel
  neuesEreignis(M, rr, 'hund'); entscheide(M, 0); const frisch0 = eigenerVerein(M).kader.map(s => s.frische);
  neuesEreignis(M, rr, 'platzwart'); // schon gesehen: kommt nicht noch einmal
  ok('Ereignis: dasselbe Ereignis höchstens einmal pro Saison', medien(M).ereignis === null);
  const e3 = neuesEreignis(M, rr, 'schuhe'); entscheide(M, 0);
  starteSpieltag(M);
  ok('Ereignis: Moral wirkt aufs nächste Spiel, Frische sinkt sofort', Math.abs(meineSeite(M).moral - 1.02 * 1.02) < 0.002 && eigenerVerein(M).kader.every((s, i) => s.frische <= frisch0[i]));
  beendeSpieltag(M);
  ok('Ereignis: nach dem Spiel ist die Moral wieder normal', medien(M).moral === 1 && medien(M).gegnerMoral === 1);
  // Ohne Entscheidung gilt beim Anpfiff die Standardwahl
  const G = neuesSpiel(711); const v0 = karriere(G).vertrauen; const eg = neuesEreignis(G, rr, 'geburtstag');
  starteSpieltag(G);
  ok('Ereignis: ohne Entscheidung gilt beim Anpfiff die Standardwahl', medien(G).ereignis === null && karriere(G).vertrauen === v0 - 4 && G.post.find(p => p.nr === eg.nr).text.includes('Keine Entscheidung, also: Ach, das vergessen wir'));
  beendeSpieltag(G);
  ok('Ereignis: Bedingungen werden beachtet (Bus nur vor Auswärtsspielen, Regen nur vor Heimspielen)', (() => { const B = neuesSpiel(712), z = naechstesSpielTest(B).zuhause; return z ? neuesEreignis(B, rr, 'bus') === null && !!neuesEreignis(B, rr, 'regen') : neuesEreignis(B, rr, 'regen') === null && !!neuesEreignis(B, rr, 'bus'); })());
  ok('Ereignis: Flutlicht-Ereignis nur mit Flutlicht', (() => { const F = neuesSpiel(713); if (F.verein.stadion.flutlicht) return true; return neuesEreignis(F, rr, 'flutlicht') === null; })());
  ok('Ereignis: Spielername wird eingesetzt', (() => { const F = neuesSpiel(714), e = neuesEreignis(F, rr, 'fernsehen'), s = eigenerVerein(F).kader.find(x => x.id === e.spieler); return s && F.post[0].titel === `${s.name} soll ins Fernsehen` && !F.post[0].text.includes('{'); })());
  ok('Ereignis: alle Ereignisse haben eine gültige Standardwahl und Wirkungen', EREIGNISSE.every(e => e.wahl.length >= 2 && e.wahl[e.standard] && e.wahl.every(w => w.name && w.folge && Object.keys(w.wirkung).every(k => ['kasse', 'umsatz', 'fans', 'vertrauen', 'ruf', 'moral', 'frische', 'spielerFrische', 'heilen', 'geschenk', 'laune', ...(e.talent ? ['monate', 'verkauf'] : [])].includes(k)) && (!w.wagnis || (w.wagnis.chance > 0 && w.wagnis.chance < 1 && w.wagnis.gut && w.wagnis.schlecht && w.wagnis.folgeGut && w.wagnis.folgeSchlecht)))));
  // Pressekonferenz
  const P7 = neuesSpiel(715), immer = { zahl: () => 0, wahl: a => a[0] };
  const pr = neuePresse(P7, immer);
  ok('Presse: Frage kommt als Post der Lokalzeitung', pr && P7.post[0].nr === pr.nr && P7.post[0].text.includes(' fragt: „'));
  antworte(P7, 'angriffslustig');
  ok('Presse: nur eine Antwort', !antworte(P7, 'bescheiden').ok && medien(P7).presse.antwort === 'angriffslustig');
  const ruf0 = karriere(P7).ruf; starteSpieltag(P7);
  const sp7 = meinSpiel(P7), gs = sp7.seiten[sp7.heim === P7.eigen ? 1 : 0];
  ok('Presse: angriffslustig motiviert beide Mannschaften', Math.abs(meineSeite(P7).moral - 1.04) < 0.001 && Math.abs(gs.moral - 1.03) < 0.001);
  const erg = beendeSpieltag(P7), ich = erg.heim === P7.eigen ? erg.th : erg.tg, du = erg.heim === P7.eigen ? erg.tg : erg.th, dr = karriere(P7).ruf - ruf0;
  ok('Presse: Wirkung nach dem Ergebnis (Sieg Ruf +2, Niederlage Ruf −2) und Schlagzeile', (ich > du ? dr === 2 && medien(P7).zeitung.some(z => z.titel.startsWith('Kampfansage')) : ich < du ? dr === -2 && medien(P7).zeitung.some(z => z.titel.startsWith('Großmaul')) : dr === 0) && medien(P7).presse?.nr !== pr.nr, { ich, du, dr });
  ok('Zeitung: nach jedem Spieltag mindestens eine Schlagzeile', medien(P7).zeitung.some(z => z.spieltag === 1 && z.saison === P7.saison));
  const P8 = neuesSpiel(716); const pr8 = neuePresse(P8, immer); spieltagSpielen(P8);
  ok('Presse: ohne Antwort bleibt es bei „Kein Kommentar“ und ohne Folgen', P8.post.find(p => p.nr === pr8.nr).text.includes('Kein Kommentar'));
  // Serien erkennen
  const S7 = neuesSpiel(717); for (let i = 0; i < 3; i++) spieltagSpielen(S7);
  for (const tag of S7.ergebnisse) for (const e of tag) if (e.heim === S7.eigen) { e.th = 2; e.tg = 0; } else if (e.gast === S7.eigen) { e.th = 0; e.tg = 1; }
  ok('Presse: Siegesserie wird erkannt', serie(S7) === 3 && ['spitze', 'serieSieg'].includes(presseLage(S7)));
  for (const tag of S7.ergebnisse) for (const e of tag) if (e.heim === S7.eigen) { e.th = 0; e.tg = 2; } else if (e.gast === S7.eigen) { e.th = 3; e.tg = 1; }
  ok('Presse: Niederlagenserie wird erkannt', serie(S7) === -3);
  // Ganze Saison: Zeitung bleibt begrenzt, am Saisonende keine offenen Fragen, nächste Saison frisch
  const Z = neuesSpiel(718); while (!saisonVorbei(Z)) { if (medien(Z).ereignis) entscheide(Z, 0); if (medien(Z).presse) antworte(Z, 'selbstbewusst'); spieltagSpielen(Z); }
  ok('Saison: Zeitung bleibt begrenzt, nach dem letzten Spieltag keine neuen Fragen', medien(Z).zeitung.length <= MEDIEN.zeitungMax && medien(Z).zeitung.length >= 14 && !medien(Z).ereignis && !medien(Z).presse);
  ok('Saison: Einnahmen und Kosten der Ereignisse stehen in den Finanzen', saisonFinanzen(Z).sonstiges === Z.buchungen.filter(b => b.art === 'sonstiges' && b.saison === Z.saison).reduce((a, b) => a + b.betrag, 0));
  naechsteSaison(Z);
  ok('Saison: neue Saison, Ereignisse dürfen wiederkommen', medien(Z).gesehen.length === 0 && medien(Z).zeitung.length > 0);
  // Entlassen: keine Ereignisse
  const EN = neuesSpiel(719); trainerEntlassen(EN, 'Test');
  ok('Entlassen: keine Ereignisse und keine Pressefragen', neuesEreignis(EN, rr) === null && neuePresse(EN, immer) === null);
  // Speichern
  const SP = neuesSpiel(720); neuesEreignis(SP, rr, 'lied'); neuePresse(SP, immer); antworte(SP, 'bescheiden'); spieltagSpielen(SP); neuesEreignis(SP, rr, 'grill');
  const isp = importText(exportText(SP));
  ok('Speichern: Ereignisse, Presse und Zeitung überstehen Export und Import', isp.ok && JSON.stringify(isp.stand.medien) === JSON.stringify(SP.medien), isp.grund);
  const C1 = kopie(SP); C1.medien.moral = 5; const C2 = kopie(SP); C2.medien.ereignis.id = 'gibtsnicht'; const C3 = kopie(SP); C3.medien.zeitung.push({ saison: 2027, spieltag: 1, titel: 'x'.repeat(300) }); const C4 = kopie(SP); C4.medien.gesehen = ['lied', 'quatsch'];
  ok('Speichern: manipulierte Medien werden abgelehnt', [C1, C2, C3, C4].every(x => !importText(exportText(x)).ok));
  const A6 = kopie(SP); delete A6.medien; const i6m = importText(exportText(A6));
  ok('Speichern: Spielstand aus Meilenstein 6 bekommt leere Medien', i6m.ok && i6m.stand.medien.ereignis === null && i6m.stand.medien.zeitung.length === 0);
  });


  // ---------- Nachspielzeit, Verlängerung, Elfmeterschießen ----------
  const bis = (st, fertig) => { for (let i = 0; i < 200 && !fertig(); i++) naechsteMinute(st); }; // nie endlos, auch wenn eine Regel kaputt ist
  teil(7, () => {
  const N = neuesSpiel(901); starteSpieltag(N);
  bis(N, () => N.lauf.minute >= 45);
  const nach1 = N.lauf.spiele.map(x => x.nach[0]);
  ok('Nachspielzeit: nach der 45. Minute hat jede Partie 1 bis 5 Minuten, angezeigt wird die längste', nach1.every(n => n >= 1 && n <= 5) && N.lauf.nach[0] === Math.max(...nach1));
  ok('Nachspielzeit (Gegenprobe): bei 45+0 ist noch keine Halbzeit, keine Ansprache möglich', N.lauf.plus === 0 && !istHalbzeit(N.lauf) && halbzeitAnsprache(N, 'lobend') === null);
  naechsteMinute(N);
  ok('Nachspielzeit: es geht mit 45+1 weiter', N.lauf.minute === 45 && N.lauf.plus === 1 && minutenText(N.lauf) === '45+1');
  bis(N, () => istHalbzeit(N.lauf));
  ok('Nachspielzeit: Halbzeit nach 45+Nachspielzeit, danach Minute 46', N.lauf.plus === N.lauf.nach[0] && halbzeitAnsprache(N, 'lobend') !== null && (naechsteMinute(N), N.lauf.minute === 46 && N.lauf.plus === 0));
  bis(N, () => N.lauf.minute >= 90);
  ok('Nachspielzeit: zweite Halbzeit 2 bis 8 Minuten, Spiel erst danach vorbei', N.lauf.spiele.every(x => x.nach[1] >= 2 && x.nach[1] <= 8) && !laufVorbei(N));
  const mem = speicherAttrappe(); naechsteMinute(N); speichern(N, 1, mem); const N2 = laden(1, mem);
  ok('Nachspielzeit: Speichern mitten in der Nachspielzeit', N2?.lauf?.plus === 1 && N2.lauf.minute === 90 && JSON.stringify(N2.lauf.nach) === JSON.stringify(N.lauf.nach));
  bis(N, () => laufVorbei(N)); bis(N2, () => laufVorbei(N2));
  ok('Nachspielzeit: nach dem Laden gleiches Ergebnis', JSON.stringify(N.lauf.spiele.map(x => x.tore)) === JSON.stringify(N2.lauf.spiele.map(x => x.tore)) && N.lauf.plus === N.lauf.nach[1]);
  const N3 = kopie(N2); N3.lauf.plus = 99; const N4 = kopie(N2); N4.lauf.spiele[0].nach = [1];
  ok('Nachspielzeit: manipulierte Nachspielzeit wird beim Laden verworfen', !importText(exportText(N3)).stand?.lauf && !importText(exportText(N4)).stand?.lauf);
  // Alter Spielstand mitten im Spiel (ohne Nachspielzeit) läuft weiter
  const A = neuesSpiel(902); starteSpieltag(A); for (let i = 0; i < 50; i++) naechsteMinute(A);
  const A1 = kopie(A); delete A1.lauf.plus; delete A1.lauf.nach; A1.lauf.minute = 50; for (const x of A1.lauf.spiele) { delete x.nach; x.tore_liste = x.tore_liste.filter(t => !t.plus); }
  const ia = importText(exportText(A1));
  let aOk = ia.ok && !!ia.stand.lauf; if (aOk) { bis(ia.stand, () => laufVorbei(ia.stand)); aOk = ia.stand.lauf.minute === 90 && beendeSpieltag(ia.stand) && ia.stand.spieltag === 1; }
  ok('Nachspielzeit: laufender Spieltag aus der Vorversion läuft weiter und endet', aOk);
  // Über eine ganze Saison: Tore in der Nachspielzeit kommen vor und liegen in der Nachspielzeit ihrer Partie
  const S = neuesSpiel(903); let plusTore = 0, plusOk = true, frueher = 0, berichtPlus = false, eigenPlus = 0;
  while (!saisonVorbei(S)) {
    starteSpieltag(S); bis(S, () => laufVorbei(S));
    for (const x of S.lauf.spiele) { for (const t of x.tore_liste) if (t.plus) { plusTore++; if (t.plus > x.nach[t.minute === 90 ? 1 : 0] || ![45, 90].includes(t.minute)) plusOk = false; } if (x.nach[1] < S.lauf.nach[1]) frueher++; }
    eigenPlus += meinSpiel(S).tore_liste.filter(t => t.plus).length;
    beendeSpieltag(S); S.karriere.entlassen = false;
    if (S.post.some(p => /\d\+\d\.\)/.test(p.text))) berichtPlus = true; // während der Saison prüfen, das Postfach ist begrenzt
  }
  ok('Nachspielzeit: Tore in der Nachspielzeit kommen vor und stehen als „90+x“ im Ticker', plusTore > 0 && plusOk && torMinute({ minute: 90, plus: 3 }) === '90+3', plusTore);
  ok('Nachspielzeit: Partien mit kürzerer Nachspielzeit pfeifen früher ab (kommt vor)', frueher > 0);
  ok('Nachspielzeit: Spielbericht nennt Tore mit Nachspielzeit-Minute', berichtPlus === eigenPlus > 0, { eigenPlus });
  // Pokal: Verlängerung und Elfmeterschießen
  const alleP = S.pokal.spiele.flat();
  ok('Pokal: Elfmeterschießen nur nach Verlängerung, Verlängerung kommt vor', alleP.every(x => !x.elf || x.nv) && alleP.some(x => x.nv));
  const V = neuesSpiel(904), ids = V.ligen[0], rv = zufall(9);
  let inVerl = 0, nvSpiele = 0;
  for (let i = 0; i < 60; i++) { const e = testSpiel(V, ids[i % 16], ids[(i + 3) % 16], rv); if (e.th !== e.tg) continue; nvSpiele++; const plus = verlaengerung(V, e.sp, rv); inVerl += plus[0] + plus[1]; if (!e.sp.tore_liste.every(t => t.minute <= 90 || (t.minute >= 91 && t.minute <= 120))) inVerl = -999; }
  ok('Pokal: Verlängerung spielt die Minuten 91 bis 120, manchmal fällt dort ein Tor', nvSpiele > 3 && inVerl > 0, { nvSpiele, inVerl });
  const P = neuesSpiel(905); P.eigen = P.ligen[0][0]; let titelOk = true, gesehen = 0, inNV = 0, imElf = 0;
  for (let i = 0; i < 40; i++) { neuerPokal(P); P.post = []; pokalRunde(P, zufall(100 + i)); for (const x of P.pokal.spiele[0]) { if (x.nv && !x.elf) inNV++; if (x.elf) imElf++; } const sp = P.pokal.spiele[0].find(x => x.heim === P.eigen || x.gast === P.eigen); if (sp?.nv) { gesehen++; const b = P.post.find(p => p.titel.startsWith('Pokal:')); if (!b || !b.titel.endsWith(sp.elf ? ' i. E.' : ' n. V.') || !b.text.includes('nach Verlängerung') || b.titel.length > 28) titelOk = false; } }
  ok('Pokal: Brief nennt Verlängerung und Elfmeterschießen (Titel „n. V.“ / „i. E.“)', gesehen > 0 && titelOk, gesehen);
  ok('Pokal: manche Spiele entscheidet die Verlängerung, andere das Elfmeterschießen', inNV > 0 && imElf > 0, { inNV, imElf });
  const IP = importText(exportText(S));
  ok('Speichern: Pokal mit Verlängerung übersteht Export und Import', IP.ok && JSON.stringify(IP.stand.pokal) === JSON.stringify(S.pokal));
  });
  nurNode && teil(8, () => { // nur in Node: Ausgleichsfaktor passt zur tatsächlichen Nachspielzeit
  const Z = neuesSpiel(906); let summe = 0, n = 0;
  for (let i = 0; i < 2; i++) { while (!saisonVorbei(Z)) { starteSpieltag(Z); bis(Z, () => laufVorbei(Z)); for (const x of Z.lauf.spiele) { summe += x.nach[0] + x.nach[1]; n++; } beendeSpieltag(Z); Z.karriere.entlassen = false; } naechsteSaison(Z); }
  ok('Balance: durchschnittliche Nachspielzeit passt zum Ausgleich in daten.js (± 0,5 Minuten)', Math.abs(summe / n - WERTE.nachspielzeit.schnitt) < 0.5 && MINUTEN_FAKTOR < 1, (summe / n).toFixed(2));
  });
  // ---------- Rekorde, Erfolge, Spielerakte ----------
  teil(9, () => {
  const R = neuesSpiel(801), rk = rekorde(R), gegner = R.ligen[0].find(id => id !== R.eigen);
  ok('Rekorde: neues Spiel startet leer', rk.bilanz.sp === 0 && Object.values(rk.liste).every(x => x === null) && erfolgeAnzahl(R) === 0);
  const postVorher = R.post.length;
  rekordeSpiel(R, { gegner, ich: 6, du: 0, wett: 'Liga', zuschauer: 500 });
  ok('Rekorde: 6:0 ist höchster Sieg und Zuschauerrekord', rk.liste.sieg?.info.startsWith('6:0') && rk.liste.zuschauer?.wert === 500 && rk.liste.niederlage === null);
  ok('Erfolge: 6:0 bringt Erster Dreier, Die Null steht, Schützenfest (je ein Brief)', ['erster_sieg', 'zu_null', 'schuetzenfest'].every(id => rk.erfolge[id] === R.saison) && R.post.length === postVorher + 3 && R.post[0].titel === 'Erfolg: Schützenfest');
  rekordeSpiel(R, { gegner, ich: 3, du: 0, wett: 'Pokal' });
  ok('Rekorde: kleinerer Sieg ersetzt den Rekord nicht, Erfolg kommt nur einmal', rk.liste.sieg.info.startsWith('6:0') && R.post.length === postVorher + 3);
  for (let i = 0; i < 3; i++) rekordeSpiel(R, { gegner, ich: 2, du: 1, wett: 'Liga' });
  ok('Erfolge: 5 Siege in Folge = Siegesserie, Serie steht im Rekord', rk.erfolge.serie === R.saison && rk.liste.siegserie.wert === 5);
  rekordeSpiel(R, { gegner, ich: 1, du: 4, wett: 'Liga' });
  ok('Rekorde: Niederlage beendet beide Serien und wird höchste Niederlage', rk.serie.s === 0 && rk.serie.ug === 0 && rk.liste.niederlage.info.startsWith('1:4') && rk.liste.siegserie.wert === 5);
  ok('Rekorde: Bilanz zählt Liga und Pokal', rk.bilanz.sp === 6 && rk.bilanz.s === 5 && rk.bilanz.n === 1 && rk.bilanz.tf === 6 + 3 + 6 + 1 && trainerBilanz(R).sp === 6);
  const fremderS = R.vereine[gegner].kader[0];
  rekordeTransfer(R, fremderS, gegner, R.eigen, 12000); rekordeTransfer(R, fremderS, gegner, R.eigen, 8000); rekordeTransfer(R, fremderS, R.eigen, '', 0);
  ok('Rekorde: teuerster Einkauf bleibt der höchste, ablösefreie Wechsel zählen nicht', rk.liste.kauf?.wert === 12000 && rk.liste.verkauf === null);
  // Gegenprobe: Ein Unentschieden ist kein Sieg und kein Zu-Null ohne 0 Gegentore
  const G = neuesSpiel(802); rekordeSpiel(G, { gegner, ich: 1, du: 1, wett: 'Liga' });
  ok('Erfolge (Gegenprobe): 1:1 bringt keinen Erfolg und keinen Siegrekord', erfolgeAnzahl(G) === 0 && rekorde(G).liste.sieg === null && rekorde(G).serie.ug === 1);
  // Echte Saison: Bestenliste und Akte
  const S = neuesSpiel(803); while (!saisonVorbei(S)) { spieltagSpielen(S); S.karriere.entlassen = false; }
  const ichS = eigenerVerein(S), statVorher = JSON.parse(JSON.stringify(S.statistik)), stVorher = Object.fromEntries(Object.values(S.vereine).flatMap(v => v.kader.map(p => [p.id, Math.round(staerke(p) * 10)])));
  const beste = bestenliste(S, 'spiele', 1)[0];
  ok('Bestenliste: Einsätze und Tore für den eigenen Verein, kommt in der Saison vor', beste && beste.spiele >= 10 && beste.spiele === statVorher[beste.id]?.[0] && rekorde(S).bilanz.sp >= S.plan.length);
  const spielerMitTor = bestenliste(S, 'tore', 50);
  ok('Bestenliste: Tore stimmen mit der Saisonstatistik überein', spielerMitTor.length > 0 && spielerMitTor.every(z => z.tore === statVorher[z.id]?.[1]));
  ok('Rekorde: Saisonrekorde für Punkte und Tore stehen nach dem letzten Spieltag', rekorde(S).liste.punkte?.wert === S.tabelle[S.eigen].pkt && rekorde(S).liste.tore?.wert === S.tabelle[S.eigen].tf);
  const alteSaison = S.saison; naechsteSaison(S);
  const alleS = Object.values(S.vereine).flatMap(v => v.kader).filter(p => stVorher[p.id] !== undefined);
  ok('Akte: jeder Spieler hat eine Zeile für die abgeschlossene Saison mit Einsätzen, Toren und Stärke', alleS.length > 300 && alleS.every(p => { const z = p.akte?.find(x => x[0] === alteSaison); return z && z[2] === (statVorher[p.id]?.[0] ?? 0) && z[3] === (statVorher[p.id]?.[1] ?? 0) && z[4] === stVorher[p.id]; }));
  const pz = akteZeilen(S, ichS.kader[0], S.eigen);
  ok('Akte: laufende Saison oben, danach die alten Saisons', pz[0].laeuft && pz[0].saison === S.saison && pz[1].saison === alteSaison && !pz[1].laeuft);
  const lang = { ...ichS.kader[0], akte: Array.from({ length: 25 }, (_, i) => [2000 + i, S.eigen, 1, 0, 90]) }; S.statistik = {};
  ok('Akte: höchstens ' + AKTE_MAX + ' Saisons werden behalten (Prüfung lehnt mehr ab)', !importText(exportText({ ...S, vereine: { ...S.vereine, [S.eigen]: { ...ichS, kader: [lang, ...ichS.kader.slice(1)] } } })).ok);
  // Speichern
  const ir = importText(exportText(S));
  ok('Speichern: Rekorde, Erfolge und Akte überstehen Export und Import', ir.ok && JSON.stringify(ir.stand.rekorde) === JSON.stringify(S.rekorde) && JSON.stringify(eigenerVerein(ir.stand).kader[0].akte) === JSON.stringify(ichS.kader[0].akte), ir.grund);
  const K1 = kopie(S); K1.rekorde.erfolge.gibtsnicht = 2027; const K2 = kopie(S); K2.rekorde.bilanz.s += 1; const K3 = kopie(S); K3.rekorde.liste.sieg = { wert: 1, info: 'x'.repeat(300), saison: 2027, verein: S.eigen };
  const K4 = kopie(S); eigenerVerein(K4).kader[0].akte = [[2027, 'quatsch', 1, 1, 90]]; const K5 = kopie(S); eigenerVerein(K5).kader[0].akte = [[2027, S.eigen, -1, 0, 90]];
  ok('Speichern: manipulierte Rekorde und Akten werden abgelehnt', [K1, K2, K3, K4, K5].every(x => !importText(exportText(x)).ok));
  const A7 = kopie(S); delete A7.rekorde; for (const v of Object.values(A7.vereine)) for (const p of v.kader) delete p.akte; const i7 = importText(exportText(A7));
  ok('Speichern: Spielstand aus Meilenstein 7 bekommt Rekorde (Saisonpunkte aus der Chronik nachgetragen)', i7.ok && rekorde(i7.stand).bilanz.sp === 0 && rekorde(i7.stand).liste.punkte?.wert === S.chronik.at(-1).pkt);
  ok('Erfolge: jeder Name passt in einen Brief-Titel (höchstens 20 Zeichen), jeder Text in eine Zeile (höchstens 30)', ERFOLGE.every(e => e.name.length <= 20 && e.text.length <= 30) && new Set(ERFOLGE.map(e => e.id)).size === ERFOLGE.length);
  });
  nurNode && teil(10, () => { // nur in Node: ganze Saisons mit und ohne Buchführung vergleichen
  const lauf = an => {
    BUCHFUEHRUNG.an = an; BELOHNUNG.an = false; // Belohnungen wirken absichtlich, deshalb hier aus
    try {
      const B = neuesSpiel(804);
      for (let sa = 0; sa < 2; sa++) { while (!saisonVorbei(B)) { if (medien(B).ereignis) entscheide(B, 0); if (medien(B).presse) antworte(B, 'bescheiden'); spieltagSpielen(B); } naechsteSaison(B); }
      return JSON.stringify({ t: B.tabelle, k: B.kasse, z: B.zufall, l: B.ligen, c: B.chronik, ka: B.karriere, ve: B.verein, sp: Object.values(B.vereine).map(v => v.kader.map(p => [p.id, p.werte, p.alter, p.vertrag, p.frische, p.marktwert])) });
    } finally { BUCHFUEHRUNG.an = true; BELOHNUNG.an = true; }
  };
  ok('Balance: Rekorde, Erfolge und Akte verändern ohne Belohnungen das Spiel nicht (2 Saisons mit und ohne Buchführung gleich)', lauf(true) === lauf(false));
  });
  // ---------- Meilenstein 7 ----------
  nurNode && teil(11, () => { // nur in Node (dauert einige Sekunden, im Browser-Selbsttest zu lang)
  // Langzeit: Die Computer-Vereine bleiben über viele Jahre auf ihrem Niveau (früher +0,15 Stärke je Saison)
  const abw = s => { const ids = Object.keys(s.vereine).filter(id => id !== s.eigen); return ids.reduce((a, id) => a + schnittStaerke(s.vereine[id]) - basisStaerke(s, id), 0) / ids.length; };
  const verlauf = [];
  for (const seed of [701, 702]) {
    const L = neuesSpiel(seed), w = [];
    for (let sa = 0; sa < 7; sa++) { while (!saisonVorbei(L)) { spieltagSpielen(L); L.karriere.entlassen = false; } if (sa === 1 || sa === 6) w.push(abw(L)); naechsteSaison(L); }
    verlauf.push(w[1] - w[0]);
  }
  const mittel = (verlauf[0] + verlauf[1]) / 2;
  ok('Langzeit: Stärke der Computer-Vereine bleibt über 5 Saisons stabil (Anstieg unter 0,5)', Math.abs(mittel) < 0.5, mittel.toFixed(2));
  });

  // ---------- Pokal als eigener Termin, live mit Verlängerung; Taktik im Spiel ----------
  teil(12, () => {
  const zweiTage = seed => { const s = neuesSpiel(seed); for (let i = 0; i < pokalTage(s)[0]; i++) { starteSpieltag(s); beendeSpieltag(s); } return s; };
  const PA = zweiTage(951);
  ok('Pokal-Termin: zum ersten Termin steht die 1. Runde an und wird nicht mit dem Ligaspiel zusammen gespielt', imPokal(PA) && pokalFaellig(PA) && PA.pokal.runde === 0 && PA.pokal.spiele.length === 0);
  const PS = kopie(PA); starteSpieltag(PS);
  ok('Pokal-Termin: wer die Runde überspringt, bekommt sie vor dem nächsten Ligaspiel im Hintergrund gespielt', PS.pokal.runde === 1 && !pokalFaellig(PS) && !istPokal(PS.lauf));
  const PR2 = neuesSpiel(951); PR2.pokal.dabei = PR2.pokal.dabei.filter(id => id !== PR2.eigen).concat(PR2.ligen[1].find(id => !PR2.pokal.dabei.includes(id)) ?? 'x').filter(id => id !== 'x'); for (let i = 0; i < pokalTage(PR2)[0]; i++) { starteSpieltag(PR2); beendeSpieltag(PR2); }
  ok('Pokal-Termin: ohne uns läuft die Runde direkt im Hintergrund', !imPokal(PR2) && PR2.pokal.runde === 1 && !pokalFaellig(PR2));
  // Live-Pokal: alle Partien der Runde, eigene dabei
  const PL = kopie(PA); const l = startePokal(PL);
  ok('Pokal live: Konferenz mit allen 16 Partien der 1. Runde, unsere ist dabei', istPokal(l) && l.spiele.length === 16 && !!meinSpiel(PL) && l.runde === 0);
  ok('Pokal live (Gegenprobe): kein zweiter Pokalabend und kein Ligaspiel, solange er läuft', startePokal(PL) === l && starteSpieltag(PL) === l);
  // Verlängerung: Seeds suchen, bis nach 90 Minuten Partien unentschieden sind
  let gesehen = null;
  for (let seed = 1; seed < 40 && !gesehen; seed++) {
    const X = kopie(PA); X.zufall = seed * 7919; startePokal(X);
    bis(X, () => laufVorbei(X) || verlaengerungSteht(X.lauf));
    if (verlaengerungSteht(X.lauf)) gesehen = X;
  }
  ok('Pokal live: nach 90 Minuten plus Nachspielzeit steht bei Gleichstand die Verlängerung an', !!gesehen && !laufVorbei(gesehen) && gesehen.lauf.minute === 90);
  if (gesehen) {
    const X = gesehen, unent = X.lauf.spiele.filter(x => x.tore[0] === x.tore[1]), entsch = X.lauf.spiele.filter(x => x.tore[0] !== x.tore[1]);
    naechsteMinute(X);
    ok('Pokal live: nur unentschiedene Partien gehen in die Verlängerung (91. Minute)', X.lauf.minute === 91 && X.lauf.verl === 1 && unent.every(x => x.nv && spielLaeuft(X.lauf, x)) && entsch.every(x => !x.nv && !spielLaeuft(X.lauf, x) && spielAus(X.lauf, x)));
    ok('Pokal live: in der Verlängerung gibt es einen zusätzlichen Wechsel', maxWechselJetzt(X.lauf) === WERTE.maxWechsel + 1 && maxWechselJetzt({}) === WERTE.maxWechsel);
    const mem = speicherAttrappe(); speichern(X, 2, mem); const X2 = laden(2, mem);
    ok('Speichern: Pokalabend mitten in der Verlängerung übersteht Laden', X2?.lauf?.art === 'pokal' && X2.lauf.minute === 91 && X2.lauf.spiele.filter(x => x.nv).length === unent.length);
    const X3 = kopie(X); X3.lauf.minute = 130; const X4 = kopie(X); X4.lauf.runde = 3;
    ok('Speichern: manipulierter Pokalabend wird verworfen', !importText(exportText(X3)).stand?.lauf && !importText(exportText(X4)).stand?.lauf);
    bis(X, () => laufVorbei(X));
    ok('Pokal live: die Verlängerung endet nach der 120. Minute', laufVorbei(X) && X.lauf.minute === 120);
    const frischeVorher = Object.fromEntries(eigenerVerein(X).kader.map(s => [s.id, s.frische])), postVorher = X.post.length, runde = X.pokal.runde;
    const kartenVorher = JSON.stringify(Object.values(X.vereine).map(v => v.kader.map(s => [s.sperre, s.gelb])));
    const karten = X.lauf.spiele.reduce((a, x) => a + x.stat[0].gelb + x.stat[1].gelb + x.stat[0].rot + x.stat[1].rot, 0);
    const meineSe = meineSeite(X), gespielt = Object.entries(meineSe.einsatz).filter(([, e]) => e[1] > e[0]).map(([id]) => Number(id));
    const e = beendePokal(X);
    ok('Pokal live: Auswertung nach dem Abpfiff (Runde weiter, Brief, Spielstand ohne laufenden Abend)', !X.lauf && X.pokal.runde === runde + 1 && X.post.length > postVorher && X.post.some(p => p.titel.startsWith('Pokal: ')) && typeof e.gewonnen === 'boolean');
    ok('Pokal live: unentschieden nach 120 Minuten entscheidet das Elfmeterschießen', X.pokal.spiele[runde].every(x => (x.th === x.tg) === !!x.elf && (!x.elf || x.nv)));
    ok('Pokal: Einsatz im Pokal kostet Frische (englische Woche)', gespielt.length >= 11 && gespielt.every(id => { const s = spielerVon(eigenerVerein(X), id); return s.frische < frischeVorher[id] || s.frische === WERTE.frischeMin; }));
    ok('Pokal: Karten aus dem Pokal führen nicht zu Ligasperren', karten > 0 && JSON.stringify(Object.values(X.vereine).map(v => v.kader.map(s => [s.sperre, s.gelb]))) === kartenVorher, karten);
  }
  // Elfmeterschießen
  let vorzeitig = 0, sudden = 0, regelOk = true;
  for (let i = 0; i < 400; i++) {
    const e = elfmeterSchiessen(zufall(5000 + i)), n = e.folge.length;
    if (e.tore[0] === e.tore[1]) regelOk = false;
    const t = [0, 0]; e.folge.forEach(([s, d]) => { if (d) t[s]++; }); if (t[0] !== e.tore[0] || t[1] !== e.tore[1]) regelOk = false;
    if (n < 10) vorzeitig++; if (n > 10) sudden++;
    if (n > 10 && n % 2) regelOk = false;
  }
  ok('Elfmeterschießen: immer ein Sieger, manchmal vorzeitig entschieden, manchmal Sudden Death', regelOk && vorzeitig > 20 && sudden > 20, { vorzeitig, sudden });
  // Positionen tauschen und umstellen
  const TA = neuesSpiel(961); starteSpieltag(TA); const se = meineSeite(TA), a = se.auf[9], b = se.auf[5];
  ok('Aufstellung live: zwei Spieler tauschen ihre Plätze', tauschePlaetze(TA, se, 9, 5) && se.auf[9] === b && se.auf[5] === a);
  ok('Aufstellung live (Gegenprobe): ungültige Plätze werden abgelehnt', !tauschePlaetze(TA, se, 3, 3) && !tauschePlaetze(TA, se, 0, 11));
  const elf = new Set(se.auf), alt = se.formation, neu = Object.keys(FORMATIONEN).find(f => f !== alt);
  ok('Aufstellung live: Umstellen behält dieselben elf Spieler, der Torwart bleibt im Tor', stelleUm(TA, se, neu) && se.formation === neu && se.auf.every(id => elf.has(id)) && new Set(se.auf).size === 11 && spielerVon(eigenerVerein(TA), se.auf[0]).pos === 'TW');
  se.auf[3] = null; se.gesperrt = [3];
  ok('Aufstellung live: nach Rot lässt sich die Lücke auf eine andere Position schieben', tauschePlaetze(TA, se, 3, 10) && se.auf[3] && !se.auf[10] && se.gesperrt.includes(10) && !se.gesperrt.includes(3));
  // Pressing und Härte: Wirkung über viele Minuten (gleicher Zufall, nur die Einstellung ändert sich)
  const messe = (press, hart) => {
    let kond = 0, gelb = 0, tore = 0;
    for (let i = 0; i < 160; i++) {
      const Q = neuesSpiel(970); starteSpieltag(Q); Q.lauf.zufall = 1000 + i; const m = meineSeite(Q); setzePressing(m, press); setzeHaerte(m, hart);
      bis(Q, () => laufVorbei(Q)); const sp = meinSpiel(Q), ich = sp.heim === Q.eigen ? 0 : 1;
      kond += Object.values(m.kond).reduce((x, y) => x + y, 0) / Object.values(m.kond).length; gelb += sp.stat[ich].gelb + sp.stat[ich].rot; tore += sp.tore[ich];
    }
    return { kond, gelb, tore };
  };
  const nn = messe('normal', 'normal'), hoch = messe('hoch', 'normal'), tief = messe('tief', 'normal'), hart = messe('normal', 'hart'), fair = messe('normal', 'fair');
  ok('Taktik: hohes Pressing bringt mehr Tore, kostet aber mehr Kondition als tiefes', hoch.tore > tief.tore && hoch.kond < nn.kond && nn.kond < tief.kond, { hoch, nn, tief });
  ok('Taktik: harte Gangart bringt mehr Karten als normale, faire weniger', hart.gelb > nn.gelb && nn.gelb > fair.gelb, { hart: hart.gelb, nn: nn.gelb, fair: fair.gelb });
  ok('Taktik (Gegenprobe): ungültige Werte ändern nichts', setzePressing(meineSeite(TA), 'turbo') === (meineSeite(TA).pressing ?? 'normal') && setzeHaerte(meineSeite(TA), 'brutal') === (meineSeite(TA).haerte ?? 'normal'));
  // Gegner reagiert: wer ab der 75. hinten liegt, stürmt mit hohem Pressing; unsere Einstellung fasst der Computer nie an
  let faelle = 0, reagiert = 0, unsereFest = true;
  for (let i = 0; i < 60; i++) {
    const G = neuesSpiel(980); starteSpieltag(G); G.lauf.zufall = 2000 + i; const m = meineSeite(G); setzeLaufTaktik(m, 'def');
    bis(G, () => G.lauf.minute >= 76);
    for (const sp of G.lauf.spiele) for (const k of [0, 1]) { const x = sp.seiten[k]; if (x.id === G.eigen) { if (x.taktik !== 'def' || (x.pressing ?? 'normal') !== 'normal') unsereFest = false; continue; } if (sp.tore[k] < sp.tore[1 - k]) { faelle++; if (x.taktik === 'off' && x.pressing === 'hoch') reagiert++; } }
  }
  ok('Gegner reagiert: Computer-Trainer stürmt bei Rückstand in der Schlussphase, unsere Taktik bleibt unberührt', faelle > 20 && reagiert / faelle > 0.8 && unsereFest, { faelle, reagiert });
  // Realismus: Tore und Heimsiege je Spiel bleiben im echten Rahmen
  let tg = 0, hs = 0, re = 0, n = 0; const RS = neuesSpiel(990);
  for (const liga of RS.ligen.slice(0, 2)) for (let i = 0; i < 300; i++) { const h = liga[i % 16], g = liga[(i * 3 + 1 + Math.floor(i / 16)) % 16]; if (h === g) continue; const e = testSpiel(RS, h, g, zufall(7000 + i)); n++; tg += e.th + e.tg; hs += e.th > e.tg; re += e.th === e.tg; }
  ok('Realismus: im Schnitt 2,5 bis 3,6 Tore je Spiel, 38 bis 50 % Heimsiege, 18 bis 30 % Remis', n > 400 && tg / n > 2.5 && tg / n < 3.6 && hs / n > 0.38 && hs / n < 0.5 && re / n > 0.18 && re / n < 0.3, { n, tore: (tg / n).toFixed(2), heim: (hs / n).toFixed(2), remis: (re / n).toFixed(2) });
  });

  // ---------- Einzeltraining, Wochenbericht, Jugend (Pate, Sichtung, A-Jugend), Vorstand ----------
  teil(13, () => {
  // Einzeltraining: Fokus-Wert wächst schneller als beim gleichen Spieler ohne Einzeltraining
  let mehr = 0, faelle = 0;
  for (const seed of [1101, 1102, 1103, 1104]) {
    const A = neuesSpiel(seed), B = neuesSpiel(seed), sa = [...eigenerVerein(A).kader].sort((x, y) => x.alter - y.alter)[0], sb = spielerVon(eigenerVerein(B), sa.id);
    const k = einzelWerte(sa).find(w => sa.werte[w] < 15) ?? einzelWerte(sa)[0];
    setzeEinzel(A, sa.id, k);
    const vorA = sa.werte[k] + (sa.fort?.[k] ?? 0), vorB = sb.werte[k] + (sb.fort?.[k] ?? 0);
    for (let w = 0; w < 14; w++) { trainingsWoche(A, zufall(500 + w), null, { ohneRisiko: true }); trainingsWoche(B, zufall(500 + w), null, { ohneRisiko: true }); }
    faelle++; if (sa.werte[k] + (sa.fort?.[k] ?? 0) - vorA > sb.werte[k] + (sb.fort?.[k] ?? 0) - vorB) mehr++;
  }
  ok('Einzeltraining: der gewählte Wert wächst schneller als ohne Einzeltraining', faelle === 4 && mehr === 4, { mehr });
  const E = neuesSpiel(1110), ek = eigenerVerein(E).kader;
  const g = ek.slice(0, 4).map(x => setzeEinzel(E, x.id, einzelWerte(x)[0]).ok);
  ok('Einzeltraining: höchstens 3 Spieler, nur Werte der Position', g.join() === 'true,true,true,false' && !setzeEinzel(E, ek[5].id, ek[5].pos === 'TW' ? 'tmp' : 'tor').ok && einzel(E).length === 3);
  entferneEinzel(E, ek[0].id); eigenerVerein(E).kader = eigenerVerein(E).kader.filter(x => x.id !== ek[1].id);
  ok('Einzeltraining: Herausnehmen und Abgänge räumen die Liste auf', einzel(E).length === 1 && einzel(E)[0].id === ek[2].id);
  // Wochenbericht
  const W = neuesSpiel(1122); let berichte = 0, merker = 0;
  for (let i = 0; i < 30; i++) { W.post = []; spieltagSpielen(W); karriere(W).entlassen = false; const b = W.post.find(p => p.titel.startsWith('Training:')); if (b) { berichte++; if (W.letzteFortschritte.length && W.letzteFortschritte.every(([id]) => b.text.includes(spielerVon(eigenerVerein(W), id)?.name ?? '?'))) merker++; } }
  ok('Training: Wochenbericht nennt, wer besser wurde (Merker für ▲ passt dazu)', berichte >= 2 && merker === berichte, { berichte, merker });

  // Pate: Talent mit Pate (gleiche Position) lernt schneller als ohne
  let pm = 0, pf = 0;
  for (const seed of [1130, 1131, 1132]) {
    const A = neuesSpiel(seed), B = neuesSpiel(seed), ta = jugend(A).spieler[0];
    const m = mentorKandidaten(A, ta)[0];
    if (!ta || !m) continue;
    pf++; const r1 = setzeMentor(A, ta.id, m.id);
    const tb = jugend(B).spieler.find(x => x.id === ta.id), vor = staerke(ta); ta.talent = tb.talent = 5;
    for (let w = 0; w < 30; w++) { jugendWoche(A, zufall(800 + w)); jugendWoche(B, zufall(800 + w)); }
    if (r1.ok && staerke(ta) - vor > staerke(tb) - vor) pm++;
  }
  ok('Jugend: ein Pate lässt das Talent schneller lernen', pf >= 2 && pm === pf, { pm, pf });
  const M = neuesSpiel(1140), mj = jugend(M).spieler, jungP = eigenerVerein(M).kader.find(x => x.alter < TRAINING.mentorAb);
  ok('Jugend: Pate muss alt genug sein', !jungP || !setzeMentor(M, mj[0].id, jungP.id).ok);
  const alte = eigenerVerein(M).kader.filter(x => x.alter >= TRAINING.mentorAb);
  if (mj.length >= 2 && alte.length >= 1) { setzeMentor(M, mj[0].id, alte[0].id); ok('Jugend: ein Pate betreut nur ein Talent', !setzeMentor(M, mj[1].id, alte[0].id).ok); }
  const hz = mj[0]; hochziehen(M, hz.id);
  ok('Jugend: wer zu den Profis geht, hat keinen Paten mehr', hz.mentor === undefined);

  // Sichtungstag
  const SI = neuesSpiel(1150); jugend(SI).spieler = jugend(SI).spieler.slice(0, 2); SI.kasse = 50000;
  const k0 = SI.kasse, si = sichtung(SI, zufall(1));
  ok('Sichtungstag: kostet Geld und bringt 3 Kandidaten', si.ok && si.kandidaten.length === TRAINING.sichtungKandidaten && SI.kasse === k0 - sichtungsKosten(SI));
  ok('Sichtungstag: nur einmal je Saison', !sichtungMoeglich(SI).ok && !sichtung(SI, zufall(2)).ok);
  const geladen = importText(exportText(SI));
  ok('Sichtungstag: Kandidaten überstehen Speichern und Laden', geladen.ok && geladen.stand.jugend.sichtung.kandidaten.length === 3);
  const wk = waehleKandidat(SI, si.kandidaten[1].id);
  ok('Sichtungstag: ein Kandidat kommt in die Jugend, die anderen gehen', wk.ok && jugend(SI).spieler.length === 3 && jugend(SI).sichtung.kandidaten.length === 0 && !waehleKandidat(SI, si.kandidaten[0].id).ok);
  const ARM = neuesSpiel(1151); ARM.kasse = 10;
  ok('Sichtungstag (Gegenprobe): ohne Geld nicht möglich', !sichtung(ARM, zufall(3)).ok && ARM.kasse === 10);

  // A-Jugend
  const AJ = neuesSpiel(1160);
  while (jugend(AJ).spieler.length < TRAINING.jugendSpielMin) { AJ.kasse += 1e5; jugend(AJ).sichtung = null; sichtung(AJ, zufall(jugend(AJ).spieler.length)); waehleKandidat(AJ, jugend(AJ).sichtung.kandidaten[0].id); }
  for (let i = 0; i < 4; i++) spieltagSpielen(AJ);
  const aj = jugend(AJ);
  ok('A-Jugend: jede Woche ein Spiel mit Ergebnis und Bilanz', aj.spiele.length === 4 && aj.bilanz.reduce((a, b) => a + b, 0) === 4 && aj.spiele.every(x => x.gegner.endsWith('U19')));
  const AK = neuesSpiel(1161); jugend(AK).spieler = jugend(AK).spieler.slice(0, TRAINING.jugendSpielMin - 1);
  ok('A-Jugend (Gegenprobe): mit zu wenigen Talenten kein Spiel', jugendSpiel(AK, zufall(1)) === null);

  // Vorstand: Saisonziel
  const VZ = neuesSpiel(1170), basis = VZ.ziel, kz = VZ.kasse;
  ok('Vorstand: Saisonziel vor Spieltag 1 verhandelbar, „ehrgeizig“ zwei Plätze besser', zielWaehlbar(VZ) && zielFuer(VZ, 'ehrgeizig') === Math.max(1, basis - 2) && zielFuer(VZ, 'vorsichtig') === Math.min(16, basis + 2));
  waehleZiel(VZ, 'ehrgeizig');
  ok('Vorstand: ehrgeiziges Ziel bringt sofort Geld, zweite Wahl nicht möglich', VZ.ziel === Math.max(1, basis - 2) && VZ.kasse === kz + zielGeld(0, 'ehrgeizig', 'zuschuss') && !waehleZiel(VZ, 'vorsichtig').ok && zielArt(VZ) === 'ehrgeizig');
  const VS = neuesSpiel(1171); spieltagSpielen(VS);
  ok('Vorstand (Gegenprobe): nach Spieltag 1 kein neues Ziel', !zielWaehlbar(VS) && !waehleZiel(VS, 'ehrgeizig').ok);
  const ende = art => { const X = neuesSpiel(1172); if (art) waehleZiel(X, art); karriere(X).vertrauen = 50; const k = X.kasse; karriereSaisonende(X, { platz: X.ziel, ziel: X.ziel, bewegung: '', pokalSieg: false }); return [karriere(X).vertrauen, X.kasse - k]; };
  const [vV, gV] = ende('vorsichtig'), [vN] = ende(''), [vE, gE] = ende('ehrgeizig');
  ok('Vorstand: geschafftes Ziel bringt je nach Wahl mehr oder weniger Vertrauen, ehrgeizig mit Prämie', vV < vN && vN < vE && gV === 0 && gE === zielGeld(0, 'ehrgeizig', 'praemie'), { vV, vN, vE, gE });

  // Vorstand: Wünsche
  const wunschTest = (art, spiel, vorbereiten) => {
    const X = neuesSpiel(1180); spieltagSpielen(X); spieltagSpielen(X); karriere(X).wunsch = null; karriere(X).vertrauen = 50;
    neuerWunsch(X, art); vorbereiten?.(X); const k = X.kasse; X.spieltag++;
    const f = vorstandSpieltag(X, spiel(X));
    return { f, v: karriere(X).vertrauen, geld: X.kasse - k };
  };
  const hs = wunschTest('heimsieg', () => ({ ergebnis: 'sieg', heim: true, tore: 2, minuten: {} })), hn = wunschTest('heimsieg', () => ({ ergebnis: 'niederlage', heim: true, tore: 0, minuten: {} }));
  ok('Wunsch Heimsieg: Sieg bringt Geld und Vertrauen, Niederlage kostet Vertrauen', hs.f === 'erfuellt' && hs.v === 55 && hs.geld === vorstandGeld(0, 'wunschGeld') && hn.f === 'verfehlt' && hn.v === 47 && hn.geld === 0, { hs, hn });
  ok('Wunsch Serie: eine Niederlage beendet ihn', wunschTest('serie', () => ({ ergebnis: 'niederlage', heim: false, tore: 0, minuten: {} })).f === 'verfehlt' && wunschTest('serie', () => ({ ergebnis: 'remis', heim: false, tore: 1, minuten: {} })).f !== 'erfuellt');
  ok('Wunsch Tore: vier Tore erfüllen ihn sofort', wunschTest('tore', () => ({ ergebnis: 'sieg', heim: false, tore: 4, minuten: {} })).f === 'erfuellt' && wunschTest('tore', () => ({ ergebnis: 'sieg', heim: false, tore: 3, minuten: {} })).f !== 'erfuellt');
  const jungId = X => [...eigenerVerein(X).kader].sort((a, b) => a.alter - b.alter)[0];
  ok('Wunsch Jugend: ein junger Spieler mit 45 Minuten erfüllt ihn, 20 Minuten nicht', wunschTest('jugend', X => ({ ergebnis: 'remis', heim: false, tore: 0, minuten: { [jungId(X).id]: 60 } }), X => { jungId(X).alter = 19; }).f === 'erfuellt'
    && wunschTest('jugend', X => ({ ergebnis: 'remis', heim: false, tore: 0, minuten: { [jungId(X).id]: 20 } }), X => { jungId(X).alter = 19; }).f !== 'erfuellt');
  // Über viele Saisons (nur in Node, im Browser zu langsam): Wünsche kommen vor, nie in den letzten Spieltagen, jeder offene endet spätestens an der Frist
  let neuW = 0, spaet = 0, ueberFrist = 0;
  for (const seed of typeof window === 'undefined' ? [1190, 1191, 1192] : []) {
    const X = neuesSpiel(seed);
    for (let i = 0; i < X.plan.length; i++) {
      const vor = karriere(X).wunsch; spieltagSpielen(X); karriere(X).entlassen = false;
      const w = karriere(X).wunsch;
      if (w && w !== vor) { neuW++; if (X.spieltag > X.plan.length - VORSTAND.wunschBisVorEnde) spaet++; }
      if (w && X.spieltag > w.bis) ueberFrist++;
    }
  }
  if (typeof window === 'undefined') ok('Wünsche: kommen in einer Saison vor, nie kurz vor Saisonende und nie über die Frist hinaus', neuW >= 2 && spaet === 0 && ueberFrist === 0, { neuW, spaet, ueberFrist });
  // Gezielt: dieselben Stände mitten in der Saison bekommen Wünsche, kurz vor Ende nie (Fall muss vorkommen)
  let mitte = 0, spaetW = 0;
  for (let i = 0; i < 40; i++) for (const tag of [5, 27]) {
    const X = neuesSpiel(1300 + i); X.spieltag = tag; karriere(X).wunsch = null;
    vorstandSpieltag(X, { ergebnis: 'remis', heim: false, tore: 1, minuten: {} });
    if (karriere(X).wunsch) { if (tag === 5) mitte++; else spaetW++; }
  }
  ok('Wünsche: mitten in der Saison ja, in den letzten Spieltagen nie', mitte >= 4 && spaetW === 0, { mitte, spaetW });

  // Vorstand: Anträge
  const AN = neuesSpiel(1200); karriere(AN).vertrauen = 100;
  const hoch = antragChance(AN); karriere(AN).vertrauen = 0; const tief = antragChance(AN);
  ok('Anträge: Chance hängt am Vertrauen (5 bis 95 %)', hoch === VORSTAND.antragMax && tief === VORSTAND.antragMin);
  ok('Anträge: Stadionzuschuss nur bei laufendem Ausbau', !antragMoeglich(AN, 'stadion').ok);
  let ja = 0, nein = 0, kostet = true;
  for (let i = 0; i < 40; i++) {
    const X = neuesSpiel(1210 + i); karriere(X).vertrauen = 60; const k = X.kasse;
    const e = antragStellen(X, 'zuschuss');
    if (e.ja) { ja++; if (X.kasse !== k + vorstandGeld(0, 'antragZuschuss')) kostet = false; } else { nein++; if (karriere(X).vertrauen !== 60 - VORSTAND.antragNein) kostet = false; }
    if (antragStellen(X, 'zuschuss').ok) kostet = false; // nur einmal je Saison
  }
  ok('Anträge: mal Ja, mal Nein (Chance 50 %), Geld bzw. Vertrauensverlust stimmen, nur einmal je Saison', ja > 8 && nein > 8 && kostet, { ja, nein });
  const SP = neuesSpiel(1250); SP.kasse = 1e6; bauen(SP, 'tribuene'); karriere(SP).vertrauen = 100;
  const sk = SP.kasse, se = antragStellen(SP, 'stadion');
  ok('Anträge: Stadionzuschuss zahlt die Hälfte des laufenden Ausbaus', se.ok && (!se.ja || SP.kasse - sk === se.betrag) && se.betrag > 0);
  // Speichern: Ziel, Wunsch und Anträge überstehen Export und Import; kaputter Wunsch wird abgelehnt
  const SV = neuesSpiel(1260); waehleZiel(SV, 'vorsichtig'); spieltagSpielen(SV); spieltagSpielen(SV); neuerWunsch(SV, 'kasse'); antragStellen(SV, 'zuschuss');
  const im = importText(exportText(SV)), kk = karriere(SV);
  ok('Speichern: Saisonziel, Wunsch und Anträge überstehen Export und Import', im.ok && JSON.stringify(im.stand.karriere) === JSON.stringify(kk));
  const kaputt = kopie(SV); kaputt.karriere.wunsch.art = 'zaubern';
  ok('Speichern (Gegenprobe): unbekannter Wunsch wird abgelehnt', !importText(JSON.stringify({ ...JSON.parse(exportText(SV)), stand: kaputt })).ok && WUNSCH_ARTEN.length === 5);
  });

  // ---------- Zweite Runde Ereignisse: Wagnis, Heilen, neue Bedingungen ----------
  teil(14, () => {
  const mitEreignis = (seed, id, vorher) => { const X = neuesSpiel(seed); spieltagSpielen(X); medien(X).ereignis = null; medien(X).gesehen = []; vorher?.(X); const e = neuesEreignis(X, zufall(seed), id); return { X, e }; };
  let gut = 0, schlecht = 0, gleich = true;
  for (let i = 0; i < 30; i++) {
    const { X } = mitEreignis(1400 + i, 'ritual'), Y = kopie(X);
    const a = entscheide(X, 0), b = entscheide(Y, 0);
    if (a.geklappt) gut++; else schlecht++;
    if (a.geklappt !== b.geklappt || medien(X).moral !== medien(Y).moral) gleich = false;
  }
  ok('Wagnis: mal klappt es, mal nicht, und derselbe Stand ergibt immer denselben Ausgang', gut >= 5 && schlecht >= 5 && gleich, { gut, schlecht });
  const verletze = X => { const s = eigenerVerein(X).kader[2]; s.verletzt = 4; };
  const { X: H, e: he } = mitEreignis(1450, 'heiler', verletze);
  const hs = spielerVon(eigenerVerein(H), he?.spieler);
  entscheide(H, 1);
  ok('Ereignis heilen: Extraschicht beim Physio macht die Verletzung ein Spiel kürzer', he && hs && hs.verletzt === 3, hs?.verletzt);
  ok('Ereignis-Bedingung (Gegenprobe): Wunderheiler nur, wenn jemand länger verletzt ist', mitEreignis(1451, 'heiler', X => eigenerVerein(X).kader.forEach(s => { s.verletzt = 0; })).e === null);
  ok('Ereignis-Bedingung: Elternbeschwerde nur mit Jugend', mitEreignis(1452, 'eltern', X => { jugend(X).spieler = []; }).e === null && !!mitEreignis(1452, 'eltern', X => { while (jugend(X).spieler.length < 3) { X.kasse += 1e5; jugend(X).sichtung = null; sichtung(X, zufall(jugend(X).spieler.length)); waehleKandidat(X, jugend(X).sichtung.kandidaten[0].id); } }).e);
  const T = neuesSpiel(1453); for (let i = 0; i < 4; i++) spieltagSpielen(T);
  const p = platz(T), n = ligaIds(T).length; medien(T).ereignis = null; medien(T).gesehen = [];
  ok('Ereignis-Bedingung: Bürgermeister nur oben, Krisengipfel nur unten', !!neuesEreignis(kopie(T), zufall(1), 'buergermeister') === (p <= 2) && !!neuesEreignis(kopie(T), zufall(1), 'krisengipfel') === (p >= n - 1));
  // Über eine Saison: deutlich mehr Entscheidungen als früher (Chance 45 %), keine doppelt
  let anzahl = 0, doppelt = false;
  for (const seed of [1460, 1461]) {
    const X = neuesSpiel(seed), ids = [];
    while (!saisonVorbei(X)) { const vor = medien(X).ereignis?.id; spieltagSpielen(X); karriere(X).entlassen = false; const jetzt = medien(X).ereignis?.id; if (jetzt && jetzt !== vor) { if (ids.includes(jetzt)) doppelt = true; ids.push(jetzt); } }
    anzahl += ids.length;
  }
  ok('Ereignisse: etwa 8 bis 14 je Saison, keines doppelt', anzahl >= 14 && anzahl <= 30 && !doppelt, anzahl);
  });
  // ---------- Erfolge mit Belohnung, Sonderereignisse, Sponsorbriefe, Geschenke ----------
  teil(15, () => {
  const gegnerVon = X => naechstesSpielTest(X)?.gegner ?? ligaIds(X).find(id => id !== X.eigen);
  const E1 = neuesSpiel(1500), k1 = E1.kasse, f1 = E1.verein.fans;
  rekordeSpiel(E1, { gegner: gegnerVon(E1), ich: 2, du: 1, wett: 'Liga' });
  const brief = E1.post.find(p => p.titel === 'Erfolg: Erster Dreier');
  ok('Erfolg-Belohnung: erster Sieg bringt Geld und Fans, der Brief nennt die Belohnung', E1.kasse === k1 + geldVon(E1, { umsatz: 500 }) && Math.abs(E1.verein.fans - Math.min(100, f1 + 1)) < 0.11 && !!brief && brief.text.includes('Belohnung: +'), { k: E1.kasse - k1, brief: brief?.text });
  BELOHNUNG.an = false;
  const E2 = neuesSpiel(1500), k2 = E2.kasse;
  try { rekordeSpiel(E2, { gegner: gegnerVon(E2), ich: 2, du: 1, wett: 'Liga' }); } finally { BELOHNUNG.an = true; }
  ok('Erfolg-Belohnung (Gegenprobe): mit abgeschalteter Belohnung bleibt die Kasse gleich', E2.kasse === k2 && rekorde(E2).erfolge.erster_sieg !== undefined);
  ok('Erfolge: jede Belohnung hat nur erlaubte Wirkungen, jedes Folgeereignis ist ein Sonderereignis', ERFOLGE.every(e => e.belohnung && Object.keys(e.belohnung).every(k => ['umsatz', 'fans', 'vertrauen', 'ruf'].includes(k)) && (!e.ereignis || EREIGNISSE.some(x => x.id === e.ereignis && x.sonder))));
  // Volles Haus → Bauangebot nach dem Spieltag
  const E3 = neuesSpiel(1501); medien(E3).ereignis = null;
  rekordeSpiel(E3, { gegner: gegnerVon(E3), ich: 0, du: 1, wett: 'Liga', zuschauer: 5000 });
  const wartet = medien(E3).warte.includes('bauangebot');
  spieltagSpielen(E3); karriere(E3).entlassen = false;
  ok('Sonderereignis: nach „Volles Haus“ kommt nach dem Spieltag das Bauangebot', wartet && medien(E3).ereignis?.id === 'bauangebot' && medien(E3).warte.length === 0, medien(E3).ereignis);
  // Zufall zieht nie ein Sonderereignis, Sponsorbriefe kommen vor
  const Z = neuesSpiel(1502); spieltagSpielen(Z); karriere(Z).entlassen = false; const gezogen = [];
  for (let i = 0; i < 400; i++) { const Y = kopie(Z); medien(Y).ereignis = null; medien(Y).gesehen = []; const e = neuesEreignis(Y, zufall(i)); if (e) gezogen.push(EREIGNISSE.find(x => x.id === e.id)); }
  ok('Sonderereignis: der Zufall zieht nie ein Sonderereignis, Sponsorbriefe kommen vor', gezogen.length > 300 && gezogen.some(e => e.sponsor) && gezogen.every(e => !e.sonder), { n: gezogen.length, sponsor: gezogen.filter(e => e.sponsor).length });
  // Sponsorbriefe: Absender ist der Hauptsponsor; ohne Hauptsponsor kein Brief
  const S1 = neuesSpiel(1503); medien(S1).ereignis = null; const name = S1.verein.sponsoren.haupt?.name;
  const es = neuesEreignis(S1, zufall(1), 'trikotdesign');
  ok('Sponsorbrief: Absender und Text nennen den Hauptsponsor', !!name && !!es && S1.post[0].von === name && S1.post[0].text.includes(name) && !S1.post[0].text.includes('{'), S1.post[0]);
  const S2 = neuesSpiel(1503); medien(S2).ereignis = null; S2.verein.sponsoren.haupt = null;
  ok('Sponsorbrief (Gegenprobe): ohne Hauptsponsor kommt kein Sponsorbrief', neuesEreignis(S2, zufall(1), 'trikotdesign') === null && neuesEreignis(S2, zufall(1), 'stadionname') === null);
  // Geschenke
  const G1 = neuesSpiel(1504); medien(G1).ereignis = null; const gk = G1.kasse, gi = G1.verein.investiert;
  neuesEreignis(G1, zufall(1), 'aufstiegsgeschenk'); entscheide(G1, 0);
  ok('Geschenk: Aufstiegsgeschenk baut eine Stufe Stehplätze gratis', G1.verein.stadion.steh === 1 && G1.kasse === gk && G1.verein.investiert === gi + bauKosten(0, 'steh'), { steh: G1.verein.stadion.steh, k: G1.kasse - gk });
  const G2 = neuesSpiel(1504); medien(G2).ereignis = null; const g2k = G2.kasse;
  neuesEreignis(G2, zufall(1), 'bauangebot'); entscheide(G2, 0);
  ok('Geschenk: Bauangebot baut die Tribüne zum halben Preis', G2.verein.stadion.tribuene === 1 && G2.kasse === g2k - rundeGeld(bauKosten(0, 'tribuene') / 2), G2.kasse - g2k);
  const G3 = neuesSpiel(1504); medien(G3).ereignis = null; G3.kasse = 1e6; bauen(G3, 'tribuene'); const g3k = G3.kasse;
  neuesEreignis(G3, zufall(1), 'bauangebot'); entscheide(G3, 0);
  ok('Geschenk: laufender Ausbau derselben Art ist sofort fertig (nicht doppelt gebaut)', G3.verein.stadion.tribuene === 1 && G3.verein.bau === null && G3.kasse === g3k - rundeGeld(bauKosten(0, 'tribuene') / 2));
  const G4 = neuesSpiel(1504); medien(G4).ereignis = null; G4.verein.stadion.flutlicht = 1; const g4i = G4.verein.investiert;
  neuesEreignis(G4, zufall(1), 'aufstiegsgeschenk'); entscheide(G4, 1);
  ok('Geschenk (Gegenprobe): schon voll ausgebaut → nichts passiert, Knopf sagt es vorher', G4.verein.stadion.flutlicht === 1 && G4.verein.investiert === g4i && wirkungText(G4, { geschenk: { id: 'flutlicht', anteil: 0 } }).includes('schon fertig'));
  // Torjäger-Ehrung nennt den eigenen besten Torschützen
  const T1 = neuesSpiel(1505); medien(T1).ereignis = null; const top = eigenerVerein(T1).kader[7]; T1.statistik = { [top.id]: [5, 11, 0] };
  ok('Sonderereignis: Torjäger-Ehrung geht an den eigenen besten Torschützen', neuesEreignis(T1, zufall(1), 'kanone')?.spieler === top.id);
  // Warteschlange: übersteht Speichern, verfällt beim Vereinswechsel, Saisonstart stellt zu
  const W1 = neuesSpiel(1506); medien(W1).warte = ['meisterfeier', 'pokalparty'];
  const iw = importText(exportText(W1)), W2 = kopie(W1); medien(W2).warte = ['platzwart'];
  ok('Speichern: bestellte Sonderereignisse überstehen Export und Import, fremde Einträge fallen weg', iw.ok && JSON.stringify(medien(iw.stand).warte) === '["meisterfeier","pokalparty"]' && importText(exportText(W2)).ok && medien(importText(exportText(W2)).stand).warte.length === 0);
  medien(W1).ereignis = null; sonderZustellen(W1);
  ok('Sonderereignis: zum Saisonstart wird das erste bestellte Ereignis zugestellt', medien(W1).ereignis?.id === 'meisterfeier' && medien(W1).warte.length === 1);
  medienNeueSaison(W1, true);
  ok('Sonderereignis: beim Vereinswechsel verfallen bestellte Ereignisse', medien(W1).warte.length === 0);
  // Presse: Pause zwischen zwei Fragen, nie dieselbe Frage zweimal hintereinander
  const P1 = neuesSpiel(1507), jedes = { zahl: () => 0, wahl: a => a[0] };
  const q1 = neuePresse(P1, jedes); medien(P1).presse = null; const q2 = neuePresse(P1, jedes);
  medien(P1).presseZuletzt -= MEDIEN.presseAbstand; const fz = medien(P1).presseFrage; const q3 = neuePresse(P1, jedes);
  ok('Presse: Pause zwischen zwei Fragen, danach eine andere Frage als zuletzt', !!q1 && q2 === null && !!q3 && medien(P1).presseFrage !== fz, { fz, f2: medien(P1).presseFrage });
  });
  // ---------- Stadion: Auslastung und Nutzen der Ausbauten ----------
  teil(16, () => {
  const A = neuesSpiel(1510); let heim = 0;
  for (let i = 0; i < 6; i++) { if (A.plan[A.spieltag].some(x => x[0] === A.eigen)) heim++; spieltagSpielen(A); karriere(A).entlassen = false; }
  const hs = A.verein.heimspiele, au = auslastung(A);
  ok('Auslastung: jedes Heimspiel wird gemerkt, nie mehr Zuschauer als Plätze', heim >= 2 && hs.length === heim && hs.every(x => x.steh <= x.kapSteh && x.sitz <= x.kapSitz && x.steh + x.sitz > 0) && au.prozent > 0 && au.prozent <= 100, { heim, n: hs.length, au });
  const ia = importText(exportText(A)), A2 = kopie(A); A2.verein.heimspiele[0].steh = A2.verein.heimspiele[0].kapSteh + 1;
  ok('Speichern: Auslastung übersteht Export und Import, manipulierte Zahlen werden abgelehnt', ia.ok && JSON.stringify(ia.stand.verein.heimspiele) === JSON.stringify(hs) && !importText(exportText(A2)).ok);
  const N = neuesSpiel(1511), kap = kapazitaet(N);
  N.verein.heimspiele = [{ steh: kap.steh, sitz: kap.sitz, wunschSteh: kap.steh + 300, wunschSitz: kap.sitz, kapSteh: kap.steh, kapSitz: kap.sitz, shirts: 40 }];
  const voll = ausbauNutzen(N, 'steh'), tri = ausbauNutzen(N, 'tribuene');
  ok('Ausbau-Nutzen: volle Stehplätze → 50 neue Plätze bringen 50 × Stehplatzpreis', voll.euro === rundeGeld(50 * N.verein.preise.steh) && voll.kurz.includes('je Heimspiel'), voll);
  N.verein.heimspiele = [{ steh: Math.round(kap.steh / 2), sitz: kap.sitz, wunschSteh: Math.round(kap.steh / 2), wunschSitz: kap.sitz, kapSteh: kap.steh, kapSitz: kap.sitz, shirts: 40 }];
  ok('Ausbau-Nutzen (Gegenprobe): halbleere Stehplätze → Ausbau bringt nichts', ausbauNutzen(N, 'steh').euro === 0 && ausbauNutzen(N, 'steh').kurz.includes('kaum') && tri.euro === 0);
  ok('Ausbau-Nutzen: Vereinsheim rechnet mit den Zuschauern, ohne Heimspiel steht „noch kein Heimspiel“', ausbauNutzen(N, 'heim').euro === rundeGeld((Math.round(kap.steh / 2) + kap.sitz) * LIGEN[0].steh * VEREIN.imbiss) && ausbauNutzen(neuesSpiel(1512), 'steh').kurz.includes('noch kein Heimspiel'));
  const fl = ausbauNutzen(N, 'flutlicht'), fest = Object.values(N.verein.sponsoren).reduce((a, x) => a + (x?.betrag ?? 0), 0);
  ok('Ausbau-Nutzen: Flutlicht zählt die besseren Sponsorverträge mit', fest > 0 && fl.euro >= rundeGeld(2 * fest * (VEREIN.flutlichtSponsor - 1)) && fl.lang.includes('Sponsoren'), fl.euro);
  ok('Ausbaukosten: jede weitere Stufe eines Gebäudes ist teurer, Fanshop ist in der Kreisliga der günstigste Einstieg', Object.values(VEREIN.stufenKosten).every(l => l.every((x, i) => !i || x > l[i - 1])) && ['dach', 'flutlicht', 'heizung', 'heim', 'internat'].every(id => bauKosten(0, 'shop') < bauKosten(0, id)));
  });
  // ---------- Halbzeit-Spielplan ----------
  teil(17, () => {
  const zurHalbzeit = seed => { const X = neuesSpiel(seed); starteSpieltag(X); for (let i = 0; i < 70 && !istHalbzeit(X.lauf); i++) naechsteMinute(X); return X; };
  const H = zurHalbzeit(1600), hz = meineSeite(H).hz, bank = bankVon(H, meineSeite(H));
  ok('Spielplan: Joker sitzt auf der Bank (kein Torwart), Tipp nennt zwei Schwächen, eine davon stimmt', istHalbzeit(H.lauf) && !!hz && bank.some(s => s.id === hz.joker && s.pos !== 'TW') && hz.tipp.length === 2 && hz.tipp[0] !== hz.tipp[1] && hz.tipp.includes(hz.schwaeche));
  const V = neuesSpiel(1600); starteSpieltag(V);
  ok('Spielplan (Gegenprobe): vor der Halbzeit lässt sich nichts festlegen', !planSetzen(V, 'mittel', HALBZEIT.schwaechen[0].mittel).ok && meineSeite(V).hz.mittel === '' && !planSetzen(H, 'kraefte', 'voll').ok);
  // Wirkung als Zahl: erste Hälfte nichts, zweite Hälfte Gegenmaßnahme, ab 75 Schlussoffensive (Taktik)
  const W = kopie(H), wz = meineSeite(W).hz, richtig = HALBZEIT.schwaechen.find(x => x.id === wz.schwaeche).mittel;
  const tr = planSetzen(W, 'mittel', richtig); setzeSchluss(meineSeite(W), true);
  const pw = m => planWirkung(meineSeite(W), m), nah = (a, b) => Math.abs(a - b) < 1e-9;
  ok('Spielplan: richtige Gegenmaßnahme wirkt erst in der zweiten Hälfte, die Schlussoffensive erst ab 75', tr.treffer && nah(pw(30).angriff, 1) && nah(pw(60).angriff, 1.12) && nah(pw(80).angriff, 1.12 * 1.15) && nah(pw(80).abwehr, 0.8) && nah(pw(60).abwehr, 1), [pw(60), pw(80)]);
  // Analyse: Notizen des Co-Trainers, drei verschiedene Gegenmittel, eines davon passt
  const an = analyse(H), anS = (() => { const S = kopie(H); S.verein.personal.scout = 2; return analyse(S); })(), passt = m => HALBZEIT.schwaechen.find(x => x.id === meineSeite(H).hz.schwaeche).mittel === m;
  ok('Analyse: zwei Notizen ohne Scout, eine mit Scout; drei verschiedene Gegenmittel, genau eines passt; Notizen ohne Platzhalter', an.notizen.length === 2 && !an.sicher && anS.notizen.length === 1 && anS.sicher && new Set(an.optionen).size === 3 && an.optionen.filter(passt).length === 1 && [...an.notizen, ...anS.notizen].every(n => n.length > 20 && !n.includes('{')), an);
  ok('Analyse (Gegenprobe): gleiche Notizen nach dem Neuladen', JSON.stringify(analyse(kopie(H))) === JSON.stringify(an));
  const vielfalt = new Set(); for (let n = 0; n < 30; n++) vielfalt.add(meineSeite(zurHalbzeit(1800 + n)).hz.schwaeche);
  ok('Analyse: über 30 Spiele kommen mindestens 5 verschiedene Schwächen vor', vielfalt.size >= 5, [...vielfalt]);
  const F = kopie(H), falsch = HALBZEIT.schwaechen.find(x => x.id !== meineSeite(F).hz.schwaeche).mittel;
  ok('Spielplan: falsche Gegenmaßnahme kostet etwas, zweiter Versuch ist gesperrt', planSetzen(F, 'mittel', falsch).treffer === false && nah(planWirkung(meineSeite(F), 60).angriff, 0.97) && !planSetzen(F, 'mittel', richtig).ok);
  ok('Spielplan: Scout ab Stufe 2 verrät die Schwäche genau', (() => { const S = kopie(H); S.verein.personal.scout = 2; const t = schwaecheTipp(S); return t.length === 1 && t[0] === meineSeite(S).hz.schwaeche && schwaecheTipp(H).length === 2; })());
  // Joker: nur zur Halbzeit eingewechselt sticht er
  const J = kopie(H), js = meineSeite(J), platzJ = js.auf.findIndex((id, i) => FORMATIONEN[js.formation][i].pos === 'ST');
  wechsle(J, js, platzJ, js.hz.joker);
  const J2 = kopie(H); naechsteMinute(J2); const js2 = meineSeite(J2); wechsle(J2, js2, platzJ, js2.hz.joker);
  ok('Joker: zur Halbzeit eingewechselt bringt er +5 % Angriff, später eingewechselt nicht (Gegenprobe)', js.hz.jokerAktiv && nah(planWirkung(js, 60).angriff, 1.05) && !js2.hz.jokerAktiv && nah(planWirkung(js2, 60).angriff, 1));
  // Prämie: Moral sofort, Geld nur bei Sieg
  const P = kopie(H), ps = meineSeite(P), m0 = ps.moral; planSetzen(P, 'praemie', true); const m1 = ps.moral; planSetzen(P, 'praemie', false);
  ok('Prämie: Moral +5 %, zurücknehmen stellt sie wieder her', nah(m1, Math.round(m0 * 1.05 * 1000) / 1000) && Math.abs(ps.moral - m0) < 0.002);
  const geld = (mitPraemie, fuehrung) => {
    BELOHNUNG.an = false;
    try {
      const Q = kopie(H), sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; sp.tore[i] = fuehrung ? 9 : 0; sp.tore[1 - i] = fuehrung ? 0 : 9;
      if (mitPraemie) planSetzen(Q, 'praemie', true);
      const k = Q.kasse; beendeSpieltag(Q); return Q.kasse - k;
    } finally { BELOHNUNG.an = true; }
  };
  const betrag = praemieBetrag(H);
  ok('Prämie: kostet bei Sieg genau den Betrag auf dem Knopf, bei Niederlage nichts', geld(true, true) - geld(false, true) === -betrag && geld(true, false) === geld(false, false) && betrag >= 50, { mit: geld(true, true), ohne: geld(false, true), betrag });
  // Fokus-Spieler trifft öfter (über viele Spiele), und Vollgas/Treffer bringt mehr eigene Tore
  let fokusTore = 0, ohneTore = 0, toreMit = 0, toreOhne = 0;
  for (let n = 0; n < 60; n++) {
    const X = zurHalbzeit(1700 + n), se = meineSeite(X), mf = spielerAufPlatz(X, se).find(k => k.pos === 'MF').s.id;
    const A = kopie(X), B = kopie(X), C = kopie(X);
    planSetzen(A, 'fokus', mf); // nur Fokus
    planSetzen(C, 'mittel', HALBZEIT.schwaechen.find(x => x.id === meineSeite(C).hz.schwaeche).mittel); setzeSchluss(meineSeite(C), true);
    for (const Q of [A, B, C]) for (let i = 0; i < 80 && !laufVorbei(Q); i++) naechsteMinute(Q);
    const tore = (Q, nurId) => { const sp = meinSpiel(Q), i = sp.heim === Q.eigen ? 0 : 1; return sp.tore_liste.filter(t => t.seite === i && t.minute > 45 && (!nurId || t.id === nurId)).length; };
    fokusTore += tore(A, mf); ohneTore += tore(B, mf); toreMit += tore(C); toreOhne += tore(B);
  }
  ok('Fokus-Spieler: trifft in der 2. Hälfte mindestens doppelt so oft wie ohne Fokus', fokusTore >= 2 * ohneTore && fokusTore >= 6, { fokusTore, ohneTore });
  ok('Spielplan: richtige Gegenmaßnahme und Schlussoffensive bringen mehr Tore in der 2. Hälfte', toreMit > toreOhne * 1.1, { toreMit, toreOhne });
  // Speichern
  const SV = kopie(H); planSetzen(SV, 'praemie', true); setzeSchluss(meineSeite(SV), true);
  const isv = importText(exportText(SV)), SV2 = kopie(SV); meineSeite(SV2).hz.mittel = 'Zaubertrick';
  const isv2 = importText(exportText(SV2));
  ok('Speichern: Halbzeit-Spielplan übersteht Export und Import, mit unbekannten Werten wird das laufende Spiel verworfen', isv.ok && JSON.stringify(meineSeite(isv.stand).hz) === JSON.stringify(meineSeite(SV).hz) && meineSeite(isv.stand).schluss === true && isv2.ok && !isv2.stand.lauf);
  });
  teil(18, () => weltTests(ok));
  teil(19, () => tickerTests(ok)); // Ticker, Wappen, Tonliste
  teil(20, () => minispielTests(ok)); // Krisen als Mini-Games
  teil(21, () => stabTests(ok)); // Trainerstab
  teil(22, () => eigengewaechsTests(ok)); // Spieler aus der eigenen Jugend
  zentraleTests(ok);
  zeitungTests(ok);
  nachwuchsTests(ok);
  return t;
}

// In Node direkt ausführbar: node kern/tests.js
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests.js')) {
  const e = regelTests(process.argv[2] ? process.argv[2].split(',').map(Number) : null), rot = e.filter(x => !x.ok);
  for (const x of e) console.log((x.ok ? 'OK   ' : 'ROT  ') + x.name + (x.info !== undefined && !x.ok ? ' ' + JSON.stringify(x.info) : ''));
  console.log(`${e.length - rot.length}/${e.length} grün`);
  process.exitCode = rot.length ? 1 : 0;
}
