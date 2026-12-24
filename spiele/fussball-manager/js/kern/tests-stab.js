// Regeltests für den Trainerstab: Leute, Aufträge, Bewerber, Gehälter, Wirkungen, Speichern.
import { PERSONAL, LIGEN, VEREINE } from '../daten/inhalte.js';
import { AUFTRAEGE, STAB_LEUTE, WIRKUNGEN, STAB_ZEICHEN, STAB } from '../daten/stab.js';
import { POKAL } from '../daten.js';
import { zufall } from './zufall.js';
import { neuesSpiel, eigenerVerein, stufeVon } from './liga.js';
import { analyse } from './halbzeit.js';
import { spieltagSpielen, testSpiel, starteSpieltag, naechsteMinute, istHalbzeit } from './spieltag.js';
import { elfmeterSchiessen } from './pokal.js';
import { scoutTipp } from './transfer.js';
import { groesstesTalent, sichtungsKosten } from './jugend.js';
import { trainingsWoche } from './training.js';
import { exportText, importText } from './speicher.js';
import {
  personal, personVon, personDaten, auftragVon, eingearbeitet, stabWert, wirkungListe, eigenschaft, lohnVon, personalKosten, abfindung, bewerber, einstellen, trennen, setzeAuftrag,
  setzePersonal, dauerMitPhysio, verletzungsFaktor, abwehrHilfe, kenntSchwaeche
} from './stab.js';

const kopie = s => JSON.parse(JSON.stringify(s)), ROLLEN = PERSONAL.map(p => p.id);
// Person direkt setzen, Auftrag schon eingearbeitet
const setze = (s, rolle, wer, auftrag) => { s.verein.personal[rolle] = personDaten(rolle, wer).k; s.verein.stab[rolle] = { wer, auftrag: auftrag ?? AUFTRAEGE[rolle].liste[0].id, seit: s.verein.zaehler - 1, nutzen: 0 }; };

export function stabTests(ok) {
  // Daten
  const alle = ROLLEN.flatMap(r => STAB_LEUTE[r].map(p => ({ ...p, r })));
  ok('Stab: je Stelle zwei Leute pro Können, alle Kennungen und Namen einmalig', ROLLEN.every(r => [1, 2, 3].every(k => STAB_LEUTE[r].filter(p => p.k === k).length === 2)) && new Set(alle.map(p => p.id)).size === 30 && new Set(alle.map(p => p.name)).size === 30);
  ok('Stab: jede Wirkung hat einen Satz, Stärken nützen, Macken schaden', alle.every(p => [...Object.keys(p.plus), ...Object.keys(p.minus)].every(n => WIRKUNGEN[n]) && Object.values(p.plus).every(x => x > 0) && Object.entries(p.minus).every(([n, x]) => (n === 'spesen' ? x > 0 : x < 0)) && !/undefined|NaN/.test(eigenschaft(p.plus) + eigenschaft(p.minus))));
  ok('Stab: drei Aufträge und ein Zeichen je Stelle, mehr Können wirkt nie schwächer', ROLLEN.every(r => STAB_ZEICHEN[r] && AUFTRAEGE[r].liste.length === 3 && AUFTRAEGE[r].liste.every(a => Object.keys(a.wirkung(1)).every(n => WIRKUNGEN[n] && a.wirkung(1)[n] > 0 && a.wirkung(2)[n] > a.wirkung(1)[n] && a.wirkung(3)[n] >= a.wirkung(2)[n]))));
  // Start und Bewerber
  const S = neuesSpiel(4100);
  ok('Stab: Start mit einem Co-Trainer, sonst alles frei', personVon(S, 'co')?.id === 'broemmel' && ROLLEN.slice(1).every(r => !personal(S, r) && !personVon(S, r)));
  const b = bewerber(S, 'tw'), S9 = kopie(S); S9.verein.zaehler = STAB.bewerberTage - 1;
  ok('Bewerber: drei Leute mit Können 1, 2, 3, bis zum Wechsel dieselben, auch nach dem Laden', b.map(p => p.k).join() === '1,2,3' && JSON.stringify(b) === JSON.stringify(bewerber(S9, 'tw')) && JSON.stringify(b) === JSON.stringify(bewerber(importText(exportText(S)).stand, 'tw')));
  const gesehen = new Set(); for (let z = 0; z < 60; z += STAB.bewerberTage) { S9.verein.zaehler = z; bewerber(S9, 'tw').forEach(p => gesehen.add(p.id)); }
  ok('Bewerber: über die Saison stellen sich alle sechs vor', gesehen.size === 6, gesehen.size);
  ok('Bewerber: wer schon da ist, bewirbt sich nicht', (() => { const Q = kopie(S); for (let z = 0; z < 60; z++) { Q.verein.zaehler = z; if (bewerber(Q, 'co').some(p => p.id === 'broemmel')) return false; } return true; })());
  // Einstellen, trennen
  const E = kopie(S), k0 = E.kasse, wer = b[1], e1 = einstellen(E, 'tw', wer.id);
  ok('Einstellen: freie Stelle kostet nichts, Person ist da, Gehalt steigt um den gezeigten Betrag', e1.ok && E.kasse === k0 && personVon(E, 'tw').id === wer.id && personal(E, 'tw') === 2 && personalKosten(E) - personalKosten(S) === lohnVon(E, wer));
  const ab = abfindung(E, 'tw'), t1 = trennen(E, 'tw');
  ok('Trennen: kostet genau die gezeigte Abfindung, Stelle ist frei', t1.ok && ab > 0 && E.kasse === k0 - ab && !personal(E, 'tw') && !personVon(E, 'tw') && E.buchungen.some(x => x.art === 'personal' && x.betrag === -ab) && !trennen(E, 'tw').ok);
  const X = kopie(S); X.kasse = 0; const fremd = STAB_LEUTE.co.find(p => !bewerber(X, 'co').some(q => q.id === p.id) && p.id !== 'broemmel');
  ok('Einstellen (Gegenprobe): ohne Geld für die Abfindung und ohne Bewerbung geht es nicht', !einstellen(X, 'co', bewerber(X, 'co')[2].id).ok && !trennen(X, 'co').ok && (X.kasse = 9999, !einstellen(X, 'co', fremd.id).ok) && personVon(X, 'co').id === 'broemmel');
  // Aufträge und Eingewöhnung
  const A = kopie(S); setze(A, 'tw', 'zange', 'strafraum'); const g1 = stabWert(A, 'gegentor'), p1 = stabWert(A, 'gegentorPokal');
  setzeAuftrag(A, 'tw', 'pokal'); const g2 = stabWert(A, 'gegentor'), p2 = stabWert(A, 'gegentorPokal'), neu = eingearbeitet(A, 'tw');
  const Z = kopie(A); setzeAuftrag(Z, 'tw', 'talent'); setzeAuftrag(Z, 'tw', 'strafraum');
  spieltagSpielen(A);
  ok('Auftrag: alter endet sofort, neuer wirkt erst nach dem nächsten Spieltag', g1 > g2 && p1 === 0 && p2 === 0 && !neu && eingearbeitet(A, 'tw') && stabWert(A, 'gegentorPokal') > 0.1);
  ok('Auftrag: zurückgestellt vor dem Spieltag wirkt er wie zuvor, auch über Umwege', stabWert(Z, 'gegentor') === g1 && eingearbeitet(Z, 'tw'));
  ok('Auftrag (Gegenprobe): unbekannter Auftrag und freie Stelle werden abgelehnt', !setzeAuftrag(A, 'tw', 'zaubern').ok && !setzeAuftrag(A, 'scout', 'markt').ok && auftragVon(A, 'tw').id === 'pokal');
  // Gehälter je Liga
  const anteile = LIGEN.map((l, st) => { const id = st ? VEREINE.filter(v => v.stufe === st)[3].id : undefined, Q = id ? neuesSpiel(5, id) : neuesSpiel(5); for (const r of ROLLEN) setzePersonal(Q, r, 3); return { st: stufeVon(Q), kosten: personalKosten(Q) }; });
  ok('Gehälter: jede höhere Liga zahlt dem Stab mehr', anteile.every((a, i) => a.st === i && (!i || a.kosten > anteile[i - 1].kosten)), anteile);
  // Wirkungen im Spiel
  const G = neuesSpiel(95), anderer = Object.keys(G.vereine).find(id => id !== G.eigen), tore = (Q, pokal) => { let n = 0; for (let i = 0; i < 700; i++) n += testSpiel(Q, anderer, Q.eigen, zufall(3000 + i), pokal).th; return n; };
  const W0 = tore(G, false); setze(G, 'tw', 'winkelmann', 'pokal'); const liga = tore(G, false), pokal = tore(G, true);
  ok('Torwarttrainer „Pokalabend“: im Pokal deutlich weniger Gegentore als in der Liga', pokal < liga * 0.93 && liga < W0, { W0, liga, pokal });
  let ohne = 0, mit = 0; for (let i = 0; i < 1500; i++) { ohne += elfmeterSchiessen(zufall(i)).tore[1] < elfmeterSchiessen(zufall(i)).tore[0]; const e = elfmeterSchiessen(zufall(i), [POKAL.elfmeter, POKAL.elfmeter - stabWert(G, 'elfmeter')]); mit += e.tore[1] < e.tore[0]; }
  ok('Elfmeterschießen: guter Torwarttrainer gewinnt mehr davon', stabWert(G, 'elfmeter') > 0.1 && mit > ohne * 1.15 && ohne > 600 && ohne < 900, { ohne, mit });
  const Sp = kopie(S); setze(Sp, 'tw', 'zange'); ok('Eiserne Hand hilft erst in der Schlussphase', abwehrHilfe(Sp, 80, false) > abwehrHilfe(Sp, 60, false));
  const Ph = kopie(S); setze(Ph, 'physio', 'renk', 'heilen');
  ok('Therapeut „Heilen“: lange Pausen werden kürzer, nie unter einen Spieltag, Nutzen zählt mit', dauerMitPhysio(Ph, 8) <= 2 && dauerMitPhysio(Ph, 1) === 1 && Ph.verein.stab.physio.nutzen >= 6 && dauerMitPhysio(S, 8) === 8);
  setze(Ph, 'physio', 'sehner', 'vorbeugen'); ok('Therapeut „Vorbeugen“: weniger Verletzungen, aber nie keine', verletzungsFaktor(Ph) < 0.6 && verletzungsFaktor(Ph) >= 0.25 && verletzungsFaktor(S) === 1);
  // Training
  const plusTW = (Q) => { let n = 0; for (let i = 0; i < 40; i++) { const C = kopie(Q), v = eigenerVerein(C), tw = v.kader.filter(s => s.pos === 'TW').sort((a, c) => a.alter - c.alter || a.id - c.id)[0], summe = () => [tw.werte, tw.fort ?? {}].flatMap(Object.values).reduce((a, x) => a + x, 0); tw.verletzt = 0; tw.alter = 16; const vor = summe(); trainingsWoche(C, zufall(i)); n += summe() - vor; } return n; };
  const Tw = kopie(S), t0 = plusTW(Tw); setze(Tw, 'tw', 'hechtmann', 'talent'); const t2 = plusTW(Tw);
  ok('Torwarttrainer „Talent formen“: jüngster Torwart lernt schneller', t0 > 0 && t2 > t0 * 1.3, { t0, t2 });
  // Scout
  const Sc = neuesSpiel(4200); setze(Sc, 'scout', 'adler', 'gegner'); starteSpieltag(Sc); for (let i = 0; i < 70 && !istHalbzeit(Sc); i++) naechsteMinute(Sc);
  const Oh = kopie(Sc); setzePersonal(Oh, 'scout', 0);
  ok('Scout „Gegner ausspähen“: Schwäche ist sicher bekannt, ohne Scout nicht', kenntSchwaeche(Sc) && !kenntSchwaeche(Oh) && analyse(Sc) && analyse(Oh));
  let kennt = 0; const Ha = kopie(S); setze(Ha, 'scout', 'spaetling', 'gegner'); for (let i = 0; i < 200; i++) { Ha.spieltag = i; kennt += kenntSchwaeche(Ha); }
  ok('Scout Anfänger: kennt die Schwäche in etwa der Hälfte der Spiele', kennt > 75 && kennt < 125, kennt);
  const Ma = kopie(S); setze(Ma, 'scout', 'guckert', 'markt'); Ma.kasse = 20000; const vorPost = Ma.post.length; let tipps = 0; for (let i = 0; i < 12; i++) { Ma.verein.zaehler++; if (scoutTipp(Ma)) tipps++; }
  const Mg = kopie(Ma); setze(Mg, 'scout', 'guckert', 'gegner');
  ok('Scout „Markt beobachten“: Tipps kommen per Post und sind gescoutet, bei anderem Auftrag keine', tipps >= 3 && tipps <= 6 && Ma.post.length - vorPost === tipps && Ma.markt.gescoutet.length >= tipps && Ma.verein.stab.scout.nutzen === tipps && !scoutTipp(Mg), tipps);
  setze(Mg, 'scout', 'guckert', 'talente'); ok('Scout „Dorfplätze“: Sichtungstag wird billiger', sichtungsKosten(Mg) < sichtungsKosten(S) && sichtungsKosten(Mg) > 0);
  // Nutzen und Anzeige
  const N = kopie(S); setze(N, 'co', 'eisenhut', 'schonen'); setze(N, 'jugend', 'sommer', 'diamant'); setze(N, 'tw', 'zange'); for (let i = 0; i < 6; i++) spieltagSpielen(N);
  ok('Nutzen: Co-Trainer, Torwarttrainer und Jugendtrainer sammeln über die Saison', ['co', 'tw', 'jugend'].every(r => N.verein.stab[r].nutzen > 0) && groesstesTalent(N), N.verein.stab);
  ok('Anzeige: Vorteile zuerst, keine Lücken im Text', ROLLEN.every(r => { const l = wirkungListe(N, r); return l.every((w, i) => w.text && !/undefined|NaN/.test(w.text) && (!i || l[i - 1].gut >= w.gut)); }) && wirkungListe(N, 'co').length > 0);
  // Speichern
  const R = importText(exportText(N)); setzeAuftrag(N, 'co', 'extra'); const R2 = importText(exportText(N));
  ok('Speichern: Stab samt laufendem Wechsel übersteht Export und Import', R.ok && R2.ok && JSON.stringify(R2.stand.verein.stab) === JSON.stringify(N.verein.stab));
  const Al = kopie(S); delete Al.verein.stab; Al.verein.personal = { co: 3, tw: 2, physio: 0, scout: 2, jugend: 1 }; const al = importText(exportText(Al));
  ok('Alter Spielstand: jede besetzte Stelle bekommt eine Person mit gleichem Können und wirkt sofort', al.ok && ROLLEN.every(r => (personVon(al.stand, r)?.k ?? 0) === Al.verein.personal[r] && (!personal(al.stand, r) || eingearbeitet(al.stand, r))) && kenntSchwaeche(al.stand));
  const schlecht = f => { const Q = kopie(S); f(Q.verein.stab); return !importText(exportText(Q)).ok; };
  ok('Speichern (Gegenprobe): falsche Person, falscher Auftrag, falsche Zahlen werden abgelehnt', schlecht(s => { s.co.wer = 'eisenhut'; }) && schlecht(s => { s.co.auftrag = 'zaubern'; }) && schlecht(s => { s.co.nutzen = -5; }) && schlecht(s => { s.co.seit = 99; }) && schlecht(s => { delete s.tw; }) && !schlecht(() => {}));
}
