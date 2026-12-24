// Beträge je Liga: Löhne, Marktwerte, Baukosten, Gebühren. Reine Rechnung ohne Spielstand; stufe = 0 (Kreisliga) bis 7 (1. Liga).
import { LIGEN, NIVEAU, STADION, AKTIONEN } from '../daten/inhalte.js';
import { VEREIN, KARRIERE, VORSTAND, POKAL, PRAEMIE, TRAINING } from '../daten.js';

export const ligaDaten = stufe => LIGEN[Math.max(0, Math.min(LIGEN.length - 1, stufe))];
export const niveau = stufe => ligaDaten(stufe).staerke;
// Runde Beträge: zwei bis drei zählende Ziffern (47 → 45, 1.234 → 1.250, 8.412.000 → 8.400.000)
export function rundeGeld(x) {
  const a = Math.abs(x); if (a < 20) return Math.round(x);
  const s = 10 ** Math.floor(Math.log10(a)), schritt = a / s < 2 ? s / 20 : s / 10;
  return Math.round(Math.round(x / schritt) * schritt);
}
function kurve(punkte, st) {
  const i = Math.max(1, punkte.findIndex(([x]) => st <= x) < 0 ? punkte.length - 1 : punkte.findIndex(([x]) => st <= x)), [x0, y0] = punkte[i - 1], [x1, y1] = punkte[i];
  return Math.exp(Math.log(y0) + (Math.log(y1) - Math.log(y0)) * (st - x0) / (x1 - x0));
}
// In einer Liga zahlen alle ähnlich: Grundlage ist der Ligaschnitt, jeder Stärkepunkt darüber oder darunter zählt um einen festen Faktor.
const bezahlt = (punkte, steil, st, niv) => (niv === undefined ? kurve(punkte, st) : kurve(punkte, niv) * Math.exp(steil * Math.max(-6, Math.min(6, st - niv))));
export const lohnFuer = (st, niv) => Math.max(5, rundeGeld(bezahlt(NIVEAU.gehalt, NIVEAU.steilGehalt, st, niv)));
export function wertFuer(st, niv, alter, talent) {
  const alterF = alter <= 21 ? 1.5 : alter <= 24 ? 1.3 : alter <= 28 ? 1.1 : alter <= 31 ? 0.7 : 0.35;
  return Math.max(50, rundeGeld(bezahlt(NIVEAU.marktwert, NIVEAU.steilWert, st, niv) * alterF * (alter <= 24 ? 1 + (talent - 3) * 0.12 : 1)));
}

const mal = (x, f) => rundeGeld(x * f);
export const betragNach = (stufe, basis) => mal(basis, ligaDaten(stufe).geld);        // wächst mit dem Umsatz (Vorstand, Prämien)
export const gebuehr = (stufe, basis) => mal(basis, ligaDaten(stufe).preis);          // Dienstleistungen
export const startKasse = stufe => ligaDaten(stufe).startKasse;
export const pleiteBei = stufe => -mal(KARRIERE.pleite, ligaDaten(stufe).geld);
export const vorstandGeld = (stufe, art) => betragNach(stufe, VORSTAND[art]);
export const zielGeld = (stufe, art, was) => (VORSTAND.ziele[art][was] ? betragNach(stufe, VORSTAND.ziele[art][was]) : 0);
export const pokalPraemie = (stufe, runde) => mal(POKAL.praemie[runde], ligaDaten(stufe).pokal);
export const saisonPraemie = (stufe, p, n) => { const x = Math.max(0, 1 - (p - 1) / (n * 0.6)); return x ? betragNach(stufe, PRAEMIE * x) : 0; };
export const stabLohn = (stufe, k) => (k ? mal(VEREIN.personalGehalt[k], ligaDaten(stufe).stab) : 0); // Trainerstab je Spieltag, k = Können
export const lagerPreis = stufe => gebuehr(stufe, TRAINING.lagerKosten);
export const aktionPreis = (stufe, id) => gebuehr(stufe, AKTIONEN.find(a => a.id === id).kosten);

// Ausbau: Stehplätze und Tribünen wachsen in Schritten passend zur Liga, der Rest kostet einen festen Betrag je Liga.
export function platzSchritt(stufe, id) {
  const l = ligaDaten(stufe), z = l.zuschauer * (id === 'steh' ? 0.25 : 0.2);
  return Math.max(id === 'steh' ? 50 : 30, z >= 1000 ? Math.round(z / 500) * 500 : Math.round(z / 10) * 10);
}
export function bauKosten(stufe, id) {
  const l = ligaDaten(stufe);
  if (id === 'steh') return mal(platzSchritt(stufe, id), l.platzSteh);
  if (id === 'tribuene') return mal(platzSchritt(stufe, id), l.platzSitz);
  return mal(STADION.find(a => a.id === id).kosten, l.bau);
}
// Fanartikel: Einkaufspreis, Bestellmenge und Lagergröße je Liga
export const shirtEinkauf = stufe => Math.round(ligaDaten(stufe).shirt * 0.4);
export const bestellMenge = stufe => Math.max(20, rundeGeld(ligaDaten(stufe).zuschauer * 0.25));
export const lagerMax = stufe => bestellMenge(stufe) * 20;
export const preisGrenzen = (stufe, art) => { const ref = ligaDaten(stufe)[art]; return [Math.max(1, Math.round(ref * 0.4)), Math.round(ref * 3)]; };
