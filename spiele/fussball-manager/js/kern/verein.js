// Geld, Marketing und Stadion des eigenen Vereins: Eintritt, Fans, Fanartikel, Sponsoren, Ausbau, Personal, Zinsen.
// Ohne Phaser, damit Selbsttest und Node alles direkt prüfen können. Computer-Vereine haben (noch) keine eigene Wirtschaft.
import { VEREINE, LIGEN, STADION, PERSONAL, AKTIONEN, BRANCHEN, SPONSOR_PLAETZE, NAMEN_ANFANG, NAMEN_ENDE, SPERRE } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { zufall } from './zufall.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, buche, schreibePost, euro, platz, stufeVon, ligaIds } from './liga.js';

const runde = (x, s) => Math.round(x / s) * s;
const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export const PLAETZE = SPONSOR_PLAETZE.map(([id]) => id);
export const platzName = id => SPONSOR_PLAETZE.find(([p]) => p === id)?.[1] ?? id;
export const ausbauDef = id => STADION.find(a => a.id === id);
export const aktionDef = id => AKTIONEN.find(a => a.id === id);

// ---------- Anfang ----------
export function neuerVerein(stand) {
  const r = zufall((stand.seed ^ 0x5eed) >>> 0);
  const v = {
    stadion: Object.fromEntries(STADION.map(a => [a.id, 0])), bau: null, investiert: 0,
    preise: { steh: VEREIN.refSteh, sitz: VEREIN.refSitz, shirt: VEREIN.refShirt }, lager: 100, autoBestellen: true,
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
// Grundkapazität wächst mit der Größe des Vereins (größere Vereine haben größere Stadien).
export function kapazitaet(stand) {
  const s = stand.verein.stadion, z = vereinsDaten(stand.eigen).zuschauer;
  const steh = Math.max(VEREIN.basisSteh, runde(z * 0.6, 50)), sitz = Math.max(VEREIN.basisSitz, runde(z * 0.12, 10));
  return { steh: steh + 200 * s.steh, sitz: sitz + 150 * s.tribuene };
}
// Spielt der Verein über seiner Heimatliga, kommen mehr Leute (neugierig auf die großen Gegner).
export const ligaZuschauer = stand => ligaIds(stand).reduce((a, id) => a + vereinsDaten(id).zuschauer, 0) / ligaIds(stand).length;
export function ligaFaktor(stand) {
  const st = stufeVon(stand), heimat = VEREINE.filter(v => v.stufe === st), schnitt = heimat.reduce((a, v) => a + v.zuschauer, 0) / heimat.length;
  return Math.max(1, Math.pow(schnitt / vereinsDaten(stand.eigen).zuschauer, 0.3));
}
export const fansFaktor = stand => 0.7 + 0.6 * stand.verein.fans / 100;
const preisFaktor = (preis, ref, e) => begrenze(Math.pow(ref / Math.max(1, preis), e), 0.05, 1.8);

// Zuschauer bei einem Heimspiel: Grundinteresse × Tabelle × Gegner × Fans × Preis, begrenzt durch die Plätze.
export function zuschauer(stand, gegnerId, r, faktor = 1) {
  const v = stand.verein, n = ligaIds(stand).length, p = stand.spieltag === 0 ? (n + 1) / 2 : platz(stand);
  const form = 1 + 0.25 * ((n + 1) / 2 - p) / n, gegner = Math.pow(vereinsDaten(gegnerId).zuschauer / ligaZuschauer(stand), 0.3);
  const ausbau = (v.stadion.dach ? 1.08 : 1) * (v.stadion.flutlicht ? 1.04 : 1);
  const grund = vereinsDaten(stand.eigen).zuschauer * ligaFaktor(stand) * form * gegner * fansFaktor(stand) * ausbau * faktor * (r ? 0.9 + r.zahl() * 0.2 : 1);
  const kap = kapazitaet(stand);
  const wunschSteh = Math.round(grund * VEREIN.stehAnteil * preisFaktor(v.preise.steh, VEREIN.refSteh, VEREIN.elastizitaet));
  const wunschSitz = Math.round(grund * VEREIN.sitzAnteil * preisFaktor(v.preise.sitz, VEREIN.refSitz, VEREIN.elastizitaet));
  const steh = Math.min(kap.steh, wunschSteh), sitz = Math.min(kap.sitz, wunschSitz);
  return { steh, sitz, gesamt: steh + sitz, wunsch: wunschSteh + wunschSitz, wunschSteh, wunschSitz, ausverkauft: wunschSteh > kap.steh && wunschSitz > kap.sitz };
}

export function bauen(stand, id) {
  const v = stand.verein, a = ausbauDef(id);
  if (!a) return { ok: false, grund: 'Unbekannter Ausbau' };
  if (v.bau) return { ok: false, grund: `Es wird schon gebaut: ${ausbauDef(v.bau.id).name}` };
  const stufe = v.stadion[id];
  if (stufe >= a.max) return { ok: false, grund: 'Schon voll ausgebaut' };
  const kosten = a.kosten[stufe];
  if (stand.kasse < kosten) return { ok: false, grund: `Dafür fehlen ${euro(kosten - stand.kasse)}` };
  buche(stand, 'stadion', -kosten);
  v.investiert += kosten;
  v.bau = { id, rest: a.bau[stufe] };
  return { ok: true, grund: `${a.name} wird gebaut. Fertig in ${a.bau[stufe]} Spieltagen.` };
}
function bauFortschritt(stand) {
  const v = stand.verein;
  if (!v.bau) return;
  v.bau.rest--;
  if (v.bau.rest > 0) return;
  const a = ausbauDef(v.bau.id);
  v.stadion[a.id]++;
  v.bau = null;
  schreibePost(stand, 'bauFertig', { name: a.max > 1 ? `${a.name} (Stufe ${v.stadion[a.id]})` : a.name, text: a.text });
}

// ---------- Preise, Fanartikel, Aktionen ----------
export function setzePreis(stand, art, preis) {
  const g = VEREIN.preisGrenzen[art];
  if (!g || !Number.isFinite(preis)) return false;
  stand.verein.preise[art] = Math.round(begrenze(preis, g[0], g[1]));
  return true;
}
export function bestellen(stand, menge = VEREIN.bestellMenge) {
  const v = stand.verein, platzImLager = VEREIN.lagerMax - v.lager;
  if (menge <= 0 || platzImLager <= 0) return { ok: false, grund: 'Das Lager ist voll' };
  menge = Math.min(menge, platzImLager);
  const kosten = menge * VEREIN.shirtEinkauf;
  if (stand.kasse < kosten) return { ok: false, grund: 'Zu wenig Geld für die Bestellung' };
  buche(stand, 'fanartikel', -kosten);
  v.lager += menge;
  return { ok: true, grund: `${menge} Fanartikel bestellt für ${euro(kosten)}.` };
}
export function aktionMoeglich(stand, id) {
  const v = stand.verein, a = aktionDef(id);
  if (!a) return 'Unbekannte Aktion';
  const warte = v.aktionZuletzt[id] + VEREIN.aktionAbstand - v.zaehler;
  if (warte > 0) return `Erst wieder in ${warte} ${warte === 1 ? 'Spieltag' : 'Spieltagen'}`;
  if (stand.kasse < a.kosten) return 'Zu wenig Geld';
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
export const personalKosten = stand => PERSONAL.reduce((a, p) => a + VEREIN.personalGehalt[personal(stand, p.id)], 0);
export const scoutKosten = stand => VEREIN.scoutKosten[personal(stand, 'scout')];
export const scoutFehler = stand => VEREIN.scoutFehler[personal(stand, 'scout')];

// ---------- Sponsoren ----------
function sponsorName(stand, r) {
  const vergeben = new Set(PLAETZE.flatMap(p => [stand.verein.sponsoren[p]?.name, ...stand.verein.sponsorAngebote[p].map(a => a.name)]));
  for (let i = 0; i < 50; i++) {
    const nach = r.wahl(NAMEN_ANFANG) + r.wahl(NAMEN_ENDE), name = `${r.wahl(BRANCHEN)} ${nach}`;
    if (!SPERRE.includes(nach) && !vergeben.has(name)) return name;
  }
  return `${r.wahl(BRANCHEN)} Grünland`;
}
// Drei Angebote je Platz: sicher (viel fest, lange), ausgewogen, erfolgsabhängig (wenig fest, hohe Siegprämie, kurz).
export function angebote(stand, r, slot) {
  const v = stand.verein, n = ligaIds(stand).length, liga = LIGEN[stufeVon(stand)].sponsor;
  const p = stand.abschluss?.platz ?? (stand.spieltag ? platz(stand) : (n + 1) / 2);
  const wert = (0.8 + 0.4 * v.fans / 100) * (1 + 0.04 * ((n + 1) / 2 - p)) * (v.stadion.flutlicht ? VEREIN.flutlichtSponsor : 1) * liga * (0.92 + r.zahl() * 0.16);
  const haupt = slot === 'haupt', fest = (haupt ? VEREIN.sponsorHaupt : VEREIN.sponsorBande) * wert, praemie = (haupt ? VEREIN.praemieHaupt : VEREIN.praemieBande) * wert;
  return [['sicher', 1.1, 0.5, 3], ['ausgewogen', 1, 1, 2], ['erfolg', 0.75, 2.2, 1]].map(([art, f, pr, lz]) => ({
    nr: ++v.sponsorNr, art, name: sponsorName(stand, r), betrag: runde(fest * f, 10), praemie: runde(praemie * pr, 10), laufzeit: lz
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
// Bucht alles Geld eines Spieltags und bewegt Fans, Lager und Baustelle. ergebnis: 'sieg' | 'remis' | 'niederlage'.
export function spieltagFinanzen(stand, naechstes, ergebnis, r) {
  if (!stand.verein) neuerVerein(stand);
  const v = stand.verein, vorher = stand.kasse, a = naechstes.zuhause && v.aktion ? aktionDef(v.aktion) : null;
  let z = null, verkauft = 0, imbiss = 0;
  if (a) { buche(stand, 'aktionen', -a.kosten); v.fans = begrenze(v.fans + a.fans, 0, 100); v.aktionZuletzt[a.id] = v.zaehler; v.aktion = ''; }
  if (naechstes.zuhause) {
    z = zuschauer(stand, naechstes.gegner, r, a?.zuschauer ?? 1);
    buche(stand, 'zuschauer', z.steh * v.preise.steh + z.sitz * v.preise.sitz);
    if (v.stadion.heim) { imbiss = z.gesamt * VEREIN.imbissJeZuschauer; buche(stand, 'fanartikel', imbiss); }
    buche(stand, 'stadion', -VEREIN.stadionBetrieb);
    if (z.ausverkauft) schreibePost(stand, 'ausverkauft', { gegner: vereinsDaten(naechstes.gegner).name, zahl: (z.wunsch - z.gesamt).toLocaleString('de-DE') });
  }
  // Fanartikel: Heimspiel im Stadion, auswärts nur online
  const kaeufer = (z ? z.gesamt : vereinsDaten(stand.eigen).zuschauer * VEREIN.auswaertsShop) * VEREIN.shirtQuote * fansFaktor(stand)
    * preisFaktor(v.preise.shirt, VEREIN.refShirt, VEREIN.shirtElastizitaet) * (v.stadion.shop ? 1.5 : 1) * (a?.shop ?? 1);
  verkauft = Math.min(v.lager, Math.round(kaeufer));
  if (verkauft) { v.lager -= verkauft; buche(stand, 'fanartikel', verkauft * v.preise.shirt); }
  if (z) { // Auslastung merken: wer kam, wer gern gekommen wäre, wie viel Platz war
    const kap = kapazitaet(stand);
    (v.heimspiele ??= []).push({ steh: z.steh, sitz: z.sitz, wunschSteh: z.wunschSteh, wunschSitz: z.wunschSitz, kapSteh: kap.steh, kapSitz: kap.sitz, shirts: verkauft });
    if (v.heimspiele.length > VEREIN.heimspieleMax) v.heimspiele.splice(0, v.heimspiele.length - VEREIN.heimspieleMax);
  }
  const warLeer = v.lager === 0 && verkauft > 0;
  if (v.lager) buche(stand, 'fanartikel', -Math.round(v.lager * VEREIN.lagerKosten));
  if (v.autoBestellen && v.lager < VEREIN.nachbestellenUnter) bestellen(stand);
  else if (warLeer) schreibePost(stand, 'lagerLeer', {});
  // Sponsoren: fester Betrag jede Woche, Prämie bei Sieg
  let sponsor = 0;
  for (const slot of PLAETZE) { const s = v.sponsoren[slot]; if (s) sponsor += s.betrag + (ergebnis === 'sieg' ? s.praemie : 0); }
  if (sponsor) buche(stand, 'sponsor', sponsor);
  // Ausgaben: Gehälter, Personal, Unterhalt, Zinsen auf ein Minus
  const lohn = wochenGehaelter(eigenerVerein(stand));
  buche(stand, 'gehaelter', -lohn);
  const pk = personalKosten(stand); if (pk) buche(stand, 'personal', -pk);
  const unterhalt = Math.round(v.investiert * VEREIN.unterhalt); if (unterhalt) buche(stand, 'stadion', -unterhalt);
  if (stand.kasse < 0) buche(stand, 'zinsen', -Math.round(-stand.kasse * VEREIN.zins));
  // Fans: Ergebnis, Preise, Vereinsheim
  const zuTeuer = v.preise.steh > VEREIN.refSteh * VEREIN.fansPreisZuHoch || v.preise.sitz > VEREIN.refSitz * VEREIN.fansPreisZuHoch;
  const billig = v.preise.steh < VEREIN.refSteh * VEREIN.fansPreisNiedrig && v.preise.sitz < VEREIN.refSitz * VEREIN.fansPreisNiedrig;
  let df = ergebnis === 'sieg' ? VEREIN.fansSieg : ergebnis === 'niederlage' ? -VEREIN.fansNiederlage : 0;
  if (naechstes.zuhause) df += zuTeuer ? -1.5 : billig ? 0.5 : 0;
  if (v.stadion.heim) df += 0.3;
  df += (VEREIN.fansStart - v.fans) * 0.03; // langsam zurück zur Mitte
  v.fans = Math.round(begrenze(v.fans + df, 0, 100) * 10) / 10;
  bauFortschritt(stand);
  sponsorenPruefen(stand, r);
  v.zaehler++;
  v.verlauf.push({ saison: stand.saison, spieltag: stand.spieltag + 1, saldo: Math.round(stand.kasse - vorher) });
  if (v.verlauf.length > VEREIN.verlaufMax) v.verlauf.splice(0, v.verlauf.length - VEREIN.verlaufMax);
  const einnahmen = (z ? z.steh * v.preise.steh + z.sitz * v.preise.sitz : 0) + imbiss + verkauft * v.preise.shirt + sponsor;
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
  const unterhalt = Math.round((naechsteStufe(stand, id)?.kosten ?? 0) * VEREIN.unterhalt);
  const extra = unterhalt ? ` Unterhalt danach ${euro(unterhalt)} je Spieltag.` : '';
  if (id === 'heizung') return { euro: null, kurz: 'Stärkerer Heimvorteil', lang: 'Die Rasenheizung macht den Heimvorteil größer, auch im Winter.' + extra };
  if (id === 'internat') return { euro: null, kurz: 'Bessere Talente aus der Jugend', lang: 'Das Internat bringt jedes Jahr bessere Talente in die eigene Jugend.' + extra };
  const kurz = { steh: '+200 Steh', tribuene: '+150 Sitz', dach: '+8 % Zuschauer', flutlicht: '+4 % Zuschauer', heim: 'Imbiss, Fans', shop: '+50 % Fanartikel' }[id] ?? a.text;
  if (!hs.length) return { euro: null, kurz: `${kurz} · noch kein Heimspiel`, lang: 'Nach dem ersten Heimspiel steht hier, was der Ausbau ungefähr bringt.' + extra };
  const kap = kapazitaet(stand), p = v.preise, n = hs.length;
  const schnitt = f => hs.reduce((s, x) => s + f(x), 0) / n;
  const kommen = (w, k) => Math.min(k, w); // bei heutiger Kapazität
  let wert = 0, warum = '';
  if (id === 'steh') { wert = schnitt(x => kommen(x.wunschSteh, kap.steh + 200) - kommen(x.wunschSteh, kap.steh)) * p.steh; warum = `Stehplätze zuletzt zu ${auslastung(stand).steh} % belegt, im Schnitt ${auslastung(stand).ohneSteh} ohne Platz.`; }
  if (id === 'tribuene') { wert = schnitt(x => kommen(x.wunschSitz, kap.sitz + 150) - kommen(x.wunschSitz, kap.sitz)) * p.sitz; warum = `Sitzplätze zuletzt zu ${auslastung(stand).sitz} % belegt, im Schnitt ${auslastung(stand).ohneSitz} ohne Platz.`; }
  if (id === 'dach' || id === 'flutlicht') {
    const f = id === 'dach' ? 1.08 : 1.04;
    wert = schnitt(x => (kommen(x.wunschSteh * f, kap.steh) - kommen(x.wunschSteh, kap.steh)) * p.steh + (kommen(x.wunschSitz * f, kap.sitz) - kommen(x.wunschSitz, kap.sitz)) * p.sitz);
    warum = `${Math.round((f - 1) * 100)} % mehr Interessierte, aber nur so viele, wie noch Platz ist (Auslastung ${auslastung(stand).prozent} %).${id === 'flutlicht' ? ' Dazu bessere Sponsorangebote.' : ''}`;
  }
  if (id === 'heim') { wert = schnitt(x => x.steh + x.sitz) * VEREIN.imbissJeZuschauer; warum = `Imbiss bei im Schnitt ${auslastung(stand).zuschauer} Zuschauern, dazu zufriedenere Fans.`; }
  if (id === 'shop') { wert = schnitt(x => x.shirts) * 0.5 * Math.max(0, p.shirt - VEREIN.shirtEinkauf); warum = `Zuletzt ${Math.round(schnitt(x => x.shirts))} Fanartikel je Heimspiel verkauft, mit Fanshop etwa die Hälfte mehr (Gewinn nach Einkauf).`; }
  const e = Math.round(wert / 10) * 10;
  return { euro: e, kurz: `${kurz} · ${e >= 10 ? `≈ +${euro(e)} je Heimspiel` : 'bringt derzeit kaum etwas'}`, lang: `${warum} Geschätzt ${e >= 10 ? `+${euro(e)}` : 'kaum mehr'} je Heimspiel.${extra}` };
}

// Für Anzeigen: was ein Ausbau als Nächstes kostet.
export function naechsteStufe(stand, id) {
  const a = ausbauDef(id), stufe = stand.verein.stadion[id];
  return stufe >= a.max ? null : { stufe: stufe + 1, kosten: a.kosten[stufe], bau: a.bau[stufe] };
}
export { VEREINE };
