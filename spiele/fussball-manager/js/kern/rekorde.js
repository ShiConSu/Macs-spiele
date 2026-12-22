// Rekorde, Erfolge und Spielerakte. Gezählt wird ohne Würfeln. Einzige Wirkung aufs Spiel sind die Belohnungen
// der Erfolge (Geld, Fans, Ruf, Vorstand, dazu manchmal ein Sonderereignis, siehe daten/erfolge.js).
// Ein Regeltest vergleicht ganze Saisons mit und ohne Buchführung, dabei sind die Belohnungen aus (BELOHNUNG.an).
import { ERFOLGE, ERFOLG_WERTE as W, REKORDE } from '../daten/erfolge.js';
import { VEREINE, LIGEN } from '../daten/inhalte.js';
import { vereinsDaten, stufeVon, platz, schreibePost, euro } from './liga.js';
import { karriere } from './karriere.js';
import { staerke } from './spieler.js';
import { belohne } from './medien.js';
import { betragNach } from './geld.js';

export const AKTE_MAX = 20;       // so viele Saisons merkt sich die Spielerakte
export const AKTE_FREMD = 5;      // bei Spielern anderer Vereine (hält den Spielstand klein)
export const BESTENLISTE_MAX = 300; // so viele Spieler merkt sich die Bestenliste
const kurzName = s => `${s.vorname[0]}. ${s.name}`;
const wo = wett => (wett === 'Pokal' ? ' (Pokal)' : '');
const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const zahl = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const textOk = (x, max) => typeof x === 'string' && x.length <= max;
const vids = () => VEREIN_IDS;
const VEREIN_IDS = VEREINE.map(v => v.id);
// Nur für den Regeltest „Buchführung verändert nichts“: Mit an = false wird nichts gezählt.
export const BUCHFUEHRUNG = { an: true };
// Belohnungen der Erfolge (nur für Regeltests abschaltbar).
export const BELOHNUNG = { an: true };

// ---------- Grundgerüst ----------
// liste: Rekord je Schlüssel aus REKORDE ({ wert, info, saison, verein } oder null)
// bilanz: alle Pflichtspiele als Trainer (Liga und Pokal), serie: laufende Serien beim aktuellen Verein
// spieler: Bestenliste aller Spieler, die für dich gespielt haben: Id → [Name, Verein, Einsätze, Tore] (nur Liga)
// erfolge: Id → Saison, in der der Erfolg kam
export function neueRekorde(stand) {
  const r = {
    liste: Object.fromEntries(REKORDE.map(([k]) => [k, null])),
    bilanz: { sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0 },
    serie: { verein: stand.eigen, s: 0, ug: 0 },
    spieler: {}, erfolge: {}
  };
  // Ältere Spielstände: was die Chronik schon weiß, wird nachgetragen (ohne Post)
  for (const c of stand.chronik ?? []) {
    if (!r.liste.punkte || c.pkt > r.liste.punkte.wert) r.liste.punkte = { wert: c.pkt, info: `${c.pkt} Punkte, Platz ${c.platz}`, saison: c.saison, verein: c.verein };
    if (c.platz === 1) r.erfolge.meister ??= c.saison;
    if (c.bewegung === 'auf') r.erfolge.aufstieg ??= c.saison;
    if (c.pokal) r.erfolge.pokalsieg ??= c.saison;
  }
  return (stand.rekorde = r);
}
export const rekorde = stand => stand.rekorde ?? neueRekorde(stand);

function setze(stand, key, wert, info) {
  const r = rekorde(stand), alt = r.liste[key];
  if (alt && alt.wert >= wert) return false; // bei Gleichstand bleibt der ältere Rekord
  r.liste[key] = { wert, info, saison: stand.saison, verein: stand.eigen };
  return true;
}

function erfolg(stand, id) {
  const r = rekorde(stand);
  if (r.erfolge[id] !== undefined) return false;
  const e = ERFOLGE.find(x => x.id === id);
  r.erfolge[id] = stand.saison;
  const lohn = BELOHNUNG.an ? belohne(stand, e.belohnung, e.ereignis) : 'Ruhm und Ehre';
  schreibePost(stand, 'erfolg', { name: e.name, text: e.text, lohn });
  return true;
}

// ---------- Ein Pflichtspiel des eigenen Vereins ----------
// ich/du: Tore nach 90 Minuten. wett: 'Liga' oder 'Pokal'. zuschauer nur bei Heimspielen.
export function rekordeSpiel(stand, { gegner, ich, du, wett, zuschauer = 0 }) {
  if (!BUCHFUEHRUNG.an) return;
  const r = rekorde(stand), b = r.bilanz, gname = vereinsDaten(gegner).name;
  if (r.serie.verein !== stand.eigen) r.serie = { verein: stand.eigen, s: 0, ug: 0 };
  b.sp++; b.tf += ich; b.tg += du;
  if (ich > du) { b.s++; r.serie.s++; r.serie.ug++; } else if (ich === du) { b.u++; r.serie.s = 0; r.serie.ug++; } else { b.n++; r.serie.s = 0; r.serie.ug = 0; }
  if (ich > du) setze(stand, 'sieg', (ich - du) * 100 + ich, `${ich}:${du} gegen ${gname}${wo(wett)}`);
  if (du > ich) setze(stand, 'niederlage', (du - ich) * 100 + du, `${ich}:${du} gegen ${gname}${wo(wett)}`);
  if (r.serie.s >= 2) setze(stand, 'siegserie', r.serie.s, `${r.serie.s} Siege in Folge`);
  if (r.serie.ug >= 2) setze(stand, 'ungeschlagen', r.serie.ug, `${r.serie.ug} Spiele ohne Niederlage`);
  if (zuschauer > 0) setze(stand, 'zuschauer', zuschauer, `${zuschauer.toLocaleString('de-DE')} gegen ${gname}`);
  if (ich > du) erfolg(stand, 'erster_sieg');
  if (du === 0) erfolg(stand, 'zu_null');
  if (ich - du >= W.schuetzenfest) erfolg(stand, 'schuetzenfest');
  if (r.serie.s >= W.serie) erfolg(stand, 'serie');
  if (r.serie.ug >= W.bollwerk) erfolg(stand, 'bollwerk');
  if (zuschauer >= W.zuschauer) erfolg(stand, 'volles_haus');
  if (b.sp >= W.hundert) erfolg(stand, 'hundert');
}

// Nach einem Ligaspieltag (stand.spieltag ist schon weitergezählt, die Tabelle aktuell).
// sp: das eigene Spiel aus dem Spieltag, mit Einsätzen und Torschützen.
export function rekordeSpieltag(stand, sp, zuschauer) {
  if (!BUCHFUEHRUNG.an) return;
  const i = sp.heim === stand.eigen ? 0 : 1, r = rekorde(stand);
  rekordeSpiel(stand, { gegner: i ? sp.heim : sp.gast, ich: sp.tore[i], du: sp.tore[1 - i], wett: 'Liga', zuschauer: i === 0 ? zuschauer : 0 });
  // Bestenliste: Einsätze und Tore für den eigenen Verein
  const kader = stand.vereine[stand.eigen].kader, seite = sp.seiten[i];
  const zeile = s => (r.spieler[s.id] ??= [kurzName(s), stand.eigen, 0, 0]);
  for (const [id, e] of Object.entries(seite.einsatz)) {
    const s = kader.find(x => x.id === Number(id));
    if (s && e[1] > e[0]) { const z = zeile(s); z[0] = kurzName(s); z[1] = stand.eigen; z[2]++; }
  }
  for (const t of sp.tore_liste) {
    const s = t.seite === i && t.id ? kader.find(x => x.id === t.id) : null;
    if (s) zeile(s)[3]++;
  }
  kuerzeBestenliste(stand);
  if (stand.spieltag === stand.plan.length / 2 && platz(stand) === 1) erfolg(stand, 'herbstmeister');
  if (kader.some(s => (stand.statistik?.[s.id]?.[1] ?? 0) >= W.torjaeger)) erfolg(stand, 'torjaeger');
  staendig(stand);
}

// Pokalspiel des eigenen Vereins (aus pokalRunde). weiter: ob der eigene Verein die Runde überstanden hat.
export function rekordePokal(stand, meins, weiter) {
  if (!BUCHFUEHRUNG.an) return;
  const i = meins.heim === stand.eigen ? 0 : 1, gegner = i ? meins.heim : meins.gast;
  const ich = i ? meins.tg : meins.th, du = i ? meins.th : meins.tg;
  rekordeSpiel(stand, { gegner, ich, du, wett: 'Pokal' });
  if (weiter && stufeVon(stand, gegner) > stufeVon(stand)) erfolg(stand, 'pokalschreck');
  if (weiter && stand.pokal?.sieger === stand.eigen) erfolg(stand, 'pokalsieg');
}

// Am Saisonende (aus saisonAbschluss, nach der Chronik).
export function rekordeSaison(stand) {
  if (!BUCHFUEHRUNG.an) return;
  const a = stand.abschluss, t = stand.tabelle[stand.eigen], liga = LIGEN[a.liga]?.kurz ?? '';
  setze(stand, 'punkte', t.pkt, `${t.pkt} Punkte, Platz ${a.platz} (${liga})`);
  setze(stand, 'tore', t.tf, `${t.tf} Tore in ${t.sp} Spielen (${liga})`);
  const kader = stand.vereine[stand.eigen].kader, tore = s => stand.statistik?.[s.id]?.[1] ?? 0;
  const best = [...kader].sort((x, y) => tore(y) - tore(x) || x.id - y.id)[0];
  if (best && tore(best) > 0) setze(stand, 'torjaeger', tore(best), `${kurzName(best)}: ${tore(best)} Tore`);
  if (a.platz === 1) erfolg(stand, 'meister');
  if (a.bewegung === 'auf') erfolg(stand, 'aufstieg');
  if (a.bewegung === 'auf' && a.liga + 1 === LIGEN.length - 1) erfolg(stand, 'ganz_oben');
  if (a.pokal) erfolg(stand, 'pokalsieg');
  const station = karriere(stand).stationen.at(-1);
  if (station && station.verein === stand.eigen && stand.saison - station.von + 1 >= W.treue) erfolg(stand, 'treue');
  if ((stand.chronik ?? []).length >= W.urgestein) erfolg(stand, 'urgestein');
  staendig(stand);
}

// Erfolge, die man jederzeit erreichen kann (Kasse, Liga, Vereinswechsel)
function staendig(stand) {
  if (stand.kasse >= betragNach(stufeVon(stand), W.kasse)) erfolg(stand, 'schatzmeister');
  if (stufeVon(stand) === LIGEN.length - 1) erfolg(stand, 'ganz_oben');
  if (karriere(stand).stationen.length >= 2) erfolg(stand, 'neuanfang');
}

// Transfer mit Beteiligung des eigenen Vereins (aus transfer.js). von/nach: Vereins-Id oder '' (vereinslos).
export function rekordeTransfer(stand, s, von, nach, betrag) {
  if (!BUCHFUEHRUNG.an) return;
  if (!(betrag > 0)) return;
  const name = kurzName(s), verein = id => (id ? vereinsDaten(id).kurz : 'vereinslos');
  if (nach === stand.eigen) setze(stand, 'kauf', betrag, `${euro(betrag)}: ${name} (${verein(von)})`);
  if (von === stand.eigen) setze(stand, 'verkauf', betrag, `${euro(betrag)}: ${name} (${verein(nach)})`);
}

function kuerzeBestenliste(stand) {
  const r = rekorde(stand), ids = Object.keys(r.spieler);
  if (ids.length <= BESTENLISTE_MAX) return;
  const imKader = new Set(stand.vereine[stand.eigen].kader.map(s => String(s.id)));
  const wert = id => r.spieler[id][3] * 3 + r.spieler[id][2];
  const weg = ids.filter(id => !imKader.has(id)).sort((a, b) => wert(a) - wert(b)).slice(0, ids.length - BESTENLISTE_MAX);
  for (const id of weg) delete r.spieler[id];
}

// Bestenliste sortiert: art 'tore' oder 'spiele'
export function bestenliste(stand, art = 'tore', n = 5) {
  const haupt = art === 'tore' ? 'tore' : 'spiele', neben = art === 'tore' ? 'spiele' : 'tore';
  return Object.entries(rekorde(stand).spieler).map(([id, z]) => ({ id: Number(id), name: z[0], verein: z[1], spiele: z[2], tore: z[3] }))
    .filter(z => z[haupt] > 0).sort((a, b) => b[haupt] - a[haupt] || b[neben] - a[neben] || a.id - b.id).slice(0, n);
}

// Trainerbilanz mit Titeln aus der Chronik
export function trainerBilanz(stand) {
  const c = stand.chronik ?? [], k = karriere(stand);
  return {
    ...rekorde(stand).bilanz,
    saisons: c.length, meister: c.filter(x => x.platz === 1).length, aufstiege: c.filter(x => x.bewegung === 'auf').length,
    pokale: c.filter(x => x.pokal).length, vereine: new Set(k.stationen.map(x => x.verein)).size
  };
}
export const erfolgeAnzahl = stand => ERFOLGE.filter(e => rekorde(stand).erfolge[e.id] !== undefined).length;

// ---------- Spielerakte ----------
// s.akte: eine Zeile je abgeschlossener Saison [Saison, Verein (leer = vereinslos), Einsätze, Tore, Stärke × 10 am Saisonende]
// Wird zu Beginn von naechsteSaison geschrieben, bevor die Spieler altern und Verträge auslaufen.
export function akteSchreiben(stand) {
  if (!BUCHFUEHRUNG.an) return;
  for (const v of Object.values(stand.vereine)) for (const s of v.kader) {
    const st = stand.statistik?.[s.id] ?? [0, 0];
    const a = (s.akte ??= []).filter(z => z[0] !== stand.saison);
    a.push([stand.saison, v.id, st[0], st[1], Math.round(staerke(s) * 10)]);
    const max = v.id === stand.eigen ? AKTE_MAX : AKTE_FREMD;
    if (a.length > max) a.splice(0, a.length - max);
    s.akte = a;
  }
}

// Zeilen für die Anzeige, neueste zuerst. Die laufende Saison steht oben (laeuft: true).
export function akteZeilen(stand, s, vereinId) {
  const st = stand.statistik?.[s.id] ?? [0, 0];
  const jetzt = { saison: stand.saison, verein: vereinId ?? '', spiele: st[0], tore: st[1], staerke: staerke(s), laeuft: true };
  const alt = (s.akte ?? []).filter(z => z[0] !== stand.saison).map(z => ({ saison: z[0], verein: z[1], spiele: z[2], tore: z[3], staerke: z[4] / 10, laeuft: false }));
  return [jetzt, ...alt.reverse()];
}

// ---------- Prüfung beim Laden (von speicher.js genutzt) ----------
export function pruefeAkte(a) {
  if (a === undefined) return true;
  const ids = vids();
  return Array.isArray(a) && a.length <= AKTE_MAX && a.every(z => Array.isArray(z) && z.length === 5 && ganz(z[0], 2000, 2200)
    && (z[1] === '' || ids.includes(z[1])) && ganz(z[2], 0, 99) && ganz(z[3], 0, 999) && ganz(z[4], 0, 200));
}
export function pruefeRekorde(r) {
  if (!r || typeof r !== 'object') return null;
  const ids = vids(), eintrag = x => x === null || (x && zahl(x.wert, 0, 1e10) && textOk(x.info, 120) && ganz(x.saison, 2000, 2200) && ids.includes(x.verein));
  if (!r.liste || !REKORDE.every(([k]) => eintrag(r.liste[k]))) return null;
  const b = r.bilanz;
  if (!b || !['sp', 's', 'u', 'n', 'tf', 'tg'].every(k => ganz(b[k], 0, 1e6)) || b.s + b.u + b.n !== b.sp) return null;
  if (!r.serie || !ids.includes(r.serie.verein) || !ganz(r.serie.s, 0, 1e4) || !ganz(r.serie.ug, 0, 1e4)) return null;
  const sp = r.spieler;
  if (!sp || typeof sp !== 'object' || Array.isArray(sp) || Object.keys(sp).length > BESTENLISTE_MAX + 60) return null;
  if (!Object.entries(sp).every(([id, z]) => ganz(Number(id), 1, 1e6) && Array.isArray(z) && z.length === 4 && textOk(z[0], 60) && ids.includes(z[1]) && ganz(z[2], 0, 1e5) && ganz(z[3], 0, 1e5))) return null;
  const er = r.erfolge;
  if (!er || typeof er !== 'object' || Array.isArray(er) || !Object.entries(er).every(([id, s]) => ERFOLGE.some(e => e.id === id) && ganz(s, 2000, 2200))) return null;
  return {
    liste: Object.fromEntries(REKORDE.map(([k]) => [k, r.liste[k] && { wert: r.liste[k].wert, info: r.liste[k].info, saison: r.liste[k].saison, verein: r.liste[k].verein }])),
    bilanz: { sp: b.sp, s: b.s, u: b.u, n: b.n, tf: b.tf, tg: b.tg }, serie: { verein: r.serie.verein, s: r.serie.s, ug: r.serie.ug },
    spieler: Object.fromEntries(Object.entries(sp).map(([id, z]) => [id, [z[0], z[1], z[2], z[3]]])), erfolge: { ...er }
  };
}
