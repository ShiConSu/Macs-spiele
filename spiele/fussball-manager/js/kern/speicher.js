// Speichern in drei Speicherplätzen (localStorage), Export als Datei und Import mit strenger Prüfung.
// Nichts wird blind übernommen: jeder Stand wird vor dem Laden vollständig geprüft.
import { VEREINE, FORMATIONEN, TAKTIKEN, POSITIONEN, ANSPRACHE, STADION, PERSONAL, AKTIONEN } from '../daten/inhalte.js';
import { SPEICHER_PRAEFIX, SPEICHERPLAETZE, WERTE, VEREIN, TRAINING } from '../daten.js';
import { STAND_VERSION, spielplan, platz, vereinsDaten } from './liga.js';
import { WERTE_LISTE } from './spieler.js';
import { leererMarkt } from './transfer.js';
import { neuerVerein, PLAETZE } from './verein.js';
import { neuesTraining, merkeSaisonstart, SCHWERPUNKTE, INTENSITAETEN } from './training.js';
import { leereJugend, neuerJahrgang } from './jugend.js';
import { zufall } from './zufall.js';

export const EXPORT_FORMAT = 'macs-tabellenfuehrer';
export const MAX_DATEI = 400000; // Zeichen; ein Spielstand hat etwa 40 000
const schluessel = nr => SPEICHER_PRAEFIX + nr;
const speicherOk = s => s ?? globalThis.localStorage;

export function speichern(stand, nr, speicher) {
  try { speicherOk(speicher).setItem(schluessel(nr), JSON.stringify(stand)); return true; } catch { return false; }
}
export function laden(nr, speicher) {
  try { return pruefeStand(JSON.parse(speicherOk(speicher).getItem(schluessel(nr)))); } catch { return null; }
}
export function loeschen(nr, speicher) { try { speicherOk(speicher).removeItem(schluessel(nr)); return true; } catch { return false; } }

// Kurzinfo für die Speicherplatz-Auswahl.
export function platzInfo(nr, speicher) {
  const s = laden(nr, speicher);
  if (!s) return null;
  return { verein: vereinsDaten(s.eigen).name, saison: s.saison, spieltag: s.spieltag, spieltage: s.plan.length, platz: s.spieltag ? platz(s) : null, laeuft: s.lauf ? s.lauf.minute : null };
}
export const alleplaetze = speicher => Array.from({ length: SPEICHERPLAETZE }, (_, i) => platzInfo(i + 1, speicher));

export function exportText(stand) { return JSON.stringify({ format: EXPORT_FORMAT, version: STAND_VERSION, stand }); }
export function importText(text) {
  if (typeof text !== 'string' || text.length > MAX_DATEI) return { ok: false, grund: 'Datei ist zu groß oder leer' };
  let d; try { d = JSON.parse(text); } catch { return { ok: false, grund: 'Datei ist kein Tabellenführer-Spielstand' }; }
  if (!d || d.format !== EXPORT_FORMAT) return { ok: false, grund: 'Datei ist kein Tabellenführer-Spielstand' };
  if (d.version !== STAND_VERSION) return { ok: false, grund: 'Spielstand stammt aus einer anderen Version' };
  const stand = pruefeStand(d.stand);
  return stand ? { ok: true, stand } : { ok: false, grund: 'Spielstand ist beschädigt' };
}

// ---------- Prüfung ----------
// Laufender Spieltag: Struktur und Wertebereiche prüfen. Ist er kaputt, wird er verworfen (Spieltag beginnt neu).
function pruefeLauf(l, s) {
  try {
    const n = VEREINE.length, vids = VEREINE.map(v => v.id), idListe = x => Array.isArray(x) && x.length <= 40 && x.every(id => ganz(id, 1, 1e6));
    if (!l || l.spieltag !== s.spieltag || !ganz(l.minute, 0, 90) || !ganz(l.zufall, 0, 2 ** 32) || typeof l.halbzeit !== 'boolean') return false;
    if (!(l.ansprache === '' || l.ansprache in ANSPRACHE) || !Array.isArray(l.ticker) || l.ticker.length > 60 || !l.ticker.every(t => t && textOk(t.text, 300) && textOk(t.farbe, 10))) return false;
    if (!Array.isArray(l.spiele) || l.spiele.length !== n / 2) return false;
    return l.spiele.every(sp => sp && vids.includes(sp.heim) && vids.includes(sp.gast) && Array.isArray(sp.tore) && sp.tore.every(t => ganz(t, 0, 99))
      && Array.isArray(sp.tore_liste) && sp.tore_liste.length <= 99 && sp.tore_liste.every(t => t && ganz(t.minute, 1, 90) && ganz(t.seite, 0, 1) && textOk(t.name, 40))
      && Array.isArray(sp.stat) && sp.stat.length === 2 && sp.stat.every(st => st && ['schuesse', 'aufsTor', 'ecken', 'gelb', 'rot'].every(k => ganz(st[k], 0, 999)) && zahl(st.besitz, 0, 90))
      && Array.isArray(sp.seiten) && sp.seiten.length === 2 && sp.seiten.every((se, i) => {
        const v = s.vereine[se?.id], kader = new Set(v?.kader.map(x => x.id));
        return se.id === (i ? sp.gast : sp.heim) && FORMATIONEN[se.formation] && TAKTIKEN.some(t => t.id === se.taktik)
          && Array.isArray(se.auf) && se.auf.length === 11 && se.auf.every(id => id === null || kader.has(id))
          && idListe(se.raus) && idListe(se.gelb) && Array.isArray(se.gesperrt) && se.gesperrt.every(p => ganz(p, 0, 10)) && ganz(se.wechsel, 0, 5) && zahl(se.moral, 0.5, 1.5)
          && se.einsatz && Object.entries(se.einsatz).every(([id, e]) => kader.has(Number(id)) && Array.isArray(e) && ganz(e[0], 0, 90) && ganz(e[1], 0, 90))
          && se.kond && Object.entries(se.kond).every(([id, k]) => kader.has(Number(id)) && zahl(k, 0, 100))
          && Array.isArray(se.neueVerletzte) && se.neueVerletzte.every(x => x && kader.has(x.id) && ganz(x.dauer, 1, 9))
          && Array.isArray(se.platte) && se.platte.every(x => x && kader.has(x.id) && ganz(x.sperre, 1, 3));
      }));
  } catch { return false; }
}

const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const zahl = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const textOk = (x, max = 400) => typeof x === 'string' && x.length <= max;

function pruefeSpieler(s, ids) {
  if (!s || !ganz(s.id, 1, 1e6) || ids.has(s.id)) return false;
  ids.add(s.id);
  for (const k of ['verletzt', 'sperre', 'gelb']) if (s[k] === undefined) s[k] = 0; // Spielstände aus Meilenstein 1
  return ['verletzt', 'sperre', 'gelb'].every(k => ganz(s[k], 0, 20)) && textOk(s.vorname, 40) && textOk(s.name, 40) && s.pos in POSITIONEN && ganz(s.alter, 15, 45) && ganz(s.talent, 1, 5) && zahl(s.frische, 0, 100)
    && s.werte && WERTE_LISTE.every(k => ganz(s.werte[k], 1, 20))
    && s.vertrag && ganz(s.vertrag.gehalt, 0, 1e6) && ganz(s.vertrag.bis, 2000, 2200) && ganz(s.marktwert, 0, 1e9)
    && (s.fort === undefined || (s.fort && typeof s.fort === 'object' && Object.entries(s.fort).every(([k, f]) => WERTE_LISTE.includes(k) && zahl(f, 0, 1))));
}

// Meilenstein 5: Training, Jugend, Statistik, Chronik, Stärke zu Saisonbeginn. Liefert saubere Kopien oder null.
function pruefeTraining(t) {
  if (!t || !SCHWERPUNKTE.includes(t.schwerpunkt) || !INTENSITAETEN.includes(t.intensitaet) || !textOk(t.lager, 12) || !ganz(t.teamgeist, 0, TRAINING.lagerTeamgeist)) return null;
  return { schwerpunkt: t.schwerpunkt, intensitaet: t.intensitaet, lager: t.lager, teamgeist: t.teamgeist };
}
function pruefeJugend(j, ids) {
  if (!j || !Array.isArray(j.spieler) || j.spieler.length > TRAINING.jugendMax || !ganz(j.jahrgang, 2000, 2200)) return null;
  if (!j.spieler.every(sp => pruefeSpieler(sp, ids) && sp.alter < TRAINING.jugendAusscheiden)) return null;
  return { spieler: j.spieler, jahrgang: j.jahrgang };
}
const idZuWerten = (o, max, ok) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length <= max && Object.entries(o).every(([id, w]) => ganz(Number(id), 1, 1e6) && ok(w));
function pruefeChronik(c, vids, n) {
  if (!Array.isArray(c) || c.length > TRAINING.chronikMax) return null;
  if (!c.every(x => x && ganz(x.saison, 2000, 2200) && ganz(x.platz, 1, n) && ganz(x.pkt, 0, 999) && vids.includes(x.meister) && zahl(x.saldo, -1e9, 1e9))) return null;
  return c.map(x => ({ saison: x.saison, platz: x.platz, pkt: x.pkt, meister: x.meister, saldo: x.saldo }));
}
function pruefeAbschluss(a, vids, n) {
  if (!(a && ganz(a.platz, 1, n) && ganz(a.praemie, 0, 1e7) && ganz(a.ziel, 1, n))) return undefined;
  const k = { platz: a.platz, praemie: a.praemie, ziel: a.ziel };
  if (a.torjaeger === undefined) return k; // Spielstand aus Meilenstein 4
  const best = x => x === null || (x && textOk(x.name, 60) && zahl(x.wert, -99, 999));
  if (!Array.isArray(a.torjaeger) || a.torjaeger.length > 5 || !a.torjaeger.every(t => t && textOk(t.name, 60) && vids.includes(t.verein) && ganz(t.tore, 1, 999))) return undefined;
  if (!best(a.torschuetze) || !best(a.dauerbrenner) || !best(a.aufsteiger) || !zahl(a.saldo, -1e9, 1e9) || !textOk(a.schlagzeile, 200)) return undefined;
  const b = x => x && { name: x.name, wert: x.wert };
  return { ...k, torjaeger: a.torjaeger.map(t => ({ name: t.name, verein: t.verein, tore: t.tore })), torschuetze: b(a.torschuetze), dauerbrenner: b(a.dauerbrenner), aufsteiger: b(a.aufsteiger), saldo: a.saldo, schlagzeile: a.schlagzeile };
}

// Transfermarkt: vereinslose Spieler wie Kaderspieler prüfen (gemeinsame Id-Menge), Listen nur mit gültigen Bezügen.
function pruefeMarkt(m, s, ids) {
  if (!m || typeof m !== 'object') return null;
  const vids = VEREINE.map(v => v.id), eigen = new Set(s.vereine[s.eigen].kader.map(x => x.id));
  const fremd = new Set(vids.filter(id => id !== s.eigen).flatMap(id => s.vereine[id].kader.map(x => x.id)));
  if (!Array.isArray(m.vereinslos) || m.vereinslos.length > 60 || !m.vereinslos.every(sp => pruefeSpieler(sp, ids))) return null;
  if (!Array.isArray(m.liste) || m.liste.length > 40 || !m.liste.every(l => l && fremd.has(l.id))) return null;
  if (!Array.isArray(m.eigeneListe) || m.eigeneListe.length > 40 || !m.eigeneListe.every(l => l && eigen.has(l.id) && ganz(l.preis, 500, 1e8))) return null;
  if (!Array.isArray(m.angebote) || m.angebote.length > 40 || !m.angebote.every(a => a && ganz(a.nr, 1, 1e9) && eigen.has(a.spieler) && vids.includes(a.von) && a.von !== s.eigen && ganz(a.betrag, 0, 1e8))) return null;
  if (!Array.isArray(m.gescoutet) || m.gescoutet.length > 300 || !m.gescoutet.every(id => ganz(id, 1, 1e6))) return null;
  if (!m.versuche || typeof m.versuche !== 'object' || Array.isArray(m.versuche) || Object.keys(m.versuche).length > 500 || !Object.entries(m.versuche).every(([id, n]) => ganz(Number(id), 1, 1e6) && ganz(n, 0, 20))) return null;
  const vereinOk = x => x === '' || vids.includes(x);
  if (!Array.isArray(m.transfers) || m.transfers.length > 40 || !m.transfers.every(t => t && ganz(t.saison, 2000, 2200) && ganz(t.spieltag, 0, 99) && textOk(t.name, 90) && vereinOk(t.von) && vereinOk(t.nach) && ganz(t.betrag, 0, 1e8))) return null;
  if (!textOk(m.fensterId, 20) || !ganz(m.angebotNr, 0, 1e9)) return null;
  return { vereinslos: m.vereinslos, liste: m.liste.map(l => ({ id: l.id })), angebote: m.angebote.map(a => ({ nr: a.nr, spieler: a.spieler, von: a.von, betrag: a.betrag })),
    eigeneListe: m.eigeneListe.map(l => ({ id: l.id, preis: l.preis })), gescoutet: [...m.gescoutet],
    versuche: Object.fromEntries(Object.entries(m.versuche)), transfers: m.transfers.map(t => ({ saison: t.saison, spieltag: t.spieltag, name: t.name, von: t.von, nach: t.nach, betrag: t.betrag })),
    fensterId: m.fensterId, angebotNr: m.angebotNr };
}

// Wirtschaft des eigenen Vereins (Meilenstein 4). Liefert eine saubere Kopie oder null.
function pruefeVerein(v) {
  if (!v || typeof v !== 'object') return null;
  const st = v.stadion, g = VEREIN.preisGrenzen, p = v.preise;
  if (!st || !STADION.every(a => ganz(st[a.id], 0, a.max))) return null;
  if (v.bau !== null && !(v.bau && STADION.some(a => a.id === v.bau.id && st[a.id] < a.max) && ganz(v.bau.rest, 1, 10))) return null;
  if (!zahl(v.investiert, 0, 1e8) || !p || !['steh', 'sitz', 'shirt'].every(k => ganz(p[k], g[k][0], g[k][1]))) return null;
  if (!ganz(v.lager, 0, VEREIN.lagerMax) || typeof v.autoBestellen !== 'boolean' || !zahl(v.fans, 0, 100)) return null;
  if (!(v.aktion === '' || AKTIONEN.some(a => a.id === v.aktion)) || !v.aktionZuletzt || !AKTIONEN.every(a => ganz(v.aktionZuletzt[a.id], -99, 1e6))) return null;
  if (!v.personal || !PERSONAL.every(x => ganz(v.personal[x.id], 0, 3))) return null;
  const vertrag = x => x && ganz(x.nr, 1, 1e9) && textOk(x.name, 60) && ganz(x.betrag, 0, 1e5) && ganz(x.praemie, 0, 1e5);
  if (!v.sponsoren || !PLAETZE.every(k => v.sponsoren[k] === null || (vertrag(v.sponsoren[k]) && ganz(v.sponsoren[k].bis, 2000, 2200)))) return null;
  if (!v.sponsorAngebote || !PLAETZE.every(k => Array.isArray(v.sponsorAngebote[k]) && v.sponsorAngebote[k].length <= 3 && v.sponsorAngebote[k].every(a => vertrag(a) && ['sicher', 'ausgewogen', 'erfolg'].includes(a.art) && ganz(a.laufzeit, 1, 3)))) return null;
  if (!v.sponsorLeer || !PLAETZE.every(k => ganz(v.sponsorLeer[k], 0, 99))) return null;
  if (!Array.isArray(v.verlauf) || v.verlauf.length > VEREIN.verlaufMax || !v.verlauf.every(x => x && ganz(x.saison, 2000, 2200) && ganz(x.spieltag, 0, 99) && zahl(x.saldo, -1e9, 1e9))) return null;
  if (!ganz(v.sponsorNr, 0, 1e9) || !ganz(v.zaehler, 0, 1e6)) return null;
  const kopie = x => x && { nr: x.nr, name: x.name, betrag: x.betrag, praemie: x.praemie, ...(x.bis !== undefined ? { bis: x.bis } : {}), ...(x.art ? { art: x.art, laufzeit: x.laufzeit } : {}) };
  return {
    stadion: Object.fromEntries(STADION.map(a => [a.id, st[a.id]])), bau: v.bau && { id: v.bau.id, rest: v.bau.rest }, investiert: v.investiert,
    preise: { steh: p.steh, sitz: p.sitz, shirt: p.shirt }, lager: v.lager, autoBestellen: v.autoBestellen, fans: v.fans,
    aktion: v.aktion, aktionZuletzt: Object.fromEntries(AKTIONEN.map(a => [a.id, v.aktionZuletzt[a.id]])),
    sponsoren: Object.fromEntries(PLAETZE.map(k => [k, v.sponsoren[k] && kopie(v.sponsoren[k])])),
    sponsorAngebote: Object.fromEntries(PLAETZE.map(k => [k, v.sponsorAngebote[k].map(a => ({ nr: a.nr, art: a.art, name: a.name, betrag: a.betrag, praemie: a.praemie, laufzeit: a.laufzeit }))])),
    sponsorLeer: Object.fromEntries(PLAETZE.map(k => [k, v.sponsorLeer[k]])),
    personal: Object.fromEntries(PERSONAL.map(x => [x.id, v.personal[x.id]])), verlauf: v.verlauf.map(x => ({ saison: x.saison, spieltag: x.spieltag, saldo: x.saldo })),
    sponsorNr: v.sponsorNr, zaehler: v.zaehler
  };
}

export function pruefeStand(s) {
  try {
    const vids = VEREINE.map(v => v.id), n = vids.length;
    if (!s || s.version !== STAND_VERSION || !vids.includes(s.eigen)) return null;
    if (!ganz(s.seed, 0, 2 ** 32) || !ganz(s.zufall, 0, 2 ** 32 - 1) || !ganz(s.saison, 2000, 2200) || !ganz(s.spieltag, 0, 2 * (n - 1))) return null;
    if (!zahl(s.kasse, -1e9, 1e9) || !ganz(s.ziel, 1, n) || !ganz(s.naechsteId, 1, 1e6) || !ganz(s.postNr, 0, 1e9)) return null;
    const spielerIds = new Set();
    for (const id of vids) {
      const v = s.vereine?.[id], t = s.tabelle?.[id];
      if (!v || v.id !== id || !FORMATIONEN[v.formation] || !TAKTIKEN.some(x => x.id === v.taktik)) return null;
      if (!Array.isArray(v.kader) || v.kader.length < 11 || v.kader.length > 40 || !v.kader.every(sp => pruefeSpieler(sp, spielerIds))) return null;
      if (!Array.isArray(v.aufstellung) || v.aufstellung.length !== 11 || !v.aufstellung.every(x => x === null || v.kader.some(sp => sp.id === x))) return null;
      if (!t || !['sp', 's', 'u', 'n', 'tf', 'tg', 'pkt'].every(k => ganz(t[k], 0, 999)) || t.sp !== s.spieltag) return null;
    }
    if (Object.keys(s.vereine).length !== n || Object.keys(s.tabelle).length !== n) return null;
    if (!Array.isArray(s.post) || s.post.length > WERTE.postMax || !s.post.every(p => p && ganz(p.nr, 1, 1e9) && textOk(p.von, 40) && textOk(p.titel, 200) && textOk(p.text, 1000) && typeof p.gelesen === 'boolean')) return null;
    if (!Array.isArray(s.buchungen) || s.buchungen.length > 200 || !s.buchungen.every(b => b && textOk(b.art, 20) && zahl(b.betrag, -1e8, 1e8) && ganz(b.saison, 2000, 2200))) return null;
    if (!Array.isArray(s.ergebnisse) || s.ergebnisse.length !== s.spieltag) return null;
    if (!s.ergebnisse.every(tag => Array.isArray(tag) && tag.length === n / 2 && tag.every(e => e && vids.includes(e.heim) && vids.includes(e.gast) && ganz(e.th, 0, 99) && ganz(e.tg, 0, 99)))) return null;
    const markt = s.markt === undefined ? leererMarkt() : pruefeMarkt(s.markt, s, spielerIds); // Spielstände aus Meilenstein 2 bekommen einen leeren Markt
    if (!markt) return null;
    const verein = s.verein === undefined ? undefined : pruefeVerein(s.verein); // fehlt bei Spielständen aus Meilenstein 3
    if (verein === null) return null;
    if (s.lauf !== undefined && !pruefeLauf(s.lauf, s)) delete s.lauf;
    const abschluss = pruefeAbschluss(s.abschluss, vids, n);
    // Meilenstein 5 (fehlt bei älteren Spielständen und wird dann neu angelegt)
    const training = s.training === undefined ? neuesTraining() : pruefeTraining(s.training);
    const jugend = s.jugend === undefined ? undefined : pruefeJugend(s.jugend, spielerIds);
    const statistik = s.statistik === undefined ? {} : idZuWerten(s.statistik, 1000, w => Array.isArray(w) && w.length === 2 && ganz(w[0], 0, 99) && ganz(w[1], 0, 999)) ? Object.fromEntries(Object.entries(s.statistik).map(([id, w]) => [id, [w[0], w[1]]])) : null;
    const chronik = s.chronik === undefined ? [] : pruefeChronik(s.chronik, vids, n);
    const saisonstart = s.saisonstart === undefined ? undefined : idZuWerten(s.saisonstart, 60, w => zahl(w, 0, 20)) ? { ...s.saisonstart } : null;
    if (!training || jugend === null || !statistik || !chronik || saisonstart === null) return null;
    const hoechste = Math.max(0, ...spielerIds);
    // Spielplan wird nie aus der Datei übernommen, sondern neu berechnet
    const stand = { ...s, markt, naechsteId: Math.max(s.naechsteId, hoechste), plan: spielplan(vids), warnungKasse: ganz(s.warnungKasse, -99, 99) ? s.warnungKasse : -99, abschluss, training, statistik, chronik };
    if (!abschluss) delete stand.abschluss;
    if (verein) stand.verein = verein; else { delete stand.verein; neuerVerein(stand); }
    if (jugend) stand.jugend = jugend; else { stand.jugend = leereJugend(stand.saison); neuerJahrgang(stand, zufall((stand.seed ^ 0x7a9e) >>> 0)); }
    if (saisonstart) stand.saisonstart = saisonstart; else merkeSaisonstart(stand);
    return stand;
  } catch { return null; }
}
