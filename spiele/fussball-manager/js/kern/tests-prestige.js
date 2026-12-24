// Selbsttest für das Prestige des Vereins: Startwert, Bausteine, Saisonwechsel, Wirkungen, Spielstand. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, naechsteSaison, vorstandsZiel, schnittStaerke, stufeVon, vereinsDaten } from './liga.js';
import { PRESTIGE, PRESTIGE_STUFEN } from '../daten.js';
import { VEREINE, LIGEN } from '../daten/inhalte.js';
import { prestige, abstand, uebliches, startPrestige, bausteine, prestigeZiel, prestigeVorschau, prestigeSaisonwechsel, staerkeGrenze, noetigesPrestige, prestigeStufe } from './prestige.js';
import { absageGrund, gehaltsWunsch } from './transfer.js';
import { angebote } from './sponsoren.js';
import { spieltagSpielen } from './spieltag.js';
import { staerke } from './spieler.js';
import { ZWIELICHT } from '../daten/sponsoren.js';
import { zufall } from './zufall.js';
import { exportText, importText } from './speicher.js';

const kopie = x => JSON.parse(JSON.stringify(x));

export function prestigeTests(ok) {
  const [tief, hoch] = PRESTIGE.abstand, A = neuesSpiel(8100), wert = (s, id) => bausteine(s).find(b => b.id === id).wert;
  const mit = (d, s = A) => { const k = kopie(s); k.verein.prestige = uebliches(stufeVon(k)) + d; return k; };
  ok('Prestige: jede Liga hat ein übliches, alle Vereine starten höchstens 5 Punkte daneben', LIGEN.every((_, i) => uebliches(i) === 10 + 10 * i) && VEREINE.every(v => Math.abs(startPrestige(A, v.id) - uebliches(v.stufe)) <= PRESTIGE.groesseMax));
  ok('Prestige: Stufen beginnen bei 0 und reichen bis zur Legende', prestigeStufe(0) === PRESTIGE_STUFEN[0] && prestigeStufe(100).name === 'Legende');
  // Bausteine
  const saison = (platz, mehr = {}) => ({ saison: A.saison - 1, platz, pkt: 1, meister: A.eigen, saldo: 0, verein: A.eigen, liga: 0, bewegung: '', pokal: false, ...mehr });
  const erfolg = (...c) => { const k = kopie(A); k.chronik = c; return wert(k, 'erfolge'); };
  ok('Prestige: ohne Vergangenheit neutral, Meister hebt, Keller drückt', erfolg() === 0 && erfolg(saison(1, { bewegung: 'auf' })) > erfolg(saison(3)) && erfolg(saison(3)) > 0 && erfolg(saison(16, { bewegung: 'ab' })) < 0);
  ok('Prestige: alte Erfolge verblassen, fremde Vereine zählen nicht', erfolg(saison(1), saison(8, { saison: A.saison - 2 })) > erfolg(saison(8), saison(1, { saison: A.saison - 2 })) && erfolg(saison(1, { saison: A.saison - 9 })) === 0 && erfolg(saison(1, { verein: 'x' })) === 0);
  const bau = kopie(A); bau.verein.stadion.flutlicht = 1; bau.verein.stadion.heim = 1;
  ok('Prestige: Gebäude zählen nur über dem Üblichen der Liga', wert(A, 'gebaeude') === 0 && wert(bau, 'gebaeude') === 1.5);
  const froh = kopie(A), wut = kopie(A); froh.verein.fans = 90; wut.verein.fans = 10;
  ok('Prestige: Fans heben und drücken das Herz des Vereins', wert(froh, 'herz') > 0 && wert(wut, 'herz') < 0);
  const dunkel = kopie(froh); dunkel.verein.sponsoren.haupt.name = `${ZWIELICHT[0][0]} Test`;
  ok('Prestige: ein zwielichtiger Sponsor schadet', Math.abs(wert(froh, 'herz') - wert(dunkel, 'herz') - PRESTIGE.herz.zwielicht) < 0.01);
  // Saisonwechsel
  const B = mit(0); prestigeSaisonwechsel(B, [{ wert: 8 }]);
  ok('Prestige: rückt je Saison den halben Weg zum Zielwert', prestige(B) === uebliches(0) + 4 && B.verein.prestigeVor === uebliches(0));
  const C = mit(6); C.ligen = [C.ligen[0].filter(id => id !== C.eigen), [...C.ligen[1], C.eigen], ...C.ligen.slice(2)]; prestigeSaisonwechsel(C, [{ wert: 9 }]);
  ok('Prestige: Aufsteiger gewinnen, sind in der neuen Liga aber wieder klein', prestige(C) > 16 && abstand(C) < 6);
  const D = mit(-10); for (let i = 0; i < 9; i++) prestigeSaisonwechsel(D, [{ wert: -10 }]);
  const E = mit(20); for (let i = 0; i < 9; i++) prestigeSaisonwechsel(E, [{ wert: 40 }]);
  ok('Prestige: bleibt im Rahmen der Liga', abstand(D) === tief && abstand(E) === hoch);
  const post = kopie(mit(4)).post.length, F = mit(4); prestigeSaisonwechsel(F, [{ wert: 15 }]); const G = mit(0); prestigeSaisonwechsel(G, [{ wert: 2 }]);
  ok('Prestige: Brief nur beim Sprung auf eine andere Stufe', F.post.length === post + 1 && F.post[0].titel.includes(prestigeStufe(prestige(F)).name) && G.post.length === post);
  // Wirkungen
  ok('Prestige: höchstens 3 Punkte stärkere Spieler sagen üblich zu, bei gutem Namen bis 4', staerkeGrenze(mit(0)) === 3 && staerkeGrenze(mit(20)) === 4 && staerkeGrenze(mit(-10)) === 2.5);
  const alle = Object.values(A.vereine).filter(v => v.id !== A.eigen).flatMap(v => v.kader), schnitt = schnittStaerke(eigenerVerein(A)), klein = (s, p) => absageGrund(s, p).includes('zu klein');
  const knapp = alle.filter(s => staerke(s) - schnitt > 2.5 && staerke(s) - schnitt < 4);
  ok('Prestige: guter Name lässt mehr starke Spieler zusagen, schlechter weniger', knapp.length > 3 && knapp.every(s => klein(mit(-10), s) && !klein(mit(20), s)), knapp.length);
  const ziele = knapp.filter(s => klein(mit(0), s));
  ok('Prestige: die Absage nennt den Wert, ab dem der Spieler wirklich kommt', ziele.length > 0 && ziele.every(s => { const n = noetigesPrestige(mit(0), staerke(s) - schnitt); return n > uebliches(0) && absageGrund(mit(0), s).includes(`Ab Prestige ${n} `) && !klein(mit(n - uebliches(0)), s); }), ziele.length);
  ok('Prestige (Gegenprobe): Weltstars kommen mit keinem Namen in die Kreisliga', noetigesPrestige(mit(0), 8) === null);
  const teuer = alle.reduce((a, b) => (staerke(b) > staerke(a) ? b : a));
  ok('Prestige: guter Name senkt Gehaltswünsche leicht', gehaltsWunsch(mit(20), teuer, true) <= gehaltsWunsch(mit(0), teuer, true) && gehaltsWunsch(mit(0), teuer, true) <= gehaltsWunsch(mit(-10), teuer, true));
  const geld = d => angebote(mit(d), zufall(5), 'haupt').reduce((a, x) => a + x.betrag, 0), mehr = geld(20) / geld(0);
  ok('Prestige: Sponsoren bieten bis 10 % mehr', mehr > 1.05 && mehr < 1.15 && geld(-10) < geld(0), mehr);
  ok('Prestige: großer Name, größere Erwartung (nie über Platz 1)', vorstandsZiel(mit(PRESTIGE.erwartungAb)) === vorstandsZiel(mit(0)) - 1 && vorstandsZiel(mit(20)) >= 1);
  // Ganze Saison und Spielstand
  const S = neuesSpiel(8101); while (S.spieltag < S.plan.length) spieltagSpielen(S);
  const erwartet = prestigeVorschau(S), liga = stufeVon(S), vorher = prestige(S); naechsteSaison(S);
  ok('Prestige: ganze Saison ändert den Wert, die Vorschau stimmt', S.verein.prestigeVor === vorher && (stufeVon(S) !== liga || Math.abs(prestige(S) - erwartet) <= 1), [vorher, erwartet, prestige(S)]);
  const gel = importText(exportText(S));
  ok('Prestige: bleibt gespeichert', gel.ok && gel.stand.verein.prestige === prestige(S) && gel.stand.verein.prestigeVor === vorher);
  const alt = kopie(S); delete alt.verein.prestige; delete alt.verein.prestigeVor; const neu = importText(exportText(alt)), falsch = kopie(S); falsch.verein.prestige = 500;
  ok('Prestige: ältere Spielstände bekommen ihren verdienten Wert, unsinnige laden nicht', neu.ok && neu.stand.verein.prestige === prestigeZiel(alt) && !importText(exportText(falsch)).ok);
  ok('Prestige: Startwert hängt an der Größe des Vereins', vereinsDaten(A.eigen).stufe === 0 && prestige(A) === startPrestige(A));
}
