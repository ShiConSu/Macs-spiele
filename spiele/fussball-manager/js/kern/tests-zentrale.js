// Selbsttest für die Zentrale: Form, Mannschaftsteile, Rotation, Aufgaben und Verlaufsleiste. Wird von tests.js mit ausgeführt.
import { neuesSpiel, eigenerVerein, spielerVon, pruefeAufstellung, plaetze, besteElf, naechstesSpiel, stufeVon } from './liga.js';
import { platzSchritt } from './geld.js';
import { starteSpieltag, naechsteMinute, spieltagSpielen, laufVorbei, meinSpiel } from './spieltag.js';
import { exportText, importText } from './speicher.js';
import { TEILE, STADION_BILDER, teileFuer, bauplatz } from '../daten/stadionbild.js';
import { ORT_TEILE, ORT_BILDER, ORT_BAUPLATZ, ortTeile } from '../daten/stadionort.js';
import { ARENA_BILDER, ARENA_TEILE, ARENA_TOP, ARENA_BAUPLATZ, UNTERRANG, OBERRANG } from '../daten/arenaort.js';
import { geplanteTeile, balkenOrt } from '../daten/baustelle.js';
import { STADION } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { VEREINE } from '../daten/vereine.js';
import { bauen, ausbauFertig, ausbauName, ausbauText, ausbauNutzen, ausbauDef, gesperrt, naechsteStufe, fremdesStadion, stadionBild, stadionNachher, bauSperre, zuschauer, UMZUG_DABEI } from './verein.js';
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
  ok('Stadionbild: jedes Teil hat Bild und Lage, jeder Ausbau einen Bauplatz', [0, 1, 2, 3].every(steh => [0, 1, 2].every(tribuene => teileFuer({ ...alles, steh, tribuene }).every(t => STADION_BILDER.includes(t.name) && (TEILE[t.name] || t.name.startsWith('sitze'))))) && STADION.filter(b => !['umzug', 'parkplatz'].includes(b.id)).every(b => bauplatz(b.id, { steh: 0 }).length > 0));
  const ort = a => ortTeile({ rang: 1, heim: 1, ...a }), ortNamen = a => ort(a).map(t => t.name ?? 'leute').join(',');
  ok('Stadionbild: auch im neuen Stadion hat jedes Teil Bild und Lage, jeder sichtbare Ausbau einen Bauplatz', [1, 2, 3].every(rang => ort({ rang, heim: 2, shop: 2, internat: 2, parkplatz: 1 }).every(t => t.leute || (ORT_BILDER.includes(t.name) && ORT_TEILE[t.name]))) && ['heim', 'internat', 'shop', 'tribuene', 'steh', 'parkplatz', 'heizung'].every(id => ORT_BAUPLATZ[id]?.length));
  ok('Stadionbild: neues Stadion beginnt klein, die Dächer hinter den Toren liegen über den Zuschauern', ortNamen({}) === 'sitze1,leute' && ortNamen({ rang: 3 }).endsWith('leute,tordachl,tordachr'));

  // Umzug vom Dorfplatz ins Stadion
  const U = neuesSpiel(779), uv = U.verein; U.kasse = 1e9; Object.assign(uv.stadion, { umzug: 0, dach: 0, flutlicht: 0, heim: 1, shop: 0, internat: 0, parkplatz: 0 });
  uv.plaetze = { steh: 1000, sitz: 200 };
  ok('Umzug: auf dem kleinen Dorfplatz gesperrt, ebenso Parkplatz und zweite Stufen', ['umzug', 'parkplatz', 'heim'].every(id => gesperrt(U, id) && !naechsteStufe(U, id) && !bauen(U, id).ok) && !gesperrt(U, 'shop'));
  uv.plaetze = { steh: VEREIN.ortMax[0] - 200, sitz: 200 };
  ok('Umzug: Bei 5.000 Plätzen ist der Dorfplatz voll, der Umzug geht', gesperrt(U, 'steh') && gesperrt(U, 'tribuene') && !gesperrt(U, 'umzug') && ausbauName(U, 'heim') === 'Vereinsheim');
  const klein = stufe => { const K = neuesSpiel(780, VEREINE.find(v => v.stufe === stufe).id); K.verein.stadion.umzug = 0; K.verein.plaetze = { steh: 400, sitz: 100 }; return K; };
  ok('Umzug: ab der Regionalliga auch mit kleinem Platz, darunter nicht', !gesperrt(klein(4), 'umzug') && naechsteStufe(klein(4), 'umzug').kosten > 0 && gesperrt(klein(3), 'umzug') === 'ab der Regionalliga');
  const fans = uv.fans, n0 = naechsteStufe(U, 'umzug'), geld = U.kasse, b = bauen(U, 'umzug');
  ok('Umzug: kostet den genannten Preis und bringt neue Plätze', b.ok && geld - U.kasse === n0.kosten && uv.baustellen[0].plus === n0.plus && n0.plus > 0);
  uv.baustellen = []; ausbauFertig(U, 'umzug', n0.plus);
  ok('Umzug: Plätze ziehen mit, fehlende Gebäude sind dabei, Fans freuen sich', uv.plaetze.steh === VEREIN.ortMax[0] - 200 + n0.plus && uv.plaetze.sitz === 200 && Object.keys(UMZUG_DABEI[1]).every(k => uv.stadion[k] === 1) && uv.fans > fans);
  ok('Umzug: Danach gibt es zweite Stufen, Parkplatz und größere Ränge, die Arena braucht mehr Plätze', ['heim', 'shop', 'internat', 'parkplatz', 'steh', 'tribuene'].every(id => naechsteStufe(U, id)) && ausbauName(U, 'heim') === 'Klubhaus' && gesperrt(U, 'umzug') && !naechsteStufe(U, 'umzug') && ausbauName(U, 'umzug') === 'Umzug in die Arena');
  uv.plaetze = { steh: 90000, sitz: 90000 }; const gegner = naechstesSpiel(U).gast === U.eigen ? naechstesSpiel(U).heim : naechstesSpiel(U).gast, besucher = zuschauer(U, gegner).gesamt; uv.stadion.parkplatz = 1;
  ok('Parkplatz: bringt etwa 5 % mehr Zuschauer', Math.abs(zuschauer(U, gegner).gesamt / besucher - VEREIN.parkplatz[1]) < 0.01);
  // Zweiter Umzug in die Arena
  Object.assign(uv.stadion, { umzug: 1, heim: 1, shop: 2, internat: 1, parkplatz: 0 }); uv.plaetze = { steh: 10000, sitz: VEREIN.ortMax[1] - 10000 };
  const n2 = naechsteStufe(U, 'umzug');
  ok('Arena: Bei 25.000 Plätzen ist das Stadion voll, der Umzug in die Arena geht', gesperrt(U, 'steh') && gesperrt(U, 'tribuene') && n2?.stufe === 2 && n2.kosten > n0.kosten);
  ausbauFertig(U, 'umzug', n2.plus);
  ok('Arena: Alle Gebäude sind modern, Parkplatz ist dabei, mehr Umzüge gibt es nicht', uv.stadion.umzug === 2 && ['heim', 'shop', 'internat'].every(k => uv.stadion[k] === 2) && uv.stadion.parkplatz === 1 && !naechsteStufe(U, 'umzug') && !gesperrt(U, 'umzug') && naechsteStufe(U, 'steh') && naechsteStufe(U, 'tribuene'));
  ok('Arena: jede Stufe hat Bild, Sitze und Lage, alle Sitzblöcke liegen in der linken Bildhälfte', [1, 2, 3].every(r => ARENA_BILDER.includes('arena' + r) && ARENA_TEILE['sitze' + r]) && ['steh', 'tribuene', 'heizung'].every(id => ARENA_BAUPLATZ[id]) && [...UNTERRANG.bloecke, ...OBERRANG.bloecke].every(b => b.plaetze > 0 && [...b.hinten, ...b.vorn].every(([x]) => x < 1360)));
  ok('Arena: dritte Stufe und Parkhaus gibt es nur hier, mit eigenem Namen, danach ist Schluss', [['heim', 'Klubwelt'], ['shop', 'Megastore'], ['internat', 'Leistungszentrum'], ['parkplatz', 'Parkhaus']].every(([id, name]) => {
    const vorher = uv.stadion[id]; uv.stadion.umzug = 1; const zu = gesperrt(U, id) === 'erst in der Arena' && !naechsteStufe(U, id) && ausbauName(U, id) !== name; uv.stadion.umzug = 2;
    const da = ausbauName(U, id) === name && naechsteStufe(U, id)?.stufe === vorher + 1 && ausbauNutzen(U, id).kurz; ausbauFertig(U, id);
    return zu && da && ausbauName(U, id) === name && ausbauText(U, id) !== ausbauDef(id).text && !naechsteStufe(U, id) && !gesperrt(U, id);
  }));
  ok('Arena: voll ausgebaut wird gespeichert und wieder geladen', (() => { const x = importText(exportText(U)); return (x.stand ?? x)?.verein?.stadion.heim === 3; })());
  ok('Arena: Top-Gebäude haben für jede Stufe der Ränge ein Bild und einen Bauplatz', Object.keys(ARENA_TOP).every(k => [1, 2, 3].every(n => ARENA_BILDER.includes(`${k}3_${n}`)) && ARENA_BAUPLATZ[k]) && ARENA_BAUPLATZ.parkplatz);
  // Baustellen: Das künftige Teil steht mit Umriss da, der Fortschrittsbalken hat immer einen Platz im Bild
  const baue = (umzug, stadion, plaetze, id, plus = 0) => { Object.assign(uv.stadion, { heim: 0, shop: 0, internat: 0, dach: 0, flutlicht: 0, heizung: 0, parkplatz: 0, umzug }, stadion); uv.plaetze = { steh: plaetze[0], sitz: plaetze[1] }; uv.baustellen = [{ id, rest: 2, kosten: 1, plus }]; return [stadionBild(U), stadionNachher(U)]; };
  const g1 = { heim: 1, shop: 1, internat: 1, dach: 1, flutlicht: 1 }, g2 = { ...g1, heim: 2, shop: 2, internat: 2, parkplatz: 1 };
  const faelle = [[0, {}, [150, 90], 'heim'], [0, {}, [150, 90], 'shop'], [0, {}, [150, 90], 'internat'], [0, {}, [150, 90], 'dach'], [0, {}, [150, 90], 'flutlicht'], [0, {}, [190, 90], 'steh', 50], [0, {}, [590, 90], 'steh', 50], [0, {}, [1990, 90], 'steh', 50], [0, {}, [150, 90], 'tribuene', 50], [0, { dach: 1 }, [150, 490], 'tribuene', 50],
    ...['heim', 'shop', 'internat', 'parkplatz'].flatMap(id => [[1, g1, [6000, 3000], id], [2, g2, [9000, 18000], id]]), [1, g1, [6000, 3900], 'tribuene', 500], [1, g1, [6000, 11900], 'steh', 500], [2, g2, [9000, 25900], 'tribuene', 500], [2, g2, [9000, 40900], 'tribuene', 500]];
  const imBild = p => p && p[0] > 0 && p[0] < 1440 && p[1] > -20 && p[1] < 810;
  ok('Baustelle: Jeder sichtbare Ausbau zeigt sein neues Teil mit Umriss und Platz für den Balken', faelle.every(f => { const [a, z] = baue(...f), t = geplanteTeile(a, z); return t.length > 0 && t.every(x => x.umriss?.length > 3 && x.umriss.every(q => q.every(Number.isFinite))) && imBild(balkenOrt(f[3], a, z)); }));
  ok('Baustelle: Ohne neues Teil steht der Balken am Bauplatz, beim Umzug gibt es keinen', [[0, {}, [300, 20], 'steh', 10], [1, g1, [6000, 1000], 'steh', 10], [2, g2, [9000, 18000], 'tribuene', 10], [0, {}, [150, 20], 'heizung'], [1, g1, [6000, 3000], 'heizung'], [2, g2, [9000, 18000], 'heizung']].every(f => { const [a, z] = baue(...f); return !geplanteTeile(a, z).length && imBild(balkenOrt(f[3], a, z)); }) && (() => { const [a, z] = baue(0, {}, [150, 20], 'umzug'); return z === null && !geplanteTeile(a, z).length && !balkenOrt('umzug', a, z); })());
  uv.baustellen = []; ok('Baustelle: ohne Bau ist nichts geplant', stadionNachher(U) === null);
  // Mehrere Baustellen gleichzeitig
  const M = neuesSpiel(790), mv = M.verein; M.kasse = 1e7;
  const mk = M.kasse, start = ['steh', 'dach', 'heizung'].map(id => bauen(M, id).ok), kosten = mv.baustellen.reduce((x, b) => x + b.kosten, 0);
  ok('Mehrere Baustellen: laufen gleichzeitig, jede kostet sofort, keine doppelt', start.every(Boolean) && !bauen(M, 'dach').ok && mv.baustellen.length === 3 && mk - M.kasse === kosten && kosten > 0);
  const nur = stadionNachher(M, 'dach'), zusammen = stadionNachher(M);
  ok('Mehrere Baustellen: das Bild zeigt alle zusammen oder eine einzelne', nur.dach === 1 && !nur.heizung && zusammen.dach === 1 && zusammen.heizung === 1);
  const mi = importText(exportText(M)).stand?.verein.baustellen;
  ok('Mehrere Baustellen: überstehen Speichern und Laden', JSON.stringify(mi) === JSON.stringify(mv.baustellen));
  const altM = JSON.parse(exportText(M)); altM.stand.verein.bau = altM.stand.verein.baustellen[1]; delete altM.stand.verein.baustellen;
  ok('Mehrere Baustellen: alter Spielstand mit einer Baustelle lädt weiter', importText(JSON.stringify(altM)).stand?.verein.baustellen.map(b => b.id).join() === 'dach');
  const doppelt = JSON.parse(exportText(M)); doppelt.stand.verein.baustellen.push(doppelt.stand.verein.baustellen[0]);
  ok('Mehrere Baustellen: doppelte Baustelle im Spielstand wird abgelehnt', !importText(JSON.stringify(doppelt)).ok);
  for (let i = 0; i < 3; i++) spieltagSpielen(M); // Stehplätze und Rasenheizung brauchen drei Spieltage, das Dach vier
  ok('Mehrere Baustellen: jede wird nach ihrer eigenen Bauzeit fertig', mv.stadion.steh === 1 && mv.stadion.heizung === 1 && mv.stadion.dach === 0 && mv.baustellen.map(b => b.id).join() === 'dach');
  Object.assign(mv.stadion, { umzug: 0 }); mv.plaetze = { steh: 3000, sitz: 1500 };
  ok('Umzug: wartet, bis alle Baustellen fertig sind, und läuft dann allein', !gesperrt(M, 'umzug') && bauSperre(M, 'umzug') && !bauen(M, 'umzug').ok && (mv.baustellen = [], bauen(M, 'umzug').ok) && !bauen(M, 'shop').ok);
  mv.baustellen = []; mv.plaetze = { steh: 3000, sitz: VEREIN.ortMax[0] - 3000 - platzSchritt(stufeVon(M), 'steh') };
  ok('Mehrere Baustellen: geplante Plätze zählen bei der Obergrenze mit', bauen(M, 'steh').ok && !bauen(M, 'tribuene').ok);
  // Spielstand von vor dem Umzug
  const altstand = (steh, stadion) => { const x = kopie(neuesSpiel(780)); x.verein.plaetze = { steh, sitz: 100 }; Object.assign(x.verein.stadion, { heim: 0, shop: 0, dach: 0 }, stadion); delete x.verein.stadion.umzug; delete x.verein.stadion.parkplatz; return importText(exportText(x)); };
  const grossAlt = altstand(6000), kleinAlt = altstand(900), g = (grossAlt.stand ?? grossAlt)?.verein, k = (kleinAlt.stand ?? kleinAlt)?.verein;
  ok('Alter Spielstand: ab 5.000 Plätzen schon umgezogen, darunter noch auf dem Dorfplatz', g?.stadion.umzug === 1 && g.stadion.heim === 1 && g.stadion.parkplatz === 0 && k?.stadion.umzug === 0 && k.stadion.heim === 0);
  const a1 = altstand(30000), st1 = (a1.stand ?? a1)?.verein?.stadion, zwischenstand = kopie(neuesSpiel(781));
  zwischenstand.verein.plaetze = { steh: 10000, sitz: 20000 }; Object.assign(zwischenstand.verein.stadion, { umzug: 1, heim: 1, parkplatz: 0 });
  const st2 = importText(exportText(zwischenstand)).stand?.verein.stadion;
  ok('Alter Spielstand: über 25.000 Plätzen steht der Verein in der modernen Arena', [st1, st2].every(x => x?.umzug === 2 && x.heim === 2 && x.parkplatz === 1));
  const orte = Object.keys(U.vereine).concat(VEREINE.map(x => x.id)).map(id => fremdesStadion(U, id));
  ok('Stadionbild: Gegner spielen je nach Größe auf Dorfplatz, im Stadion oder in der Arena', orte.every(x => x.umzug === x.gross) && [0, 1, 2].every(n => orte.some(x => x.umzug === n)));
  ok('Stadionbild: Dach ohne Tribüne bekommt eine kleine, hohe Tribüne das hohe Dach, Neubeginn ist leer', namen({ dach: 1 }) === 'tribuene,dach,sitze' && namen({ dach: 1, tribuene: 2 }) === 'tribuene2,dach2,sitze2' && namen({}) === '');
}

// In Node direkt ausführbar: node kern/tests-zentrale.js
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests-zentrale.js')) {
  zentraleTests((name, b, info) => { console.log((b ? 'OK   ' : 'ROT  ') + name + (info !== undefined && !b ? ' ' + JSON.stringify(info) : '')); if (!b) process.exitCode = 1; });
}
