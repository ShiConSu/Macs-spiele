// Spieltag 2.0: alle Partien eines Spieltags laufen Minute für Minute gleichzeitig (Konferenz).
// Der Trainer kann wechseln, die Taktik ändern und in der Halbzeit eine Ansprache halten.
// Der laufende Spieltag steht in stand.lauf und wird mitgespeichert, damit Neuladen nichts zurückdreht.
import { FORMATIONEN, TAKTIKEN, PRESSING, HAERTE, FAZIT, ANSPRACHE, LIGEN, HALBZEIT } from '../daten/inhalte.js';
import { WERTE, VEREIN, TRAINING, POKAL } from '../daten.js';
import { pokalRunde, pokalFaellig, imPokal, pokalAuslosung, pokalLiveAuswerten } from './pokal.js';
import { sponsorenSpieltag } from './sponsoren.js';
import { karriere, vertrauenSpieltag } from './karriere.js';
import { vorstandSpieltag } from './vorstand.js';
import { trainingsWoche } from './training.js';
import { jugendWoche } from './jugend.js';
import { spieltagFinanzen } from './verein.js';
import { stabWert, abwehrHilfe, verletzungsFaktor, dauerMitPhysio, kenntSchwaeche, merkeNutzen } from './stab.js';
import { zufall } from './zufall.js';
import { fensterPruefen, angeboteErzeugen, scoutTipp } from './transfer.js';
import { positionsStaerke } from './spieler.js';
import { eigenSpieltag } from './eigengewaechs.js';
import { medien, vorDemSpiel, nachDemSpiel, neueMedienFragen } from './medien.js';
import { rekordeSpieltag } from './rekorde.js';
import { ferneLigen } from './welt.js';
import { rundeGeld } from './geld.js';
import {
  vereinsDaten, eigenerVerein, spielerVon, besteElf, pruefeAufstellung, ersetzeAusfaelle, werteAus, verfuegbar, wertAuf,
  leereTabelle, eintragen, tabelleSortiert, platz, saisonVorbei, naechstesSpiel, wochenGehaelter, buche, schreibePost, saisonAbschluss, euro,
  stufeVon, spielplan, nachEinsatz, erholen
} from './liga.js';

const KI_WECHSEL = 3;
const taktik = id => TAKTIKEN.find(t => t.id === id) ?? TAKTIKEN[1];
const pressing = id => PRESSING.find(t => t.id === id) ?? PRESSING[1];
const haerte = id => HAERTE.find(t => t.id === id) ?? HAERTE[1];
// Gemeinsame Wirkung von Pressing und Härte einer Seite (ältere Spielstände ohne diese Werte spielen „normal“).
const spielweise = seite => { const p = pressing(seite.pressing), h = haerte(seite.haerte); return { angriff: p.angriff * h.angriff, abwehr: p.abwehr * h.abwehr, kond: p.kond * h.kond, foul: p.foul * h.foul }; };
const neueStatistik = () => ({ schuesse: 0, aufsTor: 0, ecken: 0, besitz: 0, gelb: 0, rot: 0 });

function neueSeite(v) {
  const kond = {};
  for (const s of v.kader) kond[s.id] = s.frische;
  return {
    id: v.id, formation: v.formation, taktik: v.taktik, auf: [...v.aufstellung],
    raus: [], gesperrt: [], wechsel: 0, gelb: [], einsatz: Object.fromEntries(v.aufstellung.map(id => [id, [0, 90]])),
    kond, moral: 1, neueVerletzte: [], platte: [], pressing: 'normal', haerte: 'normal'
  };
}

// ---------- Start ----------
export function starteSpieltag(stand) {
  if (saisonVorbei(stand)) throw new Error('Saison ist vorbei');
  if (stand.lauf) return stand.lauf;
  if (pokalFaellig(stand)) pokalRunde(stand); // Sicherheitsnetz: eine offene Pokalrunde wird vorher im Hintergrund gespielt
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
  if (meine) meine.hz = neuerPlan(stand, meine);
  const sp = meinSpiel(stand);
  if (sp && presse.gegnerMoral !== 1) sp.seiten[sp.heim === stand.eigen ? 1 : 0].moral = presse.gegnerMoral; // der Gegner liest auch Zeitung
  return stand.lauf;
}

// Pokalabend unter der Woche: alle Partien der Runde laufen live als Konferenz, mit Verlängerung und Elfmeterschießen.
export function startePokal(stand) {
  if (stand.lauf) return stand.lauf;
  if (!pokalFaellig(stand) || !imPokal(stand)) return null;
  const r = zufall((stand.zufall ^ 0x90ca1) >>> 0), paare = pokalAuslosung(stand, r), seed = r.ganz(1, 2 ** 31);
  stand.zufall = (stand.zufall ^ r.s) >>> 0;
  stand.lauf = {
    art: 'pokal', runde: stand.pokal.runde, spieltag: stand.spieltag, minute: 0, plus: 0, nach: [-1, -1], verl: -1, zufall: seed, halbzeit: false, ansprache: '', ticker: [],
    spiele: paare.map(([h, g]) => ({ heim: h, gast: g, tore: [0, 0], stat: [neueStatistik(), neueStatistik()], seiten: [neueSeite(stand.vereine[h]), neueSeite(stand.vereine[g])], tore_liste: [], nach: [-1, -1], nv: false }))
  };
  const meine = meineSeite(stand);
  if (meine) { meine.moral = grundMoral(stand); meine.hz = neuerPlan(stand, meine); }
  return stand.lauf;
}
export const istPokal = l => l?.art === 'pokal';
// In der Verlängerung gibt es einen zusätzlichen Wechsel (wie im echten Pokal).
export const maxWechselJetzt = l => WERTE.maxWechsel + (l?.verl === 1 ? 1 : 0);

export const grundMoral = stand => Math.round((stand.training?.teamgeist > 0 ? TRAINING.teamgeist : 1) * (stand.medien?.moral ?? 1) * 1000) / 1000;
export const meinSpiel = stand => stand.lauf?.spiele.find(sp => sp.heim === stand.eigen || sp.gast === stand.eigen);
export const meineSeite = stand => { const sp = meinSpiel(stand); return sp ? sp.seiten[sp.heim === stand.eigen ? 0 : 1] : null; };
// Kabinenbild zur Halbzeit: Ligastufe (Amateure, ab Oberliga, ab 2. Liga) und Stimmung nach dem eigenen Spielstand.
export const KABINE_STUFEN = ['kreis', 'profi', 'bundes'];
export const kabinenStufe = stand => KABINE_STUFEN[stufeVon(stand) >= 6 ? 2 : stufeVon(stand) >= 3 ? 1 : 0];
export function kabinenBild(stand) {
  const sp = meinSpiel(stand); if (!sp) return null;
  const i = sp.heim === stand.eigen ? 0 : 1, d = sp.tore[i] - sp.tore[1 - i];
  const st = kabinenStufe(stand);
  return `kabine_${st}_${d > 0 ? 'gut' : d < 0 ? 'schlecht' : 'mittel'}`;
}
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
const regulaerVorbei = l => l.minute >= 90 && ordne(l).nach[1] >= 0 && (l.minute > 90 || l.plus >= l.nach[1]);
const remis = sp => sp.tore[0] === sp.tore[1];
// Pokal: Nach 90 Minuten (plus Nachspielzeit) steht die Verlängerung an, wenn mindestens eine Partie unentschieden ist.
export const verlaengerungSteht = l => istPokal(l) && l.verl < 0 && l.minute === 90 && regulaerVorbei(l) && l.spiele.some(remis);
export const laufVorbei = stand => {
  const l = stand.lauf;
  if (!l || !regulaerVorbei(l)) return false;
  if (!istPokal(l)) return true;
  return l.minute >= 120 || l.verl === 0 || (l.verl < 0 && !l.spiele.some(remis));
};
export const minutenText = l => (l.plus > 0 ? `${l.minute}+${l.plus}` : String(l.minute));
export const torMinute = t => (t.plus ? `${t.minute}+${t.plus}` : String(t.minute));
// Spielt die Partie gerade noch? (In der Nachspielzeit pfeifen manche Partien früher ab.)
export const spielLaeuft = (l, sp) => (l.minute > 90 ? !!sp.nv : l.plus === 0 || l.plus <= sp.nach[l.minute >= 90 ? 1 : 0]);
// Hat die eigene (oder eine bestimmte) Partie schon abgepfiffen?
export const spielAus = (l, sp) => {
  if (l.minute < 90 || sp.nach[1] < 0) return false;
  if (sp.nv) return l.minute >= 120;
  if (l.minute > 90) return true;
  if (l.plus < sp.nach[1]) return false;
  return !istPokal(l) || !remis(sp) || l.verl === 0; // unentschiedene Pokalspiele gehen in die Verlängerung
};

// ---------- Werte während des Spiels ----------
function seitenWerte(stand, seite, minute = 0) {
  const v = stand.vereine[seite.id];
  const w = werteAus(v, FORMATIONEN[seite.formation], seite.auf, s => seite.kond[s.id] ?? s.frische);
  const t = taktik(seite.taktik), sw = spielweise(seite), p = planWirkung(seite, minute);
  return { angriff: w.angriff * t.angriff * sw.angriff * p.angriff * seite.moral, abwehr: w.abwehr * t.abwehr * sw.abwehr * p.abwehr * seite.moral };
}
export function spielerAufPlatz(stand, seite) {
  const v = stand.vereine[seite.id];
  return seite.auf.map((id, i) => ({ platz: i, pos: FORMATIONEN[seite.formation][i].pos, s: id ? spielerVon(v, id) : null }));
}
function zufallsSpieler(stand, seite, r, gewichte = { ST: 5, MF: 2.5, AB: 0.8, TW: 0 }, extra = null) {
  const kand = spielerAufPlatz(stand, seite).filter(k => k.s && gewichte[k.pos] > 0);
  const g = k => gewichte[k.pos] * (extra?.[k.s.id] ?? 1);
  let x = r.zahl() * kand.reduce((a, k) => a + g(k), 0);
  for (const k of kand) { x -= g(k); if (x <= 0) return k; }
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
export function wechsle(stand, seite, platzIndex, reinId, minute = stand.lauf?.minute ?? 0, grenze = maxWechselJetzt(stand.lauf)) {
  if (laufVorbei(stand)) return { ok: false, grund: 'Das Spiel ist vorbei' };
  if (seite.wechsel >= grenze) return { ok: false, grund: `Alle ${grenze} Wechsel sind aufgebraucht` };
  if (platzIndex < 0 || platzIndex > 10 || seite.gesperrt.includes(platzIndex)) return { ok: false, grund: 'Nach einer Roten Karte bleibt der Platz leer' };
  const rein = bankVon(stand, seite).find(s => s.id === reinId);
  if (!rein) return { ok: false, grund: 'Dieser Spieler kann nicht eingewechselt werden' };
  const raus = seite.auf[platzIndex] ? spielerVon(stand.vereine[seite.id], seite.auf[platzIndex]) : null;
  if (raus) verlaesst(seite, platzIndex, minute);
  seite.auf[platzIndex] = rein.id;
  seite.einsatz[rein.id] = [minute, istPokal(stand.lauf) && stand.lauf.verl === 1 ? 120 : 90];
  seite.wechsel++;
  if (seite.hz && seite.hz.joker === rein.id && istHalbzeit(stand.lauf)) seite.hz.jokerAktiv = true; // Joker sticht nur zur Halbzeit
  return { ok: true, rein, raus };
}
export function setzeLaufTaktik(seite, id) { if (TAKTIKEN.some(t => t.id === id)) seite.taktik = id; return seite.taktik; }
export function setzePressing(seite, id) { if (PRESSING.some(t => t.id === id)) seite.pressing = id; return seite.pressing ?? 'normal'; }
export function setzeHaerte(seite, id) { if (HAERTE.some(t => t.id === id)) seite.haerte = id; return seite.haerte ?? 'normal'; }

// Zwei Plätze tauschen (auch mit einem leeren Platz nach Roter Karte: dann fehlt eben eine andere Position).
export function tauschePlaetze(stand, seite, a, b) {
  if (laufVorbei(stand) || a === b || ![a, b].every(p => Number.isInteger(p) && p >= 0 && p <= 10)) return false;
  if (!seite.auf[a] && !seite.auf[b]) return false;
  [seite.auf[a], seite.auf[b]] = [seite.auf[b], seite.auf[a]];
  const ga = seite.gesperrt.includes(a), gb = seite.gesperrt.includes(b);
  if (ga !== gb) seite.gesperrt = seite.gesperrt.map(p => (p === a ? b : p === b ? a : p));
  return true;
}
// Neue Formation: die Spieler auf dem Platz werden passend verteilt (beste Eignung zuerst). Leere Plätze (Rot, Verletzung) bleiben leer.
export function stelleUm(stand, seite, formation) {
  const slots = FORMATIONEN[formation];
  if (!slots || laufVorbei(stand) || formation === seite.formation) return false;
  const v = stand.vereine[seite.id], spieler = seite.auf.filter(Boolean).map(id => spielerVon(v, id)), gesperrt = seite.gesperrt.length;
  const paare = [];
  for (const s of spieler) slots.forEach((sl, i) => paare.push({ s, i, w: wertAuf(s, sl.pos, seite.kond[s.id] ?? s.frische) + (sl.pos === 'TW' ? (s.pos === 'TW' ? 100 : -100) : 0) }));
  paare.sort((x, y) => y.w - x.w);
  const auf = Array(11).fill(null), vergeben = new Set();
  for (const p of paare) if (!auf[p.i] && !vergeben.has(p.s.id)) { auf[p.i] = p.s.id; vergeben.add(p.s.id); }
  seite.formation = formation; seite.auf = auf;
  seite.gesperrt = auf.map((id, i) => (id ? -1 : i)).filter(i => i >= 0).slice(0, gesperrt);
  return true;
}

// Halbzeitansprache: wirkt auf die zweite Hälfte, je nach Spielstand.
export function halbzeitAnsprache(stand, art) {
  const lauf = stand.lauf, a = ANSPRACHE[art], sp = meinSpiel(stand), seite = meineSeite(stand);
  if (!lauf || !a || lauf.ansprache || !istHalbzeit(lauf)) return null;
  const i = sp.heim === stand.eigen ? 0 : 1, d = sp.tore[i] - sp.tore[1 - i];
  const lage = d > 0 ? 'vorne' : d < 0 ? 'hinten' : 'remis', f = a.wirkung[lage];
  seite.moral = Math.round(f * grundMoral(stand) * (seite.hz?.praemie ? HALBZEIT.praemie.moral : 1) * 1000) / 1000;
  lauf.ansprache = art;
  return { faktor: f, text: f >= 1 ? a.gut : a.schlecht };
}

// ---------- Halbzeit-Analyse (nur eigener Verein) ----------
// hz = { schwaeche (verdeckt), tipp (zwei Kandidaten, einer stimmt), mittel, fokus, joker, jokerAktiv, praemie }
// Joker und Schwäche kommen aus einem eigenen festen Zufall, damit der Spielverlauf ohne Analyse gleich bleibt.
// Ältere Spielstände haben noch kraefte und schluss im Plan: kraefte wird ignoriert, schluss wirkt weiter.
function neuerPlan(stand, seite) {
  const r = zufall(((stand.lauf?.zufall ?? 1) ^ 0x4a12b) >>> 0), S = HALBZEIT.schwaechen;
  const schwaeche = r.wahl(S).id, andere = r.wahl(S.filter(x => x.id !== schwaeche)).id;
  const bank = bankVon(stand, seite).filter(s => s.pos !== 'TW');
  return { schwaeche, tipp: r.zahl() < 0.5 ? [schwaeche, andere] : [andere, schwaeche], mittel: '', fokus: 0, joker: bank.length ? r.wahl(bank).id : 0, jokerAktiv: false, praemie: false };
}
// Schlussoffensive (Taktik): ab Minute HALBZEIT.schluss.ab alles nach vorn. Jederzeit umstellbar, auch für Computer-Trainer nutzbar.
export function setzeSchluss(seite, an) { if (typeof an === 'boolean') seite.schluss = an; return !!seite.schluss; }
// Wirkung von Analyse und Schlussoffensive auf Angriff und Abwehr in einer Minute (erste Hälfte: nichts, außer der Joker spielt schon)
export function planWirkung(seite, m) {
  const hz = seite.hz; let angriff = 1, abwehr = 1;
  if ((seite.schluss || hz?.schluss) && m >= HALBZEIT.schluss.ab) { angriff *= HALBZEIT.schluss.angriff; abwehr *= HALBZEIT.schluss.abwehr; }
  if (!hz) return { angriff, abwehr };
  if (m > 45 && hz.mittel) angriff *= HALBZEIT.schwaechen.find(x => x.id === hz.schwaeche)?.mittel === hz.mittel ? HALBZEIT.treffer : HALBZEIT.daneben;
  if (hz.jokerAktiv && seite.auf.includes(hz.joker)) angriff *= HALBZEIT.joker.angriff;
  return { angriff, abwehr };
}
// Notizen des Co-Trainers zur Schwäche des Gegners und drei Gegenmittel zur Wahl. Fester Zufall: gleiche Notizen nach dem Neuladen.
// Normal gibt es zwei Notizen, nur eine stimmt; kennt der Scout die Schwäche (Auftrag „Gegner ausspähen“), eine sichere.
export function analyse(stand) {
  const seite = meineSeite(stand), hz = seite?.hz, sp = meinSpiel(stand);
  if (!hz || !sp) return null;
  const r = zufall(((stand.lauf?.zufall ?? 1) ^ 0x7a11e) >>> 0), S = HALBZEIT.schwaechen, gegner = sp.seiten.find(x => x !== seite), gv = stand.vereine[gegner.id];
  const nach = id => S.find(x => x.id === id), sicher = kenntSchwaeche(stand), ids = sicher ? [hz.schwaeche] : [...hz.tipp];
  const spieler = pos => { const leute = gegner.auf.map(id => id && spielerVon(gv, id)).filter(s => s && s.pos === pos); return leute.length ? r.wahl(leute).name : 'ihr Mann'; };
  const notizen = ids.map(id => { const w = nach(id), t = r.wahl(w.hinweise); return t.replace('{spieler}', spieler(w.pos)).replace(/^ihr Mann/, 'Ihr Mann'); });
  const dritte = r.wahl(S.filter(x => !hz.tipp.includes(x.id))).mittel, optionen = [...hz.tipp.map(id => nach(id).mittel), dritte];
  for (let i = optionen.length - 1; i > 0; i--) { const j = r.ganz(0, i); [optionen[i], optionen[j]] = [optionen[j], optionen[i]]; }
  return { notizen, optionen, sicher, gewaehlt: hz.mittel, richtig: hz.mittel ? nach(hz.schwaeche).mittel : '', schwaeche: hz.mittel ? nach(hz.schwaeche).name : '' };
}
function torGewichte(hz, m) {
  if (!hz) return null;
  const g = {};
  if (m > 45 && hz.fokus) g[hz.fokus] = HALBZEIT.fokus.gewicht;
  if (hz.jokerAktiv && hz.joker) g[hz.joker] = (g[hz.joker] ?? 1) * HALBZEIT.joker.gewicht;
  return g;
}
// Co-Trainer-Tipp: hat der Scout den Gegner ausgespäht, weiß er die Schwäche genau, sonst nennt er zwei Möglichkeiten.
export function schwaecheTipp(stand) {
  const hz = meineSeite(stand)?.hz; if (!hz) return [];
  return kenntSchwaeche(stand) ? [hz.schwaeche] : [...hz.tipp];
}
export const praemieBetrag = stand => Math.max(50, rundeGeld(wochenGehaelter(eigenerVerein(stand)) * HALBZEIT.praemie.anteil));
// Eine Halbzeit-Entscheidung treffen. art: 'mittel' | 'fokus' | 'praemie'. Nur in der Halbzeit.
export function planSetzen(stand, art, wert) {
  const lauf = stand.lauf, seite = meineSeite(stand), hz = seite?.hz;
  if (!lauf || !hz || !istHalbzeit(lauf)) return { ok: false, grund: 'Nur in der Halbzeit' };
  if (art === 'mittel' && (wert === '' || HALBZEIT.schwaechen.some(x => x.mittel === wert))) {
    if (hz.mittel) return { ok: false, grund: 'Die Gegenmaßnahme steht schon' };
    hz.mittel = wert;
    if (wert) return { ok: true, treffer: HALBZEIT.schwaechen.find(x => x.id === hz.schwaeche).mittel === wert };
  }
  else if (art === 'fokus' && (wert === 0 || spielerAufPlatz(stand, seite).some(k => k.s?.id === wert && k.pos !== 'TW'))) hz.fokus = wert;
  else if (art === 'praemie' && typeof wert === 'boolean') {
    if (wert === hz.praemie) return { ok: true };
    hz.praemie = wert;
    seite.moral = Math.round(seite.moral * (wert ? HALBZEIT.praemie.moral : 1 / HALBZEIT.praemie.moral) * 1000) / 1000;
  }
  else return { ok: false, grund: 'Diese Wahl gibt es nicht' };
  return { ok: true };
}
// Nach dem Abpfiff: Prämie bei Sieg. Liefert Texte für den Spielbericht.
function planNachSpiel(stand, seite, sieg) {
  const hz = seite?.hz, texte = [];
  if (!hz) return texte;
  if (hz.praemie && sieg) { const b = praemieBetrag(stand); buche(stand, 'gehaelter', -b); texte.push(`Siegprämie ausgezahlt: ${euro(b)}`); }
  return texte;
}

// ---------- Eine Minute ----------
function ki(stand, sp, i, m, r, ereignisse) {
  const seite = sp.seiten[i];
  const grenze = KI_WECHSEL + (m > 90 ? 1 : 0);
  if (seite.id === stand.eigen || seite.wechsel >= grenze) return;
  const slots = FORMATIONEN[seite.formation];
  // Leerer Platz (Verletzung): passenden Ersatz bringen
  let platzIndex = seite.auf.findIndex((id, p) => !id && !seite.gesperrt.includes(p));
  // Ab der 60. Minute: müdesten Spieler auswechseln
  if (platzIndex < 0 && [60, 70, 80, 100].includes(m)) {
    const muede = seite.auf.map((id, p) => ({ p, k: id ? seite.kond[id] : 999 })).filter(x => slots[x.p].pos !== 'TW').sort((a, b) => a.k - b.k)[0];
    if (muede && muede.k < 75) platzIndex = muede.p;
  }
  if (platzIndex < 0) return;
  const pos = slots[platzIndex].pos, bank = bankVon(stand, seite);
  const best = bank.sort((a, b) => wertAuf(b, pos, seite.kond[b.id]) - wertAuf(a, pos, seite.kond[a.id]))[0];
  if (!best) return;
  const e = wechsle(stand, seite, platzIndex, best.id, m, grenze);
  if (e.ok) ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'wechsel', spieler: e.rein.name, raus: e.raus?.name ?? 'den Verletzten' });
}

// Der Computer-Trainer reagiert auf den Spielstand: hinten = alles nach vorn, knapp vorne = Ergebnis halten.
// Nach einer Roten Karte stellt er auf eine Viererkette mit weniger Sturm um.
export const KI_TAKTIK_MINUTEN = [60, 70, 75, 80, 85, 100];
function kiTaktik(stand, sp, i, m, ereignisse) {
  const seite = sp.seiten[i];
  if (seite.id === stand.eigen) return;
  if (seite.platte.length > (seite.umgestellt ?? 0)) { // nach Rot: Formation mit einem Stürmer weniger
    seite.umgestellt = seite.platte.length;
    const ziel = { '4-3-3': '4-4-2', '4-4-2': '4-2-3-1', '3-5-2': '4-2-3-1' }[seite.formation];
    if (ziel && stelleUm(stand, seite, ziel)) ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'umstellung', text: ziel });
  }
  if (!KI_TAKTIK_MINUTEN.includes(m)) return;
  const d = sp.tore[i] - sp.tore[1 - i];
  const grund = stand.vereine[seite.id].taktik ?? 'aus';
  const [t, p] = d < 0 ? (m >= 75 ? ['off', 'hoch'] : ['off', 'normal']) : d === 1 && m >= 80 ? ['def', 'tief'] : [grund, 'normal'];
  if (t === seite.taktik && p === (seite.pressing ?? 'normal')) return;
  const vorher = seite.taktik;
  seite.taktik = t; seite.pressing = p;
  if (t !== vorher) ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'kiTaktik', text: TAKTIKEN.find(x => x.id === t).name });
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
  const ereignisse = [], w = sp.seiten.map(seite => seitenWerte(stand, seite, m)), mf = MINUTEN_FAKTOR;
  if (!plus) for (const i of [0, 1]) { kiTaktik(stand, sp, i, m, ereignisse); ki(stand, sp, i, m, r, ereignisse); }
  // Ballbesitz
  const b0 = (w[0].angriff + w[0].abwehr) * 1.04, b1 = w[1].angriff + w[1].abwehr, anteil = b0 / Math.max(0.1, b0 + b1);
  sp.stat[0].besitz += anteil; sp.stat[1].besitz += 1 - anteil;
  for (const i of [0, 1]) {
    const a = w[i], d = w[1 - i];
    const heim = WERTE.heimvorteil + (sp.heim === stand.eigen && stand.verein?.stadion.heizung ? VEREIN.heizung : 0);
    const hilfe = sp.seiten[1 - i].id === stand.eigen ? abwehrHilfe(stand, m, sp.pokal || istPokal(stand.lauf)) : 0, tw = 1 - hilfe;
    const xg = WERTE.toreSchnitt * Math.pow(a.angriff / Math.max(0.1, d.abwehr), 2) * (i === 0 ? heim : 2 - heim) * tw;
    if (hilfe > 0) merkeNutzen(stand, 'tw', xg / tw * hilfe / 90 * mf);
    if (r.zahl() < xg / WERTE.chanceZuTor / 90 * mf) {
      const hz = sp.seiten[i].hz, k = zufallsSpieler(stand, sp.seiten[i], r, undefined, torGewichte(hz, m)), name = k?.s?.name ?? 'jemand';
      const tor = r.zahl() < WERTE.chanceZuTor;
      sp.stat[i].schuesse++;
      if (tor) {
        sp.tore[i]++; sp.stat[i].aufsTor++; sp.tore_liste.push({ minute: m, ...(plus ? { plus } : {}), seite: i, name, id: k?.s?.id ?? 0 });
        const fokus = !!hz && m > 45 && hz.fokus === k?.s?.id, joker = !!hz?.jokerAktiv && hz.joker === k?.s?.id;
        if (fokus) sp.seiten[i].moral = Math.min(1.45, Math.round(sp.seiten[i].moral * HALBZEIT.fokus.tor * 1000) / 1000); // Fokus-Spieler trifft: Mannschaft wächst
        ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'tor', spieler: name, ...(fokus ? { fokus } : {}), ...(joker ? { joker } : {}) });
      }
      else if (r.zahl() < 0.35) { sp.stat[i].aufsTor++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'parade', spieler: torwartName(stand, sp.seiten[1 - i]) }); }
      else if (r.zahl() < 0.3) { sp.stat[i].ecken++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'ecke', spieler: name }); }
      else ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'chance', spieler: name });
    }
  }
  // Fouls und Karten
  const f0 = spielweise(sp.seiten[0]).foul, f1 = spielweise(sp.seiten[1]).foul;
  if (r.zahl() < WERTE.foulJeMinute * mf * (f0 + f1) / 2) {
    const i = f0 === f1 ? r.ganz(0, 1) : r.zahl() < f0 / (f0 + f1) ? 0 : 1, seite = sp.seiten[i], k = zufallsSpieler(stand, seite, r, { ST: 1, MF: 1.5, AB: 2, TW: 0.1 });
    if (k?.s) {
      const x = r.zahl();
      if (x < WERTE.rotAnteil) { verlaesst(seite, k.platz, m, true); sp.stat[i].rot++; seite.platte.push({ id: k.s.id, sperre: 2 }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'rot', spieler: k.s.name }); }
      else if (x < WERTE.rotAnteil + WERTE.gelbAnteil) {
        if (seite.gelb.includes(k.s.id)) { verlaesst(seite, k.platz, m, true); sp.stat[i].rot++; seite.platte.push({ id: k.s.id, sperre: 1 }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'gelbrot', spieler: k.s.name }); }
        else { seite.gelb.push(k.s.id); sp.stat[i].gelb++; ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'gelb', spieler: k.s.name }); }
      } else ereignisse.push({ minute: m, spiel: sp, seite: 1 - i, art: 'foul', spieler: zufallsSpieler(stand, sp.seiten[1 - i], r)?.s?.name ?? 'jemand' });
    }
    const kz = ereignisse.at(-1); // Karten merken (für die Torgefahr-Leiste)
    if (kz?.spiel === sp && kz.minute === m && ['gelb', 'rot', 'gelbrot'].includes(kz.art)) (sp.karten ??= []).push({ minute: m, seite: kz.seite, art: kz.art });
  }
  // Verletzungen
  for (const i of [0, 1]) {
    if (r.zahl() < WERTE.verletzungJeMinute * mf * (sp.seiten[i].id === stand.eigen ? verletzungsFaktor(stand) : 1)) {
      const seite = sp.seiten[i], k = zufallsSpieler(stand, seite, r, { ST: 1, MF: 1, AB: 1, TW: 0.3 });
      if (k?.s) { verlaesst(seite, k.platz, m); seite.neueVerletzte.push({ id: k.s.id, dauer: r.ganz(1, 4) }); ereignisse.push({ minute: m, spiel: sp, seite: i, art: 'verletzung', spieler: k.s.name }); }
    }
  }
  // Kondition sinkt bei allen auf dem Platz
  for (const seite of sp.seiten) { const k = spielweise(seite).kond; for (const id of seite.auf) if (id) seite.kond[id] = Math.max(0, seite.kond[id] - WERTE.konditionJeMinute * mf * k); }
  return ereignisse;
}

// Spielt die nächste Minute in allen Partien. Liefert die Ereignisse dieser Minute.
// Nach der 45. und 90. Minute wird die Nachspielzeit angezeigt und danach Minute für Minute gespielt (45+1, 45+2 …).
export function naechsteMinute(stand) {
  const lauf = stand.lauf;
  if (!lauf || laufVorbei(stand)) return [];
  ordne(lauf);
  const r = zufall(lauf.zufall), alle = [], h = lauf.minute >= 90 ? 1 : 0;
  if (verlaengerungSteht(lauf)) { // Anpfiff zur Verlängerung für alle unentschiedenen Partien
    lauf.verl = 1;
    for (const sp of lauf.spiele) if (remis(sp)) { sp.nv = true; bisZurVerlaengerung(sp); alle.push({ minute: 90, spiel: sp, seite: 0, art: 'verlaengerung' }); }
  }
  if (lauf.minute < 90 && (lauf.minute === 45) && lauf.nach[0] >= 0 && lauf.plus < lauf.nach[0]) lauf.plus++;
  else if (lauf.minute === 90 && lauf.verl !== 1 && lauf.nach[1] >= 0 && lauf.plus < lauf.nach[1]) lauf.plus++;
  else { lauf.minute++; lauf.plus = 0; }
  const m = lauf.minute;
  for (const sp of lauf.spiele) if (spielLaeuft(lauf, sp)) alle.push(...spielMinute(stand, sp, m, r, lauf.plus));
  if ((m === 45 || m === 90) && lauf.plus === 0) {
    const hh = m === 90 ? 1 : 0;
    for (const sp of lauf.spiele) { sp.nach[hh] = nachspielzeit(sp, hh, r); alle.push({ minute: m, spiel: sp, seite: 0, art: 'nachspielzeit', nach: sp.nach[hh] }); }
    lauf.nach[hh] = Math.max(...lauf.spiele.map(sp => sp.nach[hh]));
  }
  if (m === 105 && lauf.verl === 1) for (const sp of lauf.spiele) if (sp.nv) alle.push({ minute: m, spiel: sp, seite: 0, art: 'seitenwechsel' });
  if (istPokal(lauf) && lauf.verl < 0 && regulaerVorbei(lauf) && !lauf.spiele.some(remis)) lauf.verl = 0;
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
// Wer zur Verlängerung auf dem Platz steht, spielt bis zur 120. Minute (sofern er nicht vorher raus muss).
function bisZurVerlaengerung(sp) { for (const se of sp.seiten) for (const id of se.auf) if (id && se.einsatz[id]) se.einsatz[id][1] = 120; }
export function verlaengerung(stand, sp, r) {
  const vorher = [...sp.tore];
  bisZurVerlaengerung(sp);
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
  if (kenntSchwaeche(stand)) merkeNutzen(stand, 'scout', 1);
  const r = zufall(lauf.zufall), naechstes = naechstesSpiel(stand), eigen = eigenerVerein(stand);
  const alle = [...lauf.spiele, ...andereLigen(stand, r)]; // die Nachbarligen spielen im Hintergrund
  for (const sp of alle) eintragen(stand.tabelle, { heim: sp.heim, gast: sp.gast, th: sp.tore[0], tg: sp.tore[1] });
  // Alte Sperren und Verletzungen laufen einen Spieltag ab, dann kommen die neuen dazu
  for (const v of Object.values(stand.vereine)) for (const s of v.kader) { s.verletzt = Math.max(0, (s.verletzt || 0) - 1); s.sperre = Math.max(0, (s.sperre || 0) - 1); }
  const kartenText = [];
  for (const sp of alle) for (const seite of sp.seiten) {
    const v = stand.vereine[seite.id], meins = seite.id === stand.eigen;
    for (const s of v.kader) {
      const e = seite.einsatz[s.id];
      const coHilfe = meins ? stabWert(stand, 'erholung') : 0, gespielt = e && e[1] > e[0];
      if (e) nachEinsatz(s, e[1] - e[0]); // Spiel kostet Frische nach Minuten und Belastbarkeit, danach erholen sich alle
      if (meins) merkeNutzen(stand, 'co', (100 - s.frische) * coHilfe);
      erholen(s, WERTE.erholung + coHilfe, gespielt ? (meins ? stabWert(stand, 'lockern') : 0) : WERTE.bankErholung);
    }
    for (const id of seite.gelb) {
      const s = spielerVon(v, id); s.gelb = (s.gelb || 0) + 1;
      if (s.gelb >= WERTE.gelbSperre) { s.gelb -= WERTE.gelbSperre; s.sperre = Math.max(s.sperre, 1); if (meins) kartenText.push(`${s.name} ist nach der ${WERTE.gelbSperre}. Gelben gesperrt`); }
      else if (meins) kartenText.push(`Gelb: ${s.name}`);
    }
    for (const p of seite.platte) { const s = spielerVon(v, p.id); s.sperre = Math.max(s.sperre, p.sperre); if (meins) kartenText.push(`Platzverweis: ${s.name} (${p.sperre} Sp. Sperre)`); }
    for (const p of seite.neueVerletzte) { if (meins) p.dauer = dauerMitPhysio(stand, p.dauer); const s = spielerVon(v, p.id); s.verletzt = Math.max(s.verletzt, p.dauer); if (meins) kartenText.push(`Verletzt: ${s.name} (${p.dauer} Sp.)`); }
  }
  { const ms = meinSpiel(stand), mi = ms.heim === stand.eigen ? 0 : 1; kartenText.push(...planNachSpiel(stand, ms.seiten[mi], ms.tore[mi] > ms.tore[1 - mi])); }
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
  const einnahmen = geld.einnahmen;
  ferneLigen(stand, stand.spieltag, r);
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
  eigenSpieltag(stand, minuten, sp.tore_liste.filter(t => t.seite === i && t.id).map(t => t.id)); // Debüt, erstes Tor, Liebling der Fans
  if (ergebnis !== 'sieg') medien(stand).moral = Math.round(medien(stand).moral * (1 + stabWert(stand, 'trost')) * 1000) / 1000; // Co-Trainer richtet das Team auf
  scoutTipp(stand);
  vertrauenSpieltag(stand, ergebnis);
  { const st = sp.stat[i]; sponsorenSpieltag(stand, { ergebnis, heim: sp.heim === stand.eigen, tore: ich, karten: st.gelb + st.rot, minuten }); } // Laune der Sponsoren
  vorstandSpieltag(stand, { ergebnis, heim: sp.heim === stand.eigen, tore: ich, minuten }); // Wünsche des Vorstands
  // Pokalrunde unter der Woche: ohne uns im Hintergrund, mit uns als eigener Termin (startePokal)
  if (pokalFaellig(stand) && !imPokal(stand)) pokalRunde(stand);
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
    if (st === eigene || !stand.vereine[ids[0]]) return; // ferne Ligen ohne Kader: welt.js
    for (const [h, g] of spielplan(ids)[stand.spieltag] ?? []) spiele.push(testSpiel(stand, h, g, r).sp);
  });
  return spiele;
}

// Ganzer Spieltag ohne Eingreifen (für Tests, Massensimulation und KI-Partien).
// Ganzer Spieltag ohne Eingreifen (Tests, Simulation): eine anstehende Pokalrunde wird danach gleich mitgespielt.
export function spieltagSpielen(stand) { starteSpieltag(stand); const e = beendeSpieltag(stand); if (pokalFaellig(stand)) pokalRunde(stand); return e; }

// Pokalabend beenden: Restminuten (auch der Verlängerung) spielen, Elfmeterschießen, Auswertung, Post.
export function beendePokal(stand) {
  const lauf = stand.lauf;
  if (!istPokal(lauf)) return null;
  for (let i = 0; i < 300 && !laufVorbei(stand); i++) naechsteMinute(stand);
  const r = zufall(lauf.zufall);
  // Wer bis zum Ende auf dem Platz stand, hat bis zum Abpfiff seiner Partie gespielt
  for (const sp of lauf.spiele) for (const se of sp.seiten) for (const e of Object.values(se.einsatz)) e[1] = Math.min(e[1], sp.nv ? 120 : 90);
  const e = pokalLiveAuswerten(stand, lauf, r);
  const ms = lauf.spiele.find(x => x.heim === stand.eigen || x.gast === stand.eigen), m = e.meins;
  if (ms && m) { const sieger = m.th !== m.tg ? (m.th > m.tg ? m.heim : m.gast) : (m.elf?.[0] > m.elf?.[1] ? m.heim : m.gast); planNachSpiel(stand, ms.seiten[ms.heim === stand.eigen ? 0 : 1], sieger === stand.eigen); }
  stand.zufall = (stand.zufall ^ r.s) >>> 0;
  delete stand.lauf;
  return e;
}

// Einzelnes Spiel ohne Wertung (für Tests der Spielstärke): liefert nur die Tore.
export function testSpiel(stand, heimId, gastId, r, pokal = false) {
  const sp = { ...(pokal ? { pokal } : {}), heim: heimId, gast: gastId, tore: [0, 0], stat: [neueStatistik(), neueStatistik()], seiten: [neueSeite(stand.vereine[heimId]), neueSeite(stand.vereine[gastId])], tore_liste: [] };
  ganzesSpiel(stand, sp, r);
  return { th: sp.tore[0], tg: sp.tore[1], sp };
}
