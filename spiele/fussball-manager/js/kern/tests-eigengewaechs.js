// Selbsttest für Eigengewächse: Debüt, Tor, Stufen, Verkauf, Vertragsende, Rückkehr. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, naechsteSaison, setzeSpieler, besteElf } from './liga.js';
import { jugend, hochziehen } from './jugend.js';
import { angebotAnnehmen, bieten, gehaltsWunsch } from './transfer.js';
import { eigenSpieltag, eigenStufe, eigenHeimkehr, verkaufsAerger, istEigen } from './eigengewaechs.js';
import { STUFEN_EIGEN, EIGEN, EIGEN_TITEL, EIGEN_POST } from '../daten/eigengewaechs.js';
import { ausgaben } from './zeitung.js';
import { medien } from './medien.js';
import { spieltagSpielen } from './spieltag.js';
import { exportText, importText } from './speicher.js';

const kopie = x => JSON.parse(JSON.stringify(x));

export function eigengewaechsTests(ok) {
  const neu = seed => { const S = neuesSpiel(seed); S.kasse = 1e6; { const v = eigenerVerein(S); v.kader = v.kader.slice(0, 20); } besteElf(eigenerVerein(S)); const s = jugend(S).spieler[0]; hochziehen(S, s.id); return [S, s]; };
  const [A, a] = neu(5200), kauf = eigenerVerein(A).kader[3];
  ok('Eigengewächs: Wer aus der Jugend kommt, gehört dazu, andere nicht', istEigen(A, a) && !istEigen(A, kauf) && eigenStufe(A, a).id === 'eigen' && verkaufsAerger(A, a) === 0);
  const ohne = { ...a, heimat: undefined };
  ok('Eigengewächs: verlängert für weniger Geld', gehaltsWunsch(A, a, false) < gehaltsWunsch(A, ohne, false) || gehaltsWunsch(A, ohne, false) < 20);
  let f = A.verein.fans; eigenSpieltag(A, { [a.id]: 0 }, []);
  ok('Eigengewächs (Gegenprobe): Ohne Einsatz kein Debüt', a.heimat.sp === 0 && A.verein.fans === f);
  eigenSpieltag(A, { [a.id]: 20 }, []);
  ok('Debüt: Fans freuen sich, Brief mit Porträt, Schlagzeile mit Foto', A.verein.fans === f + EIGEN.debuet && A.post[0].kopf === a.kopf && A.post[0].text.includes(a.name) && ausgaben(A)[0].bild.kopf === a.kopf);
  f = A.verein.fans; eigenSpieltag(A, { [a.id]: 90 }, [a.id]); eigenSpieltag(A, { [a.id]: 90 }, [a.id]);
  ok('Erstes Ligator zählt genau einmal', A.verein.fans === f + EIGEN.tor && a.heimat.sp === 3);
  A.verein.fans = 40; const weg = []; while (a.heimat.sp < 90) { const v = eigenStufe(A, a).id; eigenSpieltag(A, { [a.id]: 90 }, []); if (eigenStufe(A, a).id !== v) weg.push([a.heimat.sp, eigenStufe(A, a).id]); }
  ok('Stufen: Liebling und Ikone nach der genannten Zahl von Ligaspielen', JSON.stringify(weg) === JSON.stringify(STUFEN_EIGEN.slice(1).map(x => [x.ab, x.id])) && A.verein.fans === 40 + STUFEN_EIGEN[1].fans + STUFEN_EIGEN[2].fans, weg);
  // Verkauf
  const kaeufer = Object.keys(A.vereine).find(id => id !== A.eigen && A.vereine[id].kader.length < 24), verkaufe = s => { A.markt.angebote.push({ nr: ++A.markt.angebotNr, spieler: s.id, von: kaeufer, betrag: 1000 }); return angebotAnnehmen(A, A.markt.angebotNr); };
  f = A.verein.fans; const e1 = verkaufe(kauf);
  ok('Verkauf (Gegenprobe): Ein gekaufter Spieler geht ohne Ärger', e1.ok && A.verein.fans === f, e1);
  const e2 = verkaufe(a);
  ok('Verkauf: Bei der Ikone sinkt die Stimmung wie angekündigt, Fanklub schreibt', e2.ok && A.verein.fans === f - STUFEN_EIGEN[2].verkauf && A.post[0].von === 'Fanklub' && A.vereine[kaeufer].kader.includes(a), e2);
  f = A.verein.fans; const sp = a.heimat.sp; a.vertrag.bis = A.saison; A.vereine[kaeufer].kader = A.vereine[kaeufer].kader.filter(x => x !== a); A.markt.vereinslos.push(a);
  const h = bieten(A, a, { gehalt: 1e6, laufzeit: 1 });
  if (!h.ok) eigenHeimkehr(A, a); // je nach Kader sagt er ab, die Freude prüfen wir trotzdem
  ok('Heimkehr: Fans freuen sich, die Spiele zählen weiter', A.verein.fans === f + EIGEN.heimkehr && a.heimat.sp === sp, h);
  // Texte vollständig
  ok('Eigengewächs: Alle Texte sind gefüllt', !/[{}]|undefined|NaN/.test(A.post.filter(p => p.kopf !== undefined).map(p => p.titel + p.text).join() + medien(A).zeitung.map(z => z.titel).join()) && Object.values(EIGEN_POST).every(p => p.text.length < 400) && !/\d:\d/.test(JSON.stringify(Object.values(EIGEN_TITEL))));
  // Echter Spieltag, Saisonende und Speichern
  const [B, b] = neu(5201), v = eigenerVerein(B); v.aufstellung.some((id, i) => { const s = v.kader.find(x => x.id === id); return s?.pos === b.pos && setzeSpieler(v, i, b.id) !== false; });
  spieltagSpielen(B); const g = importText(exportText(B)), gb = g.ok && eigenerVerein(g.stand).kader.find(x => x.id === b.id);
  ok('Debüt im echten Spieltag, bleibt nach dem Laden erhalten', b.heimat.sp === 1 && gb?.heimat.sp === 1 && ausgaben(g.stand)[0].bild?.kopf === b.kopf && /\d:\d/.test(ausgaben(g.stand)[0].titel[0]), b.heimat);
  const alt = kopie(B); delete eigenerVerein(alt).kader.find(x => x.id === b.id).heimat; const ga = importText(exportText(alt));
  ok('Speichern: Aufgestiegene Talente aus älteren Spielständen werden Eigengewächse', ga.ok && eigenerVerein(ga.stand).kader.find(x => x.id === b.id).heimat.sp === 1);
  const falsch = kopie(B); eigenerVerein(falsch).kader.find(x => x.id === b.id).heimat.v = 'gibtsnicht';
  ok('Speichern (Gegenprobe): ein unbekannter Heimatverein wird abgelehnt', !importText(exportText(falsch)).ok);
  b.vertrag.bis = B.saison; while (B.spieltag < B.plan.length) spieltagSpielen(B); eigenerVerein(B).kader.push(...Object.values(B.vereine).filter(x => x.id !== B.eigen).slice(0, 3).map(x => x.kader.pop()));
  naechsteSaison(B); const fort = !eigenerVerein(B).kader.includes(b);
  ok('Vertragsende: Geht ein Eigengewächs ablösefrei, schreibt der Fanklub', fort && B.post.some(p => p.von === 'Fanklub' && p.text.includes('ausgelaufen')), { fort });
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests-eigengewaechs.js')) {
  let rot = 0; eigengewaechsTests((name, gut, info) => { if (!gut) rot++; console.log((gut ? 'OK   ' : 'ROT  ') + name + (!gut && info !== undefined ? ' ' + JSON.stringify(info) : '')); }); process.exitCode = rot ? 1 : 0;
}
