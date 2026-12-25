// Selbsttest für Feiern, Finale und Spielende. Wird von tests.js mit ausgeführt.
import { MOMENT, FEIERN, HEBEN, EHRENTITEL, VORHER, FINALE } from '../daten/feiern.js';
import { VEREINE, LIGEN } from '../daten/inhalte.js';
import { neuesSpiel, naechsteSaison, saisonVorbei, saisonAbschluss, tabelleSortiert, platz, eigenerVerein, ligaIds } from './liga.js';
import { sicher, momentNachSpiel, feiern, festJetzt, feierOffen, feierInhalt, feierWaehlen, feierBestellen, jubelBei, hebeStufe, pokalGehoben, urkunde, filmSzenen, ehrentafel, helden, oberste } from './feiern.js';
import { karriere, vertrauenSpieltag, entlassen, wechsleVerein } from './karriere.js';
import { spieltagSpielen } from './spieltag.js';
import { medien } from './medien.js';
import { exportText, importText, speichern, laden, loeschen, platzInfo } from './speicher.js';

const kopie = s => JSON.parse(JSON.stringify(s));
// Saison ohne Spiele, noch „rest“ Spieltage übrig: jeder Verein bekommt die angegebenen Punkte (Reihenfolge: wir zuerst)
function lage(seed, rest, punkte, eigen) {
  const s = neuesSpiel(seed, eigen), tag = s.plan.length - rest, ids = [s.eigen, ...ligaIds(s).filter(id => id !== s.eigen)];
  s.spieltag = tag; s.ergebnisse = Array.from({ length: tag }, () => []);
  ids.forEach((id, i) => { const p = punkte[i] ?? punkte.at(-1); s.tabelle[id] = { sp: tag, s: Math.floor(p / 3), u: p % 3, n: tag - Math.floor(p / 3) - p % 3, tf: 30 - i, tg: 10 + i, pkt: p }; });
  for (const l of s.ligen) for (const id of l) if (!ids.includes(id)) s.tabelle[id].sp = Math.min(tag, 2 * (l.length - 1));
  return s;
}
const speicher = () => ({ d: {}, setItem(k, v) { this.d[k] = String(v); }, getItem(k) { return this.d[k] ?? null; }, removeItem(k) { delete this.d[k]; } });
// Meister der 1. Liga nach dem letzten Spieltag
function titel(seed = 9100) {
  const v = VEREINE.find(x => x.stufe === LIGEN.length - 1).id, s = lage(seed, 0, [80, 60, 50, 40, 30], v);
  saisonAbschluss(s); return s;
}

export function feiernTests(ok) {
  // Texte
  const bekannt = ['verein', 'ort', 'liga', 'alt', 'held', 'kapitaen', 'tage'], alle = [...Object.values(MOMENT).flatMap(m => [...m.saetze, ...m.zeitung, m.banner]), ...Object.values(FEIERN).flatMap(f => [f.titel, f.text, ...f.wahl.flatMap(w => [w.name, w.folge, w.zeitung ?? ''])]), ...VORHER, ...FINALE.stille, FINALE.bus];
  ok('Feiern: nur bekannte Platzhalter, je drei Antworten, keine Marke im Text', alle.every(x => [...x.matchAll(/\{(\w+)\}/g)].every(m => bekannt.includes(m[1])) && !/bundesliga|schale/i.test(x)) && Object.values(FEIERN).every(f => f.wahl.length === 3));

  // Steht es fest?
  const a = lage(9001, 2, [30, 23, 20, 10]);
  ok('Sicher: 7 Punkte Vorsprung bei 2 Spielen Rest reichen, 6 Punkte noch nicht', sicher(a).meister && !sicher(lage(9001, 2, [30, 24, 20, 10])).meister);
  ok('Sicher: Aufstieg steht, wenn höchstens einer noch vorbeikommt', !sicher(lage(9001, 2, [27, 26, 20, 10])).meister && sicher(lage(9001, 2, [27, 26, 20, 10])).aufstieg && !sicher(lage(9001, 2, [27, 26, 25, 10])).aufstieg);
  ok('Sicher: In der 1. Liga gibt es keinen Aufstieg', !sicher(titel()).aufstieg && sicher(titel()).meister);

  // Der Moment kommt genau einmal, die Meisterschaft kann danach noch folgen
  const b = lage(9002, 2, [27, 26, 20, 10]), m1 = momentNachSpiel(b, {}, 'K. Test'), m2 = momentNachSpiel(b, {});
  ok('Moment: Aufstieg vorzeitig, nur einmal, mit Torschütze und Schlagzeile', m1?.art === 'aufstieg' && m1.tor === 'K. Test' && m1.wann.includes('2 Spieltage') && !m2 && festJetzt(b) === 'aufstieg' && medien(b).zeitung[0].thema === 'meisterfeier', m1);
  for (const z of ligaIds(b)) if (z !== b.eigen) b.tabelle[z].pkt = 10;
  ok('Moment: danach noch die Meisterschaft', momentNachSpiel(b, {})?.art === 'meister' && !momentNachSpiel(b, {}));
  const mitte = VEREINE.find(v => v.stufe === 3).id, kl = lage(9003, 0, [30, 60, 50, 45, 40, 20], mitte);
  ok('Moment: Klassenerhalt nur, wenn er vorher offen war', momentNachSpiel(kopie(kl), { klasse: false })?.art === 'klasse' && !momentNachSpiel(kopie(kl), { klasse: true }));

  // Feier am Saisonende: Meister der Kreisliga steigt auch auf
  const c = lage(9004, 0, [40, 20, 10]);
  saisonAbschluss(c);
  const inhalt = feierInhalt(c);
  ok('Feier: Meister und Aufsteiger zugleich feiern einmal, mit Pokal und Umzug im Dorf', feierOffen(c) === 'meister' && inhalt.pokal && inhalt.name === 'dorf' && inhalt.text.includes('Bezirksliga') && !/[{}]/.test(inhalt.text) && !c.vollendet, inhalt.text);
  const ie = importText(exportText(c));
  ok('Feier: offene Feier übersteht Export und Import', ie.ok && JSON.stringify(ie.stand.feiern) === JSON.stringify(c.feiern));
  const fans = c.verein.fans, kasse = c.kasse; feierWaehlen(c, 0);
  ok('Feier: Antwort wirkt genau einmal und bleibt als Foto', c.verein.fans > fans && c.kasse < kasse && !feierOffen(c) && feierWaehlen(c, 0) === null && c.album.length === 1 && c.album[0].art === 'doppel' && c.album[0].wahl === inhalt.wahl[0].name);
  const d = lage(9004, 0, [40, 20, 10]);
  saisonAbschluss(d); const e = kopie(d); feierWaehlen(d, 2); naechsteSaison(d); naechsteSaison(e);
  ok('Feier: Prämie hebt die Moral zum Start der neuen Saison, ohne Feier bleibt sie normal', Math.abs(medien(d).moral / medien(e).moral - 1.05) < 0.002 && !feierOffen(d) && !festJetzt(d), [medien(d).moral, medien(e).moral]);
  const p = neuesSpiel(9005); feierBestellen(p, 'pokal'); const mo = medien(p).moral; feierWaehlen(p, 1);
  ok('Feier: Pokalparty wirkt sofort', medien(p).moral > mo && p.album[0].art === 'pokal' && !feierOffen(p));
  const g = neuesSpiel(9006); feierBestellen(g, 'pokal'); entlassen(g, 'Test');
  ok('Feier: Wer entlassen ist, feiert nicht mehr, beim neuen Verein ist nichts offen', !feierOffen(g) && wechsleVerein(g, karriere(g).angebote[0]).ok && !feierOffen(g) && karriere(g).entlassungen === 1);

  // Pokal heben
  const bestes = HEBEN.anstieg * 1000;
  ok('Pokal heben: am lautesten auf dem Höhepunkt, zu früh und zu spät ist leiser, scheitern geht nicht', jubelBei(bestes) === 1 && jubelBei(bestes * 0.5) < 0.5 && jubelBei(bestes + 900) < 0.85 && hebeStufe(jubelBei(bestes)).fans === 3 && hebeStufe(jubelBei(0)).fans === 1);
  const h = neuesSpiel(9007), hf = h.verein.fans; pokalGehoben(h, bestes); ok('Pokal heben: guter Moment bringt Fans', h.verein.fans > hf || hf === 100);

  // Spielende
  const t = titel();
  ok('Ende: Titel in der 1. Liga vollendet die Karriere, es gibt keine neue Saison', oberste(t) && platz(t) === 1 && t.vollendet?.saison === t.saison && feierOffen(t) === 'titel' && naechsteSaison(t) === false && saisonVorbei(t));
  const zweiter = titel(9101); delete zweiter.vollendet; const alt = importText(exportText(zweiter));
  ok('Ende: ältere Spielstände mit früherem Titel spielen weiter', alt.ok && !alt.stand.vollendet && naechsteSaison(alt.stand) === true);
  const falsch = neuesSpiel(9008); falsch.vollendet = { saison: falsch.saison };
  ok('Ende: ohne Titel ist ein Spielstand nie vollendet', importText(exportText(falsch)).stand.vollendet === undefined);
  const arm = lage(9102, 0, [80, 60, 50], VEREINE.find(x => x.stufe === 7).id); arm.kasse = -1e9; vertrauenSpieltag(arm, 'niederlage');
  const arm2 = lage(9102, 1, [80, 60, 50], arm.eigen); arm2.kasse = -1e9; vertrauenSpieltag(arm2, 'niederlage');
  ok('Ende: Der Meister wird am letzten Spieltag nicht wegen leerer Kasse entlassen, vorher schon', !karriere(arm).entlassen && karriere(arm2).entlassen);

  // Urkunde, Ehrentitel, Ehrentafel
  const u = urkunde(t);
  ok('Urkunde: nennt Verein, Saisons, Startliga, Legende und mindestens einen Ehrentitel', u.verein === t.eigen && u.saisons === 1 && u.start === 7 && u.stufe === 'Legende' && u.ids.join() === 'treu' && u.titel.length === 1, u.ids);
  const v = kopie(t); v.chronik = [{ ...t.chronik[0], saison: 2027, bewegung: 'ab', platz: 18, pokal: true }, { ...t.chronik[0], saison: 2028, pokal: true, platz: 3 }, { ...t.chronik[0], saison: 2029, pokal: true, platz: 1 }];
  for (const x of eigenerVerein(v).kader.filter(s => eigenerVerein(v).aufstellung.includes(s.id)).slice(0, 3)) x.heimat = { v: v.eigen, seit: 2027, sp: 20 };
  karriere(v).stationen = [{ verein: VEREINE.find(x => x.stufe === 0).id, von: 2027, bis: 2027 }, { verein: v.eigen, von: 2028, bis: 0 }]; v.saison = 2029;
  ok('Ehrentitel: Jugend, Pokal, schneller Weg und Comeback werden erkannt', urkunde(v).ids.join() === 'jugend,pokal,blitz,steh' && EHRENTITEL.length === 5, urkunde(v).ids);
  ok('Karrierefilm: je Saison eine Szene, Vereinswechsel und Abstieg sichtbar', filmSzenen(v).map(x => x.bild).join() === 'debakel,sieg,kantersieg' && !filmSzenen(v)[0].neu);
  const sp = speicher(); speichern(t, 1, sp); speichern(t, 1, sp);
  const wieder = laden(1, sp), info = platzInfo(1, sp); loeschen(1, sp);
  ok('Ehrentafel: Karriere steht genau einmal darauf und übersteht das Löschen, der Spielstand lädt als vollendet', wieder?.vollendet && info.vollendet && !laden(1, sp) && ehrentafel(sp).length === 1 && ehrentafel(sp)[0].verein === t.eigen);
  sp.setItem(Object.keys(sp.d).find(k => k.includes('ehrentafel')), '[{"verein":"x"},5]'); ok('Ehrentafel: kaputte Einträge fallen weg', ehrentafel(sp).length === 0);

  // Ganze Saison: Helden sind echte Spieler, Album und Spielstand bleiben gültig
  const w = neuesSpiel(9010); for (const x of eigenerVerein(w).kader) for (const k in x.werte) x.werte[k] = Math.min(20, x.werte[k] + 4);
  let momente = 0; while (!saisonVorbei(w)) { const vor = sicher(w); spieltagSpielen(w); if (momentNachSpiel(w, vor)) momente++; }
  ok('Ganze Saison: starkes Team wird Meister, wird gefeiert und bleibt ladbar', tabelleSortiert(w)[0].id === w.eigen && momente >= 1 && momente <= 2 && feierOffen(w) === 'meister' && helden(w).torschuetze?.tore > 0 && importText(exportText(w)).ok, { platz: platz(w), momente });
  feiern(w);
}
