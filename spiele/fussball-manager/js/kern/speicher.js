// Speichern in drei Speicherplätzen (localStorage), Export als Datei und Import mit strenger Prüfung.
// Nichts wird blind übernommen: jeder Stand wird vor dem Laden vollständig geprüft.
import { pruefeSaisontor } from './saisonfinale.js';
import { trainer, pruefeTrainer } from './trainer.js';
import { verlaufOk } from './zentrale.js';
import { VEREINE, LIGEN, FORMATIONEN, TAKTIKEN, PRESSING, HAERTE, POSITIONEN, STADION, PERSONAL, AKTIONEN } from '../daten/inhalte.js';
import { HALBZEIT, KNIFFE } from '../daten/halbzeit.js';
import { REDE } from '../daten/ansprachen.js';
import { satzOk } from './halbzeit.js';
import { LAGEN } from '../daten/spiellagen.js';
import { SPEICHER_PRAEFIX, SPEICHERPLAETZE, WERTE, VEREIN, TRAINING, POKAL, KARRIERE, VORSTAND } from '../daten.js';
import { STAND_VERSION, spielplan, platz, vereinsDaten, startLigen, ligaIds, besteElf, eintragen, schreibePost, stufeVon, LIGA_MAX, SPIELTAGE_MAX, BUCHUNGEN_MAX } from './liga.js';
import { umrechnen, altePlaetze, grosseWelt, aktiveStufen, ALTE_LIGEN, MODELL } from './welt.js';
import { preisGrenzen, lagerMax, ligaDaten, bestellMenge } from './geld.js';
import { erzeugeKader } from './spieler.js';
import { alleNamen } from './transfer.js';
import { testSpiel } from './spieltag.js';
import { neuerPokal, pokalRunde, pokalTage } from './pokal.js';
import { neueKarriere } from './karriere.js';
import { neueMedien, AUSGAENGE } from './medien.js';
import { EREIGNISSE } from '../daten/medien.js';
import { MEDIEN } from '../daten.js';
import { WERTE_LISTE } from './spieler.js';
import { leererMarkt } from './transfer.js';
import { pruefeStab } from './stab.js';
import { neuerVerein, moderner, ortFuer } from './verein.js';
import { PLAETZE } from './sponsoren.js';
const ALTE_PLAETZE = ['haupt', 'bande1', 'bande2']; // Ärmel, Bus und Stadionname fehlen in älteren Spielständen
import { neuesTraining, merkeSaisonstart, SCHWERPUNKTE, INTENSITAETEN } from './training.js';
import { prestigeErgaenzen } from './prestige.js';
import { heimatErgaenzen } from './eigengewaechs.js';
import { KOEPFE } from '../daten/nachwuchs.js';
import { leereJugend, neuerJahrgang, koepfeErgaenzen } from './jugend.js';
import { zufall } from './zufall.js';
import { pruefeGesagt } from './ticker.js';
import { pruefeDerby, derbyPruefen } from './derby.js';
import { neueRekorde, pruefeRekorde, pruefeAkte } from './rekorde.js';
import { pruefeFeiern, pruefeAlbum, pruefeVollendet, merkeEhrentafel } from './feiern.js';
import { WUNSCH_ARTEN } from './vorstand.js';
import { erspielteLiga, merkeLiga } from './freischaltung.js';

export const EXPORT_FORMAT = 'macs-tabellenfuehrer';
const ALT_GROESSE = 8; // Vereine je Liga in alten Spielständen
export const MAX_DATEI = 2500000; // Zeichen; ein Spielstand hat etwa 200 000 bis 600 000
const schluessel = nr => SPEICHER_PRAEFIX + nr;
const speicherOk = s => s ?? globalThis.localStorage;

export function speichern(stand, nr, speicher) {
  try { speicherOk(speicher).setItem(schluessel(nr), JSON.stringify(stand)); merkeLiga(erspielteLiga(stand), speicher); merkeEhrentafel(stand, speicher); return true; } catch { return false; }
}
export function laden(nr, speicher) {
  try { return pruefeStand(JSON.parse(speicherOk(speicher).getItem(schluessel(nr)))); } catch { return null; }
}
export function loeschen(nr, speicher) { try { speicherOk(speicher).removeItem(schluessel(nr)); return true; } catch { return false; } }

// Kurzinfo für die Speicherplatz-Auswahl.
export function platzInfo(nr, speicher) {
  const s = laden(nr, speicher);
  if (!s) return null;
  return { id: s.eigen, verein: vereinsDaten(s.eigen).name, saison: s.saison, spieltag: s.spieltag, spieltage: s.plan.length, platz: s.spieltag ? platz(s) : null, laeuft: s.lauf ? s.lauf.minute : null, erspielt: erspielteLiga(s), vollendet: !!s.vollendet, trainer: trainer(s) };
}
export const alleplaetze = speicher => Array.from({ length: SPEICHERPLAETZE }, (_, i) => platzInfo(i + 1, speicher));

export function exportText(stand) { return JSON.stringify({ format: EXPORT_FORMAT, version: STAND_VERSION, stand }); }
export function importText(text) {
  if (typeof text !== 'string' || text.length > MAX_DATEI) return { ok: false, grund: 'Datei ist zu groß oder leer' };
  let d; try { d = JSON.parse(text); } catch { return { ok: false, grund: 'Datei ist kein Spielstand dieses Spiels' }; }
  if (!d || d.format !== EXPORT_FORMAT) return { ok: false, grund: 'Datei ist kein Spielstand dieses Spiels' };
  if (d.version !== STAND_VERSION) return { ok: false, grund: 'Spielstand stammt aus einer anderen Version' };
  const stand = pruefeStand(d.stand);
  return stand ? { ok: true, stand } : { ok: false, grund: 'Spielstand ist beschädigt' };
}

// ---------- Prüfung ----------
// Laufender Spieltag: Struktur und Wertebereiche prüfen. Ist er kaputt, wird er verworfen (Spieltag beginnt neu).
function pruefeLauf(l, s) {
  try {
    const idListe = x => Array.isArray(x) && x.length <= 40 && x.every(id => ganz(id, 1, 1e6));
    // Pokalabend (art 'pokal'): die Partien der laufenden Runde, bis zur 120. Minute
    const pokal = l?.art === 'pokal';
    if (!l || !(l.art === undefined || pokal)) return false;
    if (pokal && (!s.pokal || !Array.isArray(s.pokal.dabei) || l.runde !== s.pokal.runde || !ganz(l.verl, -1, 1))) return false;
    const vids = pokal ? s.pokal.dabei : ligaIds(s), n = pokal ? s.pokal.dabei.length : vids.length, ende = pokal ? 120 : 90, maxW = WERTE.maxWechsel + (pokal ? 1 : 0);
    if (l.spieltag !== s.spieltag || !ganz(l.minute, 0, ende) || !ganz(l.zufall, 0, 2 ** 32) || typeof l.halbzeit !== 'boolean') return false;
    const nachOk = n => n === undefined || (Array.isArray(n) && n.length === 2 && n.every(x => ganz(x, -1, 10)));
    if (!(l.plus === undefined || ganz(l.plus, 0, 10)) || !nachOk(l.nach)) return false;
    if (!textOk(l.ansprache, 12) || !Array.isArray(l.ticker) || l.ticker.length > 60 || !l.ticker.every(t => t && textOk(t.text, 300) && textOk(t.farbe, 10) && (t.m === undefined || textOk(t.m, 8)) && (t.art === undefined || textOk(t.art, 16)))) return false;
    if (!verlaufOk(l.druck)) return false; // Verlaufsleiste (fehlt bei älteren Spielständen)
    if (!Array.isArray(l.spiele) || l.spiele.length !== n / 2) return false;
    return l.spiele.every(sp => sp && vids.includes(sp.heim) && vids.includes(sp.gast) && Array.isArray(sp.tore) && sp.tore.every(t => ganz(t, 0, 99))
      && (sp.nv === undefined || typeof sp.nv === 'boolean') && (sp.hitze === undefined || zahl(sp.hitze, 0.5, 2))
      && Array.isArray(sp.tore_liste) && sp.tore_liste.length <= 99 && sp.tore_liste.every(t => t && ganz(t.minute, 1, ende) && (t.plus === undefined || ganz(t.plus, 1, 10)) && ganz(t.seite, 0, 1) && textOk(t.name, 40)) && nachOk(sp.nach)
      && (sp.karten === undefined || (Array.isArray(sp.karten) && sp.karten.length <= 40 && sp.karten.every(k => k && ganz(k.minute, 1, ende) && ganz(k.seite, 0, 1) && ['gelb', 'rot', 'gelbrot'].includes(k.art))))
      && Array.isArray(sp.stat) && sp.stat.length === 2 && sp.stat.every(st => st && ['schuesse', 'aufsTor', 'ecken', 'gelb', 'rot'].every(k => ganz(st[k], 0, 999)) && zahl(st.besitz, 0, ende + 20))
      && Array.isArray(sp.seiten) && sp.seiten.length === 2 && sp.seiten.every((se, i) => {
        const v = s.vereine[se?.id], kader = new Set(v?.kader.map(x => x.id));
        return se.id === (i ? sp.gast : sp.heim) && FORMATIONEN[se.formation] && TAKTIKEN.some(t => t.id === se.taktik)
          && Array.isArray(se.auf) && se.auf.length === 11 && se.auf.every(id => id === null || kader.has(id))
          && idListe(se.raus) && idListe(se.gelb) && Array.isArray(se.gesperrt) && se.gesperrt.every(p => ganz(p, 0, 10)) && ganz(se.wechsel, 0, maxW) && (se.pressing === undefined || PRESSING.some(t => t.id === se.pressing)) && (se.haerte === undefined || HAERTE.some(t => t.id === se.haerte)) && (se.umgestellt === undefined || ganz(se.umgestellt, 0, 11)) && (se.schluss === undefined || typeof se.schluss === 'boolean') && zahl(se.moral, 0.5, 1.5)
          && se.einsatz && Object.entries(se.einsatz).every(([id, e]) => kader.has(Number(id)) && Array.isArray(e) && ganz(e[0], 0, ende) && ganz(e[1], 0, ende))
          && se.kond && Object.entries(se.kond).every(([id, k]) => kader.has(Number(id)) && zahl(k, 0, 100))
          && Array.isArray(se.neueVerletzte) && se.neueVerletzte.every(x => x && kader.has(x.id) && ganz(x.dauer, 1, 9))
          && Array.isArray(se.platte) && se.platte.every(x => x && kader.has(x.id) && ganz(x.sperre, 1, 3))
          && (se.hz === undefined || (se.id === s.eigen && planOk(se.hz, kader)));
      }));
  } catch { return false; }
}

// Halbzeit des eigenen Vereins (halbzeit.js). Ältere Halbzeiten haben schwaeche statt lage; planJetzt gibt ihnen einen neuen Bericht.
function planOk(hz, kader) {
  const idOk = id => id === 0 || kader.has(id), fehltOder = (k, ok) => hz[k] === undefined || ok(hz[k]), ja = x => typeof x === 'boolean', kniff = id => Object.hasOwn(KNIFFE, id);
  return !!hz && textOk(hz.mittel, 40) && fehltOder('lage', x => textOk(x, 24)) && fehltOder('wer', w => w && typeof w === 'object' && Object.values(w).length <= 16 && Object.values(w).every(x => Number.isInteger(x))) && idOk(hz.fokus) && idOk(hz.joker) && ja(hz.jokerAktiv) && ja(hz.praemie)
    && ['schluss', 'kurve', 'socken', 'redeMuede', 'discoGut'].every(k => fehltOder(k, ja)) && fehltOder('rede', x => zahl(x, 0, 1.5)) && fehltOder('temp', x => ganz(x, -1, 100)) && fehltOder('redner', idOk) && ['hand', 'gesagt'].every(k => fehltOder(k, l => Array.isArray(l) && l.length <= REDE.saetze && l.every(satzOk))) && fehltOder('kniff', x => x === '' || kniff(x))
    && fehltOder('karten', l => Array.isArray(l) && l.length <= HALBZEIT.karten && l.every(k => k && kniff(k.id) && idOk(k.spieler)));
}
const lageOk = id => LAGEN.some(l => l.id === id);
const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const zahl = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const textOk = (x, max = 400) => typeof x === 'string' && x.length <= max;

function pruefeSpieler(s, ids) {
  if (!s || !ganz(s.id, 1, 1e6) || ids.has(s.id)) return false;
  ids.add(s.id);
  for (const k of ['verletzt', 'sperre', 'gelb']) if (s[k] === undefined) s[k] = 0; // Spielstände aus Meilenstein 1
  return ['verletzt', 'sperre', 'gelb'].every(k => ganz(s[k], 0, 20)) && textOk(s.vorname, 40) && textOk(s.name, 40) && s.pos in POSITIONEN && ganz(s.alter, 15, 45) && ganz(s.talent, 1, 5) && zahl(s.frische, 0, 100)
    && s.werte && WERTE_LISTE.every(k => ganz(s.werte[k], 1, 20))
    && s.vertrag && ganz(s.vertrag.gehalt, 0, 1e7) && ganz(s.vertrag.bis, 2000, 2200) && ganz(s.marktwert, 0, 1e9)
    && (s.fort === undefined || (s.fort && typeof s.fort === 'object' && Object.entries(s.fort).every(([k, f]) => WERTE_LISTE.includes(k) && zahl(f, 0, 1))))
    && (s.kopf === undefined || ganz(s.kopf, 0, KOEPFE - 1)) && (s.pause === undefined || ganz(s.pause, 1, 40)) // Talente: Porträt und Eigenheit, Trainingspause
    && (s.heimat === undefined || (s.heimat && VEREINE.some(v => v.id === s.heimat.v) && ganz(s.heimat.seit, 2000, 2200) && ganz(s.heimat.sp, 0, 2000) && (s.heimat.tor === undefined || s.heimat.tor === 1))) // Eigengewächs
    && pruefeAkte(s.akte); // Spielerakte (fehlt bei älteren Spielständen)
}

// Meilenstein 5: Training, Jugend, Statistik, Chronik, Stärke zu Saisonbeginn. Liefert saubere Kopien oder null.
function pruefeTraining(t) {
  if (!t || !SCHWERPUNKTE.includes(t.schwerpunkt) || !INTENSITAETEN.includes(t.intensitaet) || (t.stamm !== undefined && !INTENSITAETEN.includes(t.stamm)) || !textOk(t.lager, 12) || !ganz(t.teamgeist, 0, TRAINING.lagerTeamgeist)) return null;
  const einzel = t.einzel === undefined ? [] : t.einzel; // fehlt bei älteren Spielständen
  if (!Array.isArray(einzel) || einzel.length > TRAINING.einzel.max || !einzel.every(e => e && ganz(e.id, 1, 1e6) && WERTE_LISTE.includes(e.wert)) || new Set(einzel.map(e => e.id)).size !== einzel.length) return null;
  return { schwerpunkt: t.schwerpunkt, intensitaet: t.intensitaet, stamm: t.stamm ?? t.intensitaet, lager: t.lager, teamgeist: t.teamgeist, einzel: einzel.map(e => ({ id: e.id, wert: e.wert })) };
}
function pruefeJugend(j, ids) {
  if (!j || !Array.isArray(j.spieler) || j.spieler.length > TRAINING.jugendMax || !ganz(j.jahrgang, 2000, 2200)) return null;
  if (!j.spieler.every(sp => pruefeSpieler(sp, ids) && sp.alter < TRAINING.jugendAusscheiden && (sp.mentor === undefined || ganz(sp.mentor, 1, 1e6)))) return null;
  if (j.spieler.filter(sp => sp.mentor).length > TRAINING.mentorMax) return null;
  // Sichtungstag, A-Jugend-Ergebnisse und Bilanz (fehlen bei älteren Spielständen)
  const si = j.sichtung;
  if (si !== undefined && !(si && ganz(si.saison, 2000, 2200) && (si.art === undefined || Object.keys(TRAINING.sichtungAusgang).includes(si.art)) && Array.isArray(si.kandidaten) && si.kandidaten.length <= TRAINING.sichtungKandidaten && si.kandidaten.every(sp => pruefeSpieler(sp, ids)))) return null;
  const spiele = j.spiele ?? [], bilanz = j.bilanz ?? [0, 0, 0];
  if (!Array.isArray(spiele) || spiele.length > TRAINING.jugendSpiele || !spiele.every(x => x && textOk(x.gegner, 30) && ganz(x.th, 0, 20) && ganz(x.tg, 0, 20) && Array.isArray(x.tore) && x.tore.length <= 6 && x.tore.every(n => textOk(n, 40)))) return null;
  if (!Array.isArray(bilanz) || bilanz.length !== 3 || !bilanz.every(x => ganz(x, 0, 99))) return null;
  return { spieler: j.spieler, jahrgang: j.jahrgang, spiele: spiele.map(x => ({ gegner: x.gegner, th: x.th, tg: x.tg, tore: [...x.tore] })), bilanz: [...bilanz], ...(si ? { sichtung: { saison: si.saison, kandidaten: si.kandidaten, ...(si.art ? { art: si.art } : {}) } } : {}) };
}
const idZuWerten = (o, max, ok) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length <= max && Object.entries(o).every(([id, w]) => ganz(Number(id), 1, 1e6) && ok(w));
const BEWEGUNG = ['', 'auf', 'ab'];
function pruefeChronik(c, vids, n) {
  if (!Array.isArray(c) || c.length > TRAINING.chronikMax) return null;
  if (!c.every(x => x && ganz(x.saison, 2000, 2200) && ganz(x.platz, 1, n) && ganz(x.pkt, 0, 999) && vids.includes(x.meister) && zahl(x.saldo, -1e10, 1e10))) return null;
  // Meilenstein 6: Verein, Liga, Auf-/Abstieg, Pokalsieg (ältere Einträge waren alle SV Grünwiese in der Kreisliga)
  if (!c.every(x => (x.verein === undefined || vids.includes(x.verein)) && (x.liga === undefined || ganz(x.liga, 0, LIGEN.length - 1)) && (x.bewegung === undefined || BEWEGUNG.includes(x.bewegung)) && (x.pokal === undefined || typeof x.pokal === 'boolean'))) return null;
  return c.map(x => ({ saison: x.saison, platz: x.platz, pkt: x.pkt, meister: x.meister, saldo: x.saldo, verein: x.verein ?? 'gru', liga: x.liga ?? 0, bewegung: x.bewegung ?? '', pokal: x.pokal ?? false }));
}
function pruefeAbschluss(a, vids, n) {
  if (!(a && ganz(a.platz, 1, n) && ganz(a.praemie, 0, 1e9) && ganz(a.ziel, 1, n))) return undefined;
  const k = { platz: a.platz, praemie: a.praemie, ziel: a.ziel };
  if (a.torjaeger === undefined) return k; // Spielstand aus Meilenstein 4
  const best = x => x === null || (x && textOk(x.name, 60) && zahl(x.wert, -99, 999));
  if (!Array.isArray(a.torjaeger) || a.torjaeger.length > 5 || !a.torjaeger.every(t => t && textOk(t.name, 60) && vids.includes(t.verein) && ganz(t.tore, 1, 999))) return undefined;
  if (!best(a.torschuetze) || !best(a.dauerbrenner) || !best(a.aufsteiger) || !zahl(a.saldo, -1e10, 1e10) || !textOk(a.schlagzeile, 200)) return undefined;
  if (!(a.bewegung === undefined || BEWEGUNG.includes(a.bewegung)) || !(a.liga === undefined || ganz(a.liga, 0, LIGEN.length - 1)) || !(a.pokal === undefined || typeof a.pokal === 'boolean')) return undefined;
  const b = x => x && { name: x.name, wert: x.wert };
  return { ...k, torjaeger: a.torjaeger.map(t => ({ name: t.name, verein: t.verein, tore: t.tore })), torschuetze: b(a.torschuetze), dauerbrenner: b(a.dauerbrenner), aufsteiger: b(a.aufsteiger), saldo: a.saldo, schlagzeile: a.schlagzeile,
    bewegung: a.bewegung ?? '', liga: a.liga ?? 0, pokal: a.pokal ?? false };
}

// Transfermarkt: vereinslose Spieler wie Kaderspieler prüfen (gemeinsame Id-Menge), Listen nur mit gültigen Bezügen.
function pruefeMarkt(m, s, ids) {
  if (!m || typeof m !== 'object') return null;
  const vids = VEREINE.map(v => v.id), eigen = new Set(s.vereine[s.eigen].kader.map(x => x.id));
  const mitKader = Object.keys(s.vereine), fremd = new Set(mitKader.filter(id => id !== s.eigen).flatMap(id => s.vereine[id].kader.map(x => x.id)));
  if (!Array.isArray(m.vereinslos) || m.vereinslos.length > 60 || !m.vereinslos.every(sp => pruefeSpieler(sp, ids))) return null;
  if (!Array.isArray(m.liste) || m.liste.length > 120) return null;
  const liste = m.liste.filter(l => !eigen.has(l?.id)); // alte Spielstände: Nach einem Vereinswechsel standen die neuen eigenen Spieler noch auf der Liste
  if (!liste.every(l => l && fremd.has(l.id))) return null;
  if (!Array.isArray(m.eigeneListe) || m.eigeneListe.length > 40 || !m.eigeneListe.every(l => l && eigen.has(l.id) && ganz(l.preis, 0, 1e9))) return null;
  if (!Array.isArray(m.angebote) || m.angebote.length > 40 || !m.angebote.every(a => a && ganz(a.nr, 1, 1e9) && eigen.has(a.spieler) && mitKader.includes(a.von) && a.von !== s.eigen && ganz(a.betrag, 0, 1e9))) return null;
  if (!Array.isArray(m.gescoutet) || m.gescoutet.length > 300 || !m.gescoutet.every(id => ganz(id, 1, 1e6))) return null;
  if (!m.versuche || typeof m.versuche !== 'object' || Array.isArray(m.versuche) || Object.keys(m.versuche).length > 500 || !Object.entries(m.versuche).every(([id, n]) => ganz(Number(id), 1, 1e6) && ganz(n, 0, 20))) return null;
  const vereinOk = x => x === '' || vids.includes(x);
  if (!Array.isArray(m.transfers) || m.transfers.length > 40 || !m.transfers.every(t => t && ganz(t.saison, 2000, 2200) && ganz(t.spieltag, 0, 99) && textOk(t.name, 90) && vereinOk(t.von) && vereinOk(t.nach) && ganz(t.betrag, 0, 1e9))) return null;
  if (!textOk(m.fensterId, 20) || !ganz(m.angebotNr, 0, 1e9)) return null;
  return { vereinslos: m.vereinslos, liste: liste.map(l => ({ id: l.id })), angebote: m.angebote.map(a => ({ nr: a.nr, spieler: a.spieler, von: a.von, betrag: a.betrag })),
    eigeneListe: m.eigeneListe.map(l => ({ id: l.id, preis: l.preis })), gescoutet: [...m.gescoutet],
    versuche: Object.fromEntries(Object.entries(m.versuche)), transfers: m.transfers.map(t => ({ saison: t.saison, spieltag: t.spieltag, name: t.name, von: t.von, nach: t.nach, betrag: t.betrag })),
    fensterId: m.fensterId, angebotNr: m.angebotNr };
}

// Wirtschaft des eigenen Vereins (Meilenstein 4). Liefert eine saubere Kopie oder null.
// alt: Stand vor den realistischen Beträgen. Preise, Lager, Sponsoren und Plätze werden dann neu gesetzt.
function pruefeVerein(v, stand, alt) {
  if (!v || typeof v !== 'object') return null;
  const st = v.stadion && typeof v.stadion === 'object' ? { umzug: 0, parkplatz: 0, ...v.stadion } : null, stufe = stufeVon(stand), l = ligaDaten(stufe), p = alt ? { steh: l.steh, sitz: l.sitz, shirt: l.shirt } : v.preise;
  if (!st || !STADION.every(a => ganz(st[a.id], 0, a.max))) return null;
  // Ältere Spielstände kennen nur eine Baustelle (bau), neue eine Liste (baustellen)
  const bs = v.baustellen ?? (v.bau ? [v.bau] : v.bau === null ? [] : null);
  if (!Array.isArray(bs) || bs.length > STADION.length || new Set(bs.map(b => b?.id)).size !== bs.length || (bs.length > 1 && bs.some(b => b?.id === 'umzug'))) return null;
  if (!bs.every(b => b && STADION.some(a => a.id === b.id && st[a.id] < a.max) && ganz(b.rest, 1, 10) && (b.kosten === undefined || ganz(b.kosten, 0, 1e9)) && (b.plus === undefined || ganz(b.plus, 0, VEREIN.platzGrenze)))) return null;
  if (!zahl(v.investiert, 0, 1e10) || !p || !['steh', 'sitz', 'shirt'].every(k => ganz(p[k], ...preisGrenzen(stufe, k)))) return null;
  const vd = vereinsDaten(stand.eigen), anhang = alt ? Math.round(Math.sqrt(vd.zuschauer * l.zuschauer)) : v.anhang, pl = alt ? altePlaetze(anhang, stufe, st) : v.plaetze;
  if (!pl || !ganz(pl.steh, 0, VEREIN.platzGrenze) || !ganz(pl.sitz, 0, VEREIN.platzGrenze) || !ganz(anhang, 1, 1e6)) return null;
  // Spielstand von vor den Umzügen: Wer schon 5.000 oder 25.000 Plätze hat, ist umgezogen, fehlende Gebäude sind dabei (außer sie werden gerade gebaut)
  const alle = pl.steh + pl.sitz, ort = v.stadion.umzug === undefined ? ortFuer(alle) : alle > VEREIN.ortMax[1] ? 2 : 0;
  if (ort > st.umzug && !bs.some(b => b.id === 'umzug')) { st.umzug = ort; moderner(st, ort, bs.map(b => b.id)); }
  if (!ganz(v.lager, 0, 1e7) || typeof v.autoBestellen !== 'boolean' || !zahl(v.fans, 0, 100)) return null;
  if (!(v.aktion === '' || AKTIONEN.some(a => a.id === v.aktion)) || !v.aktionZuletzt || !AKTIONEN.every(a => ganz(v.aktionZuletzt[a.id], -99, 1e6))) return null;
  if (!v.personal || !PERSONAL.every(x => ganz(v.personal[x.id], 0, 3))) return null;
  const stab = ganz(v.zaehler, 0, 1e6) ? pruefeStab(v.stab, v.personal, v.zaehler) : null;
  if (!stab) return null;
  const vertrag = x => x && ganz(x.nr, 1, 1e9) && textOk(x.name, 60) && ganz(x.betrag, 0, 1e8) && ganz(x.praemie, 0, 1e8)
    && (x.laune === undefined || zahl(x.laune, 0, 100)) && (x.zuletzt === undefined || ['', 'ja', 'nein'].includes(x.zuletzt)) && [x.gekuerzt, x.treu].every(b => b === undefined || typeof b === 'boolean'); // fehlt bei älteren Spielständen
  if (!v.sponsoren || !PLAETZE.every(k => v.sponsoren[k] == null || (vertrag(v.sponsoren[k]) && ganz(v.sponsoren[k].bis, 2000, 2200)))) return null;
  if (!v.sponsorAngebote || !PLAETZE.every(k => (v.sponsorAngebote[k] === undefined && !ALTE_PLAETZE.includes(k)) || Array.isArray(v.sponsorAngebote[k]) && v.sponsorAngebote[k].length <= 3 && v.sponsorAngebote[k].every(a => vertrag(a) && ['sicher', 'ausgewogen', 'erfolg'].includes(a.art) && ganz(a.laufzeit, 1, 3) && (a.poker === undefined || ['', 'ja', 'nein'].includes(a.poker)) && (a.abzug === undefined || ganz(a.abzug, 0, VEREIN.sponsorLaune.start))))) return null;
  if (!v.sponsorLeer || !PLAETZE.every(k => (v.sponsorLeer[k] === undefined && !ALTE_PLAETZE.includes(k)) || ganz(v.sponsorLeer[k], 0, 99))) return null;
  if (!Array.isArray(v.verlauf) || v.verlauf.length > VEREIN.verlaufMax || !v.verlauf.every(x => x && ganz(x.saison, 2000, 2200) && ganz(x.spieltag, 0, 99) && zahl(x.saldo, -1e10, 1e10))) return null;
  if (!ganz(v.sponsorNr, 0, 1e9) || !ganz(v.zaehler, 0, 1e6)) return null;
  if (![v.prestige, v.prestigeVor].every(x => x === undefined || zahl(x, 0, 100))) return null; // fehlt bei älteren Spielständen
  const heimOk = x => x && ['steh', 'sitz', 'wunschSteh', 'wunschSitz', 'kapSteh', 'kapSitz', 'shirts'].every(k => ganz(x[k], 0, 1e6)) && x.steh <= x.kapSteh && x.sitz <= x.kapSitz;
  if (!(v.heimspiele === undefined || (Array.isArray(v.heimspiele) && v.heimspiele.length <= VEREIN.heimspieleMax && v.heimspiele.every(heimOk)))) return null; // fehlt bei älteren Spielständen
  const kopie = x => x && { nr: x.nr, name: x.name, betrag: x.betrag, praemie: x.praemie, bis: x.bis, laune: x.laune ?? VEREIN.sponsorLaune.start, gekuerzt: x.gekuerzt ?? false, zuletzt: x.zuletzt ?? '' };
  return {
    stadion: Object.fromEntries(STADION.map(a => [a.id, st[a.id]])), plaetze: { steh: pl.steh, sitz: pl.sitz }, anhang,
    baustellen: bs.map(b => ({ id: b.id, rest: b.rest, kosten: b.kosten ?? 0, plus: b.plus ?? (['steh', 'tribuene'].includes(b.id) ? 50 : 0) })), investiert: alt ? 0 : v.investiert,
    preise: { steh: p.steh, sitz: p.sitz, shirt: p.shirt }, lager: alt ? bestellMenge(stufe) : Math.min(v.lager, lagerMax(stufe)), autoBestellen: v.autoBestellen, fans: v.fans,
    aktion: v.aktion, aktionZuletzt: Object.fromEntries(AKTIONEN.map(a => [a.id, v.aktionZuletzt[a.id]])),
    sponsoren: Object.fromEntries(PLAETZE.map(k => [k, alt || !v.sponsoren[k] ? null : kopie(v.sponsoren[k])])),
    sponsorAngebote: Object.fromEntries(PLAETZE.map(k => [k, alt ? [] : (v.sponsorAngebote[k] ?? []).map(a => ({ nr: a.nr, art: a.art, name: a.name, betrag: a.betrag, praemie: a.praemie, laufzeit: a.laufzeit, treu: a.treu ?? false, poker: a.poker ?? '', abzug: a.abzug ?? 0 }))])),
    sponsorLeer: Object.fromEntries(PLAETZE.map(k => [k, v.sponsorLeer[k] ?? 0])),
    personal: Object.fromEntries(PERSONAL.map(x => [x.id, v.personal[x.id]])), stab, verlauf: alt ? [] : v.verlauf.map(x => ({ saison: x.saison, spieltag: x.spieltag, saldo: x.saldo })),
    sponsorNr: v.sponsorNr, zaehler: v.zaehler,
    heimspiele: (alt ? [] : v.heimspiele ?? []).map(x => ({ steh: x.steh, sitz: x.sitz, wunschSteh: x.wunschSteh, wunschSitz: x.wunschSitz, kapSteh: x.kapSteh, kapSitz: x.kapSitz, shirts: x.shirts })),
    ...(v.prestige === undefined ? {} : { prestige: v.prestige, prestigeVor: v.prestigeVor ?? v.prestige })
  };
}

// Meilenstein 6: Ligen, Pokal und Karriere. Liefern saubere Kopien oder null.
// Neue Spielstände: acht Ligen mit allen Vereinen. Alte: drei Ligen mit je acht Vereinen bis zum nächsten Saisonwechsel.
function pruefeLigen(l, vids) {
  if (!Array.isArray(l) || !l.every(x => Array.isArray(x) && x.every(id => vids.includes(id)))) return null;
  const alle = l.flat(), soll = startLigen();
  if (new Set(alle).size !== alle.length) return null;
  const gross = l.length === LIGEN.length && alle.length === vids.length && l.every((x, i) => x.length === soll[i].length);
  const klein = l.length === ALTE_LIGEN && l.every(x => x.length === ALT_GROESSE) && alle.every(id => vereinsDaten(id).alt);
  return gross || klein ? l.map(x => [...x]) : null;
}
function pruefePokal(p, vids) {
  const runden = POKAL.runden.length, idOk = id => vids.includes(id);
  if (!p || !ganz(p.runde, 0, runden) || !Array.isArray(p.dabei) || p.dabei.length > POKAL.teilnehmer || !p.dabei.every(idOk) || new Set(p.dabei).size !== p.dabei.length) return null;
  if (!(p.sieger === '' || (idOk(p.sieger) && p.runde === runden))) return null;
  if (!Array.isArray(p.spiele) || p.spiele.length !== p.runde || !p.spiele.every(r => Array.isArray(r) && r.length <= POKAL.teilnehmer / 2 && r.every(x => x && idOk(x.heim) && idOk(x.gast) && ganz(x.th, 0, 99) && ganz(x.tg, 0, 99)
    && (x.elf === null || (Array.isArray(x.elf) && x.elf.length === 2 && x.elf.every(e => ganz(e, 0, 99)))) && (x.nv === undefined || typeof x.nv === 'boolean')))) return null;
  return { runde: p.runde, dabei: [...p.dabei], spiele: p.spiele.map(r => r.map(x => ({ heim: x.heim, gast: x.gast, th: x.th, tg: x.tg, elf: x.elf && [x.elf[0], x.elf[1]], nv: x.nv ?? false }))), sieger: p.sieger };
}
function pruefeKarriere(k, vids) {
  if (!k || !ganz(k.vertrauen, 0, 100) || !ganz(k.ruf, 0, 100) || typeof k.entlassen !== 'boolean' || !textOk(k.grund, 200) || typeof k.gewarnt !== 'boolean') return null;
  if (!Array.isArray(k.angebote) || k.angebote.length > 5 || !k.angebote.every(id => vids.includes(id))) return null;
  if (!Array.isArray(k.stationen) || !k.stationen.length || k.stationen.length > 20 || !k.stationen.every(x => x && vids.includes(x.verein) && ganz(x.von, 2000, 2200) && (x.bis === 0 || ganz(x.bis, 2000, 2200)))) return null;
  if (k.entlassen && !k.angebote.length) return null;
  if (!(k.anfragen === undefined || ganz(k.anfragen, 0, 2))) return null; // zwischen Saisonende und neuer Saison
  // Vorstand (vorstand.js): vereinbartes Ziel, offener Wunsch, gestellte Anträge. Fehlen bei älteren Spielständen.
  const zw = k.zielwahl, w = k.wunsch, a = k.antraege;
  if (!(zw == null || (zw && ganz(zw.saison, 2000, 2200) && Object.hasOwn(VORSTAND.ziele, zw.art)))) return null;
  if (!(w == null || (w && WUNSCH_ARTEN.includes(w.art) && ganz(w.seit, 0, SPIELTAGE_MAX) && ganz(w.bis, 0, SPIELTAGE_MAX) && ganz(w.ziel, 0, 1e10) && ganz(w.zaehler, 0, 1000)))) return null;
  if (!(a == null || (a && ganz(a.saison, 2000, 2200) && typeof a.stadion === 'boolean' && typeof a.zuschuss === 'boolean'))) return null;
  return {
    vertrauen: k.vertrauen, ruf: k.ruf, entlassen: k.entlassen, grund: k.grund, angebote: [...k.angebote], stationen: k.stationen.map(x => ({ verein: x.verein, von: x.von, bis: x.bis })), gewarnt: k.gewarnt, ...(k.anfragen !== undefined ? { anfragen: k.anfragen } : {}),
    zielwahl: zw ? { saison: zw.saison, art: zw.art } : null, wunsch: w ? { art: w.art, seit: w.seit, bis: w.bis, ziel: w.ziel, zaehler: w.zaehler } : null, antraege: a ? { saison: a.saison, stadion: a.stadion, zuschuss: a.zuschuss } : null,
    ...(ganz(k.entlassungen, 1, 200) ? { entlassungen: k.entlassungen } : {}) // für den Ehrentitel auf der Urkunde
  };
}

const filmOk = f => {
  const sp = f && EREIGNISSE.find(e => e.id === f.krise)?.wahl.find(w => w.spiel)?.spiel, werte = l => Array.isArray(l) && l.length === 3 && zahl(l[0], -1e11, 1e11) && zahl(l[1], 0, 100) && zahl(l[2], 0, 100);
  return !!sp && AUSGAENGE.includes(f.art) && ganz(f.anteil, 0, 100) && Array.isArray(f.zahlen) && f.zahlen.length === sp.zahlen.length && f.zahlen.every(n => ganz(n, 0, 99)) && werte(f.vor) && werte(f.nach);
};
function pruefeMedien(m, vids) {
  if (!m || !zahl(m.moral, 0.8, 1.25)) return null;
  const e = m.ereignis;
  if (!(e === null || (e && ganz(e.nr, 1, 1e9) && EREIGNISSE.some(x => x.id === e.id) && ganz(e.spieler, 0, 1e6) && (e.wer === undefined || textOk(e.wer, 82)) && (e.variante === undefined || EREIGNISSE.find(x => x.id === e.id).varianten?.some(v => v.id === e.variante))))) return null;
  if (!Array.isArray(m.gesehen) || m.gesehen.length > EREIGNISSE.length || !m.gesehen.every(id => EREIGNISSE.some(x => x.id === id))) return null;
  if (!Array.isArray(m.zeitung) || m.zeitung.length > MEDIEN.zeitungMax || !m.zeitung.every(z => z && ganz(z.saison, 2000, 2200) && ganz(z.spieltag, 0, SPIELTAGE_MAX) && textOk(z.titel, 200) && (z.kopf === undefined || (ganz(z.kopf, 0, KOEPFE - 1) && textOk(z.wer, 82))) && (z.thema === undefined || (typeof z.thema === 'string' && /^[a-z_]{1,40}$/i.test(z.thema))) && (z.club === undefined || !!vereinsDaten(z.club)))) return null;
  if (!(m.fuehrer === undefined || vids.includes(m.fuehrer))) return null;
  const presseZuletzt = ganz(m.presseZuletzt, -99, SPIELTAGE_MAX) ? m.presseZuletzt : -99, presseFrage = textOk(m.presseFrage, 300) ? m.presseFrage : ''; // fehlen bei älteren Spielständen
  const sonder = id => EREIGNISSE.some(x => x.id === id && x.sonder);
  // Briefe mit Fortsetzung (fehlen bei älteren Spielständen)
  const folge = id => EREIGNISSE.some(x => x.id === id && x.fortsetzung), fadenOk = f => f && folge(f.brief) && ganz(f.rest, -MEDIEN.geschichteWarten, 60) && ganz(f.spieler, 0, 1e6) && textOk(f.wer, 82) && textOk(f.rueck, 200) && (f.wenn === undefined ? f.sonst === undefined : ['sieg', 'gerettet'].includes(f.wenn) && folge(f.sonst));
  const faeden = Array.isArray(m.faeden) && m.faeden.length <= MEDIEN.geschichtenMax && m.faeden.every(fadenOk) ? m.faeden.map(f => ({ brief: f.brief, ...(f.wenn ? { wenn: f.wenn, sonst: f.sonst } : {}), rest: f.rest, spieler: f.spieler, wer: f.wer, rueck: f.rueck })) : undefined;
  const erzaehlt = m.erzaehlt && typeof m.erzaehlt === 'object' ? Object.fromEntries(Object.entries(m.erzaehlt).filter(([id, s]) => folge(id) && ganz(s, 2000, 2200))) : undefined;
  const zuletzt = m.zuletzt && typeof m.zuletzt === 'object' ? Object.fromEntries(Object.entries(m.zuletzt).filter(([id, s]) => EREIGNISSE.some(x => x.id === id) && ganz(s, 2000, 2200))) : undefined;
  const krisenNr = m.krisenNr && typeof m.krisenNr === 'object' ? Object.fromEntries(Object.entries(m.krisenNr).filter(([id, n]) => ganz(n, 0, EREIGNISSE.find(x => x.id === id)?.varianten?.length ?? -1))) : undefined;
  const warte = Array.isArray(m.warte) && m.warte.length <= 20 && m.warte.every(sonder) ? [...m.warte] : [];
  return {
    ereignis: e && { nr: e.nr, id: e.id, spieler: e.spieler, ...(e.wer === undefined ? {} : { wer: e.wer }), ...(e.variante === undefined ? {} : { variante: e.variante }) }, // die alte Pressefrage mit drei Antworten (bis Dezember 2026) fällt weg
    moral: m.moral, gesehen: [...m.gesehen], zeitung: m.zeitung.map(z => ({ saison: z.saison, spieltag: z.spieltag, titel: z.titel, ...(z.kopf === undefined ? {} : { kopf: z.kopf, wer: z.wer }), ...(z.thema === undefined ? {} : { thema: z.thema }), ...(z.club === undefined ? {} : { club: z.club }) })),
    presseZuletzt, presseFrage, warte, ...(zuletzt ? { zuletzt } : {}), ...(krisenNr ? { krisenNr } : {}), ...(faeden ? { faeden } : {}), ...(erzaehlt ? { erzaehlt } : {}), ...(m.fuehrer !== undefined ? { fuehrer: m.fuehrer } : {})
  };
}

// Spielstände bis Meilenstein 5 kannten nur die Kreisliga mit 8 Vereinen. Die 16 neuen Vereine werden
// mit festem Zufall erzeugt; ihre schon gespielten Spieltage werden nachgeholt, damit alle Tabellen gleich weit sind.
const ALT_PLUS = [0, 1, 1.9]; // so viel stärker waren die oberen Ligen vor der Umrechnung (welt.js)
function ergaenzeLigen(s) {
  if (s.ligen !== undefined) return;
  if (!s.vereine || typeof s.vereine !== 'object' || !ganz(s.spieltag, 0, 2 * (ALT_GROESSE - 1)) || !Array.isArray(s.ergebnisse) || s.ergebnisse.length !== s.spieltag || !ganz(s.naechsteId, 1, 1e6)) return;
  const ligen = startLigen().slice(0, ALTE_LIGEN).map(l => l.filter(id => vereinsDaten(id).alt)), alt = new Set(Object.keys(s.vereine));
  if (alt.size !== ALT_GROESSE || !ligen[0].every(id => alt.has(id)) || !s.ergebnisse.every(Array.isArray)) return;
  const r = zufall(((s.seed >>> 0) ^ 0x1a6e) >>> 0), vergeben = alleNamen(s);
  let id = Math.max(s.naechsteId, ...Object.values(s.vereine).flatMap(v => (Array.isArray(v.kader) ? v.kader.map(x => x.id) : [])));
  const naechsteId = () => ++id;
  for (const vd of VEREINE.filter(v => v.alt)) {
    if (alt.has(vd.id)) continue;
    const v = { id: vd.id, kader: erzeugeKader(r, { ...vd, staerke: vd.staerke + ALT_PLUS[vd.stufe] }, s.saison, vergeben, naechsteId), formation: vd.formation, taktik: 'aus', aufstellung: [] };
    besteElf(v); s.vereine[vd.id] = v;
    s.tabelle[vd.id] = { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pkt: 0 };
  }
  s.naechsteId = id; s.ligen = ligen;
  for (let tag = 0; tag < s.spieltag; tag++) for (const st of [1, 2]) for (const [h, g] of spielplan(ligen[st])[tag]) {
    const e = testSpiel(s, h, g, r);
    eintragen(s.tabelle, { heim: h, gast: g, th: e.th, tg: e.tg });
    s.ergebnisse[tag].push({ heim: h, gast: g, th: e.th, tg: e.tg });
  }
}

export function pruefeStand(s) {
  try {
    const vids = VEREINE.map(v => v.id), n = LIGA_MAX;
    if (!s || s.version !== STAND_VERSION || !vids.includes(s.eigen)) return null;
    if (!ganz(s.seed, 0, 2 ** 32) || !ganz(s.zufall, 0, 2 ** 32 - 1) || !ganz(s.saison, 2000, 2200) || !ganz(s.spieltag, 0, SPIELTAGE_MAX)) return null;
    const alt = s.ligen === undefined; // Spielstand aus Meilenstein 5 oder älter
    ergaenzeLigen(s);
    const ligen = pruefeLigen(s.ligen, vids);
    if (!ligen || !ligen.some(l => l.includes(s.eigen))) return null;
    s.ligen = ligen;
    const gross = grosseWelt(s), alleIds = ligen.flat(), altesModell = s.modell === undefined;
    if (!altesModell && s.modell !== MODELL) return null;
    const plan = spielplan(ligen.find(l => l.includes(s.eigen)));
    if (s.spieltag > plan.length) return null;
    // Volle Kader gibt es nur für die Ligen rund um die eigene, alle anderen Vereine haben nur eine Stärke
    const nah = gross ? aktiveStufen(s) : ligen.map((_, i) => i), kaderIds = nah.flatMap(i => ligen[i]), fernIds = alleIds.filter(id => !kaderIds.includes(id));
    if (gross ? !s.fern || Object.keys(s.fern).length !== fernIds.length || !fernIds.every(id => zahl(s.fern[id], 1, 20)) : s.fern !== undefined && Object.keys(s.fern).length) return null;
    if (!zahl(s.kasse, -1e10, 1e10) || !ganz(s.ziel, 1, n) || !ganz(s.naechsteId, 1, 1e6) || !ganz(s.postNr, 0, 1e9)) return null;
    const spielerIds = new Set();
    for (const id of kaderIds) {
      const v = s.vereine?.[id];
      if (!v || v.id !== id || !FORMATIONEN[v.formation] || !TAKTIKEN.some(x => x.id === v.taktik)) return null;
      if (!Array.isArray(v.kader) || v.kader.length < 11 || v.kader.length > 40 || !v.kader.every(sp => pruefeSpieler(sp, spielerIds))) return null;
      if (!Array.isArray(v.aufstellung) || v.aufstellung.length !== 11 || !v.aufstellung.every(x => x === null || v.kader.some(sp => sp.id === x))) return null;
      if (v.kapitaen !== undefined && !v.kader.some(sp => sp.id === v.kapitaen)) delete v.kapitaen; // Kapitän hat den Verein verlassen
    }
    for (const id of alleIds) {
      const t = s.tabelle?.[id], tage = 2 * (ligen.find(l => l.includes(id)).length - 1);
      if (!t || !['sp', 's', 'u', 'n', 'tf', 'tg', 'pkt'].every(k => ganz(t[k], 0, 999)) || (t.sp !== Math.min(s.spieltag, tage) && !(s.spieltag === plan.length && t.sp === tage))) return null;
    }
    if (Object.keys(s.vereine).length !== kaderIds.length || Object.keys(s.tabelle).length !== alleIds.length) return null;
    if (!Array.isArray(s.post) || s.post.length > WERTE.postMax || !s.post.every(p => p && ganz(p.nr, 1, 1e9) && textOk(p.von, 40) && textOk(p.titel, 200) && textOk(p.text, 1000) && typeof p.gelesen === 'boolean')) return null;
    for (const p of s.post) if (p.film !== undefined && !filmOk(p.film)) delete p.film; // Ergebnis eines Mini-Games, nur Anzeige
    for (const p of s.post) if (p.laune !== undefined && !['gut', 'mittel', 'schlecht'].includes(p.laune)) delete p.laune; // Gesicht des Vorstands, nur Anzeige
    for (const p of s.post) if (p.rueck !== undefined && !textOk(p.rueck, 200)) delete p.rueck; // Rückblick einer Fortsetzung, nur Anzeige
    for (const p of s.post) { // Wochenberichte: Teile prüfen, bei älteren Spielständen Spielberichte und Trainingsmeldungen erkennen
      if (p.teile !== undefined && !(Array.isArray(p.teile) && p.teile.length <= 12 && p.teile.every(t => t && ['ausfall', 'training', 'verein'].includes(t.art) && textOk(t.titel, 200) && textOk(t.text, 1000)))) delete p.teile;
      if (p.bericht !== undefined) { if (p.bericht !== true) delete p.bericht; } else if (p.von === 'Co-Trainer' && /^(\d+\. Spieltag|Training|Pokal): |^Ausfälle für den /.test(p.titel)) { p.bericht = true; p.gelesen = true; }
    }
    for (const p of s.post) if (p.kopf !== undefined && !ganz(p.kopf, 0, KOEPFE - 1)) delete p.kopf; // Porträt eines Talents, nur Anzeige
    if (!Array.isArray(s.buchungen) || s.buchungen.length > BUCHUNGEN_MAX || !s.buchungen.every(b => b && textOk(b.art, 20) && zahl(b.betrag, -1e10, 1e10) && ganz(b.saison, 2000, 2200))) return null;
    if (!Array.isArray(s.ergebnisse) || s.ergebnisse.length !== s.spieltag) return null;
    if (!s.ergebnisse.every((tag, k) => Array.isArray(tag) && tag.length <= nah.reduce((a, i) => a + (spielplan(ligen[i])[k]?.length ?? 0), 0) && tag.every(e => e && vids.includes(e.heim) && vids.includes(e.gast) && ganz(e.th, 0, 99) && ganz(e.tg, 0, 99)))) return null;
    const markt = s.markt === undefined ? leererMarkt() : pruefeMarkt(s.markt, s, spielerIds); // Spielstände aus Meilenstein 2 bekommen einen leeren Markt
    if (!markt) return null;
    const verein = s.verein === undefined ? undefined : pruefeVerein(s.verein, s, altesModell); // fehlt bei Spielständen aus Meilenstein 3
    if (verein === null) return null;
    if (s.lauf !== undefined && !pruefeLauf(s.lauf, s)) delete s.lauf;
    const abschluss = pruefeAbschluss(s.abschluss, vids, n);
    // Meilenstein 5 (fehlt bei älteren Spielständen und wird dann neu angelegt)
    const training = s.training === undefined ? neuesTraining() : pruefeTraining(s.training);
    const jugend = s.jugend === undefined ? undefined : pruefeJugend(s.jugend, spielerIds);
    const statistik = s.statistik === undefined ? {} : idZuWerten(s.statistik, 4000, w => Array.isArray(w) && w.length === 2 && ganz(w[0], 0, 99) && ganz(w[1], 0, 999)) ? Object.fromEntries(Object.entries(s.statistik).map(([id, w]) => [id, [w[0], w[1]]])) : null;
    const chronik = s.chronik === undefined ? [] : pruefeChronik(s.chronik, vids, n);
    const saisonstart = s.saisonstart === undefined ? undefined : idZuWerten(s.saisonstart, 60, w => zahl(w, 0, 20)) ? { ...s.saisonstart } : null;
    if (!training || jugend === null || !statistik || !chronik || saisonstart === null) return null;
    const pokal = s.pokal === undefined ? null : pruefePokal(s.pokal, vids), karriere = s.karriere === undefined ? null : pruefeKarriere(s.karriere, vids);
    if ((s.pokal !== undefined && !pokal) || (s.karriere !== undefined && !karriere)) return null;
    const medien = s.medien === undefined ? neueMedien() : pruefeMedien(s.medien, vids); // Meilenstein 7
    if (!medien) return null;
    const rek = s.rekorde === undefined ? undefined : pruefeRekorde(s.rekorde); // Rekorde und Erfolge (fehlen bei älteren Spielständen)
    if (rek === null) return null;
    const hoechste = Math.max(0, ...spielerIds);
    // Spielplan wird nie aus der Datei übernommen, sondern neu berechnet
    const stand = { ...s, markt, naechsteId: Math.max(s.naechsteId, hoechste), plan, warnungKasse: ganz(s.warnungKasse, -99, 99) ? s.warnungKasse : -99, abschluss, training, statistik, chronik, medien };
    if (s.gesagt !== undefined) stand.gesagt = pruefeGesagt(s.gesagt); // schon gehörte Tickersätze
    if (!abschluss) delete stand.abschluss;
    const tor = pruefeSaisontor(s.saisontor, vids); if (tor) stand.saisontor = tor; else delete stand.saisontor;
    if (!(Array.isArray(s.reden) && s.reden.length <= REDE.gemerkt && s.reden.every(satzOk))) delete stand.reden; // zuletzt gehörte Sätze in der Kabine
    if (!(Array.isArray(s.lagen) && s.lagen.length <= HALBZEIT.lagenGemerkt && s.lagen.every(lageOk))) delete stand.lagen; // letzte Berichte des Co-Trainers
    if (!(Array.isArray(s.letzteFortschritte) && s.letzteFortschritte.length <= 40 && s.letzteFortschritte.every(x => Array.isArray(x) && x.length === 2 && ganz(x[0], 1, 1e6) && WERTE_LISTE.includes(x[1])))) delete stand.letzteFortschritte;
    if (verein) stand.verein = verein; else { delete stand.verein; neuerVerein(stand); }
    if (jugend) stand.jugend = jugend; else { stand.jugend = leereJugend(stand.saison); neuerJahrgang(stand, zufall((stand.seed ^ 0x7a9e) >>> 0)); }
    koepfeErgaenzen(stand);
    heimatErgaenzen(stand);
    prestigeErgaenzen(stand);
    if (saisonstart) stand.saisonstart = saisonstart; else merkeSaisonstart(stand);
    if (karriere) stand.karriere = karriere; else neueKarriere(stand);
    if (rek) stand.rekorde = rek; else { delete stand.rekorde; neueRekorde(stand); }
    if (pokal) stand.pokal = pokal;
    else { // ältere Spielstände: neuer Pokal, verpasste Runden werden nachgeholt
      neuerPokal(stand);
      if (alt) for (const tag of pokalTage(stand)) if (tag <= stand.spieltag) pokalRunde(stand);
    }
    const derby = pruefeDerby(s.derby, vids); // Rivale (fehlt bei älteren Spielständen)
    if (derby) stand.derby = derby; else delete stand.derby;
    if (!derby || derby.eigen === stand.eigen && !ligaIds(stand).includes(derby.rival)) derbyPruefen(stand);
    // Feiern, Fotos, Spielende und der eigene Trainer (fehlen bei älteren Spielständen)
    for (const [k, w] of [['feiern', pruefeFeiern(s.feiern)], ['album', pruefeAlbum(s.album)], ['vollendet', pruefeVollendet(s.vollendet, stand)], ['trainer', pruefeTrainer(s.trainer)]]) if (w) stand[k] = w; else delete stand[k];
    if (umrechnen(stand)) schreibePost(stand, 'neueBetraege', {});
    return stand;
  } catch { return null; }
}
