// Spieltag 2.0: alle Partien eines Spieltags laufen Minute für Minute gleichzeitig (Konferenz).
// Der Trainer kann wechseln, die Taktik ändern und in der Halbzeit eine Ansprache halten.
// Der laufende Spieltag steht in stand.lauf und wird mitgespeichert, damit Neuladen nichts zurückdreht.
import { FORMATIONEN, TAKTIKEN, GELD, FAZIT, ANSPRACHE, LIGEN } from '../daten/inhalte.js';
import { WERTE, VEREIN, TRAINING, POKAL } from '../daten.js';
import { pokalRunde } from './pokal.js';
import { karriere, vertrauenSpieltag } from './karriere.js';
import { trainingsWoche } from './training.js';
import { jugendWoche } from './jugend.js';
import { personal, spieltagFinanzen } from './verein.js';
import { zufall } from './zufall.js';
import { fensterPruefen, angeboteErzeugen } from './transfer.js';
import { positionsStaerke } from './spieler.js';
import { vorDemSpiel, nachDemSpiel, neueMedienFragen } from './medien.js';
import { rekordeSpieltag } from './rekorde.js';
import {
  vereinsDaten, eigenerVerein, spielerVon, besteElf, pruefeAufstellung, ersetzeAusfaelle, werteAus, verfuegbar, wertAuf,
  leereTabelle, eintragen, tabelleSortiert, platz, saisonVorbei, naechstesSpiel, wochenGehaelter, buche, schreibePost, saisonAbschluss, euro,
  stufeVon, spielplan
} from './liga.js';

const KI_WECHSEL = 3;
const taktik = id => TAKTIKEN.find(t => t.id === id) ?? TAKTIKEN[1];
const neueStatistik = () => ({ schuesse: 0, aufsTor: 0, ecken: 0, besitz: 0, gelb: 0, rot: 0 });

function neueSeite(v) {
  const kond = {};
  for (const s of v.kader) kond[s.id] = s.frische;
  return {
    id: v.id, formation: v.formation, taktik: v.taktik, auf: [...v.aufstellung],
    raus: [], gesperrt: [], wechsel: 0, gelb: [], einsatz: Object.fromEntries(v.aufstellung.map(id => [id, [0, 90]])),
    kond, moral: 1, neueVerletzte: [], platte: []
  };
}

// ---------- Start ----------
export function starteSpieltag(stand) {
  if (saisonVorbei(stand)) throw new Error('Saison ist vorbei');
  if (stand.lauf) return stand.lauf;
  for (const v of Object.values(stand.vereine)) if (v.id !== stand.eigen) besteElf(v);
  const eigen = eigenerVerein(stand);
  if (!pruefeAufstellung(eigen).ok) { ersetzeAusfaelle(eigen); if (!pruefeAufstellung(eigen).ok) besteElf(eigen); }
  const presse = vorDemSpiel(stand); // offene Ereignisse bekommen ihre Standardwahl
  const r = zufall(stand.zufall), seed = r.ganz(1, 2 ** 31);
  stand.zufall = r.s;
  stand.lauf = {
    spieltag: stand.spieltag, minute: 0, plus: 0, nach: [-1, -1], zufall: seed, halbzeit: false, ansprache: '', ticker: [],
    spiele: stand.plan[stand.spieltag].map(([h, g]) => ({ heim: h, gast: g, tore: [0, 0], stat: [neueStatistik(), neueStatistik()], seiten: [neueSeite(stand.vereine[h]), neueSeite(stand.vereine[g])], tore_liste: [], nach: [-1, -1] }))
  };
  const meine = meineSeite(stand);
  if (meine) meine.moral = grundMoral(stand); // Teamgeist aus dem Trainingslager, Ereignisse und Presse
  const sp = meinSpiel(stand);
  if (sp && presse.gegnerMoral !== 1) sp.seiten[sp.heim === stand.eigen ? 1 : 0].moral = presse.gegnerMoral; // der Gegner liest auch Zeitung
  return stand.lauf;
}

export const grundMoral = stand => Math.round((stand.training?.teamgeist > 0 ? TRAINING.teamgeist : 1) * (stand.medien?.moral ?? 1) * 1000) / 1000;
export const meinSpiel = stand => stand.lauf?.spiele.find(sp => sp.heim === stand.eigen || sp.gast === stand.eigen);
export const meineSeite = stand => { const sp = meinSpiel(stand); return sp ? sp.seiten[sp.heim === stand.eigen ? 0 : 1] : null; };
// Nachspielzeit: lauf.minute zählt die regulären Minuten (0–90), lauf.plus die Minute in der Nachspielzeit.
// lauf.nach = angezeigte Nachspielzeit je Halbzeit (−1 = noch nicht angezeigt), jede Partie hat ihre eigene (sp.nach).
function ordne(l) { // Spielstände von vor der Nachspielzeit laufen ohne sie weiter
  if (l.plus === undefined) l.plus = 0;
  if (!Array.isArray(l.nach)) l.nach = [l.minute >= 45 ? 0 : -1, l.minute >= 90 ? 0 : -1];
  for (const sp of l.spiele) if (!Array.isArray(sp.nach)) sp.nach = [...l.nach];
  if (l.minute > 45 && l.nach[0] < 0) l.nach[0] = 0; // Sicherheitsnetz: nie ohne Ende weiterzählen
  if (l.minute >= 90 && l.nach[1] < 0) l.nach[1] = 0;
  return l;
}
export const istHalbzeit = l => !!l && l.minute === 45 && (ordne(l).nach[0] >= 0 && l.plus >= l.nach[0]);
export const laufVorbei = stand => !!stand.lauf && stand.lauf.minute >= 90 && ordne(stand.lauf).nach[1] >= 0 && stand.lauf.plus >= stand.lauf.nach[1];
export const minutenText = l => (l.plus > 0 ? `${l.minute}+${l.plus}` : String(l.minute));
export const torMinute = t => (t.plus ? `${t.minute}+${t.plus}` : String(t.minute));
// Spielt die Partie gerade noch? (In der Nachspielzeit pfeifen manche Partien früher ab.)
export const spielLaeuft = (l, sp) => l.plus === 0 || l.plus <= sp.nach[l.minute >= 90 ? 1 : 0];
// Hat die eigene (oder eine bestimmte) Partie schon abgepfiffen?
export const spielAus = (l, sp) => l.minute >= 90 && sp.nach[1] >= 0 && l.plus >= sp.nach[1];

// ---------- Werte während des Spiels ----------
function seitenWerte(stand, seite) {
  const v = stand.vereine[seite.id];
  const w = werteAus(v, FORMATIONEN[seite.formation], seite.auf, s => seite.kond[s.id] ?? s.frische);
  const t = taktik(seite.taktik);
  return { angriff: w.angriff * t.angriff * seite.moral, abwehr: w.abwehr * t.abwehr * seite.moral };
}
export function spielerAufPlatz(stand, seite) {
  const v = stand.vereine[seite.id];
  return seite.auf.map((id, i) => ({ platz: i, pos: FORMATIONEN[seite.formation][i].pos, s: id ? spielerVon(v, id) : null }));
}
function zufallsSpieler(stand, seite, r, gewichte = { ST: 5, MF: 2.5, AB: 0.8, TW: 0 }) {
  const kand = spielerAufPlatz(stand, seite).filter(k => k.s && gewichte[k.pos] > 0);
  let x = r.zahl() * kand.reduce((a, k) => a + gewichte[k.pos], 0);
  for (const k of kand) { x -= gewichte[k.pos]; if (x <= 0) return k; }
  return kand[0] ?? null;
}
const torwartName = (stand, seite) => spielerAufPlatz(stand, seite).find(k => k.pos === 'TW')?.s?.name ?? 'Der Keeper';

// Spieler verlässt den Platz (Wechsel, Platzverweis, Verletzung). Bei Rot bleibt der Platz gesperrt.
function verlaesst(seite, platzIndex, minute, gesperrt = false) {
  const id = seite.auf[platzIndex];
  if (!id) return;
  seite.auf[platzIndex] = null;
  seite.raus.push(id);
  if (seite.einsatz[id]) seite.einsatz[id][1] = minute;
  if (gesperrt) seite.gesperrt.push(platzIndex);
}

// ---------- Wechsel und Taktik ----------
export function bankVon(stand, seite) {
  const v = stand.vereine[seite.id];
  return v.kader.filter(s => !seite.auf.includes(s.id) && !seite.raus.includes(s.id) && verfuegbar(s));
}
export function wechsle(stand, seite, platzIndex, reinId, minute = stand.lauf?.minute ?? 0, grenze = WERTE.maxWechsel) {
  if (laufVorbei(stand)) return { ok: false, grund: 'Das Spiel ist vorbei' };
  if (seite.wechsel >= grenze) return { ok: false, grund: `Alle ${grenze} Wechsel sind aufgebraucht` };
  if (platzIndex < 0 || platzIndex > 10 || seite.gesperrt.includes(platzIndex)) return { ok: false, grund: 'Nach einer Roten Karte bleibt der Platz leer' };
  const rein = bankVon(stand, seite).find(s => s.id === reinId);
  if (!rein) return { ok: false, grund: 'Dieser Spieler kann nicht eingewechselt werden' };
  const raus = seite.auf[platzIndex] ? spielerVon(stand.vereine[seite.id], seite.auf[platzIndex]) : null;
  if (raus) verlaesst(seite, platzIndex, minute);
  seite.auf[platzIndex] = rein.id;
  seite.einsatz[rein.id] = [minute, 90];
  seite.wechsel++;
  return { ok: true, rein, raus };
}
export function setzeLaufTaktik(seite, id) { if (TAKTIKEN.some(t => t.id === id)) seite.taktik = id; return seite.taktik; }

// Halbzeitansprache: wirkt auf die zweite Hälfte, je nach Spielstand.
export function halbzeitAnsprache(stand, art) {
  const lauf = stand.lauf, a = ANSPRACHE[art], sp = meinSpiel(stand), seite = meineSeite(stand);
  if (!lauf || !a || lauf.ansprache || !istHalbzeit(lauf)) return null;
  const i = sp.heim === stand.eigen ? 0 : 1, d = sp.tore[i] - sp.tore[1 - i];
  const lage = d > 0 ? 'vorne' : d < 0 ? 'hinten' : 'remis', f = a.wirkung[lage];
  seite.moral = Math.round(f * grundMoral(stand) * 1000) / 1000;
  lauf.ansprache = art;
  return { faktor: f, text: f >= 1 ? a.gut : a.schlecht };
}

// ---------- Eine Minute ----------
function ki(stand, sp, i, m, r, ereignisse) {
  const seite = sp.seiten[i];
  if (seite.id === stand.eigen || seite.wechsel >= KI_WECHSEL) return;
  const slots = FORMATIONEN[seite.formation];
  // Leerer Platz (Verletzung): passenden Ersatz bringen
  let platzIndex = seite.auf.findIndex((id, p) => !id && !seite.gesperrt.includes(p));
  // Ab der 60. Minute: müdesten Spieler auswechseln
  if (platzIndex < 0 && [60, 70, 80].includes(m)) {
    const muede = seite.auf.map((id, p) => ({ p, k: id ? seite.kond[id] : 999 })).filter(x => slots[x.p].pos !== 'TW').sort((a, b) => a.k - b.k)[0];
    if (muede && muede.k < 75) platzIndex = muede.p;
  }
  if (platzIndex < 0) return;
  const pos = slots[platzIndex].pos, bank = bankVon(stand, seite);
  const best = bank.sort((a, b) => wertAuf(b, pos, seite.kond[b.id]) - wertAuf(a, pos, seite.kond[a.id]))[0];
  if (!best) return;
  const e = wechsle(stand, seite, platzIndex, best.id, m, KI_WECHSEL);
  if (e.ok) ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'wechsel', spieler: e.rein.name, raus: e.raus?.name ?? 'den Verletzten' });
}

// Anzeige der Nachspielzeit am Ende einer Halbzeit (h = 0 erste, 1 zweite). Mehr Unterbrechungen = mehr Nachspielzeit.
export function nachspielzeit(sp, h, r) {
  const N = WERTE.nachspielzeit, tore = sp.tore[0] + sp.tore[1], karten = sp.stat.reduce((a, x) => a + x.gelb + x.rot, 0);
  const verletzte = sp.seiten.reduce((a, se) => a + se.neueVerletzte.length, 0), wechsel = sp.seiten.reduce((a, se) => a + se.wechsel, 0);
  const roh = h === 0 ? N.basis[0] + tore * 0.25 + verletzte + karten * 0.2 + r.zahl() * 1.5
    : N.basis[1] + wechsel * 0.3 + verletzte * 0.7 + tore * 0.15 + karten * 0.15 + r.zahl() * 2;
  return Math.max(N.min[h], Math.min(N.max[h], Math.floor(roh)));
}
// Weil mit Nachspielzeit mehr Minuten gespielt werden, sinkt alles „je Minute“ um diesen Faktor.
// So bleiben Tore, Karten, Verletzungen und Müdigkeit je Spiel im Schnitt wie vorher (Balance unverändert).
export const MINUTEN_FAKTOR = 90 / (90 + WERTE.nachspielzeit.schnitt);

function spielMinute(stand, sp, m, r, plus = 0) {
  const ereignisse = [], w = sp.seiten.map(seite => seitenWerte(stand, seite)), mf = MINUTEN_FAKTOR;
  if (!plus) for (const i of [0, 1]) ki(stand, sp, i, m, r, ereignisse);
  // Ballbesitz
  const b0 = (w[0].angriff + w[0].abwehr) * 1.04, b1 = w[1].angriff + w[1].abwehr, anteil = b0 / Math.max(0.1, b0 + b1);
  sp.stat[0].besitz += anteil; sp.stat[1].besitz += 1 - anteil;
  for (const i of [0, 1]) {
    const a = w[i], d = w[1 - i];
    const heim = WERTE.heimvorteil + (sp.heim === stand.eigen && stand.verein?.stadion.heizung ? VEREIN.heizung : 0);
    const tw = sp.seiten[1 - i].id === stand.eigen ? 1 - personal(stand, 'tw') * VEREIN.twTrainer : 1;
    const xg = WERTE.toreSchnitt * Math.pow(a.angriff / Math.max(0.1, d.abwehr), 2) * (i === 0 ? heim : 2 - heim) * tw;
    if (r.zahl() < xg / WERTE.chanceZuTor / 90 * mf) {
      const k = zufallsSpieler(stand, sp.seiten[i], r), name = k?.s?.name ?? 'jemand';
      const tor = r.zahl() < WERTE.chanceZuTor;
      sp.stat[i].schuesse++;
      if (tor) { sp.tore[i]++; sp.stat[i].aufsTor++; sp.tore_liste.push({ minute: m, ...(plus ? { plus } : {}), seite: i, name, id: k?.s?.id ?? 0 }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'tor', spieler: name }); }
      else if (r.zahl() < 0.35) { sp.stat[i].aufsTor++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'parade', spieler: torwartName(stand, sp.seiten[1 - i]) }); }
      else if (r.zahl() < 0.3) { sp.stat[i].ecken++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'ecke', spieler: name }); }
      else ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'chance', spieler: name });
    }
  }
  // Fouls und Karten
  if (r.zahl() < WERTE.foulJeMinute * mf) {
    const i = r.ganz(0, 1), seite = sp.seiten[i], k = zufallsSpieler(stand, seite, r, { ST: 1, MF: 1.5, AB: 2, TW: 0.1 });
    if (k?.s) {
      const x = r.zahl();
      if (x < WERTE.rotAnteil) { verlaesst(seite, k.platz, m, true); sp.stat[i].rot++; seite.platte.push({ id: k.s.id, sperre: 2 }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'rot', spieler: k.s.name }); }
      else if (x < WERTE.rotAnteil + WERTE.gelbAnteil) {
        if (seite.gelb.includes(k.s.id)) { verlaesst(seite, k.platz, m, true); sp.stat[i].rot++; seite.platte.push({ id: k.s.id, sperre: 1 }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'gelbrot', spieler: k.s.name }); }
        else { seite.gelb.push(k.s.id); sp.stat[i].gelb++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'gelb', spieler: k.s.name }); }
      } else ereignisse.push({ minute: m, spiel: sp, seite: 1 - i, art: 'foul', spieler: zufallsSpieler(stand, sp.seiten[1 - i], r)?.s?.name ?? 'jemand' });
    }
  }
  // Verletzungen
  for (const i of [0, 1]) {
    if (r.zahl() < WERTE.verletzungJeMinute * mf) {
      const seite = sp.seiten[i], k = zufallsSpieler(stand, seite, r, { ST: 1, MF: 1, AB: 1, TW: 0.3 });
      if (k?.s) { verlaesst(seite, k.platz, m); seite.neueVerletzte.push({ id: k.s.id, dauer: r.ganz(1, 4) }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'verletzung', spieler: k.s.name }); }
    }
  }
  // Kondition sinkt bei allen auf dem Platz
  for (const seite of sp.seiten) for (const id of seite.auf) if (id) seite.kond[id] = Math.max(0, seite.kond[id] - WERTE.konditionJeMinute * mf);
  return ereignisse;
}

// Spielt die nächste Minute in allen Partien. Liefert die Ereignisse dieser Minute.
// Nach der 45. und 90. Minute wird die Nachspielzeit angezeigt und danach Minute für Minute gespielt (45+1, 45+2 …).
export function naechsteMinute(stand) {
  const lauf = stand.lauf;
  if (!lauf || laufVorbei(stand)) return [];
  ordne(lauf);
  const r = zufall(lauf.zufall), alle = [], h = lauf.minute >= 90 ? 1 : 0;
  if ((lauf.minute === 45 || lauf.minute === 90) && lauf.nach[h] >= 0 && lauf.plus < lauf.nach[h]) lauf.plus++;
  else { lauf.minute++; lauf.plus = 0; }
  const m = lauf.minute;
  for (const sp of lauf.spiele) if (spielLaeuft(lauf, sp)) alle.push(...spielMinute(stand, sp, m, r, lauf.plus));
  if ((m === 45 || m === 90) && lauf.plus === 0) {
    const hh = m === 90 ? 1 : 0;
    for (const sp of lauf.spiele) { sp.nach[hh] = nachspielzeit(sp, hh, r); alle.push({ minute: m, spiel: sp, seite: 0, art: 'nachspielzeit', nach: sp.nach[hh] }); }
    lauf.nach[hh] = Math.max(...lauf.spiele.map(sp => sp.nach[hh]));
  }
  lauf.zufall = r.s;
  if (istHalbzeit(lauf)) lauf.halbzeit = true;
  return alle;
}

// Eine ganze Partie ohne Eingreifen, mit Nachspielzeit (für Hintergrundspiele und Pokal).
function ganzesSpiel(stand, sp, r) {
  sp.nach = [-1, -1];
  for (let m = 1; m <= 90; m++) {
    spielMinute(stand, sp, m, r);
    if (m === 45 || m === 90) { const h = m === 90 ? 1 : 0; sp.nach[h] = nachspielzeit(sp, h, r); for (let p = 1; p <= sp.nach[h]; p++) spielMinute(stand, sp, m, r, p); }
  }
}
// Verlängerung im Pokal: zweimal 15 Minuten (91.–120.), danach entscheidet bei Gleichstand das Elfmeterschießen.
export function verlaengerung(stand, sp, r) {
  const vorher = [...sp.tore];
  for (let m = 91; m <= 120; m++) spielMinute(stand, sp, m, r);
  sp.nv = true;
  return [sp.tore[0] - vorher[0], sp.tore[1] - vorher[1]];
}

// Live-Tabelle: Tabelle vor dem Spieltag plus die aktuellen Spielstände.
export function tabelleLive(stand) {
  if (!stand.lauf) return tabelleSortiert(stand);
  const kopie = { ...stand, tabelle: JSON.parse(JSON.stringify(stand.tabelle)) };
  for (const sp of stand.lauf.spiele) eintragen(kopie.tabelle, { heim: sp.heim, gast: sp.gast, th: sp.tore[0], tg: sp.tore[1] });
  return tabelleSortiert(kopie);
}

// ---------- Ende ----------
// Trägt alle Ergebnisse ein, bucht Geld, verteilt Frische, Karten, Verletzungen und schreibt den Spielbericht.
export function beendeSpieltag(stand) {
  const lauf = stand.lauf;
  if (!lauf) return null;
  for (let i = 0; i < 200 && !laufVorbei(stand); i++) naechsteMinute(stand);
  const r = zufall(lauf.zufall), naechstes = naechstesSpiel(stand), eigen = eigenerVerein(stand);
  const alle = [...lauf.spiele, ...andereLigen(stand, r)]; // die anderen beiden Ligen spielen im Hintergrund
  for (const sp of alle) eintragen(stand.tabelle, { heim: sp.heim, gast: sp.gast, th: sp.tore[0], tg: sp.tore[1] });
  // Alte Sperren und Verletzungen laufen einen Spieltag ab, dann kommen die neuen dazu
  for (const v of Object.values(stand.vereine)) for (const s of v.kader) { s.verletzt = Math.max(0, (s.verletzt || 0) - 1); s.sperre = Math.max(0, (s.sperre || 0) - 1); }
  const kartenText = [];
  for (const sp of alle) for (const seite of sp.seiten) {
    const v = stand.vereine[seite.id], meins = seite.id === stand.eigen;
    for (const s of v.kader) {
      const e = seite.einsatz[s.id];
      if (e) s.frische = Math.max(WERTE.frischeMin, Math.round(s.frische - WERTE.frischeVerlust * (e[1] - e[0]) / 90));
      else s.frische = Math.min(100, s.frische + WERTE.frischeErholung + (meins ? (personal(stand, 'co') - 1) * VEREIN.coErholung : 0));
    }
    for (const id of seite.gelb) {
      const s = spielerVon(v, id); s.gelb = (s.gelb || 0) + 1;
      if (s.gelb >= WERTE.gelbSperre) { s.gelb -= WERTE.gelbSperre; s.sperre = Math.max(s.sperre, 1); if (meins) kartenText.push(`${s.name} ist nach der ${WERTE.gelbSperre}. Gelben gesperrt`); }
      else if (meins) kartenText.push(`Gelb: ${s.name}`);
    }
    for (const p of seite.platte) { const s = spielerVon(v, p.id); s.sperre = Math.max(s.sperre, p.sperre); if (meins) kartenText.push(`Platzverweis: ${s.name} (${p.sperre} Sp. Sperre)`); }
    for (const p of seite.neueVerletzte) { if (meins) p.dauer = Math.max(1, p.dauer - Math.floor(personal(stand, 'physio') * p.dauer * VEREIN.physio)); const s = spielerVon(v, p.id); s.verletzt = Math.max(s.verletzt, p.dauer); if (meins) kartenText.push(`Verletzt: ${s.name} (${p.dauer} Sp.)`); }
  }
  // Statistik der Saison: Einsätze und Tore je Spieler
  if (!stand.statistik) stand.statistik = {};
  const st = id => (stand.statistik[id] ??= [0, 0]);
  for (const sp of alle) {
    for (const seite of sp.seiten) for (const [id, e] of Object.entries(seite.einsatz)) if (e[1] > e[0]) st(id)[0]++;
    for (const t of sp.tore_liste) if (t.id) st(t.id)[1]++;
  }
  // Training und Jugend des eigenen Vereins (eine Woche)
  const meineS = lauf.spiele.flatMap(sp => sp.seiten).find(se => se.id === stand.eigen);
  const minuten = Object.fromEntries(Object.entries(meineS.einsatz).map(([id, e]) => [id, e[1] - e[0]]));
  kartenText.push(...trainingsWoche(stand, r, minuten));
  jugendWoche(stand, r);
  if (stand.training?.teamgeist > 0) stand.training.teamgeist--;
  // Geld: Eintritt, Fanartikel, Sponsoren, Gehälter, Personal, Stadion (siehe verein.js)
  const meinSp = lauf.spiele.find(x => x.heim === stand.eigen || x.gast === stand.eigen), mi = meinSp.heim === stand.eigen ? 0 : 1;
  const ergebnis = meinSp.tore[mi] > meinSp.tore[1 - mi] ? 'sieg' : meinSp.tore[mi] === meinSp.tore[1 - mi] ? 'remis' : 'niederlage';
  const geld = spieltagFinanzen(stand, naechstes, ergebnis, r), lohn = geld.lohn, zuschauer = geld.zuschauer;
  const tv = LIGEN[stufeVon(stand)].fernsehen; // Fernsehgeld ab der Bezirksliga
  if (tv) buche(stand, 'fernsehen', tv);
  const einnahmen = geld.einnahmen + tv;
  stand.ergebnisse.push(alle.map(sp => ({ heim: sp.heim, gast: sp.gast, th: sp.tore[0], tg: sp.tore[1] })));
  stand.spieltag++;
  stand.zufall = (stand.zufall ^ r.s) >>> 0;

  const sp = lauf.spiele.find(x => x.heim === stand.eigen || x.gast === stand.eigen), i = sp.heim === stand.eigen ? 0 : 1;
  const ich = sp.tore[i], du = sp.tore[1 - i];
  schreibePost(stand, 'bericht', {
    spieltag: stand.spieltag, heim: vereinsDaten(sp.heim).name, gast: vereinsDaten(sp.gast).name, heimKurz: vereinsDaten(sp.heim).kurz, gastKurz: vereinsDaten(sp.gast).kurz, th: sp.tore[0], tg: sp.tore[1],
    fazit: FAZIT[ich > du ? 'sieg' : ich === du ? 'remis' : 'niederlage'], torschuetzen: sp.tore_liste.map(t => `${t.name} (${vereinsDaten(t.seite ? sp.gast : sp.heim).kurz}, ${torMinute(t)}.)`).join(', ') || 'keine',
    zuschauer: zuschauer ? zuschauer.toLocaleString('de-DE') : 'auswärts', karten: kartenText.length ? kartenText.join('. ') + '. ' : '',
    einnahmen: euro(einnahmen), gehaelter: euro(lohn), platz: platz(stand)
  });
  const haelfte = stand.plan.length / 2;
  if (stand.spieltag === haelfte) schreibePost(stand, platz(stand) <= stand.ziel ? 'halbzeitGut' : 'halbzeitSchlecht', { platz: platz(stand), ziel: stand.ziel });
  if (stand.kasse < lohn * 4 && stand.spieltag - stand.warnungKasse >= 4) { schreibePost(stand, 'kasseKnapp', { kasse: euro(stand.kasse) }); stand.warnungKasse = stand.spieltag; }
  rekordeSpieltag(stand, sp, zuschauer); // Rekorde, Bestenliste, Erfolge (zählt nur, verändert nichts)
  delete stand.lauf;
  // Karriere: Vertrauen des Vorstands; Anfragen anderer Vereine gelten nur bis zum ersten Spieltag
  const k = karriere(stand);
  if (!k.entlassen && k.angebote.length) k.angebote = [];
  nachDemSpiel(stand, sp, r); // Presse nach dem Ergebnis, Schlagzeilen
  vertrauenSpieltag(stand, ergebnis);
  // Pokalrunde unter der Woche
  if (POKAL.nachSpieltag.includes(stand.spieltag)) pokalRunde(stand);
  fensterPruefen(stand);
  angeboteErzeugen(stand);
  if (saisonVorbei(stand)) saisonAbschluss(stand);
  else {
    const ausfaelle = ersetzeAusfaelle(eigen);
    if (ausfaelle.length) schreibePost(stand, 'ausfall', { spieltag: stand.spieltag + 1, namen: ausfaelle.join(', ') });
    neueMedienFragen(stand, r);
  }
  return { heim: sp.heim, gast: sp.gast, th: sp.tore[0], tg: sp.tore[1], zuschauer, stat: sp.stat };
}

// Die Ligen, in denen der eigene Verein nicht spielt: jede Partie wird komplett im Hintergrund gespielt.
export function andereLigen(stand, r) {
  const eigene = stufeVon(stand), spiele = [];
  stand.ligen.forEach((ids, st) => {
    if (st === eigene) return;
    for (const [h, g] of spielplan(ids)[stand.spieltag] ?? []) spiele.push(testSpiel(stand, h, g, r).sp);
  });
  return spiele;
}

// Ganzer Spieltag ohne Eingreifen (für Tests, Massensimulation und KI-Partien).
export function spieltagSpielen(stand) { starteSpieltag(stand); return beendeSpieltag(stand); }

// Einzelnes Spiel ohne Wertung (für Tests der Spielstärke): liefert nur die Tore.
export function testSpiel(stand, heimId, gastId, r) {
  const sp = { heim: heimId, gast: gastId, tore: [0, 0], stat: [neueStatistik(), neueStatistik()], seiten: [neueSeite(stand.vereine[heimId]), neueSeite(stand.vereine[gastId])], tore_liste: [] };
  ganzesSpiel(stand, sp, r);
  return { th: sp.tore[0], tg: sp.tore[1], sp };
}
