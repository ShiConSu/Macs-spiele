// Die große Ligapyramide: acht Ligen, 138 Vereine. Volle Kader haben nur die eigene Liga und die Ligen direkt darüber und darunter
// (stand.vereine). Alle anderen Vereine stehen mit ihrer Stärke in stand.fern und spielen im Hintergrund nach Wahrscheinlichkeit.
// Das hält Spielstände klein und Spieltage schnell. Wechselt der eigene Verein die Liga, wandert das Fenster mit.
import { LIGEN } from '../daten/inhalte.js';
import { erzeugeKader, staerke, gehalt, marktwert } from './spieler.js';
import { niveau, rundeGeld, platzSchritt } from './geld.js';
import { alleNamen } from './transfer.js';
import { startPlaetze } from './verein.js';
import { vereinsDaten, stufeVon, startLigen, besteElf, schnittStaerke, leereTabelle, spielplan, eintragen, basisStaerke } from './liga.js';

export const ELF_VORSPRUNG = 0.9;      // so viel stärker ist die beste Elf als die Grundstärke des Vereins
export const ALTE_LIGEN = 3;           // Spielstände vor dem großen Umbau: drei Ligen à acht Vereinen
export const grosseWelt = stand => stand.ligen.length === LIGEN.length;
export const aktiveStufen = stand => { const st = stufeVon(stand); return stand.ligen.map((_, i) => i).filter(i => Math.abs(i - st) <= 1); };
const runde1 = x => Math.round(x * 10) / 10;

export function neuerKader(stand, r, id, vergeben, zielStaerke = vereinsDaten(id).staerke, saison = stand.saison) {
  const vd = vereinsDaten(id);
  const v = { id, kader: erzeugeKader(r, { ...vd, staerke: zielStaerke }, saison, vergeben, () => ++stand.naechsteId, niveau(stufeVon(stand, id))), formation: vd.formation, taktik: 'aus', aufstellung: [] };
  besteElf(v);
  return v;
}

// Sorgt dafür, dass genau die Vereine rund um die eigene Liga volle Kader haben.
// saison: die Saison, in der die neuen Kader spielen (beim Saisonwechsel schon die nächste)
export function weltFenster(stand, r, saison = stand.saison) {
  if (!grosseWelt(stand)) return;
  const nah = new Set(aktiveStufen(stand).flatMap(i => stand.ligen[i]));
  stand.fern ??= {};
  for (const id of Object.keys(stand.vereine)) if (!nah.has(id)) { stand.fern[id] = runde1(schnittStaerke(stand.vereine[id]) - ELF_VORSPRUNG); delete stand.vereine[id]; }
  const vergeben = alleNamen(stand);
  for (const id of nah) if (!stand.vereine[id]) { stand.vereine[id] = neuerKader(stand, r, id, vergeben, stand.fern[id], saison); delete stand.fern[id]; }
  // Listen und Angebote dürfen nur Vereine mit Kader enthalten
  const m = stand.markt;
  if (m) { const da = new Set(Object.values(stand.vereine).flatMap(v => v.kader.map(s => s.id))); m.liste = m.liste.filter(l => da.has(l.id)); m.angebote = m.angebote.filter(a => stand.vereine[a.von]); }
}

// Saisonwechsel: Vereine ohne Kader werden etwas stärker oder schwächer und passen sich langsam ihrer Liga an.
export function fernEntwickeln(stand, r) {
  for (const id of Object.keys(stand.fern ?? {})) stand.fern[id] = runde1(Math.max(4, Math.min(19.3, stand.fern[id] + (basisStaerke(stand, id) - stand.fern[id]) * 0.25 + r.normal(0, 0.3))));
}

// Ein Spieltag der fernen Ligen: Tore nach Stärke, Heimvorteil wie im echten Spiel, nur für die Tabelle.
const poisson = (r, l) => { let k = 0, p = Math.exp(-l), s = p; const u = r.zahl(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
export function ferneLigen(stand, spieltag, r) {
  if (!grosseWelt(stand)) return;
  const nah = aktiveStufen(stand);
  stand.ligen.forEach((ids, st) => {
    if (nah.includes(st)) return;
    for (const [h, g] of spielplan(ids)[spieltag] ?? []) {
      const q = stand.fern[h] / stand.fern[g];
      eintragen(stand.tabelle, { heim: h, gast: g, th: poisson(r, 1.62 * q ** 2), tg: poisson(r, 1.34 / q ** 2) });
    }
  });
}

// Zum Saisonwechsel eines alten Spielstands: aus drei Ligen à acht werden acht volle Ligen. Jeder Verein bleibt in seiner Liga.
export function weltErweitern(stand) {
  if (grosseWelt(stand)) return false;
  const start = startLigen(), da = new Set(stand.ligen.flat());
  stand.ligen = start.map((ids, st) => [...(stand.ligen[st] ?? []), ...ids.filter(id => !da.has(id))]);
  stand.fern = {};
  for (const id of stand.ligen.flat()) if (!stand.vereine[id]) stand.fern[id] = vereinsDaten(id).staerke;
  stand.tabelle = leereTabelle(stand.ligen.flat());
  return true;
}

// Nach Auf- und Abstieg gelten die Marktwerte der neuen Liga.
export function marktwerteNeu(stand) {
  for (const v of Object.values(stand.vereine)) { const n = niveau(stufeVon(stand, v.id)); for (const s of v.kader) s.marktwert = marktwert(s, n); }
  const n = niveau(stufeVon(stand));
  for (const s of [...(stand.markt?.vereinslos ?? []), ...(stand.jugend?.spieler ?? [])]) s.marktwert = marktwert(s, n);
}
// Abstiegsklausel: Verträge sinken auf das Lohnniveau der neuen Liga plus Aufschlag.
export function abstiegsKlausel(stand) {
  const n = niveau(stufeVon(stand)); let weniger = 0;
  for (const s of stand.vereine[stand.eigen].kader) { const neu = rundeGeld(gehalt(staerke(s), n) * 1.25); if (s.vertrag.gehalt > neu) { weniger += s.vertrag.gehalt - neu; s.vertrag.gehalt = neu; } }
  return weniger;
}

// ---------- Umrechnung alter Spielstände auf die realistischen Beträge (einmal beim Laden, stand.modell = 2) ----------
export const MODELL = 2;
const ALT_ABZUG = [0, 1, 1.9], ALT_KASSE = [0.5, 0.6, 0.8];
export function umrechnen(stand) {
  if (stand.modell === MODELL) return false;
  const st = stufeVon(stand);
  stand.ligen.forEach((ids, stufe) => {
    const n = niveau(stufe), ab = ALT_ABZUG[stufe] ?? 0;
    for (const id of ids) for (const s of stand.vereine[id].kader) {
      if (ab) schwaecher(s, ab);
      s.vertrag.gehalt = gehalt(staerke(s), n); s.marktwert = marktwert(s, n);
    }
  });
  const n = niveau(st), ab = ALT_ABZUG[st] ?? 0;
  for (const s of stand.markt?.vereinslos ?? []) { if (ab) schwaecher(s, ab); s.marktwert = marktwert(s, n); }
  for (const s of [...(stand.jugend?.spieler ?? []), ...(stand.jugend?.sichtung?.kandidaten ?? [])]) { if (ab) schwaecher(s, ab); s.marktwert = marktwert(s, n); }
  if (stand.markt) { stand.markt.angebote = []; stand.markt.eigeneListe = []; }
  if (stand.saisonstart && ab) for (const k of Object.keys(stand.saisonstart)) stand.saisonstart[k] = Math.max(1, runde1(stand.saisonstart[k] - ab));
  stand.kasse = Math.round(stand.kasse * (ALT_KASSE[st] ?? 1));
  stand.buchungen = [];
  return stand.modell = MODELL, true;
}
function schwaecher(s, ab) { for (const k of Object.keys(s.werte)) if (k !== 'tor' || s.pos === 'TW') s.werte[k] = Math.max(1, Math.round(s.werte[k] - ab)); }
// Altes Stadion: ein übliches Stadion der Liga, dazu die schon gebauten Stufen in der neuen Schrittgröße.
export function altePlaetze(anhang, stufe, stufen) {
  const p = startPlaetze(anhang, stufe);
  return { steh: p.steh + stufen.steh * platzSchritt(stufe, 'steh'), sitz: p.sitz + stufen.tribuene * platzSchritt(stufe, 'tribuene') };
}
