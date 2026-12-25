// Tests für die Mini-Games (Krisen): Regeln, Schwierigkeit mit Testspielern, Texte
import { BRAND, neuerBrand, schritt as brandSchritt, deckelDrauf, gerettet, ergebnis as brandErgebnis, bilanz as brandBilanz } from './brand.js';
import { neuesSpiel, saisonVorbei, euro } from './liga.js';
import { spieltagSpielen } from './spieltag.js';
import { medien, neuesEreignis, entscheide, vorDemSpiel, krisenTermine, geldWert, geldVon, wirkeAus, AUSGAENGE } from './medien.js';
import { speichern, laden, exportText, importText } from './speicher.js';
import { karriere } from './karriere.js';
import { zufall } from './zufall.js';
import { EREIGNISSE } from '../daten/medien.js';
import { PRUEFER, BELEGE, neuePruefung, schritt, ablegen, beleg, ordnung, ergebnis, bilanz } from './pruefer.js';

import { SCHWALBE, neueSchule, schritt as sprung, druecke, lasse, plan, laufDauer, laufWeg, absprungZeit, flugDauer, anteil as glaubwuerdig, ergebnis as schulErgebnis, bilanz as schulBilanz } from './schwalbe.js';
import { SICHTEN, neueSichtung, schritt as sichtSchritt, waehle as sichtWaehle, ballhoehe, anteil as sichtAnteil, ergebnis as sichtErgebnis, STOERUNG, neueStoerungen, verdeckt } from './sichten.js';
import { sichtung, freieKoepfe, neuerJahrgang, jugend } from './jugend.js';
import { staerke } from './spieler.js';
import { KOEPFE } from '../daten/nachwuchs.js';
import { PHRASE, neueRunde, aufgabe, waehle, schritt as frage, ergebnis as phrasenErgebnis, bilanz as phrasenBilanz, satz } from './phrasen.js';
import { PHRASEN, ZITATE, KETTEN, FRAGEN } from '../daten/phrasen.js';
import { schreibePost } from './liga.js';
import { startKasse } from './geld.js';
import { vorstandsLaune } from './vorstand.js';
import { buchhalterLage } from './verein.js';

const DT = 1 / 60;
// links: 1 löscht immer das linke Feuer zuerst (richtig bei Sturm), −1 das rechte, 0 das größte
function brandSpieler(seed, reakt, deckel, variante = '', links = 0) {
  const b = neuerBrand(seed, variante); let ziel = null, warte = reakt, d = 0;
  while (!b.fertig) {
    warte -= DT; const g = b.punkte.find(p => p.fett); if (deckel && g.glut > 0 && (d += DT) > reakt * 1.6) { deckelDrauf(b); d = 0; }
    if ((!ziel || ziel.glut <= 0) && warte <= 0) { ziel = b.punkte.filter(p => p.glut > 0 && (!p.fett || !deckel)).sort((a, c) => (links ? links * (a.x - c.x) : c.glut - a.glut))[0] ?? null; warte = reakt; }
    brandSchritt(b, DT, reakt < 90 && ziel?.glut > 0 && !b.leer ? ziel : null);
  }
  return b;
}
// leise: lässt los, sobald der Schläfer unruhig wird, und wartet, bis er wieder schnarcht
function pruefSpieler(seed, { lesen, reakt, immer = false, alles = false, variante = '', leise = false }) {
  const p = neuePruefung(seed, ['kreisliga', 'profi', 'bundesliga'][seed % 3], variante), gesehen = []; let nr = -1, warte = 0, halt = false, pause = false;
  while (!p.fertig) {
    gesehen.push(p.blick); if (p.nr !== nr) { nr = p.nr; warte = lesen; halt = false; } warte -= DT;
    if (warte <= 0) { if (!alles && !beleg(p).peinlich && p.rein === 0) { ablegen(p); continue; } halt = !p.sperre && (immer || gesehen[Math.max(0, gesehen.length - 1 - Math.round(reakt * 60))] === 'liest'); if (leise && (pause = p.laerm > 0.68 || pause && p.laerm > 0.3)) halt = false; }
    schritt(p, DT, halt);
  }
  return p;
}
// Testspieler: trifft jeden Zeitpunkt auf ± fehler Sekunden, schreien: 'gut', 'ewig' oder 'nie'
function schulSpieler(seed, fehler, schreien = 'gut', variante = '') {
  const p = neueSchule(seed, variante), r = zufall(seed), w = () => (r.zahl() * 2 - 1) * fehler; let phase = '', ziel = 0, auf = 0;
  while (!p.fertig) {
    sprung(p, DT); if (p.nr + p.phase !== phase) { phase = p.nr + p.phase; const e = w(); auf = plan(p).zone + w(); ziel = p.phase === 'lauf' ? absprungZeit(p) + e : p.phase === 'flug' ? flugDauer(p) * plan(p).pose + e : 0.3; }
    if (p.gedrueckt === null && p.phase !== 'wertung' && p.t >= ziel && !(p.phase === 'schrei' && schreien === 'nie')) druecke(p);
    if (p.schreit && schreien === 'gut' && p.laut >= auf) lasse(p);
  }
  return p;
}
// Testspieler am Sichtungstag: klickt nach `warten` Sekunden, wahl(p) sagt, wen
const ALLE = [...Array(KOEPFE).keys()];
function sichtSpieler(seed, warten, wahl) {
  const p = neueSichtung(seed, ALLE);
  while (!p.fertig) { sichtSchritt(p, DT); if (p.phase === 'zeigen' && p.t >= warten) sichtWaehle(p, wahl(p)); }
  return p;
}
const ruhigster = p => { const u = k => (k.raus || k.gipfel.length < 3 ? 9 : (Math.max(...k.gipfel) - Math.min(...k.gipfel)) / k.basis); return p.kinder.reduce((b, k, i) => (u(k) < u(p.kinder[b]) ? i : b), 0); };
// Testspieler: liest start + karte Sekunden je Antwort und kennt so viele Phrasen; blind tippt sofort irgendwas
function phrasenSpieler(seed, { start, karte = 0, kennt = 1, blind = false }) {
  const p = neueRunde(seed), r = zufall(seed * 7 + 1); let nr = -1, zuege = [];
  while (!p.fertig) {
    const a = aufgabe(p);
    if (p.nr !== nr && p.phase === 'frage') { nr = p.nr; const f = () => 0.75 + r.zahl() * 0.5; let t = (start + karte * a.karten.length) * f(); zuege = (a.art === 'kette' ? a.teile : [a.ende]).map((x, i) => { const k = blind || r.zahl() > kennt ? r.ganz(0, a.karten.length - 1) : a.karten.indexOf(x); if (i) t += 0.75 * f(); return [t, k]; }); }
    if (p.phase === 'frage' && zuege.length && p.t >= zuege[0][0]) waehle(p, zuege.shift()[1]);
    frage(p, DT); p.meldungen.length = 0;
  }
  return p;
}
const anteil = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)).filter(Boolean).length / n;

export function minispielTests(ok) {
  ok('Brand: wer löscht und den Deckel nutzt, rettet den Stand meistens', anteil(40, s => brandErgebnis(brandSpieler(s, 0.6, true)) === 'held') >= 0.7);
  ok('Brand: Nichtstun brennt alles nieder', anteil(10, s => brandErgebnis(brandSpieler(s, 99, false)) === 'abgebrannt') === 1);
  ok('Brand: endet spätestens nach der festen Zeit, Anteil bleibt zwischen 0 und 1', [1, 2, 3].every(s => { const b = brandSpieler(s, 99, false); return b.t <= BRAND.dauer + 0.1 && gerettet(b) >= 0 && gerettet(b) <= 1; }));

  ok('Prüfer: wer liest und rechtzeitig loslässt, besteht meistens', anteil(60, s => ergebnis(pruefSpieler(s, { lesen: 0.9, reakt: 0.35 })) === 'held') >= 0.8);
  ok('Prüfer: stures Schreddern fliegt auf', anteil(40, s => pruefSpieler(s, { lesen: 0.6, reakt: 0, immer: true }).verdacht >= 1) >= 0.9);
  ok('Prüfer: alles schreddern reicht nie für die Bestnote', anteil(40, s => ergebnis(pruefSpieler(s, { lesen: 0.3, reakt: 0.2, alles: true })) === 'held') === 0);
  ok('Prüfer: Nichtstun fällt durch', ergebnis(pruefSpieler(1, { lesen: 99, reakt: 0 })) === 'abgebrannt');
  ok('Prüfer: gleicher Startwert, gleiche Belege', JSON.stringify(neuePruefung(7).belege) === JSON.stringify(neuePruefung(7).belege) && neuePruefung(7).belege[0].peinlich);
  const a = neuePruefung(3); a.blick = 'schaut'; a.rest = 5; a.seit = 0;
  for (let i = 0; i < 6; i++) schritt(a, DT, true); const vorher = a.verdacht; for (let i = 0; i < 60; i++) schritt(a, DT, true);
  ok('Prüfer: kurze Gnadenzeit, danach zählt ein Blick nur einmal, bis man loslässt', vorher === 0 && Math.abs(a.verdacht - PRUEFER.ertappt) < 1e-9);
  const c = neuePruefung(4); ablegen(c); ok('Prüfer: peinlicher Beleg im Ordner macht verdächtig', c.verdacht === PRUEFER.falschAbgelegt && c.falsch === 1);
  const d = neuePruefung(5); for (let i = 0; i < 10; i++) schritt(d, DT, true); ok('Prüfer: ein angefressener Beleg lässt sich nicht mehr ablegen', d.rein > 0 && !ablegen(d));
  ok('Prüfer: genug Belege je Ort, keiner doppelt, alle passen auf den Zettel', Object.values(BELEGE).every(o => o.peinlich.length >= PRUEFER.peinlich && o.echt.length >= PRUEFER.anzahl - PRUEFER.peinlich && new Set([...o.peinlich, ...o.echt].map(b => b[0])).size === o.peinlich.length + o.echt.length && [...o.peinlich, ...o.echt].every(b => b[0].length <= 25)));
  ok('Prüfer: Ordnung bleibt zwischen 0 und 1', [1, 2, 3, 4].every(s => { const o = ordnung(pruefSpieler(s, { lesen: 0.2, reakt: 1, immer: s % 2 === 0 })); return o >= 0 && o <= 1; }));

  ok('Schwalbe: wer ordentlich trifft, besteht meistens', anteil(60, s => schulErgebnis(schulSpieler(s, 0.08)) === 'held') >= 0.8);
  ok('Schwalbe: endloses Schreien bringt nur Gelbe Karten und fällt durch', anteil(20, s => { const p = schulSpieler(s, 0.05, 'ewig'); return schulErgebnis(p) === 'abgebrannt' && schulBilanz(p).zahlen[2] === SCHWALBE.spruenge && schulBilanz(p).zahlen[4] === SCHWALBE.spruenge; }) === 1);
  ok('Schwalbe: ohne Schrei gibt es keinen Durchmarsch', anteil(20, s => schulErgebnis(schulSpieler(s, 0.05, 'nie')) === 'held') === 0);
  ok('Schwalbe: Nichtstun läuft von allein zu Ende und fällt durch', (() => { const p = neueSchule(1); for (let i = 0; i < 60 * 60 && !p.fertig; i++) sprung(p, DT); return p.fertig && schulErgebnis(p) === 'abgebrannt' && glaubwuerdig(p) === 0 && p.gesamt < 40; })());
  ok('Schwalbe: wer beim Landen schon drückt, schreit sofort los, wer vorher loslässt, nicht', (() => { const los = halten => { const p = neueSchule(3); while (p.t < laufDauer(p) * SCHWALBE.ziel) sprung(p, DT); druecke(p); druecke(p); druecke(p); if (!halten) lasse(p); for (let i = 0; i < 200 && p.phase === 'flug'; i++) sprung(p, DT); return p.phase === 'schrei' && p.schreit; }; return los(true) && !los(false); })());
  ok('Schwalbe: zu frühes Klicken im Anlauf zählt nicht, ein zweiter Klick im Flug auch nicht', (() => { const p = neueSchule(2); sprung(p, 0.1); const frueh = druecke(p); while (p.t < laufDauer(p) * SCHWALBE.ziel) sprung(p, DT); druecke(p); sprung(p, 0.1); druecke(p); const n = p.noten[1]; sprung(p, 0.4); return !frueh && p.noten[0] === 10 && !druecke(p) && p.noten[1] === n; })());
  ok('Sichtungstag: je Runde genau ein Talent, sechs verschiedene, kein Kind doppelt in einer Runde', [1, 2, 3, 4].every(s => { const p = neueSichtung(s, ALLE); return p.gruppen.every((g, i) => g.length === SICHTEN.kinder[i] && g.filter(k => k.talent).length === 1 && new Set(g.map(k => k.kopf)).size === g.length) && new Set(p.gruppen.map(g => g.find(k => k.talent).kopf)).size === SICHTEN.runden; }));
  ok('Sichtungstag: wer auf die Ballhöhe schaut, findet fast alle Talente', anteil(40, s => sichtSpieler(s, 4, ruhigster).gefunden.length >= 5) >= 0.95);
  ok('Sichtungstag: Raten bringt so gut wie nie die Bestnote', anteil(200, s => { const r = zufall(s); return sichtErgebnis(sichtSpieler(s, 1, p => r.ganz(0, p.kinder.length - 1))) === 'held'; }) <= 0.03);
  ok('Sichtungstag: Nichtstun läuft zu Ende und fällt durch', (() => { const p = sichtSpieler(1, 99, () => 0); return p.fertig && sichtErgebnis(p) === 'abgebrannt' && sichtAnteil(p) === 0 && p.punkte.length === SICHTEN.runden; })());
  ok('Sichtungstag: beim Talent fällt der Ball nie, die Höhe bleibt gleich', [1, 2, 3, 4, 5].every(s => { const p = neueSichtung(s, ALLE); for (let i = 0; i < 600; i++) { sichtSchritt(p, DT); const k = p.kinder.find(k => k.talent); if (k.unten || ballhoehe(k) > k.basis * 1.05 || k.gipfel.some(h => Math.abs(h / k.basis - 1) > SICHTEN.ruhig + 1e-9)) return false; } return true; }));
  ok('Sichtungstag: zweiter Versuch zählt halb, zwei Fehlgriffe beenden die Runde', (() => { const los = n => { const p = neueSichtung(5, ALLE); sichtSchritt(p, DT); const f = p.kinder.map((k, i) => [k, i]).filter(([k]) => !k.talent).map(([, i]) => i); for (let i = 0; i < n; i++) sichtWaehle(p, f[i]); const w = sichtWaehle(p, p.kinder.findIndex(k => k.talent)); return [p.punkte[0], w]; }; return los(0)[0] === 10 && los(1)[0] === 5 && los(2)[0] === 0 && !los(2)[1]; })());
  ok('Sichtungstag: Störungen erst ab Runde 2, nie zwei gleiche oder gleichzeitig, alle fünf Arten kommen vor', [...Array(40).keys()].every(s => {
    const l = neueStoerungen(s); return l.every((x, i) => x.length === STOERUNG.runden[i] && x.every((a, k) => !k || (a.ab > x[k - 1].bis && a.art !== x[k - 1].art))) && new Set(l.flat().map(x => x.art)).size === 5;
  }));
  ok('Sichtungstag: keine Störung verdeckt einen Ball in einem Stück länger als 2,5 Sekunden', [...Array(40).keys()].every(s => neueStoerungen(s).every(l => [150, 400, 706, 950, 1200].every(x => {
    let am = 0, max = 0; for (let t = 0; t < 13; t += 0.05) { am = verdeckt(l, t, x) ? am + 0.05 : 0; max = Math.max(max, am); } return max <= 2.5;
  }))));
  ok('Sichtungstag: Ausgang bestimmt Zahl und Stärke der Kandidaten, entdeckte Kinder stehen zur Wahl und überstehen das Speichern', (() => {
    const neu = spiel => { const X = neuesSpiel(4711); X.kasse = 1e5; neuerJahrgang(X, zufall(3)); const frei = freieKoepfe(X), k = frei.slice(-4), e = sichtung(X, zufall(8), spiel && { art: spiel, koepfe: k }); return { X, k, l: e.kandidaten, m: e.kandidaten.reduce((a, x) => a + staerke(x), 0) / e.kandidaten.length }; };
    const h = neu('held'), g = neu('glimpflich'), a = neu('abgebrannt'), t = neu(null); const pl = {}, la = { setItem: (k, v) => { pl[k] = v; }, getItem: k => pl[k] ?? null }; speichern(h.X, 1, la); const z = laden(1, la);
    return h.l.length === 3 && a.l.length === 2 && t.l.length === 3 && h.m > g.m && Math.abs(g.m - t.m) < 1e-9 && g.m > a.m && h.l.every((x, i) => x.kopf === h.k[i]) && z?.jugend.sichtung.art === 'held' && jugend(z).sichtung.kandidaten[0].kopf === h.k[0];
  })());
  const phrasenNote = (n, art, spieler) => anteil(n, s => phrasenErgebnis(phrasenSpieler(s, spieler)) === art);
  ok('Phrasenschwein: ein normaler Spieler schafft in etwa 70 von 100 Runden die Bestnote', (x => x >= 0.6 && x <= 0.85)(phrasenNote(150, 'held', { start: 1.1, karte: 0.4, kennt: 0.94 })));
  ok('Phrasenschwein: blindes Tippen schafft nie die Bestnote und fällt meistens durch', phrasenNote(60, 'held', { start: 0.4, blind: true }) === 0 && phrasenNote(60, 'abgebrannt', { start: 0.4, blind: true }) >= 0.85);
  ok('Phrasenschwein: Schweigen läuft von allein zu Ende und fällt durch', (() => { const p = phrasenSpieler(1, { start: 99 }), b = phrasenBilanz(p); return phrasenErgebnis(p) === 'abgebrannt' && b.anteil === 0 && b.zahlen.join() === `0,0,0,${PHRASE.fragen}` && b.titel.includes('verstummt'); })());
  ok('Phrasenschwein: ein Versprecher wird wörtlich zur Schlagzeile', (() => { const p = neueRunde(3), a = aufgabe(p), i = a.karten.findIndex(k => k !== a.ende); waehle(p, i); return phrasenBilanz(p).titel === `Trainer: „${satz(a.anfang, a.karten[i])}“`; })());
  ok('Phrasenschwein: zuletzt gespielte Phrasen kommen nicht gleich wieder', (() => { const eins = neueRunde(5).plan.map(a => a.id); return neueRunde(6, eins).plan.every(a => !eins.includes(a.id)); })());
  ok('Phrasenschwein: jede Phrase nur einmal, richtiges Ende nie unter den falschen, alle Texte passen auf ihre Karte', (() => { const l = [...PHRASEN, ...ZITATE]; return new Set(l.map(x => x[0])).size === l.length && l.every(([a, e, f]) => a.endsWith('…') && f.length === 3 && !f.includes(e) && [e, ...f].every(x => x.length <= 24)) && KETTEN.every(([t, x]) => t.length === 3 && !t.includes(x)) && FRAGEN.every(x => x.length <= 32); })());
  ok('Vorstand und Buchhalter: Gesicht passt zu Vertrauen und Kasse', (() => { const X = neuesSpiel(2010), k = karriere(X), l = [80, 60, 40].map(v => { k.vertrauen = v; return vorstandsLaune(X); }), start = buchhalterLage(X).laune; X.verein.verlauf = [1, 2].map(t => ({ saison: X.saison, spieltag: t, saldo: 1e6 })); const plus = buchhalterLage(X).laune; X.kasse = -1; return l.join() === 'gut,mittel,schlecht' && start === 'mittel' && plus === 'gut' && buchhalterLage(X).laune === 'schlecht'; })());
  ok('Vorstand: sein Gesicht steht im Brief und übersteht das Speichern', (() => { const X = neuesSpiel(2011), pl = {}, la = { setItem: (k, v) => { pl[k] = v; }, getItem: k => pl[k] ?? null }; schreibePost(X, 'antragNein', { text: 'Nein.' }); speichern(X, 1, la); return X.post[0].laune === 'schlecht' && laden(1, la).post[0].laune === 'schlecht'; })());

  // Varianten: jede ist mit der richtigen Idee gut zu schaffen, mit der alten Gewohnheit schwerer
  const brandHeld = (v, links, reakt = 0.6) => anteil(60, s => brandErgebnis(brandSpieler(s, reakt, true, v, links)) === 'held');
  const rettung = links => anteil(30, s => gerettet(brandSpieler(s, 1, true, 'sturm', links)) >= BRAND.stufen.glimpflich); // gemütlicher Spieler
  ok('Variante Sturm: gut zu schaffen, wer langsam ist, muss links zuerst löschen', brandHeld('sturm', 0) >= 0.6 && rettung(1) >= 0.8 && rettung(-1) <= 0.2, [brandHeld('sturm', 0), rettung(1), rettung(-1)]);
  ok('Variante Sturm: Feuer springt nie nach links', (() => { const b = neuerBrand(3, 'sturm'); for (const p of b.punkte) p.glut = p.id === 'frontR' ? 1 : 0; b.neu = b.fett = 99; for (let i = 0; i < 240; i++) brandSchritt(b, DT, null); const l = b.punkte.filter(p => p.glut > 0); return l.length > 1 && l.every(p => p.x >= 880); })());
  ok('Variante Haxenfest: mit Deckel gut zu schaffen, ohne Deckel nie', brandHeld('haxe', 0) >= 0.6 && anteil(30, s => brandErgebnis(brandSpieler(s, 0.6, false, 'haxe')) === 'held') === 0 && brandSpieler(1, 0.6, true, 'haxe').deckel >= 4, brandHeld('haxe', 0));
  const pruefHeld = o => anteil(60, s => ergebnis(pruefSpieler(s, o)) === 'held');
  ok('Variante nervöser Prüfer: wer rechtzeitig loslässt, besteht meistens, stures Schreddern fliegt auf', pruefHeld({ lesen: 0.8, reakt: 0.3, variante: 'nervoes' }) >= 0.6 && pruefHeld({ lesen: 0.6, reakt: 0, immer: true, variante: 'nervoes' }) <= 0.05, pruefHeld({ lesen: 0.8, reakt: 0.3, variante: 'nervoes' }));
  ok('Variante schlafender Prüfer: leise bleiben lohnt sich, er wacht dann nie auf', pruefHeld({ lesen: 0.8, reakt: 0.3, variante: 'schlaf', leise: true }) >= 0.7 && anteil(20, s => pruefSpieler(s, { lesen: 0.8, reakt: 0.3, variante: 'schlaf', leise: true }).ertappt === 0) === 1 && pruefHeld({ lesen: 0.3, reakt: 0, immer: true, variante: 'schlaf' }) <= 0.1, [pruefHeld({ lesen: 0.8, reakt: 0.3, variante: 'schlaf', leise: true }), pruefHeld({ lesen: 0.3, reakt: 0, immer: true, variante: 'schlaf' })]);
  const schulHeld = (v, f) => anteil(60, s => schulErgebnis(schulSpieler(s, f, 'gut', v)) === 'held');
  ok('Variante Regen: der Anlauf wird schneller, wer ordentlich trifft, besteht meistens', schulHeld('regen', 0.08) >= 0.7 && (() => { const p = neueSchule(1, 'regen'); p.t = laufDauer(p) / 2; const halb = laufWeg(p); p.t = absprungZeit(p); return halb < 0.4 && Math.abs(laufWeg(p) - SCHWALBE.ziel) < 1e-9; })(), schulHeld('regen', 0.08));
  ok('Variante Kopfweh: leise bestehen die meisten, wer wie sonst schreit, sieht Gelb', schulHeld('kopfweh', 0.08) >= 0.65 && (() => { const p = schulSpieler(2, 0.05, 'ewig', 'kopfweh'); return schulBilanz(p).zahlen[2] === SCHWALBE.spruenge && p.gesamt < 40; })(), schulHeld('kopfweh', 0.08));

  // Krisen im Hauptspiel: Brief, Termin, Ausgang
  const krisen = EREIGNISSE.filter(e => e.krise), REGELN = { grillbrand: BRAND, steuerpruefer: PRUEFER, schwalbenschule: SCHWALBE };
  ok('Krise: zu jeder Variante gibt es Regeln und umgekehrt, Texte ohne Gedankenstriche und kurz genug', krisen.every(k => k.varianten.map(v => v.id).join() === Object.keys(REGELN[k.id].varianten).join() && k.varianten.every(v => v.titel.length <= 40 && v.text.length <= 230 && !/[–—{}]/.test(v.titel + v.text))));
  ok('Krise: erst der normale Brief, dann reihum jede Variante, auch nach dem Laden; alte Spielstände beginnen mit der ersten Variante', (() => {
    const zieh = (X, id) => { medien(X).ereignis = null; medien(X).gesehen = []; const o = neuesEreignis(X, zufall(1), id); return o.variante ?? 'normal'; };
    let X = neuesSpiel(2020); const reihe = []; for (let i = 0; i < 4; i++) { reihe.push(zieh(X, 'steuerpruefer')); const passt = X.post[0].titel === (krisen[1].varianten.find(v => v.id === X.medien.ereignis.variante) ?? krisen[1]).titel; X = importText(exportText(X)).stand; if (!passt || (X.medien.ereignis.variante ?? 'normal') !== reihe[i]) return false; }
    const alt = neuesSpiel(2021); delete medien(alt).krisenNr; medien(alt).zuletzt = { schwalbenschule: alt.saison - 1 }; const kaputt = neuesSpiel(2022); zieh(kaputt, 'steuerpruefer'); medien(kaputt).ereignis.variante = 'sturm'; const zahl = neuesSpiel(2023); medien(zahl).krisenNr = { steuerpruefer: 9, quatsch: 1, grillbrand: 2 };
    return reihe.join() === 'normal,nervoes,schlaf,normal' && zieh(alt, 'schwalbenschule') === 'regen' && !importText(exportText(kaputt)).ok && JSON.stringify(importText(exportText(zahl)).stand.medien.krisenNr) === '{"grillbrand":2}';
  })());
  ok('Krise: jede hat ein Mini-Game mit drei Ausgängen und mindestens zwei Antworten ohne, Standard ohne Mini-Game', krisen.length === 3 && krisen.every(e => e.wahl.filter(w => !w.spiel).length >= 2 && !e.wahl[e.standard].spiel && e.wahl.some(w => w.spiel) && e.wahl.filter(w => w.spiel).every(w => AUSGAENGE.every(a => w.spiel[a]?.folge && Object.keys(w.spiel[a].wirkung).every(k => ['umsatz', 'fans', 'vertrauen'].includes(k))))));
  const A = neuesSpiel(2001); medien(A).ereignis = null; neuesEreignis(A, zufall(1), 'steuerpruefer');
  const ohne = entscheide(A, 0), offen = !!medien(A).ereignis, v0 = karriere(A).vertrauen, k0 = A.kasse, mit = entscheide(A, 0, false, 'abgebrannt');
  ok('Krise: ohne Ergebnis bleibt der Brief offen, mit Ergebnis wirkt genau dieser Ausgang', !ohne.ok && ohne.spiel === 'Pruefer' && offen && mit.ok && !medien(A).ereignis && karriere(A).vertrauen === v0 - 3 && A.kasse === k0 + geldWert(A, -2000) && A.post[0].text.includes('Beratungsgrillen'));
  ok('Krise: unbekannter Ausgang zählt nicht', (() => { const X = neuesSpiel(2002); medien(X).ereignis = null; neuesEreignis(X, zufall(1), 'steuerpruefer'); return !entscheide(X, 0, false, 'constructor').ok && !!medien(X).ereignis; })());
  ok('Krise: ohne Antwort gilt beim Anpfiff die sichere Wahl', (() => { const X = neuesSpiel(2003); medien(X).ereignis = null; const e = neuesEreignis(X, zufall(1), 'steuerpruefer'), k = X.kasse; vorDemSpiel(X); return X.kasse === k + geldWert(X, -700) && X.post.find(p => p.nr === e.nr).text.includes('Steuerberater schicken'); })());
  const T = neuesSpiel(2004), tage = krisenTermine(T), n = T.plan.length;
  ok('Krise: Prämien und Strafen sind in jeder Liga ähnlich viel wert, gemessen an der Startkasse', (() => { const teil = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const X = neuesSpiel(77); if (i) [X.ligen[0], X.ligen[i]] = [X.ligen[i], X.ligen[0]]; const vor = X.kasse; wirkeAus(X, krisen[1].wahl[0].spiel.held.wirkung); return (X.kasse - vor) / startKasse(i); }); return teil.every(t => t > 0.02 && t < 0.1); })());
  ok('Briefe: Geschäfte wachsen mit den Einnahmen der Liga, Alltag mit den Preisen, der Betrag im Text passt zum Knopf', (() => { const X = neuesSpiel(78), wert = w => geldVon(X, w); [X.ligen[0], X.ligen[7]] = [X.ligen[7], X.ligen[0]]; medien(X).ereignis = null; neuesEreignis(X, zufall(1), 'promis'); const b = X.post[0], w = EREIGNISSE.find(e => e.id === 'promis').wahl[0].wirkung; return wert({ umsatz: 1000 }) > 10 * wert({ kasse: 1000 }) && w.umsatz > 0 && b.text.includes(euro(wert(w))) && EREIGNISSE.every(e => e.wahl.every(x => !(x.wirkung.kasse && x.wirkung.umsatz))); })());
  ok('Krise: Termine sind fest, eine je Saisonhälfte', tage.length === 2 && JSON.stringify(tage) === JSON.stringify(krisenTermine(T)) && tage[0].tag >= 2 && tage.every((t, i) => t.tag >= Math.floor(n * i / 2) && t.tag <= n * (i + 1) / 2) && tage[1].tag < n - 2, tage);
  ok('Krise: in drei Saisons setzt jede genau einmal aus', (() => { const l = [0, 1, 2].flatMap(j => krisenTermine({ ...T, saison: T.saison + j }).map(t => t.id)); return krisen.every(k => l.filter(id => id === k.id).length === 2); })());
  const folge = []; let doppelt = 0;
  for (const seed of [2005, 2006]) { const X = neuesSpiel(seed), da = []; while (!saisonVorbei(X)) { const e = medien(X).ereignis; if (e && krisen.some(k => k.id === e.id)) { da.push(e.id); entscheide(X, 0, false, 'glimpflich'); } spieltagSpielen(X); karriere(X).entlassen = false; } folge.push(da.length); if (new Set(da).size !== da.length) doppelt++; }
  ok('Krise: zwei verschiedene kommen je Saison', folge.every(x => x === 2) && !doppelt, folge);
  // Ergebnis in der Mail
  const bb = brandBilanz(brandSpieler(3, 0.6, true)), pb = bilanz(pruefSpieler(3, { lesen: 0.6, reakt: 0.2 }));
  ok('Ergebnis: Zahlen passen zu ihrer Beschriftung und zählen alles genau einmal', bb.zahlen.length === krisen[0].wahl[0].spiel.zahlen.length && pb.zahlen.length === krisen[1].wahl[0].spiel.zahlen.length && (z => z.length === krisen[2].wahl[0].spiel.zahlen.length && z[0] + z[1] + z[2] === SCHWALBE.spruenge)(schulBilanz(schulSpieler(4, 0.2)).zahlen) && bb.zahlen[0] + bb.zahlen[1] + bb.zahlen[2] === 8 && pb.zahlen.slice(0, 5).reduce((s, n) => s + n, 0) === PRUEFER.anzahl, [bb, pb]);
  const S = neuesSpiel(2007); medien(S).ereignis = null; neuesEreignis(S, zufall(1), 'steuerpruefer'); entscheide(S, 0, false, 'held', pb);
  const platz = {}, lager = { setItem: (k, v) => { platz[k] = v; }, getItem: k => platz[k] ?? null }; speichern(S, 1, lager);
  const G = laden(1, lager), schluessel = Object.keys(platz)[0], X = JSON.parse(platz[schluessel]); X.post[0].film.krise = 'gibtsnicht'; platz[schluessel] = JSON.stringify(X); const H = laden(1, lager);
  ok('Ergebnis: steht mit Vorher und Nachher im Brief und übersteht das Speichern', S.post[0].film.nach[0] - S.post[0].film.vor[0] === geldWert(S, 1200) && JSON.stringify(G?.post[0].film) === JSON.stringify(S.post[0].film));
  ok('Ergebnis: ein kaputtes Ergebnis wird entfernt, der Spielstand lädt trotzdem', !!H && H.post[0].film === undefined);
}
