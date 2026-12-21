// Spiellogik ohne Grafik: Karriere, Spielplan, Aufstellung, Simulation, Kasse, Posteingang.
// Bewusst ohne Phaser, damit der Selbsttest im Browser und Node sie direkt prüfen können.
import { VEREINE, LIGA, LIGEN, AUFSTEIGER, FORMATIONEN, TAKTIKEN, GELD, POST, FAZIT, ABSCHLUSS, SCHLAGZEILEN } from '../daten/inhalte.js';
import { WERTE, TRAINING, KARRIERE } from '../daten.js';
import { neuerPokal } from './pokal.js';
import { neueMedien, medienNeueSaison, sonderZustellen } from './medien.js';
import { neueKarriere, karriereSaisonende, anfragenVerteilen } from './karriere.js';
import { neuesTraining, merkeSaisonstart, veraenderung } from './training.js';
import { leereJugend, neuerJahrgang, jugendSaisonwechsel } from './jugend.js';
import { zufall } from './zufall.js';
import { fensterPruefen, vertraegeZumSaisonende, leererMarkt, angeboteErzeugen } from './transfer.js';
import { neuerVerein, saisonwechselVerein } from './verein.js';
import { neueRekorde, rekordeSaison, akteSchreiben } from './rekorde.js';
import { erzeugeKader, positionsStaerke, frischeFaktor, staerke, gehalt, entwickle } from './spieler.js';

export const STAND_VERSION = 2;
export const LIGA_GROESSE = 8;
export const vereinsDaten = id => VEREINE.find(v => v.id === id);
export const eigeneId = stand => stand.eigen;
export const eigenerVerein = stand => stand.vereine[stand.eigen];
export const spielerVon = (v, id) => v.kader.find(s => s.id === id);
export const euro = x => (x < 0 ? '−' : '') + Math.abs(Math.round(x)).toLocaleString('de-DE') + '\u00a0€'; // geschütztes Leerzeichen: kein Zeilenumbruch vor €
const fuelle = (vorlage, werte) => vorlage.replace(/\{(\w+)\}/g, (m, k) => (werte[k] ?? m));

// Jeder gegen jeden mit Hin- und Rückrunde (Kreisverfahren): 2·(n−1) Spieltage, je n/2 Spiele.
export function spielplan(ids) {
  const t = [...ids], n = t.length, hin = [];
  for (let r = 0; r < n - 1; r++) {
    const tag = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      tag.push((r + i) % 2 === 0 ? [a, b] : [b, a]);
    }
    hin.push(tag);
    t.splice(1, 0, t.pop());
  }
  return [...hin, ...hin.map(tag => tag.map(([a, b]) => [b, a]))];
}

export const leereTabelle = ids => Object.fromEntries(ids.map(id => [id, { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pkt: 0 }]));

// Vorstandsziel: erwarteter Platz nach Kaderstärke, ein Platz Spielraum.
export function vorstandsZiel(stand) {
  const st = id => schnittStaerke(stand.vereine[id]), ids = ligaIds(stand);
  const rang = [...ids].sort((a, b) => st(b) - st(a)).indexOf(stand.eigen) + 1;
  return Math.min(ids.length, rang + 1);
}

// ---------- Ligapyramide (Meilenstein 6) ----------
// stand.ligen = drei Listen mit Vereins-IDs (0 Kreisliga, 1 Bezirksliga, 2 Landesliga). Spielpläne werden daraus berechnet.
export const startLigen = () => LIGEN.map((_, i) => VEREINE.filter(v => v.stufe === i).map(v => v.id));
export const stufeVon = (stand, id = stand.eigen) => (stand.ligen ?? startLigen()).findIndex(l => l.includes(id));
export const ligaIds = (stand, stufe = stufeVon(stand)) => (stand.ligen ?? startLigen())[stufe];
export const ligaName = (stand, stufe = stufeVon(stand)) => LIGEN[stufe]?.name ?? '';
export const plaene = stand => stand.ligen.map(l => spielplan(l));
// Spielstärke, aus der Computer-Vereine ihren Nachwuchs holen: Heimatstärke, angeglichen an die aktuelle Liga.
export function basisStaerke(stand, id) {
  const vd = vereinsDaten(id), st = stufeVon(stand, id);
  const schnitt = VEREINE.filter(v => v.stufe === st).reduce((a, v) => a + v.staerke, 0) / VEREINE.filter(v => v.stufe === st).length;
  return st === vd.stufe ? vd.staerke : vd.staerke * 0.5 + schnitt * 0.5;
}
export function schnittStaerke(v) {
  const besten = v.kader.map(staerke).sort((a, b) => b - a).slice(0, 11);
  return besten.reduce((a, b) => a + b, 0) / besten.length;
}

export function neuesSpiel(seed = Math.floor(Math.random() * 1e9), eigen = VEREINE.find(v => v.eigen).id) {
  const r = zufall(seed), vergeben = new Set();
  let id = 0; const naechsteId = () => ++id;
  const vereine = {};
  for (const vd of VEREINE) {
    const v = { id: vd.id, kader: erzeugeKader(r, vd, LIGA.saisonStart, vergeben, naechsteId), formation: vd.formation, taktik: 'aus', aufstellung: [] };
    besteElf(v);
    vereine[vd.id] = v;
  }
  const ids = VEREINE.map(v => v.id), ligen = startLigen();
  const stand = {
    version: STAND_VERSION, seed, zufall: r.s, naechsteId: id, eigen, ligen,
    saison: LIGA.saisonStart, spieltag: 0, plan: spielplan(ligen[VEREINE.find(v => v.id === eigen).stufe]), tabelle: leereTabelle(ids),
    vereine, kasse: KARRIERE.startKasse[VEREINE.find(v => v.id === eigen).stufe], buchungen: [], post: [], postNr: 0, ergebnisse: [], ziel: 0, warnungKasse: -99
  };
  stand.ziel = vorstandsZiel(stand);
  stand.markt = leererMarkt();
  neuerVerein(stand);
  stand.training = neuesTraining();
  stand.jugend = leereJugend(stand.saison);
  neuerJahrgang(stand, zufall(seed ^ 0x7a9e));
  stand.statistik = {}; stand.chronik = [];
  neuerPokal(stand); neueKarriere(stand); stand.medien = neueMedien(); neueRekorde(stand);
  merkeSaisonstart(stand);
  schreibePost(stand, 'willkommen', { verein: vereinsDaten(eigen).name, ziel: stand.ziel });
  fensterPruefen(stand);
  return stand;
}

// ---------- Aufstellung ----------
export const plaetze = v => FORMATIONEN[v.formation];
export const wertAuf = (s, pos, frische = s.frische) => positionsStaerke(s, pos) * (0.75 + 0.25 * frische / 100);
export const verfuegbar = s => !(s.verletzt > 0) && !(s.sperre > 0);
export const ausfallGrund = s => (s.verletzt > 0 ? `verletzt (${s.verletzt} Sp.)` : s.sperre > 0 ? `gesperrt (${s.sperre} Sp.)` : '');

// Verteilt Spieler gierig auf die Plätze: zuerst Torwart, dann Sturm, Mittelfeld, Abwehr; jeder nimmt den Besten, der übrig ist.
function verteile(kandidaten, slots, vorbelegt = []) {
  const fit = kandidaten.filter(verfuegbar), frei = fit.length >= 11 ? fit : [...kandidaten], auf = slots.map((_, i) => vorbelegt[i] ?? null);
  const used = new Set(auf.filter(Boolean));
  const reihenfolge = slots.map((sl, i) => i).sort((a, b) => 'TW ST MF AB'.indexOf(slots[a].pos) - 'TW ST MF AB'.indexOf(slots[b].pos));
  for (const i of reihenfolge) {
    if (auf[i]) continue;
    const pos = slots[i].pos;
    const best = frei.filter(s => !used.has(s.id)).sort((a, b) => wertAuf(b, pos) - wertAuf(a, pos) || a.id - b.id)[0];
    if (best) { auf[i] = best.id; used.add(best.id); }
  }
  return auf;
}

export function besteElf(v) { v.aufstellung = verteile(v.kader, plaetze(v)); return v.aufstellung; }

// Neue Formation: die bisherige Elf bleibt auf dem Platz und wird neu verteilt.
export function setzeFormation(v, formation) {
  if (!FORMATIONEN[formation]) return false;
  const elf = v.aufstellung.map(id => spielerVon(v, id)).filter(Boolean);
  v.formation = formation;
  v.aufstellung = verteile(elf, plaetze(v));
  if (v.aufstellung.some(x => !x)) v.aufstellung = verteile(v.kader, plaetze(v), v.aufstellung);
  return true;
}

// Spieler auf einen Platz setzen. Stand er schon auf einem anderen Platz, tauschen beide.
export function setzeSpieler(v, platzIndex, spielerId) {
  if (platzIndex < 0 || platzIndex >= 11 || !spielerVon(v, spielerId)) return false;
  const alt = v.aufstellung.indexOf(spielerId);
  if (alt === platzIndex) return true;
  if (alt >= 0) v.aufstellung[alt] = v.aufstellung[platzIndex];
  v.aufstellung[platzIndex] = spielerId;
  return true;
}

export function pruefeAufstellung(v) {
  const a = v.aufstellung;
  if (!Array.isArray(a) || a.length !== 11 || a.some(id => !spielerVon(v, id))) return { ok: false, grund: 'Nicht alle 11 Plätze sind besetzt' };
  if (new Set(a).size !== 11) return { ok: false, grund: 'Ein Spieler steht doppelt auf dem Platz' };
  const fehlt = a.map(id => spielerVon(v, id)).find(s => !verfuegbar(s));
  if (fehlt) return { ok: false, grund: `${fehlt.name} ist ${ausfallGrund(fehlt)}` };
  const tw = spielerVon(v, a[plaetze(v).findIndex(p => p.pos === 'TW')]);
  if (tw.pos !== 'TW') return { ok: true, grund: 'Achtung: Feldspieler im Tor', warnung: true };
  const fremd = a.filter((id, i) => spielerVon(v, id).pos !== plaetze(v)[i].pos).length;
  return { ok: true, grund: fremd ? `Elf steht · ${fremd} auf fremder Position` : 'Elf steht', warnung: fremd > 0 };
}

// Mannschaftswerte aus einer Elf. Mehr Stürmer = mehr Angriff, mehr Verteidiger = mehr Abwehr.
// slots = Plätze der Formation, auf = Spieler-IDs je Platz (leer = unterzählig), frische(s) = aktuelle Frische.
export function werteAus(v, slots, auf, frische = s => s.frische) {
  const w = { TW: [], AB: [], MF: [], ST: [] };
  auf.forEach((id, i) => { const s = id && spielerVon(v, id); if (s) w[slots[i].pos].push(wertAuf(s, slots[i].pos, frische(s))); });
  const sum = l => l.reduce((a, b) => a + b, 0);
  return {
    angriff: (sum(w.ST) * 1.0 + sum(w.MF) * 0.5 + sum(w.AB) * 0.1) / 4.4,
    abwehr: (sum(w.TW) * 3 + sum(w.AB) * 1.0 + sum(w.MF) * 0.4 + sum(w.ST) * 0.1) / 8.8
  };
}
export const teamWerte = v => werteAus(v, plaetze(v), v.aufstellung);

// Ersetzt verletzte und gesperrte Spieler der Elf durch den besten freien Ersatz. Liefert die Namen der Ausfälle.
export function ersetzeAusfaelle(v) {
  const raus = v.aufstellung.map(id => spielerVon(v, id)).filter(s => s && !verfuegbar(s));
  if (!raus.length) return [];
  const rest = v.aufstellung.map(id => (raus.some(s => s.id === id) ? null : id));
  v.aufstellung = verteile(v.kader, plaetze(v), rest);
  return raus.map(s => `${s.name} (${ausfallGrund(s)})`);
}

export function eintragen(tab, { heim, gast, th, tg }) {
  const h = tab[heim], g = tab[gast];
  h.sp++; g.sp++; h.tf += th; h.tg += tg; g.tf += tg; g.tg += th;
  if (th > tg) { h.s++; g.n++; h.pkt += 3; } else if (th < tg) { g.s++; h.n++; g.pkt += 3; } else { h.u++; g.u++; h.pkt++; g.pkt++; }
}

export function tabelleSortiert(stand, stufe = stufeVon(stand)) {
  return ligaIds(stand, stufe).map(id => ({ id, ...stand.tabelle[id], diff: stand.tabelle[id].tf - stand.tabelle[id].tg }))
    .sort((a, b) => b.pkt - a.pkt || b.diff - a.diff || b.tf - a.tf || vereinsDaten(a.id).name.localeCompare(vereinsDaten(b.id).name));
}
export const platz = (stand, id = stand.eigen) => tabelleSortiert(stand, stufeVon(stand, id)).findIndex(z => z.id === id) + 1;
export const saisonVorbei = stand => stand.spieltag >= stand.plan.length;
export function naechstesSpiel(stand) {
  const tag = stand.plan[stand.spieltag]; if (!tag) return null;
  const p = tag.find(x => x.includes(stand.eigen));
  return { heim: p[0], gast: p[1], gegner: p[0] === stand.eigen ? p[1] : p[0], zuhause: p[0] === stand.eigen };
}

// ---------- Geld ----------
export const wochenGehaelter = v => v.kader.reduce((a, s) => a + s.vertrag.gehalt, 0);
export function buche(stand, art, betrag) {
  stand.kasse += betrag;
  stand.buchungen.push({ saison: stand.saison, spieltag: stand.spieltag + 1, art, betrag });
  if (stand.buchungen.length > 120) stand.buchungen.splice(0, stand.buchungen.length - 120);
}
export function saisonFinanzen(stand, saison = stand.saison) {
  const f = { zuschauer: 0, sponsor: 0, fernsehen: 0, fanartikel: 0, praemie: 0, transfers: 0, gehaelter: 0, personal: 0, stadion: 0, aktionen: 0, scout: 0, zinsen: 0, sonstiges: 0 };
  for (const b of stand.buchungen) if (b.saison === saison && b.art in f) f[b.art] += b.betrag;
  f.saldo = Object.values(f).reduce((a, b) => a + b, 0);
  return f;
}
// Zuschauer: Grundwert des Vereins, mehr bei gutem Tabellenplatz und attraktivem Gegner.
export function zuschauerZahl(stand, gegnerId, r) {
  const n = ligaIds(stand).length, p = stand.spieltag === 0 ? (n + 1) / 2 : platz(stand);
  const form = 1 + 0.25 * ((n + 1) / 2 - p) / n, gegner = 1 + (vereinsDaten(gegnerId).zuschauer - 400) / 2000;
  return Math.round(vereinsDaten(stand.eigen).zuschauer * form * gegner * (0.9 + r.zahl() * 0.2));
}

// ---------- Post ----------
export function schreibePost(stand, art, werte) {
  const v = POST[art];
  stand.post.unshift({ nr: ++stand.postNr, saison: stand.saison, spieltag: stand.spieltag, von: v.von, titel: fuelle(v.titel, werte), text: fuelle(v.text, werte), gelesen: false });
  if (stand.post.length > WERTE.postMax) stand.post.length = WERTE.postMax;
}
export const ungelesen = stand => stand.post.filter(p => !p.gelesen).length;

// Ende der Saison: Prämie, Rückblick (Torjäger, eigene Besten, Finanzen, Schlagzeile) und Vereinschronik.
// Der Wechsel in die nächste Saison passiert erst mit naechsteSaison().
const kurzName = s => `${s.vorname[0]}. ${s.name}`;
export function saisonAbschluss(stand) {
  const p = platz(stand), stufe = stufeVon(stand), n = ligaIds(stand).length;
  const praemie = Math.max(0, GELD.praemieMeister - (p - 1) * GELD.praemieAbzug) * LIGEN[stufe].praemie;
  const bewegung = p <= AUFSTEIGER && stufe < LIGEN.length - 1 ? 'auf' : p > n - AUFSTEIGER && stufe > 0 ? 'ab' : '';
  stand.spieltag = stand.plan.length;
  buche(stand, 'praemie', praemie);
  const stat = stand.statistik ?? {}, wert = (s, i) => stat[s.id]?.[i] ?? 0;
  const alle = Object.values(stand.vereine).flatMap(v => v.kader.map(s => [s, v.id]));
  const torjaeger = alle.filter(([s]) => wert(s, 1) > 0).sort((a, b) => wert(b[0], 1) - wert(a[0], 1) || a[0].id - b[0].id).slice(0, 5)
    .map(([s, verein]) => ({ name: kurzName(s), verein, tore: wert(s, 1) }));
  const kader = eigenerVerein(stand).kader;
  const bester = (f, min) => { const s = [...kader].sort((a, b) => f(b) - f(a) || a.id - b.id)[0]; return s && f(s) > min ? { name: kurzName(s), wert: f(s) } : null; };
  const vd = vereinsDaten(stand.eigen), art = p === 1 ? 'meister' : p <= stand.ziel ? 'ziel' : 'verfehlt', liste = SCHLAGZEILEN[art];
  const saldo = Math.round(saisonFinanzen(stand).saldo);
  stand.abschluss = {
    platz: p, praemie, ziel: stand.ziel, torjaeger,
    torschuetze: bester(s => wert(s, 1), 0), dauerbrenner: bester(s => wert(s, 0), 0), aufsteiger: bester(s => veraenderung(stand, s), 0),
    saldo, schlagzeile: fuelle(liste[stand.saison % liste.length], { verein: vd.name, platz: p }),
    bewegung, liga: stufe, pokal: stand.pokal?.sieger === stand.eigen
  };
  if (!stand.chronik) stand.chronik = [];
  stand.chronik = stand.chronik.filter(c => c.saison !== stand.saison);
  stand.chronik.push({ saison: stand.saison, platz: p, pkt: stand.tabelle[stand.eigen].pkt, meister: tabelleSortiert(stand)[0].id, saldo, verein: stand.eigen, liga: stufe, bewegung, pokal: stand.abschluss.pokal });
  if (stand.chronik.length > TRAINING.chronikMax) stand.chronik.shift();
  karriereSaisonende(stand, { platz: p, ziel: stand.ziel, bewegung, pokalSieg: stand.abschluss.pokal });
  rekordeSaison(stand); // Rekorde und Erfolge der Saison (zählt nur, verändert nichts)
}

// Auf- und Abstieg: die besten AUFSTEIGER jeder unteren Liga tauschen mit den letzten der Liga darüber.
export function ligenWechsel(stand) {
  const auf = [], ab = [];
  for (let st = 0; st < stand.ligen.length - 1; st++) {
    const unten = tabelleSortiert(stand, st), oben = tabelleSortiert(stand, st + 1);
    auf.push([st, unten.slice(0, AUFSTEIGER).map(z => z.id)]);
    ab.push([st + 1, oben.slice(-AUFSTEIGER).map(z => z.id)]);
  }
  const neu = stand.ligen.map(l => [...l]);
  for (const [st, ids] of auf) { neu[st] = neu[st].filter(id => !ids.includes(id)); neu[st + 1].push(...ids); }
  for (const [st, ids] of ab) { neu[st] = neu[st].filter(id => !ids.includes(id)); neu[st - 1].push(...ids); }
  stand.ligen = neu;
  return { auf: auf.flatMap(([, ids]) => ids), ab: ab.flatMap(([, ids]) => ids) };
}

export function naechsteSaison(stand) {
  if (!saisonVorbei(stand)) return false;
  akteSchreiben(stand); // Spielerakte: Saison abschließen, bevor die Spieler altern und wechseln
  const r = zufall(stand.zufall), alt = stand.saison;
  const aelter = [];
  for (const v of Object.values(stand.vereine)) for (const s of v.kader) {
    const eigen = v.id === stand.eigen, vorher = staerke(s);
    entwickle(r, s, eigen); s.frische = 100; s.verletzt = 0; s.sperre = 0; s.gelb = 0;
    if (eigen && staerke(s) < vorher - 0.05) aelter.push([s, Math.round((staerke(s) - vorher) * 10) / 10]);
  }
  for (const s of stand.markt?.vereinslos ?? []) entwickle(r, s);
  const { abgaenge, jugend } = vertraegeZumSaisonende(stand, r, alt);
  const a = stand.abschluss ?? { platz: platz(stand), praemie: 0, ziel: stand.ziel };
  schreibePost(stand, 'saisonende', { saison: alt, platz: a.platz, abschluss: ABSCHLUSS[a.platz - 1] ?? '', ziel: a.ziel, praemie: euro(a.praemie), abgaenge: abgaenge.join(', ') || 'keine', jugend: jugend.length ? ` Aus der eigenen Jugend rücken auf: ${jugend.join(', ')}.` : '' });
  // Auf- und Abstieg für alle Ligen, danach neuer Spielplan und neuer Pokal
  const vorher = stufeVon(stand); ligenWechsel(stand); const jetzt = stufeVon(stand);
  if (jetzt > vorher) schreibePost(stand, 'aufstieg', { liga: LIGEN[jetzt].name, ligaKurz: LIGEN[jetzt].kurz, fernsehen: LIGEN[jetzt].fernsehen ? ` und ${euro(LIGEN[jetzt].fernsehen)} Fernsehgeld je Spieltag` : '' });
  if (jetzt < vorher) schreibePost(stand, 'abstieg', { liga: LIGEN[jetzt].name, ligaKurz: LIGEN[jetzt].kurz });
  stand.plan = spielplan(ligaIds(stand));
  anfragenVerteilen(stand);
  medienNeueSaison(stand);
  stand.saison++; stand.spieltag = 0; stand.tabelle = leereTabelle(Object.keys(stand.vereine)); stand.ergebnisse = [];
  neuerPokal(stand);
  stand.zufall = r.s; delete stand.abschluss; stand.warnungKasse = -99;
  stand.ziel = vorstandsZiel(stand);
  const ausAlter = aelter.filter(([s]) => eigenerVerein(stand).kader.includes(s)).sort((a, b) => a[1] - b[1]).slice(0, 4);
  if (ausAlter.length) schreibePost(stand, 'vorbereitung', { aelter: ausAlter.map(([s, d]) => `${s.name} (${String(d).replace('.', ',')})`).join(', ') });
  const { weg, neu } = jugendSaisonwechsel(stand, r);
  schreibePost(stand, 'jugendJahrgang', { anzahl: neu.length, namen: neu.map(s => `${s.vorname} ${s.name} (${s.pos}, ${s.alter})`).join(', ') || 'niemand, die Jugend ist voll', weg: weg.length ? `Ohne Profivertrag verlassen uns: ${weg.join(', ')}. ` : '' });
  stand.statistik = {};
  if (stand.training) stand.training.teamgeist = 0;
  merkeSaisonstart(stand);
  schreibePost(stand, 'saisonstart', { saison: stand.saison, ziel: stand.ziel });
  saisonwechselVerein(stand);
  fensterPruefen(stand);
  angeboteErzeugen(stand); // gelistete Spieler bekommen gleich zum Sommerfenster Angebote
  sonderZustellen(stand); // z. B. Meisterfeier oder Aufstiegsgeschenk nach der Saison
  return true;
}
