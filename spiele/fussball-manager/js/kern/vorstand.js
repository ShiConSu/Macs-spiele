// Vorstand zum Mitspielen: Saisonziel verhandeln, Wünsche während der Saison, Anträge.
// Alles liegt in stand.karriere (zielwahl, wunsch, antraege) und läuft mit festem Zufall aus Spielstand und Spieltag.
import { VORSTAND } from '../daten.js';
import { zufall } from './zufall.js';
import { karriere, vertrauen } from './karriere.js';
import { vorstandsZiel, ligaIds, stufeVon, eigenerVerein, buche, schreibePost, euro } from './liga.js';
import { ausbauName } from './verein.js';
import { vorstandGeld, zielGeld, rundeGeld } from './geld.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
export const ZIEL_ARTEN = Object.keys(VORSTAND.ziele);

// Laune des Vorstands für Bild und Farbe: ab 75 Vertrauen gut, unter 55 schlecht
export const vorstandsLaune = stand => { const k = karriere(stand); return k.entlassen || k.vertrauen < 55 ? 'schlecht' : k.vertrauen < 75 ? 'mittel' : 'gut'; };

// ---------- Saisonziel ----------
// Vor dem ersten Spieltag einmal je Saison wählbar. Ohne Wahl gilt „wie erwartet“.
export const zielArt = stand => { const z = karriere(stand).zielwahl; return z && z.saison === stand.saison ? z.art : 'normal'; };
export const zielGewaehlt = stand => karriere(stand).zielwahl?.saison === stand.saison;
export const zielWaehlbar = stand => !karriere(stand).entlassen && stand.spieltag === 0 && !stand.lauf && !zielGewaehlt(stand);
export function zielFuer(stand, art) {
  return begrenze(vorstandsZiel(stand) + VORSTAND.ziele[art].ziel, 1, ligaIds(stand).length);
}
export function waehleZiel(stand, art) {
  const z = VORSTAND.ziele[art];
  if (!z) return { ok: false, grund: 'Unbekanntes Ziel' };
  if (!zielWaehlbar(stand)) return { ok: false, grund: zielGewaehlt(stand) ? 'Das Ziel ist schon vereinbart' : 'Das Ziel wird vor dem ersten Spieltag vereinbart' };
  const k = karriere(stand), st = stufeVon(stand);
  stand.ziel = zielFuer(stand, art);
  k.zielwahl = { saison: stand.saison, art };
  let text = `Platz ${stand.ziel} ist das Ziel.`;
  if (z.zuschuss) { buche(stand, 'sonstiges', zielGeld(st, art, 'zuschuss')); text += ` Für den Angriff gibt es sofort ${euro(zielGeld(st, art, 'zuschuss'))} und bei Erfolg ${euro(zielGeld(st, art, 'praemie'))} Prämie. Verfehlen wird teuer.`; }
  else if (art === 'vorsichtig') text += ' Das ist machbar, bringt aber auch weniger Vertrauen.';
  schreibePost(stand, 'vorstandZiel', { ziel: stand.ziel, text });
  return { ok: true, ziel: stand.ziel };
}

// ---------- Wünsche ----------
// Höchstens ein offener Wunsch. Er hat eine Frist (Spieltag „bis“) und wird nach jedem Ligaspiel geprüft.
const WUENSCHE = {
  heimsieg: { kurz: 'Heimsieg', text: w => `Gewinnen Sie das nächste Heimspiel (Spieltag ${w.bis}).` },
  serie: { kurz: 'Serie', text: w => `Bleiben Sie bis Spieltag ${w.bis} ohne Niederlage.` },
  tore: { kurz: 'Tore', text: w => `Schießen Sie bis Spieltag ${w.bis} mindestens ${w.ziel} Tore.` },
  jugend: { kurz: 'Jugend', text: w => `Lassen Sie bis Spieltag ${w.bis} einen Spieler bis ${VORSTAND.jugendAlter} Jahre mindestens ${VORSTAND.jugendMinuten} Minuten spielen.` },
  kasse: { kurz: 'Kasse', text: w => `Haben Sie nach Spieltag ${w.bis} mindestens ${euro(w.ziel)} in der Kasse.` }
};
export const WUNSCH_ARTEN = Object.keys(WUENSCHE);
export const wunschText = w => WUENSCHE[w.art].text(w);
export const wunschKurz = w => WUENSCHE[w.art].kurz;

function naechstesHeimspiel(stand) {
  for (let j = stand.spieltag; j < stand.plan.length; j++) if (stand.plan[j].some(([h]) => h === stand.eigen)) return j + 1;
  return 0;
}
const jungeImKader = stand => eigenerVerein(stand).kader.some(s => s.alter <= VORSTAND.jugendAlter);

// Welche Wünsche gerade sinnvoll sind
export function wunschMoeglich(stand, art) {
  const rest = stand.plan.length - stand.spieltag;
  if (art === 'heimsieg') { const j = naechstesHeimspiel(stand); return j > 0 && j - stand.spieltag <= 2; }
  if (art === 'jugend') return jungeImKader(stand) && rest >= 3;
  if (art === 'serie') return rest >= 3;
  return rest >= (art === 'tore' ? 2 : 4);
}
export function neuerWunsch(stand, art) {
  const st = stufeVon(stand), s = stand.spieltag;
  const w = { art, seit: s, bis: 0, ziel: 0, zaehler: 0 };
  if (art === 'heimsieg') w.bis = naechstesHeimspiel(stand);
  if (art === 'serie' || art === 'jugend') w.bis = s + 3;
  if (art === 'tore') { w.bis = s + 2; w.ziel = 4; }
  if (art === 'kasse') { w.bis = s + 4; w.ziel = Math.max(stand.kasse, 0) + vorstandGeld(st, 'kassePlus'); }
  karriere(stand).wunsch = w;
  schreibePost(stand, 'vorstandWunsch', { kurz: wunschKurz(w), text: wunschText(w), geld: euro(vorstandGeld(st, 'wunschGeld')) });
  return w;
}

function abschliessen(stand, w, ok) {
  const k = karriere(stand), st = stufeVon(stand);
  k.wunsch = null;
  if (ok) {
    const g = vorstandGeld(st, 'wunschGeld');
    vertrauen(stand, VORSTAND.wunschVertrauen); buche(stand, 'praemie', g);
    schreibePost(stand, 'wunschErfuellt', { kurz: wunschKurz(w), text: wunschText(w), geld: euro(g) });
  } else {
    vertrauen(stand, -VORSTAND.wunschStrafe);
    schreibePost(stand, 'wunschVerfehlt', { kurz: wunschKurz(w), text: wunschText(w) });
  }
  return ok ? 'erfuellt' : 'verfehlt';
}

// Nach jedem Ligaspiel (stand.spieltag ist schon erhöht). spiel = { ergebnis, heim, tore, minuten: {id: Minuten} }
export function vorstandSpieltag(stand, spiel) {
  const k = karriere(stand);
  if (k.entlassen) { k.wunsch = null; return null; }
  let folge = null;
  const w = k.wunsch;
  if (w) {
    const s = stand.spieltag, frist = s >= w.bis;
    if (w.art === 'heimsieg' && spiel.heim) folge = abschliessen(stand, w, spiel.ergebnis === 'sieg');
    else if (w.art === 'serie') { if (spiel.ergebnis === 'niederlage') folge = abschliessen(stand, w, false); else if (frist) folge = abschliessen(stand, w, true); }
    else if (w.art === 'tore') { w.zaehler += spiel.tore; if (w.zaehler >= w.ziel) folge = abschliessen(stand, w, true); else if (frist) folge = abschliessen(stand, w, false); }
    else if (w.art === 'jugend') {
      const kader = eigenerVerein(stand).kader, jung = new Set(kader.filter(x => x.alter <= VORSTAND.jugendAlter).map(x => String(x.id)));
      const geschafft = Object.entries(spiel.minuten ?? {}).some(([id, m]) => jung.has(String(id)) && m >= VORSTAND.jugendMinuten);
      if (geschafft) folge = abschliessen(stand, w, true); else if (frist) folge = abschliessen(stand, w, false);
    }
    else if (w.art === 'kasse') { if (stand.kasse >= w.ziel) folge = abschliessen(stand, w, true); else if (frist) folge = abschliessen(stand, w, false); }
    else if (frist) folge = abschliessen(stand, w, false); // Sicherheitsnetz: Heimspiel weg o. Ä.
  }
  // Neuer Wunsch? Nicht am Spieltag, an dem einer endete.
  if (!k.wunsch && !folge && stand.spieltag >= VORSTAND.wunschAb && stand.spieltag <= stand.plan.length - VORSTAND.wunschBisVorEnde) {
    const r = zufall((stand.seed ^ (stand.saison * 97 + stand.spieltag * 131) ^ 0xb0a7) >>> 0);
    if (r.zahl() < VORSTAND.wunschChance) {
      const arten = WUNSCH_ARTEN.filter(a => wunschMoeglich(stand, a));
      if (arten.length) { neuerWunsch(stand, r.wahl(arten)); folge = folge ?? 'neu'; }
    }
  }
  return folge;
}

// ---------- Anträge ----------
// Je Saison einmal Stadionzuschuss und einmal Zuschuss für Neuzugänge. Die Chance hängt am Vertrauen.
export const ANTRAG_ARTEN = ['stadion', 'zuschuss'];
export const antragChance = stand => begrenze((karriere(stand).vertrauen - VORSTAND.antragAb) / VORSTAND.antragSpanne, VORSTAND.antragMin, VORSTAND.antragMax);
const antraege = stand => { const k = karriere(stand); if (!k.antraege || k.antraege.saison !== stand.saison) k.antraege = { saison: stand.saison, stadion: false, zuschuss: false }; return k.antraege; };
export const antragGestellt = (stand, art) => { const a = karriere(stand).antraege; return !!(a && a.saison === stand.saison && a[art]); };
// Bei mehreren Baustellen gilt der Antrag für die teuerste
const teuersterBau = stand => [...stand.verein?.baustellen ?? []].sort((a, b) => b.kosten - a.kosten)[0];
export function antragBetrag(stand, art) {
  if (art === 'zuschuss') return vorstandGeld(stufeVon(stand), 'antragZuschuss');
  const b = teuersterBau(stand);
  if (!b) return 0;
  return rundeGeld(b.kosten * VORSTAND.antragStadion);
}
export function antragMoeglich(stand, art) {
  if (!ANTRAG_ARTEN.includes(art)) return { ok: false, grund: 'Unbekannter Antrag' };
  if (karriere(stand).entlassen) return { ok: false, grund: 'Nach der Entlassung nicht möglich' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft noch' };
  if (antragGestellt(stand, art)) return { ok: false, grund: 'Diese Saison schon beantragt' };
  if (art === 'stadion' && !teuersterBau(stand)) return { ok: false, grund: 'Erst einen Ausbau beginnen' };
  return { ok: true };
}
export function antragStellen(stand, art) {
  const m = antragMoeglich(stand, art);
  if (!m.ok) return m;
  const chance = antragChance(stand), betrag = antragBetrag(stand, art);
  const r = zufall((stand.seed ^ (stand.saison * 53 + stand.spieltag * 7 + (art === 'stadion' ? 1 : 2)) ^ 0xa7a9) >>> 0);
  antraege(stand)[art] = true;
  const ja = r.zahl() < chance;
  const was = art === 'stadion' ? `den Ausbau (${ausbauName(stand, teuersterBau(stand).id)})` : 'neue Spieler';
  if (ja) {
    buche(stand, art === 'stadion' ? 'stadion' : 'sonstiges', betrag);
    schreibePost(stand, 'antragJa', { text: `Der Vorstand gibt ${euro(betrag)} für ${was}.` });
  } else {
    vertrauen(stand, -VORSTAND.antragNein);
    schreibePost(stand, 'antragNein', { text: `Kein Geld für ${was}. Der Vorstand ist von Ihrer Arbeit noch nicht überzeugt genug.` });
  }
  return { ok: true, ja, betrag, grund: ja ? `Genehmigt: ${euro(betrag)}` : 'Abgelehnt. Das kostet etwas Vertrauen.' };
}
