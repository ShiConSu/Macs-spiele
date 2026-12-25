// Selbsttest für Saisonfinale und Saisonabschluss. Wird von tests.js mit ausgeführt.
import { THEMEN, LAGE, FINALE_TICKER, TOR_WIE, TOR_ART, SPIELER_GRUND, SONDER } from '../daten/saisonfinale.js';
import { neuesSpiel, naechsteSaison, saisonVorbei, ligaIds, eigenerVerein, platz, tabelleSortiert } from './liga.js';
import { finaleLage, finaleStand, finaleSatz, kurzStand, worum, merkeSaisontor, saisontor, spielerDerSaison, abschiede, sonderausgabe, sonderArt } from './saisonfinale.js';
import { starteSpieltag, naechsteMinute, laufVorbei, spieltagSpielen, beendeSpieltag, meinSpiel } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { zufall } from './zufall.js';

// Vor dem letzten Spieltag mit vorgegebenen Punkten: wir zuerst, der Rest der Liste nach Nummer, danach alle mit dem letzten Wert
function lage(seed, punkte, rest = 1) {
  const s = neuesSpiel(seed), tag = s.plan.length - rest, ids = [s.eigen, ...ligaIds(s).filter(id => id !== s.eigen)];
  s.spieltag = tag; s.ergebnisse = Array.from({ length: tag }, () => []); s.ziel = 1;
  ids.forEach((id, i) => { const p = punkte[i] ?? punkte.at(-1); s.tabelle[id] = { sp: tag, s: Math.floor(p / 3), u: p % 3, n: tag - Math.floor(p / 3) - p % 3, tf: 30 - i, tg: 10 + i, pkt: p }; });
  return s;
}
export function saisonfinaleTests(ok) {
  const r = zufall(3), texte = [...Object.values(THEMEN).flatMap(t => Object.values(t)), ...Object.values(LAGE), ...Object.values(FINALE_TICKER).flat(), ...TOR_WIE, ...Object.values(TOR_ART), ...Object.values(SPIELER_GRUND).flat(), ...Object.values(SONDER).flatMap(s => [s.zeile, ...s.titel, ...s.text])];
  const bekannt = ['satz', 'ort', 'worum', 'ziel', 'n', 'verein', 'liga', 'neu', 'platz', 'punkte', 'siege', 'tore', 'spiele', 'alter', 'fehltSatz'];
  ok('Finale: nur bekannte Platzhalter, keine Gedankenstriche in den Texten', texte.every(t => [...t.matchAll(/\{(\w+)\}/g)].every(m => bekannt.includes(m[1])) && !/[–—]/.test(t)));

  // Worum geht es?
  const oben = lage(9201, [50, 51, 50, 40]), mitte = lage(9201, [40, 80, 78, 60, 55, 54, 53, 52, 20]);
  ok('Finale: Aufstieg offen, davor am vorletzten Spieltag noch keine Konferenz', ['aufstieg', 'titel'].includes(finaleLage(oben)?.thema) && finaleLage(lage(9201, [50, 51, 50, 40], 2)) === null, finaleLage(oben));
  ok('Finale: im Niemandsland der Tabelle geht es um nichts', finaleLage(mitte) === null, finaleLage(mitte));
  const z = lage(9201, [40, 80, 78, 60, 55, 54, 41, 41, 20]); z.ziel = 7;
  ok('Finale: sonst zählt das Saisonziel', finaleLage(z)?.thema === 'ziel' && worum(z, finaleLage(z)).includes('Platz 7'), finaleLage(z));
  ok('Finale: schon aufgestiegen und Meister, dann ist nichts mehr offen', finaleLage(lage(9201, [70, 51, 50, 40])) === null);

  // Stand der Dinge während der Partien
  const l = finaleLage(oben); starteSpieltag(oben); const sp = meinSpiel(oben), i = sp.heim === oben.eigen ? 0 : 1;
  for (const x of oben.lauf.spiele) x.tore = [0, 0];
  const start = finaleStand(oben, l); sp.tore[i] = 1; const vorn = finaleStand(oben, l); sp.tore[i] = 0; sp.tore[1 - i] = 9; const weg = finaleStand(oben, l);
  ok('Finale: eigenes Tor verbessert den Platz, hoher Rückstand macht uns abhängig', vorn.platz <= start.platz && weg.platz >= start.platz && (weg.drin || weg.art === 'hilfe'), [start, vorn, weg]);
  ok('Finale: genannte Tore reichen wirklich', (() => { sp.tore = [0, 0]; const s = finaleStand(oben, l); if (s.drin) { if (s.art !== 'wackelt') return true; sp.tore[1 - i]++; return !finaleStand(oben, l).drin; } if (!s.fehlt) return true; sp.tore[i] += s.fehlt; return finaleStand(oben, l).drin; })());
  ok('Finale: Tickersätze ohne offene Platzhalter', ['anpfiff', 'reinFremd', 'rausFremd', 'reinSelbst', 'rausSelbst', 'zittern', 'ende'].every(a => { const t = finaleSatz(oben, l, a, r, { drin: true, ort: 'Moordorf' }); return t && !/[{}]|undefined/.test(t); }) && kurzStand(l, true).startsWith('Stand jetzt: '));
  while (!laufVorbei(oben)) naechsteMinute(oben);
  const letzter = finaleStand(oben, l); beendeSpieltag(oben);
  ok('Finale: letzter Live-Platz ist der Platz der Abschlusstabelle', letzter.platz === platz(oben) && letzter.art === 'fertig', [letzter.platz, platz(oben)]);

  // Ganze Saison: Tor der Saison, Spieler der Saison, Abschiede
  const s = neuesSpiel(9210); let gleich = true;
  while (!saisonVorbei(s)) { const vor = finaleLage(s); spieltagSpielen(s); if (saisonVorbei(s)) gleich = JSON.stringify(vor) === JSON.stringify(finaleLage(s)); }
  ok('Finale: Lage nach dem Abpfiff wie vor dem Anpfiff', gleich);
  const t = saisontor(s), p = spielerDerSaison(s), geht = abschiede(s), kader = eigenerVerein(s).kader.map(x => x.id), frei = importText(exportText(s));
  ok('Tor der Saison: hat Schütze, Minute und Gegner', t.name && /^\d+:\d+ gegen .+/.test(t.zeilen[0]) && /Minute, /.test(t.zeilen[1]) && !/undefined/.test(t.text), t);
  ok('Tor der Saison: bleibt im Spielstand, Unsinn fliegt raus', frei.ok && JSON.stringify(frei.stand.saisontor) === JSON.stringify(s.saisontor) && (() => { const k = JSON.parse(JSON.stringify(s)); k.saisontor.art = 'constructor'; const e = importText(exportText(k)); return e.ok && !e.stand.saisontor; })());
  ok('Tor der Saison: ohne Tor (alter Spielstand) steht ein Satz da', (() => { const k = { ...s, saisontor: undefined }; return saisontor(k).name === '' && saisontor(k).text.length > 10; })());
  ok('Spieler der Saison: aus dem eigenen Kader, mit vielen Einsätzen', p && kader.includes(p.id) && p.spiele >= s.plan.length * 0.4 && !/[{}]|undefined/.test(p.text), p);
  const a = sonderausgabe(s), txt = JSON.stringify(a);
  ok('Sonderausgabe: vollständig und ohne Platzhalter', a.titel && a.text && a.spieler && !/[{}]\w|undefined|NaN/.test(a.titel + a.text) && (a.bleiben !== '') === !geht.length, txt.slice(0, 300));
  const vorher = JSON.stringify(s); abschiede(s); ok('Abschiede: Vorschau ändert nichts am Spielstand', JSON.stringify(s) === vorher);
  delete s.vollendet; naechsteSaison(s);
  const weg2 = kader.filter(id => !eigenerVerein(s).kader.some(x => x.id === id)).length;
  ok('Abschiede: genau diese Spieler fehlen in der neuen Saison', weg2 === geht.length && geht.every(g => !/undefined/.test(g.bilanz + g.text)), [weg2, geht]);
  ok('Tor der Saison: neue Saison, neue Wahl', !s.saisontor);

  // Siegtor in der Nachspielzeit schlägt das frühe 1:0
  const q = neuesSpiel(9220), geg = ligaIds(q).find(id => id !== q.eigen), partie = (tore, liste) => ({ heim: q.eigen, gast: geg, tore, tore_liste: liste });
  merkeSaisontor(q, partie([1, 0], [{ minute: 12, seite: 0, name: 'Früh' }]), 1); merkeSaisontor(q, partie([2, 1], [{ minute: 5, seite: 1, name: 'X' }, { minute: 50, seite: 0, name: 'Mitte' }, { minute: 90, plus: 2, seite: 0, name: 'Spät' }]), 2);
  merkeSaisontor(q, partie([3, 0], [{ minute: 10, seite: 0, name: 'Egal' }, { minute: 20, seite: 0, name: 'Egal2' }, { minute: 30, seite: 0, name: 'Egal3' }]), 3);
  ok('Tor der Saison: spätes Siegtor gewinnt', q.saisontor.name === 'Spät' && q.saisontor.ich === 2 && q.saisontor.du === 1, q.saisontor);

  // Jeder Ausgang hat seine Titelseite
  const arten = new Set(); for (const [pl, bew] of [[0, 'auf'], [0, ''], [1, 'auf'], [15, 'ab'], [4, ''], [6, ''], [14, '']]) {
    const k = lage(9230, [40], 0); const ids = ligaIds(k); k.ziel = 5; const andere = ids.filter(id => id !== k.eigen);
    [...andere.slice(0, pl), k.eigen, ...andere.slice(pl)].forEach((id, n) => { k.tabelle[id].pkt = 90 - n * 4; }); k.abschluss = { ziel: 5, bewegung: bew };
    if (tabelleSortiert(k)[pl].id === k.eigen) arten.add(sonderArt(k));
  }
  ok('Sonderausgabe: Meister, Aufstieg, Abstieg, Ziel, Mitte und Enttäuschung unterscheiden sich', arten.size === 7 && [...arten].every(x => SONDER[x]), [...arten]);
}
