// Spiellogik ohne Grafik: Karriere, Spielplan, Aufstellung, Simulation, Kasse, Posteingang.
// Bewusst ohne Phaser, damit der Selbsttest im Browser und Node sie direkt prüfen können.
import { VEREINE, LIGA, FORMATIONEN, TAKTIKEN, GELD, POST, FAZIT, ABSCHLUSS } from '../daten/inhalte.js';
import { WERTE } from '../daten.js';
import { zufall } from './zufall.js';
import { erzeugeKader, positionsStaerke, frischeFaktor, staerke, gehalt, entwickle } from './spieler.js';

export const STAND_VERSION = 2;
export const vereinsDaten = id => VEREINE.find(v => v.id === id);
export const eigeneId = stand => stand.eigen;
export const eigenerVerein = stand => stand.vereine[stand.eigen];
export const spielerVon = (v, id) => v.kader.find(s => s.id === id);
export const euro = x => (x < 0 ? '−' : '') + Math.abs(Math.round(x)).toLocaleString('de-DE') + ' €';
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

const leereTabelle = ids => Object.fromEntries(ids.map(id => [id, { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pkt: 0 }]));

// Vorstandsziel: erwarteter Platz nach Kaderstärke, ein Platz Spielraum.
export function vorstandsZiel(stand) {
  const st = id => schnittStaerke(stand.vereine[id]);
  const rang = Object.keys(stand.vereine).sort((a, b) => st(b) - st(a)).indexOf(stand.eigen) + 1;
  return Math.min(Object.keys(stand.vereine).length, rang + 1);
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
  const ids = VEREINE.map(v => v.id);
  const stand = {
    version: STAND_VERSION, seed, zufall: r.s, naechsteId: id, eigen,
    saison: LIGA.saisonStart, spieltag: 0, plan: spielplan(ids), tabelle: leereTabelle(ids),
    vereine, kasse: GELD.startKasse, buchungen: [], post: [], postNr: 0, ergebnisse: [], ziel: 0, warnungKasse: -99
  };
  stand.ziel = vorstandsZiel(stand);
  schreibePost(stand, 'willkommen', { verein: vereinsDaten(eigen).name, ziel: stand.ziel });
  return stand;
}

// ---------- Aufstellung ----------
export const plaetze = v => FORMATIONEN[v.formation];
const wertAuf = (s, pos) => positionsStaerke(s, pos) * frischeFaktor(s);

// Verteilt Spieler gierig auf die Plätze: zuerst Torwart, dann Sturm, Mittelfeld, Abwehr; jeder nimmt den Besten, der übrig ist.
function verteile(kandidaten, slots, vorbelegt = []) {
  const frei = [...kandidaten], auf = slots.map((_, i) => vorbelegt[i] ?? null);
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
  const tw = spielerVon(v, a[plaetze(v).findIndex(p => p.pos === 'TW')]);
  if (tw.pos !== 'TW') return { ok: true, grund: 'Achtung: Feldspieler im Tor', warnung: true };
  const fremd = a.filter((id, i) => spielerVon(v, id).pos !== plaetze(v)[i].pos).length;
  return { ok: true, grund: fremd ? `Elf steht · ${fremd} auf fremder Position` : 'Elf steht', warnung: fremd > 0 };
}

// Mannschaftswerte aus der Elf. Mehr Stürmer = mehr Angriff, mehr Verteidiger = mehr Abwehr.
export function teamWerte(v) {
  const slots = plaetze(v), w = { TW: [], AB: [], MF: [], ST: [] };
  v.aufstellung.forEach((id, i) => { const s = spielerVon(v, id); if (s) w[slots[i].pos].push(wertAuf(s, slots[i].pos)); });
  const sum = l => l.reduce((a, b) => a + b, 0);
  return {
    angriff: (sum(w.ST) * 1.0 + sum(w.MF) * 0.5 + sum(w.AB) * 0.1) / 4.4,
    abwehr: (sum(w.TW) * 3 + sum(w.AB) * 1.0 + sum(w.MF) * 0.4 + sum(w.ST) * 0.1) / 8.8
  };
}
const taktikVon = v => TAKTIKEN.find(t => t.id === v.taktik) ?? TAKTIKEN[1];

// ---------- Spiel ----------
function torschuetze(v, r) {
  const slots = plaetze(v), gewicht = { ST: 5, MF: 2.5, AB: 0.8, TW: 0 };
  const kand = v.aufstellung.map((id, i) => ({ s: spielerVon(v, id), g: gewicht[slots[i].pos] })).filter(k => k.s && k.g);
  let x = r.zahl() * kand.reduce((a, k) => a + k.g, 0);
  for (const k of kand) { x -= k.g; if (x <= 0) return k.s.name; }
  return kand[0]?.s.name ?? 'jemand';
}
const torwart = v => spielerVon(v, v.aufstellung[plaetze(v).findIndex(p => p.pos === 'TW')])?.name ?? 'Der Keeper';

// Simuliert ein Spiel Minute für Minute. Liefert Tore und eine Ereignisliste für den Ticker.
export function simuliereSpiel(stand, heimId, gastId, r) {
  const s = [heimId, gastId].map(id => { const v = stand.vereine[id]; return { v, w: teamWerte(v), t: taktikVon(v) }; });
  const xg = [0, 1].map(i => {
    const a = s[i], b = s[1 - i];
    const verh = (a.w.angriff * a.t.angriff) / Math.max(0.1, b.w.abwehr * b.t.abwehr);
    return WERTE.toreSchnitt * Math.pow(verh, 2) * (i === 0 ? WERTE.heimvorteil : 2 - WERTE.heimvorteil);
  });
  const tore = [0, 0], ereignisse = [];
  for (let m = 1; m <= 90; m++) {
    for (const i of [0, 1]) {
      if (r.zahl() < xg[i] / WERTE.chanceZuTor / 90) {
        const tor = r.zahl() < WERTE.chanceZuTor;
        if (tor) tore[i]++;
        ereignisse.push({ minute: m, seite: i, art: tor ? 'tor' : (r.zahl() < 0.35 ? 'parade' : 'chance'), schuetze: torschuetze(s[i].v, r), keeper: torwart(s[1 - i].v) });
      }
    }
    if (r.zahl() < 0.03) { const i = r.ganz(0, 1); ereignisse.push({ minute: m, seite: i, art: 'foul', schuetze: torschuetze(s[i].v, r) }); }
  }
  return { heim: heimId, gast: gastId, th: tore[0], tg: tore[1], ereignisse };
}

function eintragen(tab, { heim, gast, th, tg }) {
  const h = tab[heim], g = tab[gast];
  h.sp++; g.sp++; h.tf += th; h.tg += tg; g.tf += tg; g.tg += th;
  if (th > tg) { h.s++; g.n++; h.pkt += 3; } else if (th < tg) { g.s++; h.n++; g.pkt += 3; } else { h.u++; g.u++; h.pkt++; g.pkt++; }
}

export function tabelleSortiert(stand) {
  return Object.entries(stand.tabelle).map(([id, t]) => ({ id, ...t, diff: t.tf - t.tg }))
    .sort((a, b) => b.pkt - a.pkt || b.diff - a.diff || b.tf - a.tf || vereinsDaten(a.id).name.localeCompare(vereinsDaten(b.id).name));
}
export const platz = (stand, id = stand.eigen) => tabelleSortiert(stand).findIndex(z => z.id === id) + 1;
export const saisonVorbei = stand => stand.spieltag >= stand.plan.length;
export function naechstesSpiel(stand) {
  const tag = stand.plan[stand.spieltag]; if (!tag) return null;
  const p = tag.find(x => x.includes(stand.eigen));
  return { heim: p[0], gast: p[1], gegner: p[0] === stand.eigen ? p[1] : p[0], zuhause: p[0] === stand.eigen };
}

// ---------- Geld ----------
export const wochenGehaelter = v => v.kader.reduce((a, s) => a + s.vertrag.gehalt, 0);
function buche(stand, art, betrag) {
  stand.kasse += betrag;
  stand.buchungen.push({ saison: stand.saison, spieltag: stand.spieltag + 1, art, betrag });
  if (stand.buchungen.length > 120) stand.buchungen.splice(0, stand.buchungen.length - 120);
}
export function saisonFinanzen(stand, saison = stand.saison) {
  const f = { zuschauer: 0, sponsor: 0, praemie: 0, gehaelter: 0 };
  for (const b of stand.buchungen) if (b.saison === saison && b.art in f) f[b.art] += b.betrag;
  f.saldo = f.zuschauer + f.sponsor + f.praemie + f.gehaelter;
  return f;
}
// Zuschauer: Grundwert des Vereins, mehr bei gutem Tabellenplatz und attraktivem Gegner.
export function zuschauerZahl(stand, gegnerId, r) {
  const n = Object.keys(stand.vereine).length, p = stand.spieltag === 0 ? (n + 1) / 2 : platz(stand);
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

// ---------- Spieltag ----------
// Spielt den ganzen nächsten Spieltag. Gibt das eigene Spiel (mit Ereignissen für den Ticker) zurück.
export function spieltagSpielen(stand) {
  if (saisonVorbei(stand)) throw new Error('Saison ist vorbei');
  const r = zufall(stand.zufall), tag = stand.plan[stand.spieltag];
  for (const v of Object.values(stand.vereine)) if (v.id !== stand.eigen) besteElf(v);
  const eigen = eigenerVerein(stand);
  if (!pruefeAufstellung(eigen).ok) besteElf(eigen);
  const naechstes = naechstesSpiel(stand);
  const ergebnisse = tag.map(([h, g]) => simuliereSpiel(stand, h, g, r));
  for (const e of ergebnisse) eintragen(stand.tabelle, e);
  for (const v of Object.values(stand.vereine)) {
    const elf = new Set(v.aufstellung);
    for (const s of v.kader) s.frische = elf.has(s.id) ? Math.max(WERTE.frischeMin, s.frische - WERTE.frischeVerlust) : Math.min(100, s.frische + WERTE.frischeErholung);
  }
  // Geld: Gehälter jede Woche, Zuschauer bei Heimspielen, Sponsor fest
  const lohn = wochenGehaelter(eigen), zuschauer = naechstes.zuhause ? zuschauerZahl(stand, naechstes.gegner, r) : 0;
  const einnahmen = zuschauer * GELD.ticketpreis + GELD.sponsorJeSpieltag;
  if (zuschauer) buche(stand, 'zuschauer', zuschauer * GELD.ticketpreis);
  buche(stand, 'sponsor', GELD.sponsorJeSpieltag);
  buche(stand, 'gehaelter', -lohn);
  stand.ergebnisse.push(ergebnisse.map(({ heim, gast, th, tg }) => ({ heim, gast, th, tg })));
  stand.spieltag++;
  stand.zufall = r.s;

  const meins = ergebnisse.find(e => e.heim === stand.eigen || e.gast === stand.eigen);
  const ich = meins.heim === stand.eigen ? meins.th : meins.tg, du = meins.heim === stand.eigen ? meins.tg : meins.th;
  const schuetzen = meins.ereignisse.filter(e => e.art === 'tor').map(e => `${e.schuetze} (${e.minute}.)`);
  schreibePost(stand, 'bericht', {
    spieltag: stand.spieltag, heim: vereinsDaten(meins.heim).name, gast: vereinsDaten(meins.gast).name, heimKurz: vereinsDaten(meins.heim).kurz, gastKurz: vereinsDaten(meins.gast).kurz, th: meins.th, tg: meins.tg,
    fazit: FAZIT[ich > du ? 'sieg' : ich === du ? 'remis' : 'niederlage'], torschuetzen: schuetzen.join(', ') || 'keine',
    zuschauer: zuschauer ? zuschauer.toLocaleString('de-DE') : 'auswärts', einnahmen: euro(einnahmen), gehaelter: euro(lohn), platz: platz(stand)
  });
  const haelfte = stand.plan.length / 2;
  if (stand.spieltag === haelfte) schreibePost(stand, platz(stand) <= stand.ziel ? 'halbzeitGut' : 'halbzeitSchlecht', { platz: platz(stand), ziel: stand.ziel });
  if (stand.kasse < lohn * 4 && stand.spieltag - stand.warnungKasse >= 4) { schreibePost(stand, 'kasseKnapp', { kasse: euro(stand.kasse) }); stand.warnungKasse = stand.spieltag; }
  if (saisonVorbei(stand)) saisonAbschluss(stand);
  return { ...meins, zuschauer };
}

// Ende der Saison: Prämie und Abschlussbrief. Der Wechsel in die nächste Saison passiert erst mit naechsteSaison().
function saisonAbschluss(stand) {
  const p = platz(stand), praemie = Math.max(0, GELD.praemieMeister - (p - 1) * GELD.praemieAbzug);
  stand.spieltag = stand.plan.length;
  buche(stand, 'praemie', praemie);
  stand.abschluss = { platz: p, praemie, ziel: stand.ziel };
}

export function naechsteSaison(stand) {
  if (!saisonVorbei(stand)) return false;
  const r = zufall(stand.zufall), alt = stand.saison;
  let verlaengert = 0;
  for (const v of Object.values(stand.vereine)) {
    for (const s of v.kader) {
      entwickle(r, s);
      s.frische = 100;
      if (s.vertrag.bis <= alt) { s.vertrag = { gehalt: gehalt(staerke(s)), bis: alt + 2 }; if (v.id === stand.eigen) verlaengert++; }
    }
    besteElf(v);
  }
  const a = stand.abschluss ?? { platz: platz(stand), praemie: 0, ziel: stand.ziel };
  schreibePost(stand, 'saisonende', { saison: alt, platz: a.platz, abschluss: ABSCHLUSS[a.platz - 1] ?? '', ziel: a.ziel, praemie: euro(a.praemie), verlaengert: verlaengert === 1 ? '1 Spieler' : `${verlaengert} Spieler` });
  stand.saison++; stand.spieltag = 0; stand.tabelle = leereTabelle(Object.keys(stand.vereine)); stand.ergebnisse = [];
  stand.zufall = r.s; delete stand.abschluss; stand.warnungKasse = -99;
  stand.ziel = vorstandsZiel(stand);
  schreibePost(stand, 'saisonstart', { saison: stand.saison, ziel: stand.ziel });
  return true;
}
