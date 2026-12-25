// Halbzeit des eigenen Vereins: Ansprache mit Stimmungsbarometer, Bericht des Co-Trainers mit taktischer Entscheidung und ein Kniff aus drei Karten.
// Texte und Zahlen in daten/halbzeit.js, daten/ansprachen.js und daten/spiellagen.js.
// hz = { lage ('' = noch keine), wer (genannte Spieler, id je Rolle), mittel (gewählter Plan), temp (Barometer 0–100), hand (ausliegende Sätze), gesagt (Sätze bisher), rede (Moral durch die Ansprache, 0 = noch keine), redner (genannter Spieler), karten [{ id, spieler }], kniff, praemie, fokus, joker, jokerAktiv, kurve, socken }
// Alles kommt aus einem eigenen festen Zufall. Der Spielverlauf ohne Eingriffe bleibt gleich, und Neuladen ändert nichts.
import { redeMoral, anrede } from './trainer.js';
import { HALBZEIT, KNIFFE } from '../daten/halbzeit.js';
import { REDE, LAUNEN, SAETZE } from '../daten/ansprachen.js';
import { LAGEN } from '../daten/spiellagen.js';
import { zufall } from './zufall.js';
import { rundeGeld } from './geld.js';
import { scoutHilft, personVon } from './stab.js';
import { eigenerVerein, spielerVon, wochenGehaelter, buche, euro, wertAuf, stufeVon } from './liga.js';
import { meinSpiel, meineSeite, istHalbzeit, bankVon, spielerAufPlatz, wechsle, maxWechselJetzt } from './spieltag.js';

const wuerfel = (stand, salz) => zufall(((stand.lauf?.zufall ?? 1) ^ salz) >>> 0);
const mische = (liste, r) => { const l = [...liste]; for (let i = l.length - 1; i > 0; i--) { const j = r.ganz(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const aendereMoral = (seite, f) => { seite.moral = Math.max(0.5, Math.min(1.45, Math.round(seite.moral * f * 1000) / 1000)); };
const lageVon = hz => LAGEN.find(x => x.id === hz?.lage) ?? null;

export function neuerPlan() {
  return { lage: '', wer: {}, mittel: '', temp: -1, hand: [], gesagt: [], redner: 0, rede: 0, karten: [], kniff: '', praemie: false, fokus: 0, joker: 0, jokerAktiv: false, kurve: false, socken: false };
}
// Plan in der Pause. Laufende Spiele von vor dem Umbau bekommen die fehlenden Felder.
function planJetzt(stand) {
  const hz = meineSeite(stand)?.hz;
  if (!hz || !istHalbzeit(stand.lauf)) return null;
  if (!lageVon(hz)) { hz.lage = ''; hz.wer = {}; hz.mittel = ''; delete hz.schwaeche; } // auch Halbzeiten mit einem früheren Bericht
  if (!Array.isArray(hz.hand)) { hz.temp = -1; hz.hand = []; hz.gesagt = []; hz.redner = 0; delete hz.redeMuede; }
  hz.rede ??= 0; hz.karten ??= []; hz.kniff ??= ''; hz.kurve ??= false; hz.socken ??= false;
  return hz;
}

// ---------- Ansprache ----------
// Zahlen der ersten Hälfte aus Sicht des eigenen Vereins
export function ersteHaelfte(stand) {
  const sp = meinSpiel(stand), i = sp.heim === stand.eigen ? 0 : 1, a = sp.stat[i], z = sp.stat[1 - i], summe = a.besitz + z.besitz;
  const gegentore = sp.tore_liste.filter(t => t.seite !== i);
  return { d: sp.tore[i] - sp.tore[1 - i], schuesse: a.schuesse, gegner: z.schuesse, besitz: summe ? Math.round(100 * a.besitz / summe) : 50, gelb: a.gelb, rot: a.rot, spaet: gegentore.some(t => t.minute >= 38) };
}
export function kabinenLaune(stand) {
  const e = ersteHaelfte(stand);
  if (e.rot || e.gelb >= 2) return 'hitzig';
  if (e.d <= -2 || (e.d < 0 && e.spaet)) return 'geknickt';
  if (e.d > 0) return e.d >= 2 || e.gegner >= e.schuesse ? 'bequem' : 'hungrig';
  if (e.schuesse - e.gegner >= 2) return 'gluecklos';
  if (!e.schuesse || e.gegner - e.schuesse >= 2) return 'schlaefrig';
  return 'wartend';
}
export const kabinenZitat = stand => wuerfel(stand, 0x31c7).wahl(LAUNEN[kabinenLaune(stand)].zitate);
export const stufeBei = temp => REDE.stufen.find(x => temp <= x.bis) ?? REDE.stufen.at(-1);
const satzVon = id => { const [art, nr] = id.split('-'); return SAETZE[art]?.[nr]; };
export const satzOk = id => typeof id === 'string' && /^[a-z]+-\d+$/.test(id) && !!satzVon(id);
// Wirkung einer Art auf diese Laune, in Punkten auf dem Barometer
function spanne(laune, art) {
  const a = REDE.arten[art], mal = LAUNEN[laune].eigen?.art === art ? LAUNEN[laune].eigen.mal : 1;
  return [Math.round(a.von * mal), Math.round(a.bis * mal)];
}
// Legt für eine Art einen neuen Satz aus, der länger nicht zu hören war.
function neuerSatz(stand, hz, art, runde) {
  const alle = SAETZE[art].map((_, i) => `${art}-${i}`).filter(id => !hz.hand.includes(id) && !hz.gesagt.includes(id)), zuletzt = stand.reden ?? [], frisch = alle.filter(id => !zuletzt.includes(id));
  const id = wuerfel(stand, 0x31c7 + runde * 101 + Object.keys(REDE.arten).indexOf(art) * 13).wahl(frisch.length ? frisch : alle);
  stand.reden = [...zuletzt.filter(x => x !== id), id].slice(-REDE.gemerkt);
  return id;
}
// Alles fürs Fenster: Barometer, drei Sätze mit Spanne, letzte Reaktion, Rest der Sätze
export function kabine(stand) {
  const hz = planJetzt(stand);
  if (!hz) return null;
  const laune = kabinenLaune(stand), l = LAUNEN[laune], arten = Object.keys(REDE.arten);
  if (hz.temp < 0) {
    hz.temp = Math.max(3, Math.min(97, l.start + wuerfel(stand, 0x7e39).ganz(-REDE.streuung, REDE.streuung)));
    hz.redner = wuerfel(stand, 0x4e3e).wahl(feldspieler(stand, meineSeite(stand))).s.id;
  }
  if (hz.hand.length !== arten.length) for (const art of arten) hz.hand.push(neuerSatz(stand, hz, art, 0));
  const name = spielerVon(eigenerVerein(stand), hz.redner)?.name ?? 'Der Kapitän', fuelle = t => t.replaceAll('{name}', name), rest = REDE.saetze - hz.gesagt.length, letzter = hz.gesagt.at(-1);
  return {
    temp: hz.temp, stufe: stufeBei(hz.temp), rest, tempo: REDE.zeiger.tempo + REDE.zeiger.schneller * hz.gesagt.length, moral: hz.rede, zitat: letzter ? fuelle(satzVon(letzter)[1]) : anrede(stand, kabinenZitat(stand)), gesagt: letzter ? fuelle(satzVon(letzter)[0]) : '', tipp: l.tipp,
    saetze: hz.hand.map((id, i) => ({ id, art: arten[i], wirkt: REDE.arten[arten[i]].name, spanne: spanne(laune, arten[i]), text: fuelle(satzVon(id)[0]) }))
  };
}
// Einen der drei Sätze sagen. anteil (0 bis 1) = wo der Spieler den Zeiger in der Spanne gestoppt hat. Die Moral folgt immer dem aktuellen Stand des Barometers, aufhören geht jederzeit.
export function sageSatz(stand, id, anteil = 0.5) {
  const hz = planJetzt(stand), k = kabine(stand);
  if (!hz) return { ok: false, grund: 'Nur in der Halbzeit' };
  if (!k.rest) return { ok: false, grund: 'Sie haben genug gehört' };
  const s = k.saetze.find(x => x.id === id);
  if (!s) return { ok: false, grund: 'Dieser Satz liegt nicht aus' };
  const vorher = hz.temp, runde = hz.gesagt.length + 1, [von, bis] = s.spanne, wo = Math.max(0, Math.min(1, Number(anteil) || 0));
  hz.temp = Math.max(0, Math.min(100, Math.round(vorher + von + (bis - von) * wo)));
  hz.gesagt.push(id);
  const stufe = stufeBei(hz.temp);
  const moral = redeMoral(stand, stufe.moral);
  aendereMoral(meineSeite(stand), moral / (hz.rede || 1));
  hz.rede = moral; stand.lauf.ansprache = 'rede';
  const platz = hz.hand.indexOf(id);
  hz.hand[platz] = neuerSatz(stand, hz, s.art, runde);
  return { ok: true, vorher, temp: hz.temp, stufe, text: s.text, folge: kabine(stand).zitat };
}

// ---------- Bericht des Co-Trainers ----------
// Wer steht auf diesen Positionen? Fehlt dort jeder (Platzverweis), zählen alle übrigen.
const elfVon = (stand, se, pos) => { const l = spielerAufPlatz(stand, se).filter(k => k.s), p = l.filter(k => pos.includes(k.pos)); return (p.length ? p : l).map(k => k.s); };
// Zahlen, nach denen sich eine passende Lage richtet. fit und gfit = mittlere Frische beider Mannschaften, sys und wirsys = Formationen, tempo, luft und ihrTempo = Vergleich der Spielerwerte (siehe daten/spiellagen.js)
export function lageZahlen(stand) {
  const seite = meineSeite(stand), sp = meinSpiel(stand), gegner = sp.seiten.find(x => x !== seite), e = ersteHaelfte(stand);
  const fit = se => { const l = feldspieler(stand, se).map(k => frischeVon(se, k.s)); return l.length ? l.reduce((a, x) => a + x, 0) / l.length : 0; };
  const wer = genannte(stand, seite, gegner), wert = (se, id, w) => elfVon(stand, se, ['AB', 'MF', 'ST']).find(s => s.id === id)?.werte[w] ?? 0, mittel = (se, pos, w) => { const l = elfVon(stand, se, pos); return l.reduce((a, s) => a + s.werte[w], 0) / l.length; };
  return { ...e, fit: fit(seite), gfit: fit(gegner), taktik: gegner.taktik, pressing: gegner.pressing ?? 'normal', sys: gegner.formation, wirsys: seite.formation,
    tempo: wert(seite, wer.schnell, 'tmp') - wert(gegner, wer.lahm, 'tmp'), luft: wert(seite, wer.kopf, 'kra') - mittel(gegner, ['AB'], 'kra'), ihrTempo: wert(gegner, wer.flink, 'tmp') - mittel(seite, ['AB'], 'tmp') };
}
// Steht der Gegner laut Taktikfenster anders, als die Lage behauptet, passt sie nicht.
export const passtLage = (l, e) => (l.wie !== 'offensiv' || (e.taktik !== 'def' && e.pressing !== 'tief')) && (l.wie !== 'defensiv' || (e.taktik !== 'off' && e.pressing !== 'hoch')) && (!l.wenn || l.wenn(e));
// Wer im Bericht genannt wird: immer der Spieler, dessen Werte dazu passen.
function genannte(stand, seite, gegner) {
  const elf = (se, pos) => elfVon(stand, se, pos);
  const bester = (l, f) => l.reduce((a, z) => (f(z) > f(a) ? z : a)).id, vorn = elf(seite, ['ST']), feld = elf(seite, ['MF', 'ST']), sturm = elf(gegner, ['ST']), pass = bester(elf(seite, ['MF']), s => s.werte.ueb);
  return {
    schnell: bester(feld, s => s.werte.tmp - (s.id === pass ? 100 : 0)), kopf: bester(vorn, s => s.werte.kra), schuss: bester(feld, s => s.werte.tec + s.werte.kra), technik: bester(feld, s => s.werte.tec), pass, sechser: bester(elf(seite, ['MF']), s => s.werte.kra), aufbau: bester(elf(seite, ['AB']), s => s.werte.ueb),
    lahm: bester(elf(gegner, ['AB']), s => -s.werte.tmp), star: bester(elf(gegner, ['MF']), s => s.werte.ueb + s.werte.tec), spitze: bester(sturm, s => s.werte.tec + s.werte.tmp), flink: bester(sturm, s => s.werte.tmp), turm: bester(sturm, s => s.werte.kra - s.werte.tmp), gtw: bester(elf(gegner, ['TW']), s => s.werte.tor)
  };
}
// Sucht einmal je Halbzeit eine Lage aus, die zum Spiel passt und länger nicht dran war.
function waehleLage(stand, hz) {
  if (hz.lage) return;
  const e = lageZahlen(stand), passend = LAGEN.filter(l => passtLage(l, e)), zuletzt = stand.lagen ?? [], themen = zuletzt.slice(-HALBZEIT.themenGemerkt).map(id => id.split('-')[0]);
  const neu = passend.filter(l => !zuletzt.includes(l.id)), frisch = neu.filter(l => !themen.includes(l.thema));
  const seite = meineSeite(stand);
  // Erst das Thema, dann der Fall. Themen zur Formation des Gegners kommen öfter, weil sie nur gegen eine von fünf Formationen passen.
  const w = wuerfel(stand, 0x4a12b), wahl = frisch.length ? frisch : neu.length ? neu : passend, topf = [...new Map(wahl.map(l => [l.thema, l.gewicht])).entries()].flatMap(([t, n]) => Array(n).fill(t)), thema = w.wahl(topf);
  hz.lage = w.wahl(wahl.filter(l => l.thema === thema)).id;
  hz.wer = genannte(stand, seite, meinSpiel(stand).seiten.find(x => x !== seite));
  stand.lagen = [...zuletzt.filter(id => id !== hz.lage), hz.lage].slice(-HALBZEIT.lagenGemerkt);
}
// Bericht und Antworten fürs Fenster. Hat der Scout den Gegner ausgespäht (stab.js), ist eine falsche Antwort schon gestrichen (nie die vertretbare).
export function bericht(stand) {
  const hz = planJetzt(stand);
  if (!hz) return null;
  waehleLage(stand, hz);
  const l = lageVon(hz), r = wuerfel(stand, 0x7a11e), leute = Object.values(stand.vereine).filter(v => meinSpiel(stand).seiten.some(s => s.id === v.id));
  const name = id => leute.map(v => spielerVon(v, id)).find(Boolean)?.name ?? 'einer von ihnen', fuelle = t => t.replace(/\{(\w+)\}/g, (_, w) => name(hz.wer[w]));
  const nein = mische(Object.keys(l.nein), r), weg = scoutHilft(stand) ? nein.find(id => id !== l.ok) : '';
  const antworten = mische(Object.keys(l.optionen), r).map(id => ({ id, text: fuelle(l.optionen[id].text), gestrichen: id === weg })), co = personVon(stand, 'co');
  const kopf = { wer: co ? `${co.name}, Co-Trainer` : 'Dein Co-Trainer', text: fuelle(`${l.gegner} ${l.wir}`), antworten, gewaehlt: hz.mittel };
  if (!hz.mittel) return kopf;
  const note = urteil(l, hz.mittel);
  return { ...kopf, note, richtig: l.best, grund: fuelle(l.grund), warum: note === 'treffer' ? '' : fuelle(l.nein[hz.mittel] ?? ''), teil: l.optionen[hz.mittel].teil, wirkung: HALBZEIT[note] };
}
// treffer = beste Wahl, vertretbar = zweite Wahl, daneben = falsch
const urteil = (l, id) => (id === l.best ? 'treffer' : id === l.ok ? 'vertretbar' : 'daneben');
export function setzeMittel(stand, id) {
  const hz = planJetzt(stand), b = bericht(stand);
  if (!hz) return { ok: false, grund: 'Nur in der Halbzeit' };
  if (hz.mittel) return { ok: false, grund: 'Der Plan steht schon' };
  if (!b.antworten.some(a => a.id === id && !a.gestrichen)) return { ok: false, grund: 'Diese Antwort gibt es nicht' };
  hz.mittel = id;
  return { ok: true, note: urteil(lageVon(hz), id) };
}

// ---------- Kniffe ----------
export const praemieBetrag = stand => Math.max(50, rundeGeld(wochenGehaelter(eigenerVerein(stand)) * HALBZEIT.praemie.anteil));
export const freibierBetrag = stand => Math.max(20, rundeGeld(wochenGehaelter(eigenerVerein(stand)) * HALBZEIT.freibier.anteil));
const frischeVon = (seite, s) => seite.kond[s.id] ?? s.frische;
const feldspieler = (stand, seite) => spielerAufPlatz(stand, seite).filter(k => k.s && k.pos !== 'TW');
// Wen ersetzt der Joker? Den Schwächsten auf seiner Position.
function jokerPlatz(stand, seite, joker) {
  return feldspieler(stand, seite).filter(k => k.pos === joker.pos).sort((a, z) => wertAuf(a.s, a.pos, frischeVon(seite, a.s)) - wertAuf(z.s, z.pos, frischeVon(seite, z.s)))[0] ?? null;
}
const muedeste = (stand, seite) => feldspieler(stand, seite).map(k => k.s).sort((a, z) => frischeVon(seite, a) - frischeVon(seite, z)).slice(0, HALBZEIT.eis.anzahl);
function teileAus(stand, seite) {
  const r = wuerfel(stand, 0x5ca4d), pool = [{ id: 'praemie', spieler: 0 }, { id: 'disco', spieler: 0 }, { id: 'socken', spieler: 0 }];
  const bank = bankVon(stand, seite).filter(s => s.pos !== 'TW' && jokerPlatz(stand, seite, s)).sort((a, z) => wertAuf(z, z.pos, frischeVon(seite, z)) - wertAuf(a, a.pos, frischeVon(seite, a))).slice(0, 4);
  if (bank.length && seite.wechsel < maxWechselJetzt(stand.lauf)) pool.push({ id: 'joker', spieler: r.wahl(bank).id });
  const sturm = feldspieler(stand, seite).filter(k => k.pos === 'ST').sort((a, z) => wertAuf(z.s, 'ST', frischeVon(seite, z.s)) - wertAuf(a.s, 'ST', frischeVon(seite, a.s)))[0];
  if (sturm) pool.push({ id: 'fokus', spieler: sturm.s.id });
  const m = muedeste(stand, seite);
  if (m.length && frischeVon(seite, m.at(-1)) <= 75) pool.push({ id: 'eis', spieler: 0 });
  if (meinSpiel(stand).heim === stand.eigen) pool.push({ id: 'freibier', spieler: 0 });
  return mische(pool, r).slice(0, HALBZEIT.karten);
}
// Die ausliegenden Karten mit fertigen Texten. moeglich = false, wenn ein Wechsel die Karte inzwischen verhindert.
export function kniffKarten(stand) {
  const hz = planJetzt(stand), seite = meineSeite(stand);
  if (!hz) return [];
  if (!hz.karten.length) hz.karten = teileAus(stand, seite);
  return hz.karten.map(k => {
    const text = KNIFFE[k.id], s = k.spieler ? spielerVon(eigenerVerein(stand), k.spieler) : null, gespielt = hz.kniff === k.id, disco = gespielt && k.id === 'disco', gut = !disco || !!hz.discoGut;
    const raus = k.id === 'joker' && s && !gespielt ? jokerPlatz(stand, seite, s) : null;
    const moeglich = k.id === 'joker' ? !!raus && seite.wechsel < maxWechselJetzt(stand.lauf) && bankVon(stand, seite).some(x => x.id === k.spieler) : k.id !== 'fokus' || seite.auf.includes(k.spieler);
    const werte = { name: s?.name ?? '', raus: raus?.s.name ?? 'einen Mitspieler', betrag: euro(k.id === 'freibier' ? freibierBetrag(stand) : praemieBetrag(stand)) };
    const fuelle = t => t.replace(/\{(\w+)\}/g, (_, w) => werte[w] ?? '');
    return { id: k.id, spieler: k.spieler, platz: raus?.platz ?? -1, name: text.name, symbol: text.symbol, plus: fuelle(text.plus), minus: fuelle(text.minus), folge: disco ? text[gut ? 'gut' : 'schlecht'] : fuelle(text.folge), wirkung: disco ? `Moral ${gut ? '+7' : '−4'} %` : k.id === 'joker' ? 'Angriff +7 %' : fuelle(text.plus), gut, moeglich, gespielt };
  });
}
// Eine Karte spielen (nur eine je Halbzeit). Liefert den Satz für Ticker und Fenster.
export function spieleKniff(stand, id) {
  const hz = planJetzt(stand), seite = meineSeite(stand), H = HALBZEIT;
  if (!hz) return { ok: false, grund: 'Nur in der Halbzeit' };
  if (hz.kniff) return { ok: false, grund: 'Es ist nur ein Kniff je Spiel erlaubt' };
  const k = kniffKarten(stand).find(x => x.id === id);
  if (!k) return { ok: false, grund: 'Diese Karte liegt nicht aus' };
  if (!k.moeglich) return { ok: false, grund: 'Das geht nach deinem Wechsel nicht mehr' };
  let text = k.folge, gut = true;
  if (id === 'praemie') { hz.praemie = true; aendereMoral(seite, H.praemie.moral); }
  else if (id === 'joker') {
    const e = wechsle(stand, seite, k.platz, k.spieler);
    if (!e.ok) return e;
    hz.joker = k.spieler; hz.jokerAktiv = true;
  } else if (id === 'fokus') { hz.fokus = k.spieler; seite.kond[k.spieler] = Math.max(0, seite.kond[k.spieler] - H.fokus.frische); }
  else if (id === 'eis') for (const s of muedeste(stand, seite)) seite.kond[s.id] = Math.min(100, frischeVon(seite, s) + H.eis.frische);
  else if (id === 'disco') { gut = wuerfel(stand, 0xd15c0).zahl() < H.disco.chance; aendereMoral(seite, gut ? H.disco.gut : H.disco.schlecht); text = KNIFFE.disco[gut ? 'gut' : 'schlecht']; hz.discoGut = gut; }
  else if (id === 'freibier') { hz.kurve = true; buche(stand, 'aktionen', -freibierBetrag(stand)); }
  else if (id === 'socken') hz.socken = true;
  hz.kniff = id;
  return { ok: true, text, gut };
}

// ---------- Wirkung im Spiel ----------
// Faktoren auf Angriff und Abwehr in Minute m (Plan und Kniffe nur in der zweiten Hälfte, Schlussoffensive ist Taktik)
export function planWirkung(seite, m) {
  const hz = seite.hz, H = HALBZEIT; let angriff = 1, abwehr = 1;
  if ((seite.schluss || hz?.schluss) && m >= H.schluss.ab) { angriff *= H.schluss.angriff; abwehr *= H.schluss.abwehr; }
  if (!hz || m <= 45) return { angriff, abwehr };
  const lage = hz.mittel && lageVon(hz);
  if (lage && lage.optionen[hz.mittel]) { const f = H[urteil(lage, hz.mittel)]; if (lage.optionen[hz.mittel].teil === 'abwehr') abwehr *= f; else angriff *= f; }
  if (hz.jokerAktiv && seite.auf.includes(hz.joker)) angriff *= H.joker.angriff;
  if (hz.kniff === 'fokus' && seite.auf.includes(hz.fokus)) angriff *= H.fokus.angriff;
  if (hz.kurve) angriff *= H.freibier.angriff;
  return { angriff, abwehr };
}
export function torGewichte(hz, m) {
  if (!hz) return null;
  const g = {};
  if (m > 45 && hz.fokus) g[hz.fokus] = HALBZEIT.fokus.gewicht;
  if (hz.jokerAktiv && hz.joker) g[hz.joker] = (g[hz.joker] ?? 1) * HALBZEIT.joker.gewicht;
  return g;
}
// Tor für Seite i: Der Fokus-Spieler reißt alle mit, die Glückssocken entscheiden sich beim ersten Tor nach der Pause.
export function torFolge(seiten, i, m, fokus) {
  if (fokus) aendereMoral(seiten[i], HALBZEIT.fokus.tor);
  const j = seiten.findIndex(s => s.hz?.socken);
  if (j < 0 || m <= 45) return '';
  seiten[j].hz.socken = false;
  aendereMoral(seiten[j], i === j ? HALBZEIT.socken.gut : HALBZEIT.socken.schlecht);
  return i === j ? 'gut' : 'schlecht';
}
// Nach dem Abpfiff: Prämie bei Sieg und ein Rückblick auf die Pause für den Spielbericht
export function planNachSpiel(stand, seite, sieg) {
  const hz = seite?.hz, texte = [];
  if (!hz) return texte;
  const pause = [];
  if (hz.rede) pause.push(hz.rede > 1.02 ? 'Ansprache saß' : hz.rede >= 1 ? 'Ansprache war in Ordnung' : 'Ansprache ging daneben');
  const lage = hz.mittel && lageVon(hz);
  if (lage && lage.optionen[hz.mittel]) pause.push({ treffer: 'taktisch genau richtig umgestellt', vertretbar: 'vertretbar umgestellt', daneben: 'taktisch falsch umgestellt' }[urteil(lage, hz.mittel)]);
  if (hz.kniff) pause.push(`Kniff: ${KNIFFE[hz.kniff].name}`);
  if (pause.length) texte.push(`Zur Pause: ${pause.join(', ')}`);
  if (hz.praemie && sieg) { const b = praemieBetrag(stand); buche(stand, 'gehaelter', -b); texte.push(`Siegprämie ausgezahlt: ${euro(b)}`); }
  return texte;
}
