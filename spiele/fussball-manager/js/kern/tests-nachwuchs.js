// Selbsttest für Eigenheiten, Ausnahmetalente und Briefe über Talente. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, wertAuf, belastung } from './liga.js';
import { jugend, neuerJahrgang, eigenheit, lernFaktor, hochziehen, entlassen, jugendWoche, talentAbloese, trainingsMonate, sichtung } from './jugend.js';
import { neuesEreignis, entscheide, medien, talentTermine, neueMedienFragen, wirkungText } from './medien.js';
import { exportText, importText } from './speicher.js';
import { staerke } from './spieler.js';
import { fortschritt } from './training.js';
import { zufall } from './zufall.js';
import { EIGENHEITEN, KOEPFE, TALENTBRIEFE } from '../daten/nachwuchs.js';
import { EREIGNISSE } from '../daten/medien.js';

const kopie = x => JSON.parse(JSON.stringify(x)), koennen = s => staerke(s) + fortschritt(s);

export function nachwuchsTests(ok) {
  const A = neuesSpiel(5100); A.kasse = 1e6;
  neuerJahrgang(A, zufall(1)); neuerJahrgang(A, zufall(2)); jugend(A).spieler.length = 9; // ein Platz frei für den Sichtungstag
  sichtung(A, zufall(9));
  const alle = [...jugend(A).spieler, ...jugend(A).sichtung.kandidaten];
  ok('Nachwuchs: jedes Talent hat einen eigenen Kopf und eine Eigenheit', alle.length >= 12 && alle.every(s => s.kopf >= 0 && s.kopf < KOEPFE && eigenheit(s)) && new Set(alle.map(s => s.kopf)).size === alle.length);

  // Ausbau: mehr Ausnahmetalente, aber keine Garantie
  const zaehle = (trainer, internat) => {
    const S = neuesSpiel(5101); S.verein.personal.jugend = trainer; S.verein.stadion.internat = internat;
    let top = 0, n = 0; for (let i = 0; i < 300; i++) { jugend(S).spieler = []; for (const s of neuerJahrgang(S, zufall(7000 + i))) { n++; if (s.talent === 5) top++; } }
    return top / n;
  };
  const ohne = zaehle(0, 0), voll = zaehle(3, 3);
  ok('Nachwuchs: Ausnahmetalente (5 Sterne) sind selten, guter Ausbau bringt mehr davon', ohne > 0 && ohne < 0.05 && voll > ohne * 2 && voll < 0.2, { ohne, voll });

  // Eigenheiten wirken
  const kopf = id => EIGENHEITEN.findIndex(e => e.id === id), sp = { ...kopie(jugend(A).spieler[0]), alter: 17 }, mit = (id, plus = {}) => ({ ...sp, ...plus, kopf: kopf(id) }), ohneKopf = { ...sp, kopf: undefined };
  ok('Eigenheiten: Lerntempo, Spätzünder ab 18, Kraft beim Schnitzelfreund', lernFaktor(ohneKopf, 'tec') === 1 && lernFaktor(mit('fleiss'), 'tec') === 1.25 && lernFaktor(mit('spaet'), 'tec') < 1 && lernFaktor(mit('spaet', { alter: 18 }), 'tec') > 1 && lernFaktor(mit('schnitzel'), 'kra') > lernFaktor(mit('schnitzel'), 'tec'));
  ok('Eigenheiten: Straßenkicker spielt stärker, Trainingsweltmeister schwächer, Dauerläufer ermüdet langsamer', wertAuf(mit('strasse'), sp.pos) > wertAuf(ohneKopf, sp.pos) && wertAuf(mit('fleiss'), sp.pos) < wertAuf(ohneKopf, sp.pos) && belastung(mit('ausdauer')) < belastung(ohneKopf));
  const stimmung = an => { const S = neuesSpiel(5102), l = jugend(S).spieler; l.forEach((s, i) => { s.talent = 5; s.kopf = i * 8 + kopf('schule'); }); if (an) l[1].kopf = kopf('stimmung'); for (let i = 0; i < 25; i++) jugendWoche(S, zufall(i)); return koennen(l[0]); };
  ok('Eigenheiten: Eine Stimmungskanone lässt die anderen schneller lernen', stimmung(true) > stimmung(false));

  // Briefe
  ok('Talentbriefe: eigene Kennungen, Eigenheit gibt es, Platzhalter bekannt', new Set(EREIGNISSE.map(e => e.id)).size === EREIGNISSE.length && TALENTBRIEFE.every(e => (!e.art || kopf(e.art) >= 0) && (JSON.stringify(e).match(/\{\w+\}/g) ?? []).every(p => ['{talent}', '{abloese}'].includes(p))));
  ok('Talentbriefe: höchstens drei Antworten, keine Gedankenstriche, genug für vier Saisons', TALENTBRIEFE.length >= 24 && TALENTBRIEFE.every(e => e.wahl.length <= 3 && e.standard < e.wahl.length && !/[–—]/.test(JSON.stringify(e))));
  let texte = true, saetze = '';
  for (const e of TALENTBRIEFE) for (let w = 0; w < e.wahl.length; w++) {
    const S = neuesSpiel(5103); S.kasse = 1e6; if (e.art) jugend(S).spieler[0].kopf = kopf(e.art);
    const o = neuesEreignis(S, zufall(w), e.id), t = jugend(S).spieler.find(x => x.id === o?.spieler);
    if (!o || !t) { texte = false; saetze = e.id; continue; }
    const p = S.post.find(x => x.nr === o.nr), info = wirkungText(S, e.wahl[w].wirkung, e.wahl[w].wagnis), r = entscheide(S, w);
    if (!r.ok || !info || p.kopf !== t.kopf || p.von !== 'Jugendtrainer' || !p.text.includes(t.name) || /[{}]|undefined|NaN|null/.test(p.titel + p.text + info + medien(S).zeitung.map(z => z.titel).join()) || !importText(exportText(S)).ok) { texte = false; saetze = `${e.id}/${w}: ${p.text}`; }
  }
  ok('Talentbriefe: Jede Antwort lässt sich wählen, Text und Porträt stimmen, der Spielstand lädt danach', texte, saetze);
  const V = neuesSpiel(5104), ov = neuesEreignis(V, zufall(1), 'abwerbung'), tv = jugend(V).spieler.find(x => x.id === ov.spieler), preis = talentAbloese(V, tv), kv = V.kasse; entscheide(V, 0);
  ok('Abwerbung: Verkauf bringt die genannte Ablöse, das Talent ist weg', preis > 0 && V.kasse === kv + preis && !jugend(V).spieler.includes(tv) && V.buchungen.at(-1).art === 'transfers', { preis });
  for (const [name, weg] of [['Profivertrag', hochziehen], ['Entlassung', entlassen]]) {
    const H = neuesSpiel(5105), o = neuesEreignis(H, zufall(1), 'abwerbung'); eigenerVerein(H).kader.length = 20; weg(H, o.spieler);
    ok(`Talentbrief: erledigt sich nach ${name}`, medien(H).ereignis === null && H.post.find(p => p.nr === o.nr).text.includes('Hat sich erledigt') && !entscheide(H, 0).ok);
  }
  const M = neuesSpiel(5106), [m1, m2] = jugend(M).spieler; m1.talent = 4; const vor = koennen(m1), pausiert = koennen(m2); trainingsMonate(M, m1, 3); trainingsMonate(M, m2, -3);
  const pause = m2.pause; jugendWoche(M, zufall(3));
  ok('Trainingsmonate: Plus wirkt sofort, Minus ist eine Pause ohne Fortschritt', koennen(m1) > vor && pause > 1 && m2.pause === pause - 1 && koennen(m2) === pausiert);

  const T = neuesSpiel(5107), tage = talentTermine(T); let briefe = 0;
  for (const tag of tage) { T.spieltag = tag; medien(T).ereignis = null; neueMedienFragen(T, zufall(tag)); if (TALENTBRIEFE.some(b => b.id === medien(T).ereignis?.id)) briefe++; }
  ok('Talentbriefe: Termine liegen in der Saison, fast jeder bringt einen Brief', new Set(tage).size === tage.length && tage.every(t => t > 0 && t < T.plan.length) && briefe >= tage.length - 3, { tage, briefe });
  ok('Talentbriefe (Gegenprobe): ohne Talente kommt keiner', (() => { const X = neuesSpiel(5108); jugend(X).spieler = []; return neuesEreignis(X, zufall(1), '', true) === null; })());
  const zuf = neuesSpiel(5109); ok('Talentbriefe kommen nie als Zufallsereignis', Array.from({ length: 150 }, (_, i) => { medien(zuf).ereignis = null; medien(zuf).gesehen = []; zuf.post = []; return neuesEreignis(zuf, zufall(i)); }).every(o => o && !TALENTBRIEFE.some(b => b.id === o.id)));

  const alt = kopie(neuesSpiel(5110)); for (const s of alt.jugend.spieler) delete s.kopf; const ga = importText(exportText(alt));
  ok('Speichern: Talente aus älteren Spielständen bekommen Kopf und Eigenheit', ga.ok && ga.stand.jugend.spieler.every(s => eigenheit(s)));
  const falsch = kopie(neuesSpiel(5111)); falsch.jugend.spieler[0].kopf = 99;
  ok('Speichern (Gegenprobe): ein unmöglicher Kopf wird abgelehnt', !importText(exportText(falsch)).ok);
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests-nachwuchs.js')) {
  let rot = 0; nachwuchsTests((name, gut, info) => { if (!gut) rot++; console.log((gut ? 'OK   ' : 'ROT  ') + name + (!gut && info !== undefined ? ' ' + JSON.stringify(info) : '')); }); process.exitCode = rot ? 1 : 0;
}
