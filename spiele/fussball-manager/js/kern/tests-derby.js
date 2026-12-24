// Selbsttest für Rivale und Derby. Wird von tests.js mit ausgeführt.
import { DERBY, TRAINERTYPEN, WETTEN, URSPRUNG, DERBYBRIEF, DERBY_SCHLAGZEILEN, WETTE_REMIS } from '../daten/derby.js';
import { neuesSpiel, ligaIds, eigenerVerein, saisonVorbei, naechsteSaison, naechstesSpiel, vereinsDaten } from './liga.js';
import { rivale, istDerby, derbySteht, trainerVon, bilanz, derbys, bilanzText, derbyPruefen, derbyFans, derbyZuschauer, derbyFouls, derbyLage, nachDerby, pruefeDerby } from './derby.js';
import { medien, entscheide, neuesEreignis, wirkungText } from './medien.js';
import { starteSpieltag, beendeSpieltag, spieltagSpielen, meinSpiel } from './spieltag.js';
import { ausgaben, artikel } from './zeitung.js';
import { karriere, wechsleVerein } from './karriere.js';
import { zuschauer } from './verein.js';
import { exportText, importText } from './speicher.js';
import { zufall } from './zufall.js';

const kopie = s => JSON.parse(JSON.stringify(s));
// Spielt bis direkt vor das nächste Derby
function bisDerby(s) { while (!saisonVorbei(s)) { if (derbySteht(s) && s.spieltag) return s; spieltagSpielen(s); karriere(s).entlassen = false; } return s; }

export function derbyTests(ok) {
  // Texte
  const typen = TRAINERTYPEN, texte = typen.flatMap(t => [...t.spott, ...t.ausrede, ...t.triumph, ...t.remis]), alle = [...texte, ...WETTEN.flatMap(w => Object.values(w)), ...URSPRUNG, ...WETTE_REMIS];
  ok('Derby: sechs Trainertypen, je sechs Sticheleien, kein Satz doppelt', typen.length === 6 && typen.every(t => t.spott.length >= 6 && t.ausrede.length >= 4 && t.triumph.length >= 3 && t.remis.length >= 2) && new Set(alle).size === alle.length);
  const fremd = alle.flatMap(x => [...x.matchAll(/\{(\w+)\}/g)].map(m => m[1])).filter(k => !['ort', 'gegnerort', 'verein', 'rivale', 'trainer', 'ich', 'du'].includes(k));
  ok('Derby: nur bekannte Platzhalter, Schlagzeilen nennen Verein und Ergebnis', !fremd.length && Object.values(DERBY_SCHLAGZEILEN).flat().every(x => x.includes('{verein}') && x.includes('{ich}:{du}')), fremd.join());

  // Wer ist der Rivale?
  const st = neuesSpiel(4711), riv = rivale(st);
  ok('Derby: Rivale spielt in der eigenen Liga und wird im ersten Brief vorgestellt', ligaIds(st).includes(riv) && riv !== st.eigen && st.post.some(p => p.titel.includes(vereinsDaten(riv).name) && !/[{}]/.test(p.text)) && !derbyPruefen(st));
  ok('Derby: zwei Partien je Saison', st.plan.flat().filter(([h, g]) => istDerby(st, h, g)).length === 2);
  const viele = Array.from({ length: 12 }, (_, i) => neuesSpiel(6000 + i));
  ok('Derby: neue Karriere, anderer Rivale und Trainer', new Set(viele.map(rivale)).size >= 3 && new Set(viele.map(s => trainerVon(s, rivale(s)).typ.id)).size >= 3);
  ok('Derby: Trainer bleibt derselbe', trainerVon(st, riv).name === trainerVon(kopie(st), riv).name && trainerVon(st, riv).name.length <= 40);

  // Brief vor dem Derby
  const s = bisDerby(neuesSpiel(4711)), brief = s.post.find(p => p.nr === medien(s).ereignis?.nr);
  ok('Derby: Brief kommt vor dem Derby, ohne offene Platzhalter', medien(s).ereignis?.id === 'derby' && brief.titel.includes(vereinsDaten(riv).name) && !/[{}]/.test(brief.text), brief?.text);
  ok('Derby: Brief kommt nur vor dem Derby', neuesEreignis(neuesSpiel(4711), zufall(1), 'derby') === null || derbySteht(neuesSpiel(4711)));
  const l = derbyLage(s);
  ok('Derby: Vergleich zeigt Plätze, Stärken und Gelbsperren', l.platz.every(p => p >= 1 && p <= ligaIds(s).length) && l.staerke.every(x => x > 0) && Array.isArray(l.gelb));
  ok('Derby: Knöpfe nennen die geltenden Zahlen', wirkungText(s, DERBYBRIEF.wahl[0].wirkung).includes(`+${DERBY.wette}`) && wirkungText(s, DERBYBRIEF.wahl[1].wirkung).includes('Moral +3 %') && DERBYBRIEF.wahl[DERBYBRIEF.standard].wirkung.derby === 'ruhig');

  // Wirkung
  const mit = (wahl) => { const x = kopie(s); if (wahl !== null) entscheide(x, wahl); return x; };
  const wette = mit(0), konter = mit(1), ruhig = mit(2);
  ok('Derby: Wette verdreifacht die Fanwirkung', derbyFans(wette, riv, 'sieg') === DERBY.fansSieg + DERBY.wette && derbyFans(wette, riv, 'niederlage') === -DERBY.fansNiederlage - DERBY.wette && derbyFans(ruhig, riv, 'sieg') === DERBY.fansSieg && derbyFans(wette, riv, 'remis') === 0 && derbyFans(wette, 'anderer', 'sieg') === 0);
  ok('Derby: Zurücksticheln heizt das Spiel an, Coolbleiben beruhigt es', derbyFouls(konter) > derbyFouls(wette) && derbyFouls(wette) > derbyFouls(ruhig) && medien(konter).moral > 1);
  starteSpieltag(konter); const lauf = importText(exportText(konter));
  ok('Derby: Hitze gilt nur im eigenen Derby und übersteht das Neuladen', meinSpiel(konter).hitze === DERBY.fouls.kontern && konter.lauf.spiele.filter(x => x.hitze).length === 1 && lauf.ok && meinSpiel(lauf.stand).hitze === DERBY.fouls.kontern);
  const z = zuschauer(s, riv), ohne = kopie(s); ohne.derby.rival = null;
  ok('Derby: mehr Interesse an Karten', derbyZuschauer(s, riv) === DERBY.zuschauer && z.wunsch > zuschauer(ohne, riv).wunsch * 1.15);

  // Nach dem Derby
  const w2 = kopie(wette); beendeSpieltag((starteSpieltag(w2), w2)); const b = bilanz(w2), medien0 = brief.nr, post = w2.post.find(p => /^Derby/.test(p.titel) && p.nr > medien0);
  ok('Derby: Bilanz zählt, Rivale meldet sich, die Wette wird eingelöst', derbys(w2, riv) === 1 && post && !/[{}]/.test(post.text) && post.text.includes('Die Wette') && w2.derby.antwort === '', post?.text);
  const a = ausgaben(w2)[0], art = artikel(w2, a);
  ok('Derby: Zeitung macht mit dem Derby auf', new RegExp(`${b[3]}:${b[4]}`).test(a.titel[0]) && a.titel[0].includes(vereinsDaten(w2.eigen).name) && art.satz.every(x => !/[{}]/.test(x)));
  const drei = kopie(ruhig); for (const [i, d] of [[2, 1], [0, 0], [1, 3]]) nachDerby(drei, i, d);
  ok('Derby: Bilanz über mehrere Jahre', bilanzText(drei) === '1 Sieg, 1 Remis, 1 Niederlage' && bilanz(drei)[4] === 3, bilanzText(drei));
  const spott = kopie(s), reihe = []; for (let i = 0; i < 6; i++) { medien(spott).ereignis = null; neuesEreignis(spott, zufall(i), 'derby'); reihe.push(spott.post[0].text.match(/„[^“]+“/g)); nachDerby(spott, 1, 0); }
  ok('Derby: sechs Derbys lang keine Stichelei und keine Wette doppelt', new Set(reihe.map(x => x[0])).size === 6 && new Set(reihe.map(x => x[1])).size === 6);

  // Auf- und Abstieg
  const auf = kopie(drei), andere = auf.ligen[1][0]; auf.ergebnisse = [];
  [auf.ligen[0], auf.ligen[1]] = [auf.ligen[0].map(id => (id === riv ? andere : id)), auf.ligen[1].map(id => (id === andere ? riv : id))];
  derbyPruefen(auf); const neu = rivale(auf);
  ok('Derby: steigt der Rivale aus der Liga, gibt es einen neuen', neu !== riv && ligaIds(auf).includes(neu) && auf.post[0].titel.startsWith('Unser Erzrivale'));
  auf.ligen = kopie(drei).ligen; derbyPruefen(auf);
  ok('Derby: kommt der alte Rivale nach, lebt die Feindschaft samt Bilanz wieder auf', rivale(auf) === riv && derbys(auf, riv) === 3 && auf.post[0].titel.startsWith('Alter Rivale') && auf.post[0].text.includes('1 Sieg'));
  const sw = kopie(w2); while (!saisonVorbei(sw)) { spieltagSpielen(sw); karriere(sw).entlassen = false; } const vorher = derbys(sw, riv); naechsteSaison(sw);
  ok('Derby: nach dem Saisonwechsel steht ein Rivale aus der eigenen Liga fest', vorher === 2 && ligaIds(sw).includes(rivale(sw)) && importText(exportText(sw)).ok);
  const vw = neuesSpiel(4712), ziel = ligaIds(vw).find(id => id !== vw.eigen); karriere(vw).angebote = [ziel];
  ok('Derby: neuer Verein, eigener Rivale', wechsleVerein(vw, ziel).ok && vw.eigen === ziel && rivale(vw) !== ziel && ligaIds(vw).includes(rivale(vw)));

  // Speichern: alte Spielstände bekommen einen Rivalen, schon gespielte Derbys dieser Saison zählen mit
  const alt = kopie(w2); delete alt.derby; const geladen = importText(exportText(alt));
  ok('Derby: Spielstand ohne Rivalen bekommt beim Laden einen', geladen.ok && ligaIds(geladen.stand).includes(rivale(geladen.stand)) && derbys(geladen.stand, rivale(geladen.stand)) === geladen.stand.ergebnisse.flat().filter(e => istDerby(geladen.stand, e.heim, e.gast)).length);
  const heil = importText(exportText(w2)), kaputt = kopie(w2); kaputt.derby = { rival: 'gibtsnicht', bilanz: 7 };
  ok('Derby: Rivale und Bilanz überleben Sichern und Laden, Unsinn wird ersetzt', heil.ok && JSON.stringify(heil.stand.derby) === JSON.stringify(pruefeDerby(w2.derby, [w2.eigen, riv])) && importText(exportText(kaputt)).ok);
  ok('Derby: läuft nie als Zufallsereignis', Array.from({ length: 60 }, (_, i) => { const x = kopie(ruhig); medien(x).gesehen = []; return neuesEreignis(x, zufall(i))?.id; }).every(id => id !== 'derby') && !!naechstesSpiel(ruhig) && !!eigenerVerein(ruhig));
}
