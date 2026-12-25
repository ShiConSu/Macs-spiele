// Meilenstein 6: Karriere. Der Vorstand vergibt Vertrauen nach Ergebnissen, Saisonziel und Kasse.
// Fällt es auf 0 oder ist der Verein pleite, wird der Trainer entlassen und bekommt Angebote anderer Vereine.
// Gute Saisons bringen Ruf und Anfragen von stärkeren Vereinen der eigenen Liga: Aufsteigen muss man selbst. Ein Wechsel übernimmt Kader und Finanzen des neuen Vereins.
import { trainerWert } from './trainer.js';
import { LIGEN, aufsteiger } from '../daten/inhalte.js';
import { KARRIERE, VORSTAND } from '../daten.js';
import { derbyPruefen } from './derby.js';
import { oberste } from './feiern.js';
import { zufall } from './zufall.js';
import { pleiteBei, startKasse, zielGeld } from './geld.js';
import { weltFenster } from './welt.js';
import { pokalAnpassen } from './pokal.js';
import {
  vereinsDaten, eigenerVerein, stufeVon, saisonVorbei, tabelleSortiert, saisonAbschluss, ligaIds, spielplan, platz, vorstandsZiel, schreibePost, euro, besteElf, schnittStaerke, buche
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
export const pleiteGrenze = stand => pleiteBei(stufeVon(stand));

export function vertrauen(stand, d) { const k = karriere(stand); k.vertrauen = begrenze(Math.round(k.vertrauen + d), 0, 100); return k.vertrauen; }

// Nach jedem Spieltag
export function vertrauenSpieltag(stand, ergebnis) {
  const k = karriere(stand);
  if (k.entlassen) return k;
  const lang = stand.plan.length > 14, W = lang ? KARRIERE.langeSaison : KARRIERE;
  let d = ergebnis === 'sieg' ? W.sieg : ergebnis === 'niederlage' ? -W.niederlage : 0;
  if (ergebnis === 'niederlage' && trainerWert(stand, 'ungeduld') > 1 && stand.tabelle[stand.eigen].n % 2 === 0) d += W.niederlage * (1 - trainerWert(stand, 'ungeduld'));
  if (stand.spieltag >= 4 && (!lang || stand.spieltag % 2 === 0) && platz(stand) >= stand.ziel + 3) d -= KARRIERE.hinterZiel;
  if (stand.kasse < 0) d -= stand.kasse < pleiteGrenze(stand) / 2 ? KARRIERE.tiefMinus : KARRIERE.minus;
  vertrauen(stand, d);
  if (saisonVorbei(stand) && oberste(stand) && platz(stand) === 1) return k; // Der Meister der 1. Liga wird nicht am letzten Spieltag entlassen
  if (stand.kasse < pleiteGrenze(stand)) return entlassen(stand, `Der Verein ist pleite (Kasse ${euro(stand.kasse)}).`);
  if (k.vertrauen <= 0) return entlassen(stand, 'Die Ergebnisse stimmen nicht, das Vertrauen ist aufgebraucht.');
  if (k.vertrauen < KARRIERE.warnung && !k.gewarnt) { k.gewarnt = true; schreibePost(stand, 'vorstandWarnung', { vertrauen: k.vertrauen }); }
  if (k.vertrauen >= KARRIERE.warnung + 10) k.gewarnt = false;
  return k;
}

// Saisonende: Bewertung durch den Vorstand, Ruf, eventuell Anfragen stärkerer Vereine.
export function karriereSaisonende(stand, { platz: p, ziel, bewegung, pokalSieg }) {
  const k = karriere(stand), st = stufeVon(stand);
  if (k.entlassen) return k;
  // Verhandeltes Saisonziel (vorstand.js): andere Belohnung und Strafe, „ehrgeizig“ mit Prämie
  const zw = VORSTAND.ziele[k.zielwahl?.saison === stand.saison ? k.zielwahl.art : 'normal'];
  k.wunsch = null;
  if (zw.praemie && p <= ziel) { const g = zielGeld(st, k.zielwahl.art, 'praemie'); buche(stand, 'praemie', g); schreibePost(stand, 'zielPraemie', { geld: euro(g) }); }
  const proPlatz = 7 / (stand.plan.length / 2); // in großen Ligen wiegt ein einzelner Platz weniger
  let d = p <= ziel ? zw.erreicht : -Math.round(zw.verfehlt * Math.max(1, (p - ziel) * proPlatz)), ruf = p <= ziel - 2 ? 5 : p <= ziel ? 0 : -5;
  if (bewegung === 'auf') { d += KARRIERE.aufstieg; ruf += 15; }
  if (bewegung === 'ab') { d -= KARRIERE.abstieg; ruf -= 10; }
  if (p === 1) { d += KARRIERE.meister; ruf += 10; }
  if (pokalSieg) { d += KARRIERE.pokalSieg; ruf += 10; }
  vertrauen(stand, d); k.ruf = begrenze(k.ruf + ruf + st, 0, 100);
  if (k.vertrauen <= 0) return entlassen(stand, `Platz ${p} statt Platz ${ziel}: Das ist zu wenig.`);
  // Anfragen stärkerer Vereine: hier nur entscheiden, wie viele. Verteilt werden sie nach Auf- und Abstieg (anfragenVerteilen).
  k.anfragen = k.ruf >= KARRIERE.rufFuerAngebot && (p <= ziel - 2 || p === 1 || bewegung === 'auf' || pokalSieg) ? (k.ruf >= 70 ? 2 : 1) : 0;
  return k;
}

// Nach dem Ligenwechsel: Anfragen von stärkeren Vereinen der Liga, in der man jetzt spielt. So überspringt niemand eine Liga.
export function anfragenVerteilen(stand) {
  const k = karriere(stand), anzahl = k.anfragen ?? 0;
  delete k.anfragen;
  if (k.entlassen || !anzahl) return [];
  const r = zufall((stand.seed ^ stand.saison ^ 0x0ffe) >>> 0);
  k.angebote = waehle(r, jobKandidaten(stand), anzahl);
  for (const id of k.angebote) schreibePost(stand, 'jobAngebot', { verein: vereinsDaten(id).name });
  return k.angebote;
}

function jobKandidaten(stand) {
  const eigenSt = schnittStaerke(eigenerVerein(stand));
  return ligaIds(stand).filter(id => id !== stand.eigen && schnittStaerke(stand.vereine[id]) > eigenSt);
}
function waehle(r, liste, n) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = r.ganz(0, i); [l[i], l[j]] = [l[j], l[i]]; }
  return l.slice(0, n);
}

export function entlassen(stand, grund) {
  const k = karriere(stand), st = stufeVon(stand), r = zufall((stand.seed ^ (stand.saison * 31 + stand.spieltag) ^ 0xf1e0) >>> 0);
  k.entlassen = true; k.entlassungen = (k.entlassungen ?? 0) + 1; k.grund = grund; k.vertrauen = 0;
  k.ruf = begrenze(k.ruf - 15, 0, 100);
  // Angebote: gleiche Liga oder eine tiefer, eher schwächere Vereine
  // Nach dem letzten Spieltag ohne die Aufsteiger, sonst gäbe es eine Liga geschenkt
  const auf = saisonVorbei(stand) ? tabelleSortiert(stand, st).slice(0, aufsteiger(st)).map(z => z.id) : [];
  const kand = [...stand.ligen[st], ...(st > 0 ? stand.ligen[st - 1] : [])].filter(id => id !== stand.eigen && !auf.includes(id));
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
  const alt = stand.eigen, vorbei = saisonVorbei(stand);
  const letzte = k.stationen[k.stationen.length - 1]; if (letzte) letzte.bis = stand.saison;
  stand.eigen = id; delete stand.feiern;
  k.stationen.push({ verein: id, von: stand.saison, bis: 0 });
  if (k.stationen.length > 20) k.stationen.shift();
  k.entlassen = false; k.grund = ''; k.angebote = []; k.vertrauen = KARRIERE.vertrauenNeu; k.gewarnt = false; k.zielwahl = null; k.wunsch = null; k.antraege = null;
  const rw = zufall((stand.zufall ^ 0x3a7e) >>> 0); weltFenster(stand, rw); stand.zufall = rw.s; // Kader der neuen Nachbarligen
  pokalAnpassen(stand);
  stand.plan = spielplan(ligaIds(stand));
  // Die neue Liga kann mehr oder weniger Spieltage haben. Ergebnisse gibt es nur von Ligen mit vollen Kadern.
  if (vorbei) stand.spieltag = stand.plan.length;
  const tage = Math.min(stand.spieltag, stand.plan.length);
  stand.ergebnisse = Array.from({ length: tage }, (_, i) => (stand.ergebnisse[i] ?? []).filter(e => stand.vereine[e.heim]));
  stand.kasse = startKasse(stufeVon(stand)); stand.buchungen = []; stand.warnungKasse = -99;
  if (stand.markt) { stand.markt.eigeneListe = []; stand.markt.angebote = []; const meine = new Set(eigenerVerein(stand).kader.map(x => x.id)); stand.markt.liste = stand.markt.liste.filter(l => !meine.has(l.id)); }
  stand.verein = undefined; neuerVerein(stand);
  stand.training = neuesTraining();
  medienNeueSaison(stand, true);
  stand.jugend = leereJugend(stand.saison); neuerJahrgang(stand, zufall((stand.seed ^ stand.saison ^ id.charCodeAt(0)) >>> 0));
  if (stand.vereine[alt]) besteElf(stand.vereine[alt]);
  besteElf(eigenerVerein(stand));
  merkeSaisonstart(stand);
  stand.ziel = vorstandsZiel(stand);
  if (stand.spieltag > stand.plan.length || (!vorbei && stand.spieltag === stand.plan.length)) saisonAbschluss(stand, true); // hier ist die Saison schon zu Ende
  if (!saisonVorbei(stand)) derbyPruefen(stand); // sonst erst mit der neuen Saison
  schreibePost(stand, 'neuerVerein', { verein: vereinsDaten(id).name, liga: LIGEN[stufeVon(stand)].name, ziel: stand.ziel, kasse: euro(stand.kasse) });
  return { ok: true };
}
