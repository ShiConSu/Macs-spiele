// Selbsttest für Briefe mit Fortsetzung. Wird von tests.js mit ausgeführt.
import { MEDIEN } from '../daten.js';
import { EREIGNISSE } from '../daten/medien.js';
import { GESCHICHTEN, FORTSETZUNGEN } from '../daten/fortsetzungen.js';
import { neuesSpiel, eigenerVerein, saisonVorbei, naechsteSaison } from './liga.js';
import { medien, entscheide, neuesEreignis, ereignisDaten, hatNachspiel, faedenBrief, medienNeueSaison, wahlName, AUSGAENGE } from './medien.js';
import { spieltagSpielen } from './spieltag.js';
import { karriere } from './karriere.js';
import { exportText, importText } from './speicher.js';
import { zufall } from './zufall.js';

const kopie = s => JSON.parse(JSON.stringify(s));
const sortiert = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
export function fortsetzungTests(ok) {
  const ids = FORTSETZUNGEN.map(e => e.id), ziele = Object.values(GESCHICHTEN).flatMap(g => [g.brief, ...(g.sonst ? [g.sonst] : [])]);
  ok('Fortsetzung: jede Geschichte beginnt bei einer echten Antwort und führt zu einem Brief', Object.entries(GESCHICHTEN).every(([k, g]) => {
    const [id, w, a] = k.split('/'), e = ereignisDaten(id), wahl = e?.wahl[+w];
    return wahl && (!a || (['gut', 'schlecht'].includes(a) && wahl.wagnis) || (AUSGAENGE.includes(a) && wahl.spiel)) && ids.includes(g.brief) && (!g.wenn || (['sieg', 'gerettet'].includes(g.wenn) && ids.includes(g.sonst))) && g.nach >= 1 && g.nach <= 60;
  }));
  ok('Fortsetzung: jeder Brief wird von einer Geschichte erreicht', ids.every(id => ziele.includes(id)), ids.filter(id => !ziele.includes(id)));
  // Nur bekannte Wirkungen und Platzhalter; spieler/talent nur, wenn der erste Brief davon handelt
  const WIRKUNG = ['kasse', 'umsatz', 'fans', 'vertrauen', 'ruf', 'laune', 'moral', 'frische', 'spielerFrische', 'monate'], schlecht = [];
  for (const e of FORTSETZUNGEN) {
    const j = JSON.stringify(e), wirk = e.wahl.flatMap(w => [w.wirkung, ...(w.wagnis ? [w.wagnis.gut, w.wagnis.schlecht] : [])]);
    if (!(e.wahl.length >= 2 && e.wahl.length <= 3 && e.wahl[e.standard] && (e.von || e.sponsor) && (e.von ?? '').length <= 40)) schlecht.push(e.id + ' Aufbau');
    if (!wirk.every(w => w && Object.keys(w).every(k => WIRKUNG.includes(k)) && !(w.kasse && w.umsatz))) schlecht.push(e.id + ' Wirkung');
    if (!(j.match(/\{\w+\}/g) ?? []).every(p => ['{spieler}', '{talent}', '{wer}', '{rivale}', '{verein}', '{gegner}', '{geld}', '{sponsor}'].includes(p))) schlecht.push(e.id + ' Platzhalter');
    if (wirk.some(w => w.laune) && !e.sponsor && e.id !== 'altesschild') schlecht.push(e.id + ' Laune ohne Sponsor');
    for (const [k, g] of Object.entries(GESCHICHTEN)) if (g.brief === e.id || g.sonst === e.id) {
      const a = ereignisDaten(k.split('/')[0]), ja = JSON.stringify(a);
      if ((j.includes('{spieler}') || j.includes('spielerFrische')) && !ja.includes('{spieler}')) schlecht.push(e.id + ' ohne Spieler');
      if ((e.talent || j.includes('{wer}')) && !a.talent) schlecht.push(e.id + ' ohne Talent');
    }
  }
  ok('Fortsetzung: Aufbau, Wirkungen und Platzhalter stimmen', !schlecht.length, schlecht);

  // Ablauf: Antwort, Wartezeit, Brief mit Rückblick
  const S = neuesSpiel(5101); medien(S).ereignis = null; neuesEreignis(S, zufall(1), 'platzwart');
  const hinweis = [0, 1, 2].map(i => hatNachspiel(S, 'platzwart', i)), r = entscheide(S, 2), f = medien(S).faeden[0];
  ok('Fortsetzung: nur Antworten mit Nachspiel tragen den Hinweis', hinweis.join() === 'true,true,true' && ![0, 1, 2].map(i => hatNachspiel(S, 'krisengipfel', i)).includes(true));
  ok('Fortsetzung: die Antwort startet die Geschichte und kündigt sie an', r.folge.endsWith('Fortsetzung folgt.') && medien(S).faeden.length === 1 && f.brief === 'maulwurf' && f.rest === 3);
  let tag = 0, frueh = false; while (medien(S).ereignis?.id !== 'maulwurf' && tag < 12) { spieltagSpielen(S); karriere(S).entlassen = false; tag++; if (tag < 3 && medien(S).ereignis?.id === 'maulwurf') frueh = true; }
  const p = S.post.find(x => x.nr === medien(S).ereignis?.nr);
  ok('Fortsetzung: der Brief kommt nach der Wartezeit, vom Platzwart und mit Rückblick', !frueh && tag >= 3 && tag <= 9 && p?.von === 'Platzwart' && p.rueck.includes('Der Platzwart streikt') && p.rueck.includes('Aussitzen') && !medien(S).faeden.some(x => x.brief === 'maulwurf'), { tag, von: p?.von, rueck: p?.rueck });
  const geladen = importText(exportText(S));
  ok('Fortsetzung: offene Geschichten und Rückblick überleben Sichern und Laden', geladen.ok && sortiert(geladen.stand.medien) === sortiert(S.medien) && geladen.stand.post.find(x => x.nr === p.nr).rueck === p.rueck);
  entscheide(S, 1);
  ok('Fortsetzung: eine Fortsetzung kann selbst weitergehen', medien(S).faeden.some(x => x.brief === 'maulwurffamilie'));
  // Wiederholung erst nach ein paar Saisons
  const jetzt = hatNachspiel(S, 'platzwart', 2); S.saison += MEDIEN.geschichtePause; const spaeter = hatNachspiel(S, 'platzwart', 2); S.saison -= MEDIEN.geschichtePause;
  ok('Fortsetzung: dieselbe Geschichte kommt erst nach einigen Saisons wieder', !jetzt && spaeter);

  // Spieler: derselbe wie damals; ist er weg, entfällt die Geschichte
  const D = neuesSpiel(5102); medien(D).ereignis = null; const sp = neuesEreignis(D, zufall(3), 'disco').spieler; entscheide(D, 2); medien(D).faeden[0].rest = 0;
  const weg = kopie(D); eigenerVerein(weg).kader = eigenerVerein(weg).kader.filter(s => s.id !== sp); faedenBrief(weg, zufall(1)); faedenBrief(D, zufall(1));
  const wer = eigenerVerein(D).kader.find(s => s.id === sp).name;
  ok('Fortsetzung: es geht um denselben Spieler wie im ersten Brief', medien(D).ereignis?.id === 'polonaise' && medien(D).ereignis.spieler === sp && D.post[0].text.includes(wer));
  ok('Fortsetzung: ist der Spieler verkauft, entfällt die Geschichte', !medien(weg).ereignis && !medien(weg).faeden.length);
  // Verkauftes Talent: Name bleibt, auch nach Laden
  const T = neuesSpiel(5103); let t = null; for (let i = 0; i < 60 && !t; i++) { medien(T).ereignis = null; t = neuesEreignis(T, zufall(i), 'abwerbung'); if (!t) { spieltagSpielen(T); karriere(T).entlassen = false; if (saisonVorbei(T)) naechsteSaison(T); } }
  if (t) {
    entscheide(T, 0); const name = medien(T).faeden[0].wer; medien(T).faeden[0].rest = 0; medien(T).ereignis = null; faedenBrief(T, zufall(1)); const L = importText(exportText(T));
    ok('Fortsetzung: ein verkauftes Talent schreibt eine Karte mit seinem Namen', L.ok && T.post[0].titel === `Eine Karte von ${name}` && entscheide(L.stand, 0).folge.includes(name), T.post[0].titel);
  }
  // Lage entscheidet: Versprechen gehalten oder nicht
  const V = neuesSpiel(5104); for (let i = 0; i < 4; i++) { spieltagSpielen(V); karriere(V).entlassen = false; }
  const brief = pkt => { const X = kopie(V), faden = { brief: 'wortgehalten', wenn: 'gerettet', sonst: 'wortgebrochen', rest: 0, spieler: 0, wer: 'x', rueck: 'x' }; X.tabelle[X.eigen].pkt = pkt; medien(X).ereignis = null; medien(X).faeden = [faden]; faedenBrief(X, zufall(1)); return medien(X).ereignis?.id; };
  ok('Fortsetzung: Tabellenlage entscheidet, ob das Versprechen gehalten wurde', brief(99) === 'wortgehalten' && brief(-9) === 'wortgebrochen', [brief(99), brief(-9)]);
  // Saisonwechsel, Vereinswechsel, kaputte Daten
  const W = kopie(S), n = medien(W).faeden.length; medienNeueSaison(W); const bleibt = medien(W).faeden.length === n; medienNeueSaison(W, true);
  ok('Fortsetzung: läuft über den Saisonwechsel weiter und endet beim Vereinswechsel', n > 0 && bleibt && medien(W).faeden.length === 0);
  const K = kopie(S); K.medien.faeden = [{ brief: 'quatsch', rest: 1 }]; K.medien.erzaehlt = { quatsch: 2027 }; const A = kopie(S); delete A.medien.faeden; delete A.medien.erzaehlt; const ka = importText(exportText(K));
  ok('Fortsetzung: alte Spielstände laden, Unsinn fällt weg', ka.ok && !ka.stand.medien.faeden && importText(exportText(A)).ok);
  const N = neuesSpiel(5105); medien(N).ereignis = null; const ne = neuesEreignis(N, zufall(2), 'streit'), nn = eigenerVerein(N).kader.find(s => s.id === ne.spieler).name;
  ok('Ereignis: Antworten nennen den Spieler beim Namen', wahlName(N, ereignisDaten('streit').wahl[1]) === `${nn} bestrafen` && entscheide(N, 1).wahl === `${nn} bestrafen`);
  // Nie als Zufall
  {
  // Abwechslung über Saisons: Ungesehenes zuerst, danach das Älteste, auch nach dem Laden und bei alten Spielständen
  const A = neuesSpiel(9750), frei = X => { medien(X).ereignis = null; medien(X).gesehen = []; }, ziehe = (X, i) => { frei(X); return neuesEreignis(X, zufall(i))?.id; };
  const reihe = Array.from({ length: 25 }, (_, i) => ziehe(A, i));
  ok('Abwechslung: 25 Briefe über Saisongrenzen hinweg, keiner doppelt', new Set(reihe).size === 25 && !reihe.includes(undefined), reihe);
  const erste = reihe[0]; medien(A).zuletzt = Object.fromEntries(EREIGNISSE.map(e => [e.id, A.saison])); medien(A).zuletzt[erste] = A.saison - 3; frei(A);
  const geladen = importText(exportText(A)).stand;
  ok('Abwechslung: sind alle gesehen, kommt der älteste zuerst, auch nach dem Laden', ziehe(geladen, 1) === erste, medien(geladen).zuletzt?.[erste]);
  frei(A); medien(A).zuletzt = { quatsch: A.saison, [erste]: 'x', lied: A.saison }; ok('Abwechslung: falsche Angaben im Spielstand fallen weg', JSON.stringify(medien(importText(exportText(A)).stand).zuletzt) === JSON.stringify({ lied: A.saison }));
  frei(A); delete medien(A).zuletzt; medien(A).zeitung = [{ saison: A.saison - 1, spieltag: 3, titel: 'x', thema: 'lied' }, { saison: A.saison, spieltag: 1, titel: 'y', thema: 'steuerpruefer_held' }]; medien(A).gesehen = ['hund']; const alt = importText(exportText(A)).stand; neuesEreignis(alt, zufall(2));
  ok('Abwechslung: alte Spielstände lernen aus Zeitung und laufender Saison', medien(alt).zuletzt.lied === A.saison - 1 && medien(alt).zuletzt.steuerpruefer === A.saison && medien(alt).zuletzt.hund === A.saison, medien(alt).zuletzt);
  }
  const Z = kopie(V); ok('Fortsetzung: kommt nie zufällig, auch nicht als Talentbrief', Array.from({ length: 200 }, (_, i) => { const X = kopie(Z); medien(X).ereignis = null; medien(X).gesehen = []; return neuesEreignis(X, zufall(i), '', i % 2 === 1)?.id; }).every(id => !id || !ereignisDaten(id).fortsetzung));
  // Jeder Brief lässt sich zustellen und beantworten, Texte bleiben ohne offene Platzhalter und kurz genug
  const fehler = []; const st = eigenerVerein(V).kader[3].id;
  for (const e of FORTSETZUNGEN.filter(x => !x.talent)) e.wahl.forEach((w, i) => {
    const X = kopie(V); medien(X).ereignis = null; if (!neuesEreignis(X, zufall(i), e.id, false, { spieler: st, wer: 'Paul Test', rueck: 'Test' })) return e.sponsor && !X.verein.sponsoren.haupt ? 0 : fehler.push(e.id);
    const q = X.post[0], lang = q.text.length; entscheide(X, i); if (/[{}]/.test(q.titel + q.text + medien(X).zeitung.map(z => z.titel).join())) fehler.push(e.id + ' Klammer'); if (lang > 420 || q.text.length >= 1000) fehler.push(e.id + ' lang ' + lang);
  });
  ok('Fortsetzung: jeder Brief lässt sich beantworten, ohne offene Platzhalter und nicht zu lang', !fehler.length, fehler);
}
