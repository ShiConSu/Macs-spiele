// Meilenstein 6: Karriere. Der Vorstand vergibt Vertrauen nach Ergebnissen, Saisonziel und Kasse.
// Fällt es auf 0 oder ist der Verein pleite, wird der Trainer entlassen und bekommt Angebote anderer Vereine.
// Gute Saisons bringen Ruf und Anfragen von größeren Vereinen. Ein Wechsel übernimmt Kader und Finanzen des neuen Vereins.
import { LIGEN } from '../daten/inhalte.js';
import { KARRIERE, VORSTAND } from '../daten.js';
import { zufall } from './zufall.js';
import {
  vereinsDaten, eigenerVerein, stufeVon, ligaIds, spielplan, platz, vorstandsZiel, schreibePost, euro, besteElf, schnittStaerke, buche
} from './liga.js';
import { neuerVerein } from './verein.js';
import { medienNeueSaison } from './medien.js';
import { neuesTraining, merkeSaisonstart } from './training.js';
import { leereJugend, neuerJahrgang } from './jugend.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export function neueKarriere(stand) {
  return (stand.karriere = { vertrauen: KARRIERE.vertrauenStart, ruf: KARRIERE.rufStart, entlassen: false, grund: '', angebote: [], stationen: [{ verein: stand.eigen, von: stand.saison, bis: 0 }], gewarnt: false, zielwahl: null, wunsch: null, antraege: null });
}
export const karriere = stand => stand.karriere ?? neueKarriere(stand);
export const pleiteGrenze = stand => KARRIERE.pleite[stufeVon(stand)];

export function vertrauen(stand, d) { const k = karriere(stand); k.vertrauen = begrenze(Math.round(k.vertrauen + d), 0, 100); return k.vertrauen; }

// Nach jedem Spieltag
export function vertrauenSpieltag(stand, ergebnis) {
  const k = karriere(stand);
  if (k.entlassen) return k;
  let d = ergebnis === 'sieg' ? KARRIERE.sieg : ergebnis === 'niederlage' ? -KARRIERE.niederlage : 0;
  if (stand.spieltag >= 4 && platz(stand) >= stand.ziel + 3) d -= KARRIERE.hinterZiel;
  if (stand.kasse < 0) d -= stand.kasse < pleiteGrenze(stand) / 2 ? KARRIERE.tiefMinus : KARRIERE.minus;
  vertrauen(stand, d);
  if (stand.kasse < pleiteGrenze(stand)) return entlassen(stand, `Der Verein ist pleite (Kasse ${euro(stand.kasse)}).`);
  if (k.vertrauen <= 0) return entlassen(stand, 'Die Ergebnisse stimmen nicht, das Vertrauen ist aufgebraucht.');
  if (k.vertrauen < KARRIERE.warnung && !k.gewarnt) { k.gewarnt = true; schreibePost(stand, 'vorstandWarnung', { vertrauen: k.vertrauen }); }
  if (k.vertrauen >= KARRIERE.warnung + 10) k.gewarnt = false;
  return k;
}

// Saisonende: Bewertung durch den Vorstand, Ruf, eventuell Anfragen größerer Vereine.
export function karriereSaisonende(stand, { platz: p, ziel, bewegung, pokalSieg }) {
  const k = karriere(stand), st = stufeVon(stand);
  if (k.entlassen) return k;
  // Verhandeltes Saisonziel (vorstand.js): andere Belohnung und Strafe, „ehrgeizig“ mit Prämie
  const zw = VORSTAND.ziele[k.zielwahl?.saison === stand.saison ? k.zielwahl.art : 'normal'];
  k.wunsch = null;
  if (zw.praemie && p <= ziel) { const g = zw.praemie[st]; buche(stand, 'praemie', g); schreibePost(stand, 'zielPraemie', { geld: euro(g) }); }
  let d = p <= ziel ? zw.erreicht : -zw.verfehlt * (p - ziel), ruf = p <= ziel - 2 ? 5 : p <= ziel ? 0 : -5;
  if (bewegung === 'auf') { d += KARRIERE.aufstieg; ruf += 15; }
  if (bewegung === 'ab') { d -= KARRIERE.abstieg; ruf -= 10; }
  if (p === 1) { d += KARRIERE.meister; ruf += 10; }
  if (pokalSieg) { d += KARRIERE.pokalSieg; ruf += 10; }
  vertrauen(stand, d); k.ruf = begrenze(k.ruf + ruf + st * 2, 0, 100);
  if (k.vertrauen <= 0) return entlassen(stand, `Platz ${p} statt Platz ${ziel}: Das ist zu wenig.`);
  // Anfragen größerer Vereine: hier nur entscheiden, wie viele. Verteilt werden sie nach Auf- und Abstieg (anfragenVerteilen).
  k.anfragen = k.ruf >= KARRIERE.rufFuerAngebot && (p <= ziel - 2 || p === 1 || bewegung === 'auf' || pokalSieg) ? (k.ruf >= 70 ? 2 : 1) : 0;
  return k;
}

// Nach dem Ligenwechsel: Anfragen von Vereinen eine Liga höher (aus der Landesliga: stärkere Landesligisten).
export function anfragenVerteilen(stand) {
  const k = karriere(stand), anzahl = k.anfragen ?? 0;
  delete k.anfragen;
  if (k.entlassen || !anzahl) return [];
  const r = zufall((stand.seed ^ stand.saison ^ 0x0ffe) >>> 0);
  k.angebote = waehle(r, jobKandidaten(stand, Math.min(LIGEN.length - 1, stufeVon(stand) + 1), true), anzahl);
  for (const id of k.angebote) schreibePost(stand, 'jobAngebot', { verein: vereinsDaten(id).name });
  return k.angebote;
}

function jobKandidaten(stand, stufe, besser) {
  const eigenSt = schnittStaerke(eigenerVerein(stand));
  return stand.ligen[stufe].filter(id => id !== stand.eigen && (!besser || stufe > stufeVon(stand) || schnittStaerke(stand.vereine[id]) >= eigenSt - 0.3));
}
function waehle(r, liste, n) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = r.ganz(0, i); [l[i], l[j]] = [l[j], l[i]]; }
  return l.slice(0, n);
}

export function entlassen(stand, grund) {
  const k = karriere(stand), st = stufeVon(stand), r = zufall((stand.seed ^ (stand.saison * 31 + stand.spieltag) ^ 0xf1e0) >>> 0);
  k.entlassen = true; k.grund = grund; k.vertrauen = 0;
  k.ruf = begrenze(k.ruf - 15, 0, 100);
  // Angebote: gleiche Liga oder eine tiefer, eher schwächere Vereine
  const kand = [...stand.ligen[st], ...(st > 0 ? stand.ligen[st - 1] : [])].filter(id => id !== stand.eigen);
  kand.sort((a, b) => schnittStaerke(stand.vereine[a]) - schnittStaerke(stand.vereine[b]));
  k.angebote = waehle(r, kand.slice(0, Math.max(KARRIERE.angeboteEntlassen, Math.ceil(kand.length / 2))), KARRIERE.angeboteEntlassen);
  schreibePost(stand, 'entlassen', { grund });
  return k;
}

export function angebotAblehnen(stand, id) {
  const k = karriere(stand);
  if (k.entlassen) return { ok: false, grund: 'Nach der Entlassung müssen Sie ein Angebot annehmen' };
  const vorher = k.angebote.length; k.angebote = k.angebote.filter(x => x !== id);
  return { ok: k.angebote.length < vorher };
}
export const angebotGueltig = stand => karriere(stand).entlassen || (stand.spieltag === 0 && !stand.lauf);

// Vereinswechsel: neuer Verein mit seinem Kader, seiner Kasse, neuem Stadion-, Jugend- und Trainingsstand.
export function wechsleVerein(stand, id) {
  const k = karriere(stand);
  if (!k.angebote.includes(id)) return { ok: false, grund: 'Dieses Angebot gibt es nicht' };
  if (!angebotGueltig(stand)) return { ok: false, grund: 'Angebote gelten nur bis zum ersten Spieltag' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft noch' };
  const alt = stand.eigen;
  const letzte = k.stationen[k.stationen.length - 1]; if (letzte) letzte.bis = stand.saison;
  stand.eigen = id;
  k.stationen.push({ verein: id, von: stand.saison, bis: 0 });
  if (k.stationen.length > 20) k.stationen.shift();
  k.entlassen = false; k.grund = ''; k.angebote = []; k.vertrauen = KARRIERE.vertrauenNeu; k.gewarnt = false; k.zielwahl = null; k.wunsch = null; k.antraege = null;
  stand.plan = spielplan(ligaIds(stand));
  stand.kasse = KARRIERE.startKasse[stufeVon(stand)]; stand.buchungen = []; stand.warnungKasse = -99;
  if (stand.markt) { stand.markt.eigeneListe = []; stand.markt.angebote = []; }
  stand.verein = undefined; neuerVerein(stand);
  stand.training = neuesTraining();
  medienNeueSaison(stand, true);
  stand.jugend = leereJugend(stand.saison); neuerJahrgang(stand, zufall((stand.seed ^ stand.saison ^ id.charCodeAt(0)) >>> 0));
  besteElf(stand.vereine[alt]); besteElf(eigenerVerein(stand));
  merkeSaisonstart(stand);
  stand.ziel = vorstandsZiel(stand);
  schreibePost(stand, 'neuerVerein', { verein: vereinsDaten(id).name, liga: LIGEN[stufeVon(stand)].name, ziel: stand.ziel, kasse: euro(stand.kasse) });
  return { ok: true };
}
