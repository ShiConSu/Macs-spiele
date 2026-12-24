// Selbsttest für die Zeitungsausgaben und die Rolle eines Spielers bei Angeboten. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, tabelleSortiert, vereinsDaten } from './liga.js';
import { spieltagSpielen } from './spieltag.js';
import { medien, schlagzeile } from './medien.js';
import { exportText, importText } from './speicher.js';
import { EREIGNISSE, ZEITUNG_TEXT } from '../daten/medien.js';
import { MELDUNGSBILD, STIMMENBILD } from '../daten/zeitungsbild.js';
import { staerke } from './spieler.js';
import { rolle } from './transfer.js';
import { ausgaben, artikel, tabelleAm } from './zeitung.js';

export function zeitungTests(ok) {
  const leer = neuesSpiel(4711);
  ok('Zeitung: vor dem ersten Spieltag gibt es keine Ausgabe', ausgaben(leer).length === 0);
  const arten = new Set(); let gruppen = true, aufmacher = true, texte = true, tabellen = true, still = true;
  for (const seed of [4711, 4712, 4713, 4714]) {
    const s = neuesSpiel(seed);
    for (let i = 0; i < 10; i++) {
      spieltagSpielen(s);
      const vorher = JSON.stringify(s), l = ausgaben(s), a = artikel(s, l[0]), e = s.ergebnisse[i].find(x => x.heim === s.eigen || x.gast === s.eigen);
      arten.add(a.art);
      gruppen &&= l[0].spieltag === i + 1 && new Set(l.map(x => x.saison + '/' + x.spieltag)).size === l.length && l.reduce((n, x) => n + x.titel.length, 0) === medien(s).zeitung.length;
      aufmacher &&= /\d+:\d+/.test(l[0].titel[0]) || l[0].titel[0].includes(vereinsDaten(s.eigen).name) || !l[0].titel.some(t => t.includes(vereinsDaten(s.eigen).name));
      const d = e.heim === s.eigen ? e.th - e.tg : e.tg - e.th;
      texte &&= a.satz.length === 4 && a.satz.every(t => t && !/[{}]|undefined|NaN/.test(t)) && (d > 0 ? ['sieg', 'kantersieg'] : d < 0 ? ['niederlage', 'debakel'] : ['remis']).includes(a.art);
      tabellen &&= tabelleAm(s, i + 1).map(z => z.id + z.pkt).join() === tabelleSortiert(s).map(z => z.id + z.pkt).join() && a.partien.length === a.tabelle.length / 2;
      still &&= JSON.stringify(s) === vorher;
    }
    // Eine ältere Ausgabe zeigt den Stand von damals, nicht den von heute
    const alt = artikel(s, { saison: s.saison, spieltag: 3, titel: ['x'] });
    tabellen &&= alt.tabelle.every(z => z.sp === 3);
    const archiv = artikel(s, { saison: s.saison - 1, spieltag: 3, titel: ['x'] });
    texte &&= archiv.art === 'archiv' && archiv.tabelle.length === 0 && archiv.satz.length === 1;
  }
  ok('Zeitung: eine Ausgabe je Spieltag, neueste zuerst, keine Schlagzeile geht verloren', gruppen);
  ok('Zeitung: Aufmacher ist die Meldung über den eigenen Verein', aufmacher);
  ok('Zeitung: Artikel passt zum Ergebnis, ohne offene Platzhalter (Sieg, Remis und Niederlage kommen vor)', texte && [...arten].some(x => /sieg/.test(x)) && arten.has('remis') && (arten.has('niederlage') || arten.has('debakel')), [...arten]);
  ok('Zeitung: Tabelle stimmt für den Spieltag der Ausgabe', tabellen);
  ok('Zeitung: Lesen ändert den Spielstand nicht', still);

  // Bilder zu den Meldungen
  const mitTitel = EREIGNISSE.filter(e => !e.krise && !e.presse && /"schlagzeile/.test(JSON.stringify(e))), ohneBild = mitTitel.filter(e => !MELDUNGSBILD[e.id]).map(e => e.id);
  ok('Zeitung: jedes Ereignis mit Schlagzeile hat ein kleines Bild, jede Stimme eine Figur', !ohneBild.length && STIMMENBILD.length === ZEITUNG_TEXT.stimme.length, ohneBild);
  const sp = neuesSpiel(4715); spieltagSpielen(sp); schlagzeile(sp, 'Hund', { thema: 'hund' }); schlagzeile(sp, 'Vorne', { club: sp.eigen });
  const nach = importText(exportText(sp)), boese = JSON.parse(JSON.stringify(sp)); medien(boese).zeitung[0].club = 'gibtsnicht';
  ok('Zeitung: Bildangaben überstehen Export und Import, unbekannte Vereine werden abgelehnt', nach.ok && ausgaben(nach.stand)[0].meldungen.some(m => m.thema === 'hund') && ausgaben(nach.stand)[0].meldungen.some(m => m.club === sp.eigen) && !importText(exportText(boese)).ok);

  const v = eigenerVerein(leer), rollen = v.kader.map(p => [p, rolle(leer, p)]);
  ok('Angebote: Rolle nennt Stammspieler und den besten Ersatz derselben Position', rollen.filter(([, r]) => r.stamm).length === 11 && rollen.some(([, r]) => !r.stamm) && rollen.some(([, r]) => r.ersatz) &&
    rollen.every(([p, r]) => r.rang >= 1 && r.rang <= r.von && (!r.ersatz || (r.ersatz !== p && r.ersatz.pos === p.pos && !v.aufstellung.includes(r.ersatz.id) && v.kader.every(x => x === p || x.pos !== p.pos || v.aufstellung.includes(x.id) || staerke(x) <= staerke(r.ersatz))))));
}

// In Node direkt ausführbar: node kern/tests-zeitung.js
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests-zeitung.js')) {
  zeitungTests((name, b, info) => { console.log((b ? 'OK   ' : 'ROT  ') + name + (info !== undefined && !b ? ' ' + JSON.stringify(info) : '')); if (!b) process.exitCode = 1; });
}
