// Selbsttest für die aufgeräumte Post: Alltägliches steckt im Wochenbericht. Wird von tests.js mit ausgeführt.
import { WERTE } from '../daten.js';
import { neuesSpiel, eigenerVerein, saisonVorbei, naechsteSaison, schreibePost, ungelesen, ungeleseneBerichte, berichtKurz } from './liga.js';
import { spieltagSpielen } from './spieltag.js';
import { medien } from './medien.js';
import { karriere } from './karriere.js';
import { aufgaben } from './zentrale.js';
import { exportText, importText } from './speicher.js';

const kopie = s => JSON.parse(JSON.stringify(s));
export function postTests(ok) {
  const S = neuesSpiel(6101), f = []; let briefe = 0, tage = 0, mitAusfall = null;
  for (let sa = 0; sa < 2; sa++) {
    while (!saisonVorbei(S)) {
      const vor = S.postNr; spieltagSpielen(S); karriere(S).entlassen = false; tage++;
      const neu = S.post.filter(p => p.nr > vor), b = neu.filter(p => p.bericht && / ?Spieltag: /.test(p.titel)), aus = !!b[0]?.teile?.some(t => t.art === 'ausfall');
      if (b.length !== 1) f.push(`${tage}: ${b.length} Berichte`);
      if (b[0]?.gelesen === aus) f.push(`${tage}: neu nur bei Ausfällen`);
      if (neu.some(p => /^(Training: |Ausfälle für|Ausverkauft|Neuer Sponsor|Neue Sponsoren)/.test(p.titel))) f.push(`${tage}: Alltag als eigener Brief`);
      if (S.post.filter(p => p.bericht && !p.gelesen).length > 1) f.push(`${tage}: alte Berichte noch neu`);
      if (S.sammel) f.push(`${tage}: Sammlung nicht geleert`);
      if (b[0]?.teile && !berichtKurz(b[0])) f.push(`${tage}: Kurzfassung leer`);
      if (aus && !saisonVorbei(S)) mitAusfall ??= kopie(S);
      briefe += neu.filter(p => !p.bericht).length;
    }
    if (!sa) naechsteSaison(S);
  }
  ok('Post: jeder Spieltag bringt genau einen Wochenbericht, der Alltag steht darin', !f.length, f.slice(0, 5));
  ok('Post: im Schnitt höchstens zwei echte Briefe je Spieltag', briefe / tage <= 2, briefe / tage);
  const brief = mitAusfall?.post.find(p => p.teile?.[0].art === 'ausfall'), a = mitAusfall && aufgaben(mitAusfall).find(x => x.id === 'ausfall');
  ok('Post: Ausfälle stehen im Bericht ganz oben und unter „Zu erledigen“', !!brief && a?.ziel[2] === brief.nr && a.text.length > 2 && !a.text.includes('Ich habe'), a);
  ok('Post: Wochenberichte zählen nicht als neue Briefe', (() => { const X = kopie(mitAusfall); X.post.forEach(p => { p.gelesen = !p.bericht; }); return ungelesen(X) === 0 && ungeleseneBerichte(X) > 0 && !aufgaben(X).some(x => x.id === 'post'); })());
  ok('Post: außerhalb des Spieltags kommt das Trainingslager als eigener Bericht', (() => { const X = neuesSpiel(6102); schreibePost(X, 'training', { anzahl: 1, e: '', ort: 'Im Trainingslager', liste: 'Test' }); return X.post[0].bericht === true && X.post[0].titel === 'Training: 1 Fortschritt'; })());
  // Sichern und Laden, kaputte Teile, ältere Spielstände
  const g = importText(exportText(mitAusfall));
  ok('Post: Wochenberichte überleben Sichern und Laden', g.ok && JSON.stringify(g.stand.post) === JSON.stringify(mitAusfall.post));
  const K = kopie(mitAusfall); K.post.find(p => p.teile).teile = [{ art: 'quatsch' }]; const k = importText(exportText(K));
  ok('Post: ein kaputter Bericht verliert nur seine Teile', k.ok && k.stand.post.length === K.post.length && !k.stand.post.find(p => p.nr === K.post.find(q => q.teile).nr).teile);
  const alt = neuesSpiel(6103); spieltagSpielen(alt); alt.post.forEach(p => { delete p.bericht; delete p.teile; p.gelesen = false; });
  alt.post.unshift({ nr: ++alt.postNr, saison: alt.saison, spieltag: 1, von: 'Co-Trainer', titel: 'Ausfälle für den 2. Spieltag', text: 'Test', gelesen: false }); const n = importText(exportText(alt));
  ok('Post: ältere Spielstände werden sortiert, alte Berichte gelten als gelesen', n.ok && n.stand.post.filter(p => p.bericht).length >= 2 && n.stand.post.every(p => !p.bericht || p.gelesen) && n.stand.post.some(p => !p.bericht && !p.gelesen));
  ok('Post: das Postfach bleibt begrenzt', S.post.length <= WERTE.postMax && !!medien(S) && !!eigenerVerein(S));
}
