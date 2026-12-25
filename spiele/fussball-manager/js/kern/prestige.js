// Prestige: der gute Name des Vereins, 0 bis 100. Bewegt sich nur zum Saisonwechsel.
// Jede Liga hat ein übliches Prestige, alle Wirkungen hängen vom Abstand dazu ab. Ohne Zufall, ohne Phaser.
import { trainerWert } from './trainer.js';
import { PRESTIGE, PRESTIGE_STUFEN } from '../daten.js';
import { vereinsDaten, eigenerVerein, stufeVon, ligaIds, platz, schreibePost } from './liga.js';
import { ligaDaten } from './geld.js';
import { ueblicherAusbau } from './verein.js';
import { offenePlaetze, zwielichtig } from './sponsoren.js';
import { eigenStufe } from './eigengewaechs.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
const runde1 = x => Math.round(x * 10) / 10;
const [TIEF, HOCH] = PRESTIGE.abstand;
export const uebliches = stufe => PRESTIGE.grund + PRESTIGE.jeLiga * stufe;
const imRahmen = (stufe, w) => runde1(begrenze(w, Math.max(0, uebliches(stufe) + TIEF), Math.min(100, uebliches(stufe) + HOCH)));

// Prestige eines Vereins, den man neu übernimmt: große Vereine der Liga haben einen besseren Namen,
// wer aus einer anderen Liga kommt, trägt den alten Namen noch zur Hälfte mit.
export function startPrestige(stand, id = stand.eigen) {
  const st = stufeVon(stand, id), vd = vereinsDaten(id), groesse = PRESTIGE.groesse * Math.log2(vd.zuschauer / ligaDaten(vd.stufe).zuschauer);
  return imRahmen(st, (uebliches(st) + uebliches(vd.stufe)) / 2 + begrenze(groesse, -PRESTIGE.groesseMax, PRESTIGE.groesseMax));
}
export const prestige = stand => stand.verein?.prestige ?? startPrestige(stand);
export const abstand = stand => runde1(prestige(stand) - uebliches(stufeVon(stand)));
export const prestigeStufe = w => PRESTIGE_STUFEN.findLast(x => w >= x.ab);
export const naechstePrestigeStufe = w => PRESTIGE_STUFEN.find(x => x.ab > w) ?? null;

// ---------- Bausteine ----------
// Eine Saison zählt nach Tabellenplatz (Spitze bis Keller), dazu Titel, Aufstieg und Abstieg.
function saisonPunkte({ platz: p, pokal, bewegung }, n) {
  const E = PRESTIGE.erfolg;
  return (1 - 2 * (p - 1) / (n - 1)) * E.platz + (p === 1 ? E.meister : 0) + (pokal ? E.pokal : 0) + (bewegung === 'auf' ? E.aufstieg : bewegung === 'ab' ? E.abstieg : 0);
}
function erfolge(stand) {
  const E = PRESTIGE.erfolg, fertig = (stand.chronik ?? []).filter(c => c.verein === stand.eigen && c.saison >= stand.saison - E.gewichte.length);
  // Die laufende Saison zählt mit dem jetzigen Platz, sobald ein paar Spiele gespielt sind
  if (!fertig.some(c => c.saison === stand.saison) && stand.spieltag >= PRESTIGE.vorschauAb) fertig.push({ saison: stand.saison, platz: platz(stand), liga: stufeVon(stand), pokal: stand.pokal?.sieger === stand.eigen });
  const neueste = Math.max(...fertig.map(c => c.saison));
  return begrenze(fertig.reduce((a, c) => a + (E.gewichte[neueste - c.saison] ?? 0) * saisonPunkte(c, ligaIds(stand, c.liga).length), 0), E.min, E.max);
}
// Gebäude im Vergleich zu dem, was in der Liga üblich ist. Steh- und Sitzplätze zählen über den Umzug mit.
function gebaeude(stand) {
  const G = PRESTIGE.gebaeude, da = stand.verein.stadion, normal = ueblicherAusbau(stufeVon(stand)), summe = b => Object.entries(G.punkte).reduce((a, [id, w]) => a + w * Number(b[id] ?? 0), 0);
  return begrenze(summe(da) - summe(normal), 0, G.max);
}
function herz(stand) {
  const Z = PRESTIGE.herz, v = stand.verein, f = v.fans - Z.fansMitte;
  const eigen = eigenerVerein(stand).kader.reduce((a, s) => a + (s.heimat?.sp > 0 ? Z.eigen[eigenStufe(stand, s)?.id] ?? 0 : 0), 0);
  const dunkel = offenePlaetze(stand).filter(k => v.sponsoren[k] && zwielichtig(v.sponsoren[k].name)).length;
  return begrenze(f / (f > 0 ? 100 - Z.fansMitte : Z.fansMitte) * Z.fans + Math.min(Z.eigenMax, eigen) - dunkel * Z.zwielicht, Z.min, Z.max);
}
// Für Anzeige und Rechnung: [{ id, wert, min, max }]
export const bausteine = stand => [
  { id: 'erfolge', wert: runde1(erfolge(stand)), min: PRESTIGE.erfolg.min, max: PRESTIGE.erfolg.max },
  { id: 'gebaeude', wert: runde1(gebaeude(stand)), min: 0, max: PRESTIGE.gebaeude.max },
  { id: 'herz', wert: runde1(herz(stand)), min: PRESTIGE.herz.min, max: PRESTIGE.herz.max }
];
// Wert, dem sich das Prestige in einer Liga nähert, und der Stand nach dem nächsten Saisonwechsel
export const prestigeZiel = (stand, stufe = stufeVon(stand)) => imRahmen(stufe, uebliches(stufe) + bausteine(stand).reduce((a, b) => a + b.wert, 0));
const schritt = (alt, ziel, stufe) => imRahmen(stufe, alt + (ziel - alt) * PRESTIGE.tempo);
export const prestigeVorschau = stand => schritt(prestige(stand), prestigeZiel(stand), stufeVon(stand));

// Zum Saisonwechsel, nachdem die Ligen neu verteilt sind. Die Bausteine kommen aus der alten Saison (teile), das Übliche aus der neuen Liga.
export function prestigeSaisonwechsel(stand, teile) {
  const alt = prestige(stand), stufe = stufeVon(stand), neu = schritt(alt, uebliches(stufe) + teile.reduce((a, b) => a + b.wert, 0), stufe);
  stand.verein.prestige = neu; stand.verein.prestigeVor = alt;
  const vorher = prestigeStufe(alt), jetzt = prestigeStufe(neu);
  if (jetzt !== vorher) schreibePost(stand, jetzt.ab > vorher.ab ? 'prestigeAuf' : 'prestigeAb', { stufe: jetzt.name, alt: vorher.name, verein: vereinsDaten(stand.eigen).name, wert: Math.round(neu) });
  return neu;
}

// Ältere Spielstände: gleich das Prestige, das sich der Verein bisher verdient hat
export function prestigeErgaenzen(stand) { const v = stand.verein; if (v && v.prestige === undefined) { v.prestige = prestigeZiel(stand); v.prestigeVor = v.prestige; } }

// ---------- Wirkungen ----------
// So viel stärker als der eigene Schnitt darf ein Spieler sein, damit er zusagt
export const staerkeGrenze = stand => PRESTIGE.transferGrenze + trainerWert(stand, 'zusage', 0) + abstand(stand) / PRESTIGE.transferJePunkt;
// Prestige, ab dem ein Spieler mit diesem Vorsprung zusagt. null: in dieser Liga nicht zu schaffen
export function noetigesPrestige(stand, vorsprung) {
  const u = uebliches(stufeVon(stand)), d = Math.floor((vorsprung - PRESTIGE.transferGrenze - trainerWert(stand, 'zusage', 0)) * PRESTIGE.transferJePunkt) + 1;
  const w = Math.ceil((u + d) / 5) * 5; // auf Fünfer gerundet, sonst verrät die Zahl die genaue Stärke
  return w <= Math.min(100, u + HOCH) ? Math.max(w, Math.ceil(prestige(stand))) : null;
}
export const gehaltsFaktor = stand => 1 - abstand(stand) * PRESTIGE.gehaltJePunkt;
export const sponsorFaktor = stand => 1 + abstand(stand) * PRESTIGE.sponsorJePunkt;
export const hoheErwartung = stand => !!stand.verein && abstand(stand) >= PRESTIGE.erwartungAb;
