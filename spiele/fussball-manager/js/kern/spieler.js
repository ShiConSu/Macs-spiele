// Spieler: Namen, Werte (1–20), Alter, Talent, Vertrag, Marktwert, Stärke auf einer Position.
import { VORNAMEN, NAMEN_ANFANG, NAMEN_ENDE, SPERRE, POSITIONEN, GELD, KADER_AUFBAU } from '../daten/inhalte.js';
import { WERTE } from '../daten.js';

export const WERTE_LISTE = ['tec', 'tmp', 'kra', 'ueb', 'tor'];
const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
const runde = (x, schritt) => Math.round(x / schritt) * schritt;

// Stärke eines Spielers auf einer Position (1–20). Fremde Position kostet, Torwart/Feld tauschen kostet viel.
export function positionsStaerke(s, pos) {
  const g = POSITIONEN[pos].gewichte;
  let w = 0;
  for (const [k, f] of Object.entries(g)) w += s.werte[k] * f;
  if (pos !== s.pos) w *= (pos === 'TW' || s.pos === 'TW') ? WERTE.torwartTausch : WERTE.falschePosition;
  return w;
}
export const staerke = s => Math.round(positionsStaerke(s, s.pos) * 10) / 10;
export const frischeFaktor = s => 0.75 + 0.25 * s.frische / 100;

export function gehalt(st) { return runde(GELD.gehaltBasis + GELD.gehaltJePunkt * Math.pow(Math.max(0, st - 5), 1.6), 5); }
export function marktwert(s) {
  const alterF = s.alter <= 21 ? 1.5 : s.alter <= 24 ? 1.3 : s.alter <= 28 ? 1.1 : s.alter <= 31 ? 0.85 : 0.55;
  const talentF = 1 + (s.talent - 3) * 0.08 * (s.alter <= 24 ? 1 : 0);
  return runde(GELD.marktwertBasis * Math.pow(staerke(s), 2.3) * alterF * talentF, 100);
}

// Eindeutiger erfundener Name. vergeben = Set der schon benutzten Namen in der Liga.
export function neuerName(r, vergeben) {
  for (let i = 0; i < 500; i++) {
    const nach = r.wahl(NAMEN_ANFANG) + r.wahl(NAMEN_ENDE), voll = r.wahl(VORNAMEN) + ' ' + nach;
    if (SPERRE.includes(nach) || vergeben.has(voll)) continue;
    vergeben.add(voll);
    return { vorname: voll.split(' ')[0], name: nach };
  }
  throw new Error('Keine freien Namen mehr');
}

// Erzeugt einen Spieler mit Zielstärke ziel auf Position pos.
export function erzeugeSpieler(r, { id, pos, ziel, saison, vergeben }) {
  const g = POSITIONEN[pos].gewichte, werte = {};
  for (const k of WERTE_LISTE) {
    const gewicht = g[k] ?? 0;
    if (k === 'tor' && pos !== 'TW') { werte.tor = r.ganz(1, 3); continue; }
    werte[k] = Math.round(begrenze(ziel + (gewicht - 0.2) * 5 + r.normal(0, 1.3), 1, 20));
  }
  // Feinabgleich, damit die Positionsstärke nahe am Ziel liegt
  const s = { id, ...neuerName(r, vergeben), pos, werte, alter: r.ganz(18, 34), talent: r.ganz(1, 5), frische: 100, verletzt: 0, sperre: 0, gelb: 0 };
  for (let i = 0; i < 6; i++) {
    const d = ziel - positionsStaerke(s, pos);
    if (Math.abs(d) < 0.35) break;
    for (const k of Object.keys(g)) s.werte[k] = Math.round(begrenze(s.werte[k] + d, 1, 20));
  }
  const st = staerke(s);
  s.vertrag = { gehalt: gehalt(st), bis: saison + r.ganz(0, 2) };
  s.marktwert = marktwert(s);
  return s;
}

// Kader eines Vereins: 2 TW, 6 AB, 6 MF, 4 ST. Die ersten je Position sind Stammkräfte, der Rest Ergänzung.
export function erzeugeKader(r, verein, saison, vergeben, naechsteId) {
  const kader = [];
  for (const [pos, anzahl] of Object.entries(KADER_AUFBAU)) {
    const stamm = { TW: 1, AB: 4, MF: 4, ST: 2 }[pos];
    for (let i = 0; i < anzahl; i++) {
      const ziel = i < stamm ? verein.staerke + 0.6 + r.normal(0, 0.8) : verein.staerke - 1.2 + r.normal(0, 0.9);
      kader.push(erzeugeSpieler(r, { id: naechsteId(), pos, ziel: begrenze(ziel, 2, 19), saison, vergeben }));
    }
  }
  return kader;
}

// Saisonwechsel für einen Spieler: ein Jahr älter, Junge mit Talent werden besser, Ältere bauen ab.
export function entwickle(r, s) {
  s.alter++;
  const plus = s.alter <= 23 ? s.talent * 0.35 : s.alter <= 27 ? s.talent * 0.12 : s.alter <= 30 ? 0 : -0.6 - (s.alter - 31) * 0.25;
  const g = POSITIONEN[s.pos].gewichte;
  for (const k of Object.keys(g)) s.werte[k] = Math.round(begrenze(s.werte[k] + plus * (0.6 + r.zahl() * 0.8), 1, 20));
  s.marktwert = marktwert(s);
}
