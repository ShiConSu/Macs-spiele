// Sponsoren des eigenen Vereins: Angebote, Verträge, Wünsche und Laune.
// Jede Firma hat einen Wunsch (daten/sponsoren.js). Nach jedem Spiel ändert sich ihre Laune: Zufriedene Firmen verlängern
// mit Treuebonus, verärgerte zahlen weniger und steigen am Ende aus. Ohne Phaser, damit Node alles prüfen kann.
import { trainerWert } from './trainer.js';
import { BRANCHEN, BRANCHEN_REGION, BRANCHEN_LAND, SPONSOR_PLAETZE, NAMEN_ANFANG, NAMEN_ENDE, SPERRE } from '../daten/inhalte.js';
import { FIRMEN, WUENSCHE, ZWIELICHT, ANTWORTEN } from '../daten/sponsoren.js';
import { VEREIN } from '../daten.js';
import { zufall } from './zufall.js';
import { ligaDaten, rundeGeld } from './geld.js';
import { sponsorFaktor } from './prestige.js';
import { eigenerVerein, schreibePost, euro, platz, stufeVon, ligaIds } from './liga.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
const REGELN = VEREIN.sponsorLaune;
export const PLAETZE = SPONSOR_PLAETZE.map(([id]) => id);
export const platzName = id => SPONSOR_PLAETZE.find(([p]) => p === id)?.[1] ?? id;
export const jePlatz = fn => Object.fromEntries(PLAETZE.map(k => [k, fn(k)]));
// Welche Werbeplätze es in einer Liga gibt und welchen Anteil sie wert sind. PLAETZE enthält immer alle.
const anteile = stufe => VEREIN.sponsorPlaetze.findLast(x => stufe >= x.ab);
export const offenePlaetze = stand => PLAETZE.filter(k => anteile(stufeVon(stand))[k]);
export const platzAb = slot => VEREIN.sponsorPlaetze.find(x => x[slot]).ab; // Ligastufe, ab der es den Platz gibt
const flaeche = slot => (slot === 'haupt' ? 'haupt' : 'bande');

// ---------- Firmen ----------
export const brancheVon = name => name.split(' ')[0];
export const wunschVon = name => FIRMEN[brancheVon(name)]?.[0] ?? 'fans';
export const zwielichtig = name => wunschVon(name) === 'ruhe';
export const wunschName = name => WUENSCHE[wunschVon(name)].name;
// Platz: Ist das Saisonziel bescheidener als Platz 5, reicht der Firma das Saisonziel. Zuschauer: so viele, wie im Schnitt kommen.
function wunschZiel(stand, art) {
  if (art === 'oben') return Math.max(WUENSCHE.oben.ziel, stand.ziel);
  if (art === 'volles') { const p = stand.verein.plaetze; return rundeGeld(Math.min(stand.verein.anhang, (p.steh + p.sitz) * 0.9)); }
  return WUENSCHE[art].ziel;
}
export const wunschText = (stand, name) => { const art = wunschVon(name); return WUENSCHE[art].text.replace('{ziel}', wunschZiel(stand, art).toLocaleString('de-DE')); };

// ---------- Angebote ----------
const ebene = stand => { const st = stufeVon(stand); return st >= 6 ? 2 : st >= 4 ? 1 : 0; }; // Firmen aus dem Ort, der Region, dem ganzen Land
function firmenName(stand, r, branchen, vergeben) {
  for (let i = 0; i < 50; i++) {
    const nach = r.wahl(NAMEN_ANFANG) + r.wahl(NAMEN_ENDE), name = `${r.wahl(branchen)} ${nach}`;
    if (!SPERRE.includes(nach) && !vergeben.has(name)) return name;
  }
  return `${r.wahl(branchen)} Grünland`;
}
// Drei Angebote je Platz: sicher (viel fest, lange), ausgewogen, erfolgsabhängig (wenig fest, hohe Siegprämie, kurz).
// Die drei Firmen haben verschiedene Wünsche, manchmal ist eine zwielichtige dabei. treue: { name, faktor } bietet als „ausgewogen“ mit.
export function angebote(stand, r, slot, treue = null) {
  const v = stand.verein, n = ligaIds(stand).length, l = ligaDaten(stufeVon(stand)), liga = l.sponsor * begrenze(Math.pow(v.anhang / l.zuschauer, 0.4), 0.7, 1.7); // große Vereine sind für Sponsoren mehr wert
  const p = stand.abschluss?.platz ?? (stand.spieltag ? platz(stand) : (n + 1) / 2);
  const wert = (0.8 + 0.4 * v.fans / 100) * (1 + 0.3 * ((n + 1) / 2 - p) / n) * (v.stadion.flutlicht ? VEREIN.flutlichtSponsor : 1) * sponsorFaktor(stand) * trainerWert(stand, 'sponsoren') * liga * (0.92 + r.zahl() * 0.16) * anteile(stufeVon(stand))[slot];
  const vergeben = new Set(PLAETZE.flatMap(k => [v.sponsoren[k]?.name, ...v.sponsorAngebote[k].map(a => a.name)])), wuensche = new Set();
  if (treue) { vergeben.add(treue.name); wuensche.add(wunschVon(treue.name)); }
  const branchen = [BRANCHEN, BRANCHEN_REGION, BRANCHEN_LAND][ebene(stand)], dunkel = r.zahl() < VEREIN.zwielicht.chance ? r.wahl(['sicher', 'erfolg']) : '';
  return Object.entries(VEREIN.sponsorArten).map(([art, a]) => {
    const treu = !!treue && art === 'ausgewogen', name = treu ? treue.name : firmenName(stand, r, art === dunkel ? ZWIELICHT[ebene(stand)] : branchen.filter(b => !wuensche.has(FIRMEN[b][0])), vergeben);
    const f = treu ? treue.faktor : zwielichtig(name) ? VEREIN.zwielicht.mehr : 1;
    vergeben.add(name); wuensche.add(wunschVon(name));
    return { nr: ++v.sponsorNr, art, name, betrag: rundeGeld(wert * a.fest * f), praemie: rundeGeld(wert * a.praemie * f), laufzeit: a.laufzeit, treu, poker: '', abzug: 0 };
  });
}
export const vertragAus = (a, bis) => ({ nr: a.nr, name: a.name, betrag: a.betrag, praemie: a.praemie, bis, laune: REGELN.start - (a.abzug ?? 0), gekuerzt: false, zuletzt: '' });
export function sponsorAnnehmen(stand, slot, nr) {
  const v = stand.verein, a = v.sponsorAngebote[slot]?.find(x => x.nr === nr);
  if (!a) return { ok: false, grund: 'Das Angebot gibt es nicht mehr' };
  if (v.sponsoren[slot]) return { ok: false, grund: 'Der Platz ist schon vergeben' };
  v.sponsoren[slot] = vertragAus(a, stand.saison + a.laufzeit - 1);
  v.sponsorAngebote[slot] = []; v.sponsorLeer[slot] = 0;
  if (zwielichtig(a.name)) v.fans = begrenze(v.fans - VEREIN.zwielicht.fans[flaeche(slot)], 0, 100);
  if (slot === 'name' && !a.treu) v.fans = begrenze(v.fans - VEREIN.stadionnameFans, 0, 100); // wer schon dran steht, regt niemanden mehr auf
  return { ok: true, grund: `${a.name} ist neuer Sponsor (${platzName(slot)}) bis ${v.sponsoren[slot].bis}.` };
}

// Stadionname nach dem Sponsor, etwa „Tannmann-Arena“. Ohne Vertrag null.
export function stadionName(stand, firma = stand.verein.sponsoren.name?.name) {
  return firma ? `${firma.split(' ').slice(1).join(' ')}-${['Sportplatz', 'Stadion', 'Arena'][stand.verein.stadion.umzug]}` : null;
}
// Firmen im Stadionbild (ui/werbung.js): Banden, Mannschaftsbus und Name an der Fassade
export function bandenFirmen(stand) {
  const s = stand.verein.sponsoren, von = k => s[k]?.name ?? null;
  return { nord: von('bande1'), sued: von('bande2'), bus: von('bus'), name: von('name'), schild: stadionName(stand) };
}

// ---------- Nachfordern ----------
// Je Werbeplatz einmal: Das Spiel zeigt die Chance vorher. Sagt die Firma ja, zahlt sie mehr, startet aber ungeduldiger.
export const POKER = VEREIN.sponsorPoker.forderungen;
export const kannNachfordern = (stand, slot) => { const l = stand.verein.sponsorAngebote[slot]; return !stand.verein.sponsoren[slot] && l.length === Object.keys(VEREIN.sponsorArten).length && l.every(a => !a.poker); };
export function pokerChance(stand, a, id) {
  const w = VEREIN.sponsorPoker, n = ligaIds(stand).length, p = stand.spieltag >= 3 ? platz(stand) : (n + 1) / 2;
  const chance = POKER.find(x => x.id === id).chance + (stand.verein.fans - VEREIN.fansStart) * w.fans + ((n + 1) / 2 - p) / n * w.platz + (a.treu ? w.treu : 0) + (zwielichtig(a.name) ? w.zwielicht : 0);
  return Math.round(begrenze(chance, 0.05, 0.95) * 20) / 20;
}
export const pokerBetraege = (a, id) => { const f = 1 + POKER.find(x => x.id === id).mehr; return { betrag: rundeGeld(a.betrag * f), praemie: rundeGeld(a.praemie * f) }; };
// Fester Zufall aus Karriere und Angebot: Neuladen ändert nichts. Liefert { ok, art: 'ja' | 'nein' | 'weg', satz }.
export function nachfordern(stand, slot, nr, id) {
  const liste = stand.verein.sponsorAngebote[slot] ?? [], a = liste.find(x => x.nr === nr), f = POKER.find(x => x.id === id);
  if (!a || !f) return { ok: false, grund: 'Das Angebot gibt es nicht mehr' };
  if (!kannNachfordern(stand, slot)) return { ok: false, grund: 'Für diesen Werbeplatz wurde schon verhandelt' };
  const r = zufall((stand.seed ^ (stand.saison * 7919 + a.nr * 6151) ^ 0x90ce) >>> 0), satz = ANTWORTEN[wunschVon(a.name)];
  if (r.zahl() < pokerChance(stand, a, id)) { Object.assign(a, pokerBetraege(a, id), { poker: 'ja', abzug: f.laune }); return { ok: true, art: 'ja', satz: satz.ja }; }
  if (f.weg) { liste.splice(liste.indexOf(a), 1); return { ok: true, art: 'weg', satz: satz.weg }; }
  a.poker = 'nein'; a.abzug = f.laune;
  return { ok: true, art: 'nein', satz: r.wahl(ANTWORTEN.nein) };
}
// Nach jedem Spieltag: leere Plätze bekommen Angebote, nach zwei Spieltagen ohne Wahl unterschreibt der Assistent.
// Den Stadionnamen verkauft er nie. Bei vielen Plätzen auf einmal kommt ein Sammelbrief.
export function sponsorenPruefen(stand, r) {
  const v = stand.verein, neu = [], auto = [], tage = VEREIN.sponsorAutoNach;
  for (const slot of offenePlaetze(stand)) {
    if (v.sponsoren[slot]) continue;
    if (!v.sponsorAngebote[slot].length) {
      const treue = v.sponsorTreue?.[slot] ?? null;
      v.sponsorAngebote[slot] = angebote(stand, r, slot, treue); v.sponsorLeer[slot] = 0;
      if (treue) schreibePost(stand, slot === 'name' ? 'sponsorNameTreue' : 'sponsorTreue', { platz: platzName(slot), tage, name: treue.name, prozent: Math.round((treue.faktor - 1) * 100), fans: VEREIN.stadionnameFans });
      else if (slot === 'name') schreibePost(stand, 'sponsorName', { fans: VEREIN.stadionnameFans });
      else neu.push(platzName(slot));
      continue;
    }
    v.sponsorLeer[slot] = Math.min(99, v.sponsorLeer[slot] + 1);
    if (slot !== 'name' && v.sponsorLeer[slot] >= tage) {
      const serioes = v.sponsorAngebote[slot].filter(x => !zwielichtig(x.name)); // davon gibt es immer mindestens eine
      sponsorAnnehmen(stand, slot, (serioes.find(x => x.art === 'ausgewogen') ?? serioes[0]).nr);
      auto.push(slot);
    }
  }
  if (neu.length > 2) schreibePost(stand, 'sponsorViele', { anzahl: neu.length, plaetze: neu.join(', '), tage });
  else for (const platz of neu) schreibePost(stand, 'sponsorAngebot', { platz, tage });
  if (auto.length > 2) schreibePost(stand, 'sponsorAutoViele', { liste: auto.map(k => `${v.sponsoren[k].name} (${platzName(k)})`).join(', ') });
  else for (const k of auto) { const s = v.sponsoren[k]; schreibePost(stand, 'sponsorAuto', { name: s.name, platz: platzName(k), betrag: euro(s.betrag), praemie: euro(s.praemie), bis: s.bis }); }
  delete v.sponsorTreue; // gilt nur für die Angebote direkt nach dem Vertragsende
}
// Der Vertrag endet (Laufzeit oder Ligawechsel). Eine zufriedene Firma bietet gleich wieder mit.
export function vertragsEnde(stand, slot) {
  const v = stand.verein, s = v.sponsoren[slot];
  if (s && s.laune >= REGELN.verlaengertAb) (v.sponsorTreue ??= {})[slot] = { name: s.name, faktor: s.laune >= REGELN.begeistertAb ? REGELN.treueBegeistert : REGELN.treue };
  v.sponsoren[slot] = null; v.sponsorAngebote[slot] = [];
}

// ---------- Geld und Fans ----------
const anteil = s => (s.gekuerzt ? 1 - REGELN.kuerzung : 1);
export const festBetrag = s => rundeGeld(s.betrag * anteil(s));
export const siegPraemie = s => rundeGeld(s.praemie * anteil(s));
export const sponsorenGeld = (stand, sieg) => PLAETZE.reduce((a, k) => { const s = stand.verein.sponsoren[k]; return a + (s ? festBetrag(s) + (sieg ? siegPraemie(s) : 0) : 0); }, 0);
export const sponsorenFans = stand => PLAETZE.reduce((a, k) => { const s = stand.verein.sponsoren[k]; return a + (s && zwielichtig(s.name) ? VEREIN.zwielicht.fansJeSpiel[flaeche(k)] : 0); }, 0);
// Schätzung für eine ganze Saison: eigene Siegquote, am Anfang noch die übliche
export function siegQuote(stand) {
  const t = stand.tabelle?.[stand.eigen], n = VEREIN.sponsorQuoteSpiele;
  return ((t?.s ?? 0) + VEREIN.sponsorQuote * n) / ((t?.sp ?? 0) + n);
}
export const saisonWert = (stand, a) => rundeGeld((a.betrag + a.praemie * siegQuote(stand)) * stand.plan.length);

// ---------- Laune ----------
export const LAUNE_STUFEN = ['begeistert', 'zufrieden', 'unruhig', 'verärgert'];
export const launeStufe = l => LAUNE_STUFEN[l >= REGELN.begeistertAb ? 0 : l >= REGELN.verlaengertAb ? 1 : l >= REGELN.kuerztUnter ? 2 : 3];
export function launeFolge(s) {
  if (s.gekuerzt) return `Zahlt ${Math.round(REGELN.kuerzung * 100)} % weniger, bis die Laune ${REGELN.zahltWiederAb} erreicht`;
  if (s.laune >= REGELN.verlaengertAb) return `Will verlängern, ${Math.round(((s.laune >= REGELN.begeistertAb ? REGELN.treueBegeistert : REGELN.treue) - 1) * 100)} % Treuebonus`;
  return `Verlängert erst ab ${REGELN.verlaengertAb}, kürzt unter ${REGELN.kuerztUnter}`;
}
export function launeAendern(stand, slot, punkte) {
  const s = stand.verein?.sponsoren[slot]; if (!s) return;
  s.laune = Math.round(begrenze(s.laune + punkte, 0, 100) * 10) / 10;
}
// Ist der Wunsch nach diesem Spiel erfüllt? null = zählt heute nicht (Auswärtsspiel, noch keine Tabelle, nur ein Tor).
export function wunschErfuellt(stand, name, { heim, tore, karten, minuten }) {
  const art = wunschVon(name), ziel = wunschZiel(stand, art);
  if (art === 'volles') {
    const h = heim ? stand.verein.heimspiele?.at(-1) : null;
    return h ? h.steh + h.sitz >= ziel : null;
  }
  if (art === 'oben') return stand.spieltag < 3 ? null : platz(stand) <= ziel;
  if (art === 'tore') return tore >= ziel ? true : tore ? null : false;
  if (art === 'jugend') return eigenerVerein(stand).kader.some(x => x.alter <= ziel && (minuten[x.id] ?? 0) >= 45);
  if (art === 'fans') return stand.verein.fans >= ziel;
  if (art === 'fair') return karten <= ziel;
  return null;
}
// Nach jedem Ligaspiel: Ergebnis und Wunsch bewegen die Laune, danach die Folgen.
export function sponsorenSpieltag(stand, spiel) {
  const v = stand.verein;
  for (const slot of PLAETZE) {
    const s = v.sponsoren[slot]; if (!s) continue;
    const ja = wunschErfuellt(stand, s.name, spiel);
    if (ja !== null) s.zuletzt = ja ? 'ja' : 'nein';
    launeAendern(stand, slot, (spiel.ergebnis === 'sieg' ? REGELN.sieg : spiel.ergebnis === 'niederlage' ? -REGELN.niederlage : 0)
      + (ja === null ? 0 : ja ? REGELN.wunsch : -REGELN.verfehlt) + (50 - s.laune) * REGELN.zurMitte);
    if (s.laune < REGELN.gehtUnter) {
      schreibePost(stand, 'sponsorWeg', { name: s.name, platz: platzName(slot) });
      v.sponsoren[slot] = null; v.sponsorLeer[slot] = 0;
      v.sponsorAngebote[slot] = angebote(stand, zufall((stand.seed ^ (stand.saison * 7919 + stand.spieltag * 131 + PLAETZE.indexOf(slot))) >>> 0), slot);
    } else if (!s.gekuerzt && s.laune < REGELN.kuerztUnter) {
      s.gekuerzt = true;
      schreibePost(stand, 'sponsorKuerzt', { name: s.name, prozent: Math.round(REGELN.kuerzung * 100), wunsch: `${wunschName(s.name)} (${wunschText(stand, s.name)})` });
    } else if (s.gekuerzt && s.laune >= REGELN.zahltWiederAb) {
      s.gekuerzt = false;
      schreibePost(stand, 'sponsorWieder', { name: s.name });
    }
  }
}
