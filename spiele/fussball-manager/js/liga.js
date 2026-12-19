// Spiellogik ohne Grafik: Liga, Spielplan, Aufstellung, Simulation, Speichern.
// Bewusst ohne Phaser, damit Selbsttest und Node sie direkt prüfen können.
import { VEREINE, KADER, TAKTIKEN } from './daten/inhalte.js';
import { WERTE, SPEICHER_SCHLUESSEL } from './daten.js';

// Zufall mit Startwert (gleicher Startwert = gleiche Saison), Zustand speicherbar.
export function zufall(zustand) {
  const r = { s: zustand >>> 0 };
  r.zahl = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.ganz = (a, b) => a + Math.floor(r.zahl() * (b - a + 1));
  r.wahl = liste => liste[Math.floor(r.zahl() * liste.length)];
  return r;
}

// Jeder gegen jeden (Kreisverfahren): n-1 Spieltage, je n/2 Spiele.
export function spielplan(ids) {
  const t = [...ids], n = t.length, tage = [];
  for (let r = 0; r < n - 1; r++) {
    const tag = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      tag.push((r + i) % 2 === 0 ? [a, b] : [b, a]);
    }
    tage.push(tag);
    t.splice(1, 0, t.pop());
  }
  return tage;
}

export function neueSaison(seed = Date.now() % 1e9) {
  const ids = VEREINE.map(v => v.id);
  const kader = KADER.map((s, i) => ({ ...s, nr: i + 1, frische: 100, auf: false }));
  besteElf(kader);
  const tabelle = {};
  for (const id of ids) tabelle[id] = { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pkt: 0 };
  return { version: 1, seed, zufall: seed, spieltag: 0, plan: spielplan(ids), tabelle, kader, taktik: 'aus', ergebnisse: [] };
}

export const eigenerVerein = () => VEREINE.find(v => v.eigen);
export const verein = id => VEREINE.find(v => v.id === id);

// Stellt die stärkste gültige Elf auf (Stärke mal Frische), 1 TW, 4 AB, 4 MF, 2 ST so gut es geht.
export function besteElf(kader) {
  const wert = s => s.staerke * (0.75 + 0.25 * s.frische / 100);
  kader.forEach(s => (s.auf = false));
  const nach = pos => kader.filter(s => s.pos === pos).sort((a, b) => wert(b) - wert(a));
  const wunsch = { TW: 1, AB: 4, MF: 4, ST: 2 };
  for (const [pos, anz] of Object.entries(wunsch)) nach(pos).slice(0, anz).forEach(s => (s.auf = true));
  const rest = kader.filter(s => !s.auf && s.pos !== 'TW').sort((a, b) => wert(b) - wert(a));
  while (kader.filter(s => s.auf).length < 11 && rest.length) rest.shift().auf = true;
}

export function pruefeAufstellung(kader) {
  const auf = kader.filter(s => s.auf), tw = auf.filter(s => s.pos === 'TW').length;
  if (auf.length !== 11) return { ok: false, grund: auf.length > 11 ? "Zu viele: genau 11 Spieler aufstellen" : "Zu wenige: genau 11 Spieler aufstellen" };
  if (tw !== 1) return { ok: false, grund: tw === 0 ? 'Kein Torwart aufgestellt' : 'Nur ein Torwart darf spielen' };
  return { ok: true, grund: 'Elf steht' };
}

const schnitt = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 30);
export function teamWerte(stand, id) {
  const v = verein(id);
  if (!v.eigen) return { angriff: v.staerke, abwehr: v.staerke };
  const eff = s => s.staerke * (0.75 + 0.25 * s.frische / 100);
  const auf = stand.kader.filter(s => s.auf), p = pos => auf.filter(s => s.pos === pos).map(eff);
  return {
    angriff: schnitt(p('ST')) * 0.55 + schnitt(p('MF')) * 0.45,
    abwehr: schnitt(p('TW')) * 0.35 + schnitt(p('AB')) * 0.45 + schnitt(p('MF')) * 0.2
  };
}
const taktik = (stand, id) => TAKTIKEN.find(t => t.id === (verein(id).eigen ? stand.taktik : 'aus'));

// Simuliert ein Spiel Minute für Minute. Liefert Tore und eine Ereignisliste für den Ticker.
export function simuliereSpiel(stand, heim, gast, r) {
  const seiten = [heim, gast].map(id => ({ id, w: teamWerte(stand, id), t: taktik(stand, id) }));
  const xg = [0, 1].map(i => {
    const a = seiten[i], b = seiten[1 - i];
    const verh = (a.w.angriff * a.t.angriff) / (b.w.abwehr * b.t.abwehr);
    return WERTE.toreSchnitt * Math.pow(verh, 2) * (i === 0 ? 1.08 : 0.95); // kleiner Heimvorteil
  });
  const tore = [0, 0], ereignisse = [];
  for (let m = 1; m <= 90; m++) {
    for (const i of [0, 1]) {
      if (r.zahl() < xg[i] / WERTE.chanceZuTor / 90) {
        const tor = r.zahl() < WERTE.chanceZuTor;
        if (tor) tore[i]++;
        ereignisse.push({ minute: m, seite: i, art: tor ? 'tor' : (r.zahl() < 0.35 ? 'parade' : 'chance'), schuetze: schuetze(stand, seiten[i].id, r), keeper: keeper(stand, seiten[1 - i].id) });
      }
    }
    if (r.zahl() < 0.03) ereignisse.push({ minute: m, seite: r.ganz(0, 1), art: 'foul', schuetze: schuetze(stand, seiten[r.ganz(0, 1)].id, r) });
  }
  return { heim, gast, th: tore[0], tg: tore[1], ereignisse };
}
function schuetze(stand, id, r) {
  if (!verein(id).eigen) return 'Nr. ' + r.wahl([7, 9, 10, 11, 8, 14]);
  const auf = stand.kader.filter(s => s.auf && s.pos !== 'TW');
  const gewicht = s => ({ ST: 5, MF: 2.5, AB: 0.8 }[s.pos]);
  let x = r.zahl() * auf.reduce((a, s) => a + gewicht(s), 0);
  for (const s of auf) { x -= gewicht(s); if (x <= 0) return s.name.split(' ').pop(); }
  return auf[0]?.name.split(' ').pop() ?? 'jemand';
}
function keeper(stand, id) {
  if (!verein(id).eigen) return 'Der Keeper';
  return stand.kader.find(s => s.auf && s.pos === 'TW')?.name.split(' ').pop() ?? 'Der Keeper';
}

// Spielt den ganzen nächsten Spieltag. Gibt das eigene Spiel (mit Ereignissen) zurück.
export function spieltagSpielen(stand) {
  if (stand.spieltag >= stand.plan.length) throw new Error('Saison ist vorbei');
  const r = zufall(stand.zufall), eigen = eigenerVerein().id, tag = stand.plan[stand.spieltag];
  const ergebnisse = tag.map(([h, g]) => simuliereSpiel(stand, h, g, r));
  for (const e of ergebnisse) eintragen(stand.tabelle, e);
  for (const s of stand.kader) {
    s.frische = s.auf ? Math.max(WERTE.frischeMin, s.frische - WERTE.frischeVerlust) : Math.min(100, s.frische + WERTE.frischeErholung);
  }
  stand.ergebnisse.push(ergebnisse.map(({ heim, gast, th, tg }) => ({ heim, gast, th, tg })));
  stand.spieltag++;
  stand.zufall = r.s;
  return ergebnisse.find(e => e.heim === eigen || e.gast === eigen);
}
function eintragen(tab, { heim, gast, th, tg }) {
  const h = tab[heim], g = tab[gast];
  h.sp++; g.sp++; h.tf += th; h.tg += tg; g.tf += tg; g.tg += th;
  if (th > tg) { h.s++; g.n++; h.pkt += 3; } else if (th < tg) { g.s++; h.n++; g.pkt += 3; } else { h.u++; g.u++; h.pkt++; g.pkt++; }
}

export function tabelleSortiert(stand) {
  return Object.entries(stand.tabelle).map(([id, t]) => ({ id, ...t, diff: t.tf - t.tg }))
    .sort((a, b) => b.pkt - a.pkt || b.diff - a.diff || b.tf - a.tf || verein(a.id).name.localeCompare(verein(b.id).name));
}
export const platz = (stand, id = eigenerVerein().id) => tabelleSortiert(stand).findIndex(z => z.id === id) + 1;
export const naechsterGegner = stand => {
  const tag = stand.plan[stand.spieltag]; if (!tag) return null;
  const eigen = eigenerVerein().id, spiel = tag.find(p => p.includes(eigen));
  return { heim: spiel[0], gast: spiel[1], gegner: spiel[0] === eigen ? spiel[1] : spiel[0] };
};

// Speichern nur im Browser (localStorage), immer mit Prüfung, nie blind übernehmen.
export function speichern(stand, speicher = globalThis.localStorage) {
  try { speicher.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(stand)); return true; } catch { return false; }
}
export function laden(speicher = globalThis.localStorage) {
  try { return pruefeStand(JSON.parse(speicher.getItem(SPEICHER_SCHLUESSEL))); } catch { return null; }
}
export function loeschen(speicher = globalThis.localStorage) { try { speicher.removeItem(SPEICHER_SCHLUESSEL); } catch { /* egal */ } }
export function pruefeStand(s) {
  const ids = VEREINE.map(v => v.id), zahl = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  if (!s || s.version !== 1 || !zahl(s.spieltag, 0, ids.length - 1) || !zahl(s.zufall, 0, 2 ** 32 - 1)) return null;
  if (!Array.isArray(s.kader) || s.kader.length !== KADER.length) return null;
  if (!s.kader.every((k, i) => k.name === KADER[i].name && zahl(k.frische, 0, 100) && typeof k.auf === 'boolean')) return null;
  if (!TAKTIKEN.some(t => t.id === s.taktik) || !ids.every(id => s.tabelle?.[id] && zahl(s.tabelle[id].sp, 0, ids.length - 1))) return null;
  const plan = spielplan(ids);
  return { ...s, plan, kader: s.kader.map((k, i) => ({ ...KADER[i], nr: i + 1, frische: k.frische, auf: k.auf })), ergebnisse: Array.isArray(s.ergebnisse) ? s.ergebnisse : [] };
}

// Selbsttest der Spielregeln (läuft im Browser über window.__spiel.selbsttest und in Node).
export function regelTests() {
  const t = [], ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });
  const ids = VEREINE.map(v => v.id), plan = spielplan(ids);
  const paare = new Set(plan.flat().map(p => [...p].sort().join('-')));
  ok('Spielplan: 7 Spieltage, jedes Paar genau einmal', plan.length === 7 && paare.size === 28 && plan.flat().length === 28);
  ok('Spielplan: jeder Verein pro Spieltag genau einmal', plan.every(tag => new Set(tag.flat()).size === 8));
  const s = neueSaison(42);
  ok('Startaufstellung ist gültig', pruefeAufstellung(s.kader).ok);
  const k2 = s.kader.map(x => ({ ...x })); k2.find(x => x.auf && x.pos !== 'TW').auf = false;
  ok('10 Spieler werden abgelehnt', !pruefeAufstellung(k2).ok);
  const k3 = s.kader.map(x => ({ ...x })); k3.find(x => !x.auf && x.pos === 'TW').auf = true; k3.find(x => x.auf && x.pos === 'ST').auf = false;
  ok('Zwei Torwarte werden abgelehnt', !pruefeAufstellung(k3).ok);
  const vorher = s.kader.map(x => x.frische); spieltagSpielen(s);
  ok('Frische: Aufgestellte verlieren, Bank bleibt voll', s.kader.every((x, i) => x.auf ? x.frische < vorher[i] : x.frische === 100));
  while (s.spieltag < 7) { besteElf(s.kader); spieltagSpielen(s); }
  const tab = Object.values(s.tabelle);
  ok('Saison: alle Vereine haben 7 Spiele', tab.every(z => z.sp === 7));
  ok('Saison: Punkte passen zu Siegen und Remis', tab.every(z => z.pkt === z.s * 3 + z.u && z.s + z.u + z.n === 7));
  ok('Saison: Tore geschossen = Tore kassiert', tab.reduce((a, z) => a + z.tf, 0) === tab.reduce((a, z) => a + z.tg, 0));
  ok('Frische bleibt zwischen 40 und 100', s.kader.every(x => x.frische >= 40 && x.frische <= 100));
  const s2 = neueSaison(42); while (s2.spieltag < 7) { besteElf(s2.kader); spieltagSpielen(s2); }
  ok('Gleicher Startwert ergibt gleiche Saison', JSON.stringify(s2.tabelle) === JSON.stringify(s.tabelle));
  const mem = { d: {}, setItem(k, v) { this.d[k] = v; }, getItem(k) { return this.d[k] ?? null; }, removeItem(k) { delete this.d[k]; } };
  const s3 = neueSaison(7); spieltagSpielen(s3); speichern(s3, mem); const s4 = laden(mem);
  ok('Speichern und Laden ergibt denselben Stand', s4 && JSON.stringify(s4.tabelle) === JSON.stringify(s3.tabelle) && s4.spieltag === 1);
  mem.d[SPEICHER_SCHLUESSEL] = '{"version":1,"spieltag":99}';
  ok('Kaputter Speicherstand wird verworfen', laden(mem) === null);
  mem.d[SPEICHER_SCHLUESSEL] = 'kein json';
  ok('Unlesbarer Speicherstand wird verworfen', laden(mem) === null);
  // Taktik und Stärke müssen spürbar wirken (über viele Spiele gemittelt)
  const r = zufall(99), sx = neueSaison(1); let off = 0, def = 0;
  for (let i = 0; i < 400; i++) { sx.taktik = 'off'; const a = simuliereSpiel(sx, 'gru', 'mue', r); off += a.th + a.tg; sx.taktik = 'def'; const b = simuliereSpiel(sx, 'gru', 'mue', r); def += b.th + b.tg; }
  ok('Offensiv bringt mehr Tore als Defensiv', off > def * 1.15, { offensiv: off, defensiv: def });
  let stark = 0, schwach = 0;
  for (let i = 0; i < 40; i++) { const sy = neueSaison(1000 + i); while (sy.spieltag < 7) spieltagSpielen(sy); stark += sy.tabelle.haf.pkt; schwach += sy.tabelle.lin.pkt; }
  ok('Favorit holt mehr Punkte als Außenseiter', stark > schwach * 1.5, { favorit: stark / 40, aussenseiter: schwach / 40 });
  return t;
}
