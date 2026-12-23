// Selbsttest für die Zentrale: Form, Mannschaftsteile, Rotation, Aufgaben und Verlaufsleiste. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, spielerVon, pruefeAufstellung, plaetze, besteElf, naechstesSpiel } from './liga.js';
import { starteSpieltag, naechsteMinute, spieltagSpielen, laufVorbei, meinSpiel } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { TEILE, STADION_BILDER, teileFuer, bauplatz } from '../daten/stadionbild.js';
import { STADION } from '../daten/inhalte.js';
import { MUEDE, formVon, mannschaftsteile, rotation, rotiere, aufgaben, merkeVerlauf, verlaufStelle, verlaufOk, VERLAUF_MAX } from './zentrale.js';

const kopie = x => JSON.parse(JSON.stringify(x));

export function zentraleTests(ok) {
  const s = neuesSpiel(777);
  ok('Zentrale: ohne Spiele ist die Form leer', formVon(s, s.eigen).length === 0);
  for (let i = 0; i < 6; i++) spieltagSpielen(s);
  // Form aus den Ergebnissen nachgerechnet, für alle Vereine
  const soll = id => s.ergebnisse.slice(-5).map(t => t.find(e => e.heim === id || e.gast === id)).filter(Boolean).map(e => { const [i, d] = e.heim === id ? [e.th, e.tg] : [e.tg, e.th]; return i > d ? 'S' : i < d ? 'N' : 'U'; }).join('');
  const ids = Object.keys(s.vereine), formen = ids.map(id => formVon(s, id).join(''));
  ok('Zentrale: Form zeigt die letzten 5 Ergebnisse, das neueste rechts (S, U und N kommen vor)', ids.every((id, i) => formen[i] === soll(id) && formen[i].length === 5) && ['S', 'U', 'N'].every(z => formen.some(f => f.includes(z))));
  // Gegnerische Werte ansehen ändert nichts am Spielstand
  const vorher = JSON.stringify(s), { heim, gast } = naechstesSpiel(s), teile = [mannschaftsteile(s, heim), mannschaftsteile(s, gast)];
  ok('Zentrale: Stärkevergleich liefert drei Werte je Verein und ändert den Spielstand nicht', teile.every(t => ['abwehr', 'mittelfeld', 'sturm'].every(k => t[k] > 0 && t[k] <= 20)) && JSON.stringify(s) === vorher);

  // Rotation: müde raus, frisch rein, nur wenn jemand da ist
  const R = neuesSpiel(778), v = eigenerVerein(R); besteElf(v);
  for (const sp of v.kader) sp.frische = v.aufstellung.includes(sp.id) ? 40 : 100;
  const plan = rotation(v), alteElf = [...v.aufstellung], muedeVorher = v.aufstellung.map(id => spielerVon(v, id)).filter(x => x.frische < MUEDE).length;
  ok('Zentrale: müde Elf steht als Aufgabe da', aufgaben(R).some(a => a.id === 'muede' && a.art === 'achtung'));
  const n = rotiere(v), pos = plaetze(v);
  ok('Rotieren: tauscht müde gegen frische Spieler derselben Position, Elf bleibt gültig', n === plan.length && n >= 3 && pruefeAufstellung(v).ok && new Set(v.aufstellung).size === 11 &&
    v.aufstellung.every((id, i) => id === alteElf[i] || (spielerVon(v, id).frische >= MUEDE && spielerVon(v, id).pos === pos[i].pos)) && v.aufstellung.map(id => spielerVon(v, id)).filter(x => x.frische < MUEDE).length === muedeVorher - n, { n });
  for (const sp of v.kader) sp.frische = 100;
  ok('Rotieren: frische Elf bleibt unverändert, keine Aufgabe', rotation(v).length === 0 && !aufgaben(R).some(a => a.id === 'muede'));
  v.aufstellung[4] = 0;
  ok('Zentrale: Lücke in der Elf ist die erste Aufgabe', aufgaben(R)[0]?.id === 'elf');
  R.kasse = -500;
  ok('Zentrale: Minus auf dem Konto ist eine Aufgabe', aufgaben(R).some(a => a.id === 'kasse') && !aufgaben(s).some(a => a.id === 'kasse' && s.kasse >= 0));

  // Verlaufsleiste ist reine Anzeige: gleiches Spiel mit und ohne
  const A = kopie(s), B = kopie(s); starteSpieltag(A); starteSpieltag(B);
  let toreGezaehlt = [0, 0];
  for (let i = 0; i < 200 && !laufVorbei(A); i++) {
    const e = naechsteMinute(A); naechsteMinute(B); merkeVerlauf(A.lauf, meinSpiel(A), e);
    for (const x of e) if (x.spiel === meinSpiel(A) && x.art === 'tor') toreGezaehlt[x.seite]++;
  }
  const { druck, ...ohne } = A.lauf;
  ok('Verlaufsleiste: ändert das Spiel nicht und zeigt Druck', JSON.stringify(ohne) === JSON.stringify(B.lauf) && druck.flat().some(x => x > 0) && verlaufOk(druck));
  ok('Verlaufsleiste: nach jedem Tor steht dort ein Balken', meinSpiel(A).tore_liste.every(t => druck[t.seite][verlaufStelle(t.minute)] >= 3) && toreGezaehlt[0] === meinSpiel(A).tore[0]);
  ok('Verlaufsleiste: Minute 1 vorn, Minute 45 im 9. Balken, Minute 120 im letzten', verlaufStelle(1) === 0 && verlaufStelle(45) === 8 && verlaufStelle(46) === 9 && verlaufStelle(120) === VERLAUF_MAX - 1 && verlaufStelle(999) === VERLAUF_MAX - 1);
  // Karten in der Leiste: jede Karte des Spieltags steht mit Minute und Seite in sp.karten
  const kartenOk = A.lauf.spiele.every(sp => (sp.karten ?? []).length === sp.stat[0].gelb + sp.stat[0].rot + sp.stat[1].gelb + sp.stat[1].rot && (sp.karten ?? []).every(k => sp.stat[k.seite].gelb + sp.stat[k.seite].rot > 0));
  ok('Verlaufsleiste: alle Karten sind gemerkt', kartenOk && A.lauf.spiele.some(sp => sp.karten?.length), A.lauf.spiele.map(sp => (sp.karten ?? []).length).join(','));
  { const K = kopie(A); meinSpiel(K).karten = [{ minute: 12, seite: 0, art: 'blau' }]; const K2 = kopie(A); delete meinSpiel(K2).karten;
    ok('Speichern: kaputte Karten werden abgelehnt, fehlende sind erlaubt', !importText(exportText(K)).stand?.lauf && importText(exportText(K2)).stand?.lauf?.spiele.length === K2.lauf.spiele.length && importText(exportText(A)).stand?.lauf?.spiele.some(sp => sp.karten?.length)); }
  // Speichern: mit, ohne und mit kaputter Leiste
  const S = kopie(s); starteSpieltag(S);
  for (let i = 0; i < 30; i++) merkeVerlauf(S.lauf, meinSpiel(S), naechsteMinute(S));
  S.lauf.ticker = [{ text: 'Tor!', farbe: '#ffffff', m: '12', art: 'tor' }, { text: "13'  alter Eintrag", farbe: '#ffffff' }];
  const mit = importText(exportText(S)), alt = kopie(S); delete alt.lauf.druck;
  const lade = aendern => { const X = kopie(S); aendern(X.lauf); const e = importText(exportText(X)); return e.ok && !!e.stand.lauf; };
  ok('Speichern: laufendes Spiel mit Verlaufsleiste und Tickerzeichen bleibt erhalten', mit.ok && JSON.stringify(mit.stand.lauf.druck) === JSON.stringify(S.lauf.druck) && mit.stand.lauf.ticker[0].art === 'tor');
  ok('Speichern: laufendes Spiel von vor der Verlaufsleiste lädt weiter', importText(exportText(alt)).stand?.lauf && lade(() => {}));
  ok('Speichern: kaputte Verlaufsleiste oder falsche Tickerzeichen werden verworfen', !lade(l => { l.druck[0][3] = 99; }) && !lade(l => { l.druck = [[1]]; }) && !lade(l => { l.ticker[0].m = { boese: 1 }; }) && !lade(l => { l.ticker[0].art = 'x'.repeat(40); }));
  // Dorfplatz-Bild: jeder Ausbau ändert das Bild oder hat einen Bauplatz, jedes Teil hat Bild und Lage
  const namen = a => teileFuer(a).map(t => t.name).join(), alles = { heim: 1, internat: 1, shop: 1, dach: 1, flutlicht: 1 };
  ok('Stadionbild: jedes Teil hat Bild und Lage, jeder Ausbau einen Bauplatz', [0, 1, 2, 3].every(steh => [0, 1, 2].every(tribuene => teileFuer({ ...alles, steh, tribuene }).every(t => STADION_BILDER.includes(t.name) && (TEILE[t.name] || t.name.startsWith('sitze'))))) && STADION.every(b => bauplatz(b.id, { steh: 0 }).length > 0));
  ok('Stadionbild: Dach ohne Tribüne bekommt eine kleine, hohe Tribüne das hohe Dach, Neubeginn ist leer', namen({ dach: 1 }) === 'tribuene,dach,sitze' && namen({ dach: 1, tribuene: 2 }) === 'tribuene2,dach2,sitze2' && namen({}) === '');
}

// In Node direkt ausführbar: node kern/tests-zentrale.js
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests-zentrale.js')) {
  zentraleTests((name, b, info) => { console.log((b ? 'OK   ' : 'ROT  ') + name + (info !== undefined && !b ? ' ' + JSON.stringify(info) : '')); if (!b) process.exitCode = 1; });
}
