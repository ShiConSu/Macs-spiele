// Geld, Marketing und Stadion des eigenen Vereins: Eintritt, Fans, Fanartikel, Sponsoren, Ausbau, Personal, Zinsen.
// Ohne Phaser, damit Selbsttest und Node alles direkt prüfen können. Computer-Vereine haben (noch) keine eigene Wirtschaft.
import { STADION, PERSONAL, AKTIONEN, BRANCHEN, BRANCHEN_REGION, BRANCHEN_LAND, SPONSOR_PLAETZE, NAMEN_ANFANG, NAMEN_ENDE, SPERRE } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { zufall } from './zufall.js';
import { ligaDaten, rundeGeld, bauKosten, platzSchritt, personalLohn, aktionPreis, gebuehr, shirtEinkauf, bestellMenge, lagerMax, preisGrenzen } from './geld.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, buche, schreibePost, euro, platz, stufeVon, ligaIds } from './liga.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export const PLAETZE = SPONSOR_PLAETZE.map(([id]) => id);
export const platzName = id => SPONSOR_PLAETZE.find(([p]) => p === id)?.[1] ?? id;
export const ausbauDef = id => STADION.find(a => a.id === id);
export const aktionDef = id => AKTIONEN.find(a => a.id === id);

// ---------- Anfang ----------
export function neuerVerein(stand) {
  const r = zufall((stand.seed ^ 0x5eed) >>> 0), st = stufeVon(stand), vd = vereinsDaten(stand.eigen);
  const anhang = vd.stufe === st ? vd.zuschauer : mische(vd.zuschauer, ligaDaten(st).zuschauer, 0.5), plaetze = startPlaetze(anhang, st);
  const schon = { ...startAusbau(st), umzug: ortFuer(plaetze.steh + plaetze.sitz) };
  if (schon.umzug) moderner(schon, schon.umzug);
  const v = {
    stadion: Object.fromEntries(STADION.map(a => [a.id, Number(schon[a.id] ?? 0)])), plaetze, anhang, bau: null, investiert: 0,
    preise: uebliche(stand), lager: bestellMenge(st), autoBestellen: true,
    fans: VEREIN.fansStart, aktion: '', aktionZuletzt: Object.fromEntries(AKTIONEN.map(a => [a.id, -99])),
    sponsoren: { haupt: null, bande1: null, bande2: null }, sponsorAngebote: { haupt: [], bande1: [], bande2: [] }, sponsorLeer: { haupt: 0, bande1: 0, bande2: 0 },
    personal: Object.fromEntries(PERSONAL.map(p => [p.id, p.id === 'co' ? 1 : 0])), verlauf: [], sponsorNr: 0, zaehler: 0, heimspiele: []
  };
  stand.verein = v;
  // Der alte Hauptsponsor bleibt eine Saison, für die Banden gibt es gleich Angebote
  const haupt = angebote(stand, r, 'haupt')[1];
  v.sponsoren.haupt = { nr: haupt.nr, name: haupt.name, betrag: haupt.betrag, praemie: haupt.praemie, bis: stand.saison };
  for (const p of ['bande1', 'bande2']) v.sponsorAngebote[p] = angebote(stand, r, p);
  return v;
}

// ---------- Stadion und Zuschauer ----------
// v.anhang: so viele Leute kommen im Schnitt zu den Spielen. v.plaetze: Steh- und Sitzplätze. Beides wächst mit dem Verein.
export const uebliche = stand => { const l = ligaDaten(stufeVon(stand)); return { steh: l.steh, sitz: l.sitz, shirt: l.shirt }; }; // üblicher Preis in der eigenen Liga
const mische = (a, b, f) => Math.max(20, Math.round(Math.pow(a, 1 - f) * Math.pow(b, f)));
export function startPlaetze(anhang, stufe) {
  const l = ligaDaten(stufe), alle = anhang * VEREIN.reserve[stufe >= 5 ? 1 : 0], schritt = alle >= 5000 ? 100 : 10, auf = x => Math.round(x / schritt) * schritt;
  return { steh: Math.max(VEREIN.basisSteh, auf(alle * l.stehAnteil)), sitz: Math.max(VEREIN.basisSitz, auf(alle * (1 - l.stehAnteil))) };
}
// Größere Vereine haben Flutlicht, Vereinsheim, Dach und mehr schon von Anfang an.
const startAusbau = stufe => ({ flutlicht: stufe >= 3, heim: stufe >= 3, dach: stufe >= 4, shop: stufe >= 4, heizung: stufe >= 5, internat: stufe >= 5 });
export const kapazitaet = stand => ({ steh: stand.verein.plaetze.steh, sitz: stand.verein.plaetze.sitz });
// Was die Stadiongrafik zeigt: Ränge nach Zahl der Plätze. gross = 1 ab 5.000, 2 ab 25.000 Plätzen (ui/arena.js),
// rang = Stufe 1 bis 3 im Stadion (ui/stadionort.js), arenaRang in der Arena (ui/arenaort.js)
const stufeNach = (n, grenzen) => grenzen.filter(g => n >= g).length;
export function stadionBild(stand) {
  return bildStufen(stand.verein.stadion, kapazitaet(stand));
}
// Wie das Stadion nach der laufenden Baustelle aussieht. Beim Umzug null, dann ist am alten Ort nichts zu sehen.
export function stadionNachher(stand) {
  const v = stand.verein, b = v.bau;
  if (!b || b.id === 'umzug') return null;
  const plaetze = { ...v.plaetze }; if (PLATZ_ART[b.id]) plaetze[PLATZ_ART[b.id]] += b.plus ?? 0;
  return bildStufen({ ...v.stadion, [b.id]: v.stadion[b.id] + 1 }, plaetze);
}
export function fremdesStadion(stand, id) {
  const st = stufeVon(stand, id);
  const plaetze = startPlaetze(vereinsDaten(id).zuschauer, st), bauten = { ...startAusbau(st), heim: true, umzug: ortFuer(plaetze.steh + plaetze.sitz) };
  moderner(bauten, bauten.umzug);
  if (bauten.umzug > 1 && st >= 7) Object.assign(bauten, { heim: 3, shop: 3, internat: 3, parkplatz: 2 }); // die Großen der 1. Liga haben schon alles
  return bildStufen(bauten, plaetze);
}
function bildStufen(bauten, { steh, sitz }) {
  return { ...bauten, steh: stufeNach(steh, [200, 600, 2000]), tribuene: stufeNach(sitz, [100, 500]), gross: stufeNach(steh + sitz, [5000, 25000]), rang: 1 + stufeNach(steh + sitz, [10000, 18000]), arenaRang: 1 + stufeNach(steh + sitz, [35000, 50000]) };
}
export const fansFaktor = stand => 0.7 + 0.6 * stand.verein.fans / 100;
const preisFaktor = (preis, ref, e) => begrenze(Math.pow(ref / Math.max(1, preis), e), 0.05, 1.8);

// Zuschauer bei einem Heimspiel: Grundinteresse × Tabelle × Gegner × Fans × Preis, begrenzt durch die Plätze.
export function zuschauer(stand, gegnerId, r, faktor = 1) {
  const v = stand.verein, n = ligaIds(stand).length, p = stand.spieltag === 0 ? (n + 1) / 2 : platz(stand);
  const form = 1 + 0.25 * ((n + 1) / 2 - p) / n, l = ligaDaten(stufeVon(stand)), gegner = begrenze(Math.pow(vereinsDaten(gegnerId).zuschauer / l.zuschauer, 0.2), 0.75, 1.3);
  const ausbau = (v.stadion.dach ? 1.08 : 1) * (v.stadion.flutlicht ? 1.04 : 1) * VEREIN.parkplatz[v.stadion.parkplatz ?? 0];
  const grund = v.anhang * VEREIN.nachfrage * form * gegner * fansFaktor(stand) * ausbau * faktor * (r ? 0.9 + r.zahl() * 0.2 : 1);
  const kap = kapazitaet(stand);
  const wunschSteh = Math.round(grund * l.stehAnteil * preisFaktor(v.preise.steh, l.steh, VEREIN.elastizitaet));
  const wunschSitz = Math.round(grund * (1 - l.stehAnteil) * preisFaktor(v.preise.sitz, l.sitz, VEREIN.elastizitaet));
  const steh = Math.min(kap.steh, wunschSteh), sitz = Math.min(kap.sitz, wunschSitz);
  return { steh, sitz, gesamt: steh + sitz, wunsch: wunschSteh + wunschSitz, wunschSteh, wunschSitz, ausverkauft: wunschSteh > kap.steh && wunschSitz > kap.sitz };
}

export function bauen(stand, id) {
  const v = stand.verein, a = ausbauDef(id);
  if (!a) return { ok: false, grund: 'Unbekannter Ausbau' };
  if (v.bau) return { ok: false, grund: `Es wird schon gebaut: ${ausbauName(stand, v.bau.id)}` };
  const n = naechsteStufe(stand, id);
  if (!n) return { ok: false, grund: gesperrt(stand, id) || 'Schon voll ausgebaut' };
  const kosten = n.kosten;
  if (stand.kasse < kosten) return { ok: false, grund: `Dafür fehlen ${euro(kosten - stand.kasse)}` };
  buche(stand, 'stadion', -kosten);
  v.investiert += kosten;
  v.bau = { id, rest: a.bau, kosten, plus: n.plus };
  return { ok: true, grund: `${ausbauName(stand, id)}: Es wird gebaut. Fertig in ${a.bau} Spieltagen.` };
}
const PLATZ_ART = { steh: 'steh', tribuene: 'sitz' };
function bauFortschritt(stand) {
  const v = stand.verein;
  if (!v.bau) return;
  v.bau.rest--;
  if (v.bau.rest > 0) return;
  const a = ausbauDef(v.bau.id), plus = v.bau.plus, name = ausbauName(stand, a.id);
  v.bau = null;
  ausbauFertig(stand, a.id, plus);
  if (a.id === 'umzug') schreibePost(stand, v.stadion.umzug > 1 ? 'arenaFertig' : 'umzugFertig', { plaetze: (v.plaetze.steh + v.plaetze.sitz).toLocaleString('de-DE') });
  else schreibePost(stand, 'bauFertig', { name, text: plus ? `${plus.toLocaleString('de-DE')} neue Plätze` : ausbauText(stand, a.id) });
}
export function ausbauFertig(stand, id, plus = 0) {
  const v = stand.verein, art = PLATZ_ART[id];
  v.stadion[id]++;
  if (art) v.plaetze[art] += plus;
  if (id === 'umzug') { // alles zieht mit um, was fehlt, ist im Neubau dabei
    v.plaetze.steh += plus;
    moderner(v.stadion, v.stadion.umzug);
    v.fans = begrenze(v.fans + VEREIN.umzugFans, 0, 100);
  }
}
export const UMZUG_DABEI = [{}, { dach: 1, flutlicht: 1, heim: 1, shop: 1, internat: 1 }, { dach: 1, flutlicht: 1, heim: 2, shop: 2, internat: 2, parkplatz: 1 }];
// Ergänzt, was im neuen Ort (1 = Stadion, 2 = Arena) dabei ist. ausser: Ausbau, der gerade läuft und noch fertig wird
export function moderner(stadion, ort, ausser) {
  for (const [k, n] of Object.entries(UMZUG_DABEI[ort])) if (k !== ausser) stadion[k] = Math.max(n, Number(stadion[k] ?? 0));
}
export const ortFuer = plaetze => VEREIN.ortMax.filter(n => plaetze >= n).length; // 0 = Dorfplatz, 1 = Stadion, 2 = Arena
// Zweite und dritte Stufe der Gebäude brauchen den nächsten Ort, der Parkplatz schon für die erste. Ränge und Umzug zählen hier nicht.
const ortNoetig = (id, stufe) => (PLATZ_ART[id] || id === 'umzug' ? 0 : id === 'parkplatz' ? stufe : stufe - 1);
// Name des nächsten, laufenden oder letzten Ausbaus: Aus dem Vereinsheim wird nach dem Umzug das Klubhaus, in der Arena die Klubwelt.
export function ausbauName(stand, id) {
  const a = ausbauDef(id), s = stand.verein.stadion;
  let n = Math.min(a.max, s[id] + 1);
  while (n > 1 && ortNoetig(id, n) > s.umzug) n--;
  return a['name' + n] ?? a.name;
}
// Was die fertige Stufe bringt (vor dem ersten Bau: was sie bringen würde)
export const ausbauText = (stand, id) => ausbauDef(id)['text' + stand.verein.stadion[id]] ?? ausbauDef(id).text;

// ---------- Preise, Fanartikel, Aktionen ----------
export function setzePreis(stand, art, preis) {
  if (!['steh', 'sitz', 'shirt'].includes(art)) return false;
  const g = preisGrenzen(stufeVon(stand), art);
  if (!Number.isFinite(preis)) return false;
  stand.verein.preise[art] = Math.round(begrenze(preis, g[0], g[1]));
  return true;
}
export function bestellen(stand, menge = bestellMenge(stufeVon(stand))) {
  const v = stand.verein, platzImLager = lagerMax(stufeVon(stand)) - v.lager;
  if (menge <= 0 || platzImLager <= 0) return { ok: false, grund: 'Das Lager ist voll' };
  menge = Math.min(menge, platzImLager);
  const kosten = menge * shirtEinkauf(stufeVon(stand));
  if (stand.kasse < kosten) return { ok: false, grund: 'Zu wenig Geld für die Bestellung' };
  buche(stand, 'fanartikel', -kosten);
  v.lager += menge;
  return { ok: true, grund: `${menge} Fanartikel bestellt für ${euro(kosten)}.` };
}
export const aktionKosten = (stand, id) => aktionPreis(stufeVon(stand), id);
export function aktionMoeglich(stand, id) {
  const v = stand.verein, a = aktionDef(id);
  if (!a) return 'Unbekannte Aktion';
  const warte = v.aktionZuletzt[id] + VEREIN.aktionAbstand - v.zaehler;
  if (warte > 0) return `Erst wieder in ${warte} ${warte === 1 ? 'Spieltag' : 'Spieltagen'}`;
  if (stand.kasse < aktionKosten(stand, id)) return 'Zu wenig Geld';
  return '';
}
// Aktion für das nächste Heimspiel einplanen (bezahlt wird beim Spiel). Leerer Text hebt die Planung auf.
export function aktionPlanen(stand, id) {
  if (!id) { stand.verein.aktion = ''; return { ok: true, grund: 'Keine Aktion geplant.' }; }
  const nein = aktionMoeglich(stand, id);
  if (nein) return { ok: false, grund: nein };
  stand.verein.aktion = id;
  return { ok: true, grund: `${aktionDef(id).name} ist für das nächste Heimspiel geplant.` };
}

// ---------- Personal ----------
export const personal = (stand, id) => stand.verein?.personal?.[id] ?? (id === 'co' ? 1 : 0);
export function setzePersonal(stand, id, stufe) {
  if (!PERSONAL.some(p => p.id === id) || ![0, 1, 2, 3].includes(stufe)) return false;
  stand.verein.personal[id] = stufe;
  return true;
}
export const personalKosten = stand => PERSONAL.reduce((a, p) => a + personalLohn(stufeVon(stand), personal(stand, p.id)), 0);
export const scoutKosten = stand => gebuehr(stufeVon(stand), VEREIN.scoutKosten[personal(stand, 'scout')]);
export const scoutFehler = stand => VEREIN.scoutFehler[personal(stand, 'scout')];

// ---------- Sponsoren ----------
function sponsorName(stand, r) {
  const vergeben = new Set(PLAETZE.flatMap(p => [stand.verein.sponsoren[p]?.name, ...stand.verein.sponsorAngebote[p].map(a => a.name)]));
  const branchen = stufeVon(stand) >= 6 ? BRANCHEN_LAND : stufeVon(stand) >= 4 ? BRANCHEN_REGION : BRANCHEN;
  for (let i = 0; i < 50; i++) {
    const nach = r.wahl(NAMEN_ANFANG) + r.wahl(NAMEN_ENDE), name = `${r.wahl(branchen)} ${nach}`;
    if (!SPERRE.includes(nach) && !vergeben.has(name)) return name;
  }
  return `${r.wahl(branchen)} Grünland`;
}
// Drei Angebote je Platz: sicher (viel fest, lange), ausgewogen, erfolgsabhängig (wenig fest, hohe Siegprämie, kurz).
export function angebote(stand, r, slot) {
  const v = stand.verein, n = ligaIds(stand).length, l = ligaDaten(stufeVon(stand)), liga = l.sponsor * begrenze(Math.pow(stand.verein.anhang / l.zuschauer, 0.4), 0.7, 1.7); // große Vereine sind für Sponsoren mehr wert
  const p = stand.abschluss?.platz ?? (stand.spieltag ? platz(stand) : (n + 1) / 2);
  const wert = (0.8 + 0.4 * v.fans / 100) * (1 + 0.3 * ((n + 1) / 2 - p) / n) * (v.stadion.flutlicht ? VEREIN.flutlichtSponsor : 1) * liga * (0.92 + r.zahl() * 0.16);
  const haupt = slot === 'haupt', fest = (haupt ? 1 : VEREIN.sponsorBande) * wert, praemie = fest * VEREIN.sponsorPraemie;
  return [['sicher', 1.1, 0.5, 3], ['ausgewogen', 1, 1, 2], ['erfolg', 0.75, 2.2, 1]].map(([art, f, pr, lz]) => ({
    nr: ++v.sponsorNr, art, name: sponsorName(stand, r), betrag: rundeGeld(fest * f), praemie: rundeGeld(praemie * pr), laufzeit: lz
  }));
}
export function sponsorAnnehmen(stand, slot, nr) {
  const v = stand.verein, a = v.sponsorAngebote[slot]?.find(x => x.nr === nr);
  if (!a) return { ok: false, grund: 'Das Angebot gibt es nicht mehr' };
  if (v.sponsoren[slot]) return { ok: false, grund: 'Der Platz ist schon vergeben' };
  v.sponsoren[slot] = { nr: a.nr, name: a.name, betrag: a.betrag, praemie: a.praemie, bis: stand.saison + a.laufzeit - 1 };
  v.sponsorAngebote[slot] = []; v.sponsorLeer[slot] = 0;
  return { ok: true, grund: `${a.name} ist neuer Sponsor (${platzName(slot)}) bis ${v.sponsoren[slot].bis}.` };
}
// Nach jedem Spieltag: leere Plätze bekommen Angebote, nach zwei Spieltagen ohne Wahl unterschreibt der Assistent.
export function sponsorenPruefen(stand, r) {
  const v = stand.verein;
  for (const slot of PLAETZE) {
    if (v.sponsoren[slot]) continue;
    if (!v.sponsorAngebote[slot].length) {
      v.sponsorAngebote[slot] = angebote(stand, r, slot); v.sponsorLeer[slot] = 0;
      schreibePost(stand, 'sponsorAngebot', { platz: platzName(slot), tage: VEREIN.sponsorAutoNach });
      continue;
    }
    if (++v.sponsorLeer[slot] >= VEREIN.sponsorAutoNach) {
      const a = v.sponsorAngebote[slot].find(x => x.art === 'ausgewogen') ?? v.sponsorAngebote[slot][0];
      sponsorAnnehmen(stand, slot, a.nr);
      const s = v.sponsoren[slot];
      schreibePost(stand, 'sponsorAuto', { name: s.name, platz: platzName(slot), betrag: euro(s.betrag), praemie: euro(s.praemie), bis: s.bis });
    }
  }
}

// ---------- Spieltag ----------
// Laufende Kosten: Platzpflege, Fahrten, Verbandsabgaben, Geschäftsstelle. Zur Hälfte fest, zur Hälfte nach Zuschauerzahl.
export const betriebsKosten = stand => { const l = ligaDaten(stufeVon(stand)); return rundeGeld(l.betrieb * (0.5 + 0.5 * Math.min(2, stand.verein.anhang / l.zuschauer))); };
// Bucht alles Geld eines Spieltags und bewegt Fans, Lager und Baustelle. ergebnis: 'sieg' | 'remis' | 'niederlage'.
export function spieltagFinanzen(stand, naechstes, ergebnis, r) {
  if (!stand.verein) neuerVerein(stand);
  const v = stand.verein, st = stufeVon(stand), l = ligaDaten(st), vorher = stand.kasse, a = naechstes.zuhause && v.aktion ? aktionDef(v.aktion) : null;
  let z = null, verkauft = 0, imbiss = 0;
  if (a) { buche(stand, 'aktionen', -aktionPreis(st, a.id)); v.fans = begrenze(v.fans + a.fans, 0, 100); v.aktionZuletzt[a.id] = v.zaehler; v.aktion = ''; }
  if (naechstes.zuhause) {
    z = zuschauer(stand, naechstes.gegner, r, a?.zuschauer ?? 1);
    buche(stand, 'zuschauer', z.steh * v.preise.steh + z.sitz * v.preise.sitz);
    if (v.stadion.heim) { imbiss = Math.round(z.gesamt * l.steh * VEREIN.imbiss * VEREIN.imbissStufe[v.stadion.heim]); buche(stand, 'fanartikel', imbiss); }
    if (z.ausverkauft) schreibePost(stand, 'ausverkauft', { gegner: vereinsDaten(naechstes.gegner).name, zahl: (z.wunsch - z.gesamt).toLocaleString('de-DE') });
  }
  buche(stand, 'stadion', -betriebsKosten(stand)); // Spielbetrieb und Verwaltung
  // Fanartikel: Heimspiel im Stadion, auswärts nur online
  const kaeufer = (z ? z.gesamt : v.anhang * VEREIN.auswaertsShop) * VEREIN.shirtQuote * fansFaktor(stand)
    * preisFaktor(v.preise.shirt, l.shirt, VEREIN.shirtElastizitaet) * VEREIN.shop[v.stadion.shop] * (a?.shop ?? 1);
  verkauft = Math.min(v.lager, Math.round(kaeufer));
  if (verkauft) { v.lager -= verkauft; buche(stand, 'fanartikel', verkauft * v.preise.shirt); }
  if (z) { // Auslastung merken: wer kam, wer gern gekommen wäre, wie viel Platz war
    const kap = kapazitaet(stand);
    (v.heimspiele ??= []).push({ steh: z.steh, sitz: z.sitz, wunschSteh: z.wunschSteh, wunschSitz: z.wunschSitz, kapSteh: kap.steh, kapSitz: kap.sitz, shirts: verkauft });
    if (v.heimspiele.length > VEREIN.heimspieleMax) v.heimspiele.splice(0, v.heimspiele.length - VEREIN.heimspieleMax);
  }
  const warLeer = v.lager === 0 && verkauft > 0;
  if (v.lager) buche(stand, 'fanartikel', -Math.round(v.lager * shirtEinkauf(st) * VEREIN.lagerKosten));
  if (v.autoBestellen && v.lager < bestellMenge(st) * VEREIN.nachbestellenUnter) bestellen(stand);
  else if (warLeer) schreibePost(stand, 'lagerLeer', {});
  // Sponsoren: fester Betrag jede Woche, Prämie bei Sieg
  let sponsor = 0;
  for (const slot of PLAETZE) { const s = v.sponsoren[slot]; if (s) sponsor += s.betrag + (ergebnis === 'sieg' ? s.praemie : 0); }
  if (sponsor) buche(stand, 'sponsor', sponsor);
  const tv = ligaDaten(st).tv; // Fernsehgeld ab der 3. Liga
  if (tv) buche(stand, 'fernsehen', tv);
  // Ausgaben: Gehälter, Personal, Unterhalt, Zinsen auf ein Minus
  const lohn = wochenGehaelter(eigenerVerein(stand));
  buche(stand, 'gehaelter', -lohn);
  const pk = personalKosten(stand); if (pk) buche(stand, 'personal', -pk);
  const unterhalt = Math.round(v.investiert * VEREIN.unterhalt); if (unterhalt) buche(stand, 'stadion', -unterhalt);
  if (stand.kasse < 0) buche(stand, 'zinsen', -Math.round(-stand.kasse * VEREIN.zins));
  // Fans: Ergebnis, Preise, Vereinsheim
  const zuTeuer = v.preise.steh > l.steh * VEREIN.fansPreisZuHoch || v.preise.sitz > l.sitz * VEREIN.fansPreisZuHoch;
  const billig = v.preise.steh < l.steh * VEREIN.fansPreisNiedrig && v.preise.sitz < l.sitz * VEREIN.fansPreisNiedrig;
  let df = ergebnis === 'sieg' ? VEREIN.fansSieg : ergebnis === 'niederlage' ? -VEREIN.fansNiederlage : 0;
  if (naechstes.zuhause) df += zuTeuer ? -1.5 : billig ? 0.5 : 0;
  df += VEREIN.heimFans[v.stadion.heim];
  df += (VEREIN.fansStart - v.fans) * 0.03; // langsam zurück zur Mitte
  v.fans = Math.round(begrenze(v.fans + df, 0, 100) * 10) / 10;
  bauFortschritt(stand);
  sponsorenPruefen(stand, r);
  v.zaehler++;
  v.verlauf.push({ saison: stand.saison, spieltag: stand.spieltag + 1, saldo: Math.round(stand.kasse - vorher) });
  if (v.verlauf.length > VEREIN.verlaufMax) v.verlauf.splice(0, v.verlauf.length - VEREIN.verlaufMax);
  const einnahmen = (z ? z.steh * v.preise.steh + z.sitz * v.preise.sitz : 0) + imbiss + verkauft * v.preise.shirt + sponsor + tv;
  return { zuschauer: z?.gesamt ?? 0, ausverkauft: !!z?.ausverkauft, einnahmen, lohn, verkauft, saldo: Math.round(stand.kasse - vorher) };
}

// Saisonwechsel: ausgelaufene Sponsoren gehen, es kommen neue Angebote.
export function saisonwechselVerein(stand) {
  if (!stand.verein) neuerVerein(stand);
  const v = stand.verein, r = zufall((stand.seed + stand.saison * 7919) >>> 0);
  for (const slot of PLAETZE) {
    const s = v.sponsoren[slot];
    if (s && s.bis < stand.saison) { v.sponsoren[slot] = null; v.sponsorAngebote[slot] = []; }
  }
  sponsorenPruefen(stand, r);
  v.aktion = '';
  const z = ligaDaten(stufeVon(stand)).zuschauer; // Zuschauerstamm wächst langsam Richtung Ligaschnitt, große Vereine verlieren nur wenig
  v.anhang = mische(v.anhang, z, v.anhang < z ? VEREIN.anhangSaison : VEREIN.anhangSaison / 4);
}
// Auf- oder Abstieg: neue Fans oder weniger Laufkundschaft, übliche Preise der neuen Liga, neue Sponsorenverträge.
export function ligawechselVerein(stand, vorher, jetzt) {
  const v = stand.verein; if (!v) return;
  const alt = ligaDaten(vorher), neu = ligaDaten(jetzt);
  v.anhang = jetzt > vorher ? (v.anhang < neu.zuschauer ? mische(v.anhang, neu.zuschauer, VEREIN.anhangAufstieg) : v.anhang) : Math.round(v.anhang * 0.85);
  for (const k of ['steh', 'sitz', 'shirt']) setzePreis(stand, k, v.preise[k] * neu[k] / alt[k]);
  for (const slot of PLAETZE) { v.sponsoren[slot] = null; v.sponsorAngebote[slot] = []; }
}

// ---------- Auslastung und Nutzen der Ausbauten (nur Anzeige, ändert nichts) ----------
// Schnitt der letzten Heimspiele: Zuschauer, Auslastung in Prozent, abgewiesene Zuschauer je Platzart.
export function auslastung(stand) {
  const hs = stand.verein?.heimspiele ?? [];
  if (!hs.length) return null;
  const n = hs.length, summe = f => hs.reduce((a, x) => a + f(x), 0) / n;
  return {
    spiele: n, zuschauer: Math.round(summe(x => x.steh + x.sitz)),
    prozent: Math.round(summe(x => (x.steh + x.sitz) / Math.max(1, x.kapSteh + x.kapSitz)) * 100),
    steh: Math.round(summe(x => x.steh / Math.max(1, x.kapSteh)) * 100), sitz: Math.round(summe(x => x.sitz / Math.max(1, x.kapSitz)) * 100),
    ohneSteh: Math.round(summe(x => Math.max(0, x.wunschSteh - x.steh))), ohneSitz: Math.round(summe(x => Math.max(0, x.wunschSitz - x.sitz)))
  };
}
// Geschätzter Mehrertrag je Heimspiel für einen Ausbau, gerechnet mit den letzten Heimspielen und der heutigen Kapazität.
// Liefert { euro, kurz, lang } oder null (keine Heimspiele bekannt). euro null = keine Geldwirkung.
export function ausbauNutzen(stand, id) {
  const v = stand.verein, hs = v?.heimspiele ?? [], a = ausbauDef(id);
  if (!a) return null;
  const hat = v.stadion[id], mehr = f => f[hat + 1] / f[hat] - 1, zwei = hat >= 1, plus = naechsteStufe(stand, id)?.plus ?? 0, unterhalt = Math.round((naechsteStufe(stand, id)?.kosten ?? 0) * VEREIN.unterhalt), viel = plus.toLocaleString('de-DE');
  const extra = unterhalt ? ` Unterhalt danach ${euro(unterhalt)} je Spieltag.` : '';
  if (id === 'heizung') return { euro: null, kurz: 'Stärkerer Heimvorteil', lang: 'Die Rasenheizung macht den Heimvorteil größer, auch im Winter.' + extra };
  if (id === 'internat') return zwei ? { euro: null, kurz: 'Noch bessere Talente', lang: (hat > 1 ? 'Das Leistungszentrum mit Bolzplatz auf dem Dach ersetzt die Akademie und bringt die besten Talente in die eigene Jugend.' : 'Die Akademie ersetzt das alte Internat und bringt noch bessere Talente in die eigene Jugend.') + extra }
    : { euro: null, kurz: 'Bessere Talente aus der Jugend', lang: 'Das Internat bringt jedes Jahr bessere Talente in die eigene Jugend.' + extra };
  if (id === 'umzug' && zwei) return { euro: null, kurz: 'Arena am Stadtrand, alles modern', lang: `Ins Stadion passen höchstens ${VEREIN.ortMax[1].toLocaleString('de-DE')} Plätze. Mit der Arena kommen ${viel} neue Plätze, dazu Klubhaus, Akademie, großer Fanshop und Parkplatz, falls sie noch fehlen. Bis zur Einweihung wird am alten Ort gespielt.` + extra };
  if (id === 'umzug') return { euro: null, kurz: 'Neues Stadion, Platz zum Wachsen', lang: `Auf den Dorfplatz passen höchstens ${VEREIN.ortMax[0].toLocaleString('de-DE')} Plätze. Alles zieht mit um, fehlende Gebäude und ${viel} neue Plätze sind dabei. Bis zur Einweihung wird am alten Ort gespielt.` + extra };
  const kurz = { steh: 'Preiswert, gute Stimmung', tribuene: 'Teurere Karten, mehr je Besucher', dach: '+8 % Zuschauer', flutlicht: 'Bessere Sponsoren', heim: zwei ? 'Mehr Imbiss, Fans' : 'Imbiss, Fans', shop: `+${Math.round(mehr(VEREIN.shop) * 100)} % Fanartikel`, parkplatz: `+${Math.round(mehr(VEREIN.parkplatz) * 100)} % Zuschauer` }[id] ?? a.text;
  if (!hs.length) return { euro: null, kurz: `${kurz} · noch kein Heimspiel`, lang: 'Nach dem ersten Heimspiel steht hier, was der Ausbau ungefähr bringt.' + extra };
  const kap = kapazitaet(stand), p = v.preise, n = hs.length;
  const schnitt = f => hs.reduce((s, x) => s + f(x), 0) / n;
  const kommen = (w, k) => Math.min(k, w); // bei heutiger Kapazität
  let wert = 0, warum = '';
  if (id === 'steh') { wert = schnitt(x => kommen(x.wunschSteh, kap.steh + plus) - kommen(x.wunschSteh, kap.steh)) * p.steh; warum = `Stehplätze zuletzt zu ${auslastung(stand).steh} % belegt, im Schnitt ${auslastung(stand).ohneSteh} ohne Platz.`; }
  if (id === 'tribuene') { wert = schnitt(x => kommen(x.wunschSitz, kap.sitz + plus) - kommen(x.wunschSitz, kap.sitz)) * p.sitz; warum = `Sitzplätze zuletzt zu ${auslastung(stand).sitz} % belegt, im Schnitt ${auslastung(stand).ohneSitz} ohne Platz.`; }
  if (id === 'dach' || id === 'flutlicht' || id === 'parkplatz') {
    const f = { dach: 1.08, flutlicht: 1.04, parkplatz: 1 + mehr(VEREIN.parkplatz) }[id];
    wert = schnitt(x => (kommen(x.wunschSteh * f, kap.steh) - kommen(x.wunschSteh, kap.steh)) * p.steh + (kommen(x.wunschSitz * f, kap.sitz) - kommen(x.wunschSitz, kap.sitz)) * p.sitz);
    warum = `${Math.round((f - 1) * 100)} % mehr Interessierte, aber nur so viele, wie noch Platz ist (Auslastung ${auslastung(stand).prozent} %).`;
    if (id === 'flutlicht') { // bessere Sponsorverträge zahlen jeden Spieltag, also zweimal je Heimspiel
      const mehrSponsor = PLAETZE.reduce((s, x) => s + (v.sponsoren[x]?.betrag ?? 0), 0) * (VEREIN.flutlichtSponsor - 1);
      wert += 2 * mehrSponsor; warum += ` Dazu zahlen neue Sponsoren rund ${euro(rundeGeld(mehrSponsor))} mehr je Spieltag.`;
    }
  }
  if (id === 'heim') { wert = schnitt(x => x.steh + x.sitz) * ligaDaten(stufeVon(stand)).steh * VEREIN.imbiss * (VEREIN.imbissStufe[hat + 1] - VEREIN.imbissStufe[hat]); warum = `${zwei ? 'Mehr Umsatz am ' : ''}Imbiss bei im Schnitt ${auslastung(stand).zuschauer} Zuschauern, dazu zufriedenere Fans.`; }
  if (id === 'shop') { wert = schnitt(x => x.shirts) * mehr(VEREIN.shop) * Math.max(0, p.shirt - shirtEinkauf(stufeVon(stand))); warum = `Zuletzt ${Math.round(schnitt(x => x.shirts))} Fanartikel je Heimspiel verkauft, ${['mit Fanshop etwa die Hälfte', 'im großen Fanshop etwa ein Drittel', 'im Megastore etwa die Hälfte'][hat]} mehr (Gewinn nach Einkauf).`; }
  const e = rundeGeld(wert);
  return { euro: e, kurz: `${kurz} · ${e >= 10 ? `≈ +${euro(e)} je Heimspiel` : 'bringt derzeit kaum etwas'}`, lang: `${warum} Geschätzt ${e >= 10 ? `+${euro(e)}` : 'kaum mehr'} je Heimspiel.${extra}` };
}

// Für Anzeigen: was ein Ausbau als Nächstes kostet.
export function naechsteStufe(stand, id) {
  const a = ausbauDef(id), v = stand.verein, st = stufeVon(stand), art = PLATZ_ART[id];
  if (v.stadion[id] >= a.max || gesperrt(stand, id)) return null;
  const plus = art ? platzSchritt(st, id) : id === 'umzug' ? platzSchritt(st, 'steh') : 0;
  if (art && v.plaetze.steh + v.plaetze.sitz + plus > VEREIN.platzGrenze) return null;
  return { stufe: v.stadion[id] + 1, kosten: id === 'umzug' ? rundeGeld(bauKosten(st, id) * VEREIN.umzugFaktor[v.stadion.umzug] + bauKosten(st, 'steh')) : !art && v.stadion[id] ? rundeGeld(bauKosten(st, id) * VEREIN.stufenKosten[id][v.stadion[id]]) : bauKosten(st, id), bau: a.bau, plus };
}
// Warum ein Ausbau gerade nicht geht, obwohl er noch nicht fertig ist. Leerer Text = geht.
export function gesperrt(stand, id) {
  const v = stand.verein, st = stufeVon(stand), ort = v.stadion.umzug, alle = v.plaetze.steh + v.plaetze.sitz, zuGross = art => alle + platzSchritt(st, art) > VEREIN.ortMax[ort];
  if (ort > 1 || (!PLATZ_ART[id] && id !== 'umzug' && v.stadion[id] >= ausbauDef(id).max)) return '';
  if (id === 'umzug') {
    if ((!ort && st >= VEREIN.umzugLiga) || alle >= VEREIN.umzugAb[ort] || zuGross('steh') || zuGross('tribuene')) return '';
    return ort ? `ab ${VEREIN.umzugAb[ort].toLocaleString('de-DE')} Plätzen` : `ab der ${ligaDaten(VEREIN.umzugLiga).kurz}`;
  }
  if (PLATZ_ART[id]) return zuGross(id) ? 'erst nach dem Umzug' : '';
  return ortNoetig(id, v.stadion[id] + 1) > ort ? (ort ? 'erst in der Arena' : 'erst nach dem Umzug') : '';
}
// Laune des Buchhalters: Bilanz der letzten vier Spieltage, gemessen an den festen Kosten. Im Minus ist er immer verzweifelt.
export function buchhalterLage(stand) {
  const l = stand.verein.verlauf.filter(x => x.saison === stand.saison).slice(-4), summe = l.reduce((a, x) => a + x.saldo, 0), fix = (wochenGehaelter(eigenerVerein(stand)) + personalKosten(stand)) * l.length;
  return { spieltage: l.length, summe, laune: stand.kasse < 0 || summe < fix * -0.12 ? 'schlecht' : l.length && summe > fix * 0.3 ? 'gut' : 'mittel' };
}
