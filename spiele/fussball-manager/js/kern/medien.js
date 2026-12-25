// Meilenstein 7: Ereignisse mit kleinen Entscheidungen, Pressekonferenzen und die Lokalzeitung.
// Ablauf je Spieltag: Anpfiff → offene Ereignisse ohne Entscheidung bekommen ihre Standardwahl, die Moral aus
// Ereignis oder Pressekonferenz wirkt aufs Spiel → nach dem Spiel schreibt die Zeitung Schlagzeilen, eventuell
// kommt ein neues Ereignis oder eine Pressekonferenz fürs nächste Spiel.
import { anrede } from './trainer.js';
import { EREIGNISSE, PRESSE_FRAGEN, PRESSE_MEDIEN, ZEITUNG, ZEITUNG_SPIEL, ZEITUNG_LIGA } from '../daten/medien.js';
import { betragNach, gebuehr, rundeGeld } from './geld.js';
import { MEDIEN, TRAINING, WERTE } from '../daten.js';
import { vereinsDaten, eigenerVerein, platz, tabelleSortiert, naechstesSpiel, buche, euro, stufeVon, schnittStaerke, saisonVorbei, ligaIds } from './liga.js';
import { staerke } from './spieler.js';
import { ausbauDef, baustelle, naechsteStufe, ausbauFertig, gesperrt } from './verein.js';
import { launeAendern, offenePlaetze } from './sponsoren.js';
import { karriere } from './karriere.js';
import { DERBY, DERBY_SCHLAGZEILEN } from '../daten/derby.js';
import { derbySteht, istDerby, briefWerte, derbyAntwort, rivale } from './derby.js';
import { GESCHICHTEN } from '../daten/fortsetzungen.js';
import { zufall } from './zufall.js';
import { jugend, eigenheit, trainingsMonate, verkaufeTalent, talentAbloese } from './jugend.js';

const begrenze = (x, a, b) => Math.max(a, Math.min(b, x));
const fuelle = (vorlage, werte) => vorlage.replace(/\{(\w+)\}/g, (m, k) => (werte[k] ?? m));

export function neueMedien() { return { ereignis: null, moral: 1, gesehen: [], zeitung: [], presseZuletzt: -99, presseFrage: '', warte: [], zuletzt: {}, krisenNr: {} }; }
export const medien = stand => (stand.medien ??= neueMedien());
export const ereignisDaten = id => EREIGNISSE.find(e => e.id === id);

// Geldbeträge stehen in daten/medien.js für die Kreisliga und wachsen mit der Liga.
export const geldWert = (stand, betrag) => gebuehr(stufeVon(stand), betrag * MEDIEN.geld);
// kasse wächst mit den Preisen der Liga, umsatz (Geschäfte, Krisen, Erfolge) mit ihren Einnahmen: So sind sie in jeder Liga gleich viel wert.
export const geldVon = (stand, w) => (w.kasse ? geldWert(stand, w.kasse) : 0) + (w.umsatz ? betragNach(stufeVon(stand), w.umsatz * MEDIEN.geld) : 0);

const talentVon = (stand, id) => jugend(stand).spieler.find(x => x.id === id);
// Um wen geht es in der offenen Entscheidung? { sp, talent } oder null, wenn der Brief keinen Spieler nennt.
export function briefSpieler(stand) {
  const o = medien(stand).ereignis, e = o && ereignisDaten(o.id);
  if (!e) return null;
  const sp = e.talent ? talentVon(stand, o.spieler) : (e.titel + e.text).includes('{spieler}') ? eigenerVerein(stand).kader.find(x => x.id === o.spieler) : null;
  return sp ? { sp, talent: !!e.talent } : null;
}
function spielerName(stand, id) { const s = eigenerVerein(stand).kader.find(x => x.id === id); return s ? s.name : 'ein Spieler'; }
// Name einer Antwort der offenen Entscheidung, mit eingesetztem Spielernamen
export const wahlName = (stand, w) => { const o = medien(stand).ereignis; return fuelle(w.name, werteFuer(stand, ereignisDaten(o.id), o.spieler, o.wer)); };
function werteFuer(stand, e, spielerId, wer) {
  const t = e.talent ? talentVon(stand, spielerId) : null;
  const n = naechstesSpiel(stand), erstesGeld = e.wahl.map(w => geldVon(stand, w.wirkung)).find(x => x) ?? 0;
  return { ...(t ? { talent: `${t.vorname} ${t.name}`, abloese: euro(talentAbloese(stand, t)) } : {}), spieler: spielerName(stand, spielerId), verein: vereinsDaten(stand.eigen).name, wer: wer || spielerName(stand, spielerId), ...(e.derby ? briefWerte(stand) : {}), ...(e.fortsetzung ? { rivale: rivale(stand) ? vereinsDaten(rivale(stand)).name : 'der Nachbarverein' } : {}), gegner: n ? vereinsDaten(n.gegner).name : 'dem Gegner', geld: euro(Math.abs(erstesGeld)), sponsor: stand.verein?.sponsoren?.haupt?.name ?? 'Unser Hauptsponsor' };
}

// Wirkung als kurzer Text für die Knöpfe, z. B. „−400 €, Fans +1“.
// Mit Wagnis: „60 %: Fans +3, sonst Ruf −2“.
export function wirkungText(stand, w, wagnis) {
  if (wagnis) {
    const vorab = wirkungText(stand, w), g = wirkungText(stand, wagnis.gut).replace('keine Folgen', 'alles gut'), sc = wirkungText(stand, wagnis.schlecht);
    return (vorab !== 'keine Folgen' ? vorab + '; ' : '') + `${Math.round(wagnis.chance * 100)} %: ${g}, sonst ${sc}`;
  }
  const teile = [], zahl = n => (n > 0 ? '+' : '−') + Math.abs(n);
  const geld = geldVon(stand, w); if (geld) teile.push((geld > 0 ? '+' : '−') + euro(Math.abs(geld)));
  const offen = w.verkauf && talentVon(stand, medien(stand).ereignis?.spieler);
  if (offen) teile.push('+' + euro(talentAbloese(stand, offen)), 'Talent geht');
  if (w.monate) teile.push(`${zahl(w.monate)} ${Math.abs(w.monate) === 1 ? 'Monat' : 'Monate'} Training`);
  if (w.fans) teile.push('Fans ' + zahl(w.fans));
  if (w.vertrauen) teile.push('Vorstand ' + zahl(w.vertrauen));
  if (w.ruf) teile.push('Ruf ' + zahl(w.ruf));
  if (w.laune) teile.push('Sponsor ' + zahl(w.laune));
  if (w.moral && w.moral !== 1) teile.push('Moral ' + zahl(Math.round((w.moral - 1) * 100)) + ' %');
  if (w.frische) teile.push('Frische Team ' + zahl(w.frische));
  if (w.spielerFrische) teile.push('Frische Spieler ' + zahl(w.spielerFrische));
  if (w.heilen) teile.push(`Verletzung −${w.heilen} Sp.`);
  if (w.geschenk) teile.unshift(geschenkText(stand, w.geschenk));
  if (w.derby) teile.push({ wette: `Sieg: Fans +${DERBY.wette} extra, Niederlage: Fans −${DERBY.wette} extra`, kontern: 'aber viel mehr Fouls und Karten', ruhig: 'Faires Spiel, weniger Karten als sonst im Derby' }[w.derby]);
  return teile.join(', ') || 'keine Folgen';
}

// Geschenk: eine Ausbau-Stufe, der Verein zahlt nur einen Anteil (0 = gratis). Schon voll ausgebaut → nichts.
function geschenkText(stand, g) {
  const a = ausbauDef(g.id), v = stand.verein;
  if (!a || !v || !naechsteStufe(stand, g.id)) return `${a?.name ?? 'Ausbau'} ${a && v && gesperrt(stand, g.id) || 'schon fertig'}`;
  return `${a.name} ${g.anteil ? `für ${euro(rundeGeld(naechsteStufe(stand, g.id).kosten * g.anteil))}` : 'gratis'}`;
}
function verschenke(stand, g) {
  const a = ausbauDef(g.id), v = stand.verein;
  if (!a || !v || !naechsteStufe(stand, g.id)) return false;
  const n = naechsteStufe(stand, g.id), laeuft = baustelle(stand, g.id), kosten = laeuft ? 0 : n.kosten, anteil = rundeGeld(n.kosten * g.anteil), plus = laeuft ? laeuft.plus : n.plus;
  if (anteil) buche(stand, 'stadion', -anteil);
  v.investiert += kosten; // Unterhalt fällt für den ganzen Ausbau an
  // Läuft dieser Ausbau gerade, ist er sofort fertig; sonst wird die Stufe sofort gebaut
  v.baustellen = v.baustellen.filter(b => b !== laeuft);
  ausbauFertig(stand, g.id, plus);
  return true;
}

export function wirkeAus(stand, w, spielerId = 0) {
  const m = medien(stand), k = karriere(stand), v = eigenerVerein(stand);
  const geld = geldVon(stand, w); if (geld) buche(stand, 'sonstiges', geld);
  if (w.fans && stand.verein) stand.verein.fans = Math.round(begrenze(stand.verein.fans + w.fans, 0, 100) * 10) / 10;
  if (w.vertrauen) k.vertrauen = begrenze(Math.round(k.vertrauen + w.vertrauen), 0, 100);
  if (w.ruf) k.ruf = begrenze(Math.round(k.ruf + w.ruf), 0, 100);
  if (w.laune) launeAendern(stand, 'haupt', w.laune);
  if (w.moral) m.moral = Math.round(m.moral * w.moral * 1000) / 1000;
  if (w.frische) for (const s of v.kader) s.frische = begrenze(Math.round(s.frische + w.frische), WERTE.frischeMin, 100);
  if (w.spielerFrische) { const s = v.kader.find(x => x.id === spielerId); if (s) s.frische = begrenze(Math.round(s.frische + w.spielerFrische), WERTE.frischeMin, 100); }
  if (w.heilen) { const s = v.kader.find(x => x.id === spielerId); if (s) s.verletzt = Math.max(0, s.verletzt - w.heilen); }
  if (w.geschenk) verschenke(stand, w.geschenk);
  if (w.monate) { const s = talentVon(stand, spielerId); if (s) trainingsMonate(stand, s, w.monate); }
  if (w.verkauf) verkaufeTalent(stand, spielerId);
  if (w.derby) derbyAntwort(stand, w.derby);
}
// Belohnung eines Erfolgs: wirkt sofort, ein Sonderereignis kommt nach dem Spieltag. Liefert den Text für die Post.
export function belohne(stand, belohnung, ereignis) {
  if (belohnung) wirkeAus(stand, belohnung);
  if (ereignis && EREIGNISSE.some(e => e.id === ereignis && e.sonder)) medien(stand).warte.push(ereignis);
  return (belohnung ? wirkungText(stand, belohnung) : 'Ruhm und Ehre') + (ereignis ? '. Bald folgt eine besondere Nachricht' : '');
}

function post(stand, von, titel, text) {
  stand.post.unshift({ nr: ++stand.postNr, saison: stand.saison, spieltag: stand.spieltag, von, titel, text, gelesen: false });
  if (stand.post.length > WERTE.postMax) stand.post.length = WERTE.postMax;
  return stand.postNr;
}
const postVon = (stand, nr) => stand.post.find(p => p.nr === nr);
// bild: was neben der Meldung zu sehen ist: { kopf, wer } Porträt eines Eigengewächses, { thema } Ereignis, { club } Wappen
export function schlagzeile(stand, titel, bild) {
  const z = medien(stand).zeitung;
  z.unshift({ saison: stand.saison, spieltag: stand.spieltag, titel: anrede(stand, titel), ...bild });
  if (z.length > MEDIEN.zeitungMax) z.length = MEDIEN.zeitungMax;
}

// ---------- Ereignisse ----------
// Kasse, Fans und Vorstand vor und nach einem Mini-Game, für das Ergebnis in der Mail
const lage = stand => [stand.kasse, stand.verein?.fans ?? 0, karriere(stand).vertrauen];
export const AUSGAENGE = ['held', 'glimpflich', 'abgebrannt'];
// Knopftext einer Wahl mit Mini-Game: bester und schlechtester Ausgang
export const spielText = (stand, sp) => `Mini-Game. Gut: ${wirkungText(stand, sp.held.wirkung)}. Schlecht: ${wirkungText(stand, sp.abgebrannt.wirkung)}`;
// Termine der Krisen: zwei der drei je Saison, reihum setzt eine aus. Fester Zufall je Karriere und Saison, gleichmäßig über die Saison verteilt
export function krisenTermine(stand) {
  const r = zufall((stand.seed ^ (stand.saison * 48271) ^ 0x3c1b) >>> 0), alle = EREIGNISSE.filter(e => e.krise).map(e => e.id), ids = alle.filter((_, i) => i !== (stand.seed + stand.saison) % alle.length), n = stand.plan.length;
  for (let i = ids.length - 1; i > 0; i--) { const k = Math.floor(r.zahl() * (i + 1)); [ids[i], ids[k]] = [ids[k], ids[i]]; }
  return ids.map((id, i) => ({ id, tag: Math.max(2, Math.floor(n * (i + 0.2 + r.zahl() * 0.5) / ids.length)) }));
}
// Welche Variante der Krise ist dran? Erst der normale Brief, danach reihum; m.krisenNr zählt mit. Ältere Spielstände kennen den normalen Brief schon.
function naechsteVariante(stand, e) {
  const m = medien(stand), nr = m.krisenNr?.[e.id] ?? (zuletzt(stand)[e.id] ? 1 : 0);
  (m.krisenNr ??= {})[e.id] = (nr + 1) % (e.varianten.length + 1);
  return e.varianten[nr - 1]?.id;
}
// Titel und Text der offenen Entscheidung, je nach Variante
const fassung = (e, id) => e.varianten?.find(v => v.id === id) ?? e;
// Termine der Briefe über Talente: über die Saison verteilt, jede Saison andere Tage
export function talentTermine(stand) {
  const r = zufall((stand.seed ^ (stand.saison * 69621) ^ 0x7a1e) >>> 0), n = stand.plan.length, anzahl = TRAINING.briefeJeSaison;
  return Array.from({ length: anzahl }, (_, i) => Math.max(1, Math.floor(n * (i + 0.1 + r.zahl() * 0.7) / anzahl)));
}
// Wen kann der Brief betreffen? stark: eines der zwei besten Talente, art: nur diese Eigenheit
const talentKandidaten = (stand, e) => [...jugend(stand).spieler].sort((a, b) => staerke(b) + b.talent - staerke(a) - a.talent)
  .slice(0, e.talent === 'stark' ? 2 : undefined).filter(s => !e.art || eigenheit(s)?.id === e.art);
// Saison, in der jeder Brief zuletzt kam. Ältere Spielstände lesen sie aus den Schlagzeilen (Thema = Kennung, bei Mini-Games mit Ausgang).
function zuletzt(stand) {
  const m = medien(stand);
  if (m.zuletzt) return m.zuletzt;
  m.zuletzt = {};
  for (const z of m.zeitung) { const id = z.thema?.replace(/_[a-z]+$/, ''); if (ereignisDaten(id)) m.zuletzt[id] = Math.max(z.saison, m.zuletzt[id] ?? 0); }
  for (const id of m.gesehen) m.zuletzt[id] = stand.saison;
  return m.zuletzt;
}
// Abwechslung über die ganze Karriere: erst alle Briefe, die noch nie da waren, dann die, die am längsten her sind.
function amLaengstenHer(stand, liste) {
  const z = zuletzt(stand), wann = e => z[e.id] ?? 0, frueh = Math.min(...liste.map(wann));
  return liste.filter(e => wann(e) === frueh);
}
function moeglich(stand, e) {
  const n = naechstesSpiel(stand);
  if (medien(stand).gesehen.includes(e.id) && !e.sonder && !e.presse && !e.derby && !e.fortsetzung) return false;
  if (e.derby && !derbySteht(stand)) return false;
  if (e.sponsor && !stand.verein?.sponsoren?.haupt) return false;
  if (e.talent && !talentKandidaten(stand, e).length) return false;
  if (e.nur === 'heim') return !!n?.zuhause;
  if (e.nur === 'auswaerts') return !!n && !n.zuhause;
  if (e.nur === 'flutlicht') return !!stand.verein?.stadion?.flutlicht;
  if (e.nur === 'verletzt') return eigenerVerein(stand).kader.some(s => s.verletzt >= 2);
  if (e.nur === 'ohneNamen') return !offenePlaetze(stand).includes('name');
  if (e.nur === 'jugend') return jugend(stand).spieler.length >= 3;
  if (e.nur === 'spitze') return stand.spieltag >= 3 && platz(stand) <= 2;
  if (e.nur === 'keller') return stand.spieltag >= 3 && platz(stand) >= ligaIds(stand).length - 1;
  return true;
}
// id: genau dieses Ereignis. nurTalent: ein Brief über ein Talent. faden: die Geschichte, die mit diesem Brief weitergeht.
export function neuesEreignis(stand, r, id, nurTalent = false, faden = null) {
  const m = medien(stand);
  if (m.ereignis || karriere(stand).entlassen || saisonVorbei(stand)) return null;
  // Sonderereignisse nur auf Bestellung (nach einem Erfolg), Krisen nur an ihrem Termin, nie zufällig
  const liste = EREIGNISSE.filter(e => (id ? e.id === id : nurTalent ? !!e.talent && !e.fortsetzung : !e.fortsetzung && !e.sonder && !e.krise && !e.presse && !e.talent && !e.derby) && moeglich(stand, e));
  if (!liste.length) return null;
  // Briefe, aus denen eine neue Geschichte werden kann, kommen öfter
  const e = r.wahl((id ? liste : amLaengstenHer(stand, liste)).flatMap(x => Array(!id && x.wahl.some((_, i) => hatNachspiel(stand, x.id, i)) ? MEDIEN.geschichteOefter : 1).fill(x)));
  // Bei „verletzt“ geht es um einen Verletzten, sonst um einen der sechs Besten
  // Bei „kanone“ der eigene Torjäger
  const kader = eigenerVerein(stand).kader, tore = s => stand.statistik?.[s.id]?.[1] ?? 0;
  const kandidaten = e.talent ? talentKandidaten(stand, e) : e.nur === 'verletzt' ? kader.filter(s => s.verletzt >= 2)
    : e.wer === 'torjaeger' ? kader.slice().sort((a, b) => tore(b) - tore(a)).slice(0, 1)
    : kader.filter(s => !s.verletzt).sort((a, b) => staerke(b) - staerke(a)).slice(0, 6);
  const spieler = faden ? faden.spieler : kandidaten.length ? r.wahl(kandidaten).id : 0, w = werteFuer(stand, e, spieler, faden?.wer);
  if (e.presse) { w.frage = pressefrage(stand, r); m.presseZuletzt = stand.spieltag; }
  const standard = e.wahl[e.standard], variante = e.varianten && naechsteVariante(stand, e), f = fassung(e, variante);
  const nr = post(stand, e.von ? e.von : e.presse ? r.wahl(PRESSE_MEDIEN) : e.sponsor ? w.sponsor : e.talent ? 'Jugendtrainer' : 'Manager-Assistent', anrede(stand, fuelle(f.titel, w)), `${anrede(stand, fuelle(f.text, w))} Entscheiden Sie bis zum Anpfiff, sonst gilt: ${fuelle(standard.name, w)}.`);
  if (e.talent) postVon(stand, nr).kopf = talentVon(stand, spieler).kopf; // sein Porträt steht im Brief
  if (faden) postVon(stand, nr).rueck = faden.rueck; // Erinnerung an die eigene Entscheidung von damals
  m.ereignis = { nr, id: e.id, spieler, ...(faden ? { wer: faden.wer } : {}), ...(variante ? { variante } : {}) };
  zuletzt(stand)[e.id] = stand.saison;
  if (!e.fortsetzung && !m.gesehen.includes(e.id)) m.gesehen.push(e.id);
  return m.ereignis;
}
// ausgang: Ergebnis des Mini-Games ('held', 'glimpflich', 'abgebrannt'), nur bei Wahlen mit spiel. bilanz { anteil, zahlen, titel? } landet im Brief, titel in der Zeitung.
export function entscheide(stand, wahl, automatisch = false, ausgang = '', bilanz = null) {
  const m = medien(stand), o = m.ereignis;
  if (!o) return { ok: false, grund: 'Keine offene Entscheidung' };
  if (stand.lauf) return { ok: false, grund: 'Der Spieltag läuft schon' };
  const e = ereignisDaten(o.id), w = e?.wahl[wahl];
  if (!w) return { ok: false, grund: 'Diese Wahl gibt es nicht' };
  const sp = w.spiel && AUSGAENGE.includes(ausgang) ? w.spiel[ausgang] : null;
  if (w.spiel && !sp) return { ok: false, grund: 'Erst das Mini-Game spielen', spiel: w.spiel.szene };
  const vor = lage(stand), werte = werteFuer(stand, e, o.spieler, o.wer); // vor der Wirkung: Ein verkauftes Talent ist danach weg
  wirkeAus(stand, w.wirkung, o.spieler);
  // Wagnis: Ausgang mit festem Zufall aus Spielstand, Spieltag und Ereignis (Neuladen ändert nichts)
  let text = w.folge, titel = w.schlagzeile, geklappt = null;
  if (sp) { wirkeAus(stand, sp.wirkung, o.spieler); text = `${w.folge} ${sp.folge}`; titel = bilanz?.titel ?? sp.schlagzeile; }
  if (w.wagnis) {
    geklappt = zufall((stand.seed ^ (stand.saison * 7919 + stand.spieltag * 131 + EREIGNISSE.indexOf(e) * 17) ^ 0x5a6e) >>> 0).zahl() < w.wagnis.chance;
    const a = geklappt ? w.wagnis.gut : w.wagnis.schlecht;
    wirkeAus(stand, a, o.spieler);
    text = `${w.folge} ${geklappt ? w.wagnis.folgeGut : w.wagnis.folgeSchlecht}`;
    titel = geklappt ? w.wagnis.schlagzeileGut : w.wagnis.schlagzeileSchlecht;
  }
  const name = fuelle(w.name, werte), weiter = spinneFaden(stand, e, wahl, sp ? ausgang : geklappt === null ? '' : geklappt ? 'gut' : 'schlecht', o.spieler, werte);
  const folge = anrede(stand, fuelle(text, werte)) + (weiter ? ' Fortsetzung folgt.' : ''), p = postVon(stand, o.nr);
  if (p) p.text = `${p.text.replace(/ Entscheiden Sie bis zum Anpfiff.*$/, '')} ${automatisch ? 'Keine Entscheidung, also' : 'Entschieden'}: ${name}. ${folge}`.slice(0, 1000);
  if (p && sp && bilanz) p.film = { krise: e.id, art: ausgang, anteil: bilanz.anteil, zahlen: [...bilanz.zahlen], vor, nach: lage(stand) };
  if (titel) schlagzeile(stand, fuelle(titel, werte), { thema: sp ? `${e.id}_${ausgang}` : e.id });
  m.ereignis = null;
  return { ok: true, folge, wahl: name, geklappt };
}

// ---------- Briefe mit Fortsetzung (daten/fortsetzungen.js) ----------
// m.faeden: Geschichten, die noch weitergehen: { brief, sonst?, wenn?, rest (Spieltage bis zum Brief, negativ = überfällig), spieler, wer, rueck }.
// m.erzaehlt: Kennung → Saison, in der die Fortsetzung zuletzt kam.
const erzaehltVorKurzem = (stand, id) => stand.saison - (medien(stand).erzaehlt?.[id] ?? -99) < MEDIEN.geschichtePause;
const offeneGeschichte = (stand, g) => !!g && !erzaehltVorKurzem(stand, g.brief) && !(medien(stand).faeden ?? []).some(f => f.brief === g.brief);
// Kann diese Antwort ein Nachspiel haben? Für den Hinweis auf dem Knopf.
export const hatNachspiel = (stand, id, wahl) => (medien(stand).faeden ?? []).length < MEDIEN.geschichtenMax && ['', '/gut', '/schlecht', ...AUSGAENGE.map(x => '/' + x)].some(x => offeneGeschichte(stand, GESCHICHTEN[`${id}/${wahl}${x}`]));
function spinneFaden(stand, e, wahl, ausgang, spieler, werte) {
  const m = medien(stand), k = `${e.id}/${wahl}`, g = GESCHICHTEN[`${k}/${ausgang}`] ?? GESCHICHTEN[k];
  if (!offeneGeschichte(stand, g) || (m.faeden ??= []).length >= MEDIEN.geschichtenMax) return false;
  const w = e.wahl[wahl].name;
  m.faeden.push({ brief: g.brief, ...(g.wenn ? { wenn: g.wenn, sonst: g.sonst } : {}), rest: g.nach, spieler, wer: e.talent ? werte.talent : werte.wer, rueck: fuelle(`${stand.spieltag + 1}. Spieltag ${stand.saison}, „${fassung(e, m.ereignis.variante).titel}“. Ihre Antwort: ${w}`, werte).slice(0, 200) });
  return true;
}
const LAGE = { sieg: stand => serie(stand) > 0, gerettet: stand => platz(stand) < ligaIds(stand).length - 1 };
// Ist der Spieler oder das Talent aus dem ersten Brief noch da?
function nochDa(stand, e, id) {
  if (e.talent) return !!talentVon(stand, id);
  return !JSON.stringify(e).includes('{spieler}') || eigenerVerein(stand).kader.some(s => s.id === id);
}
// Nach jedem Spieltag: Alle Geschichten rücken einen Tag weiter.
export function faedenWeiter(stand) {
  const m = medien(stand); if (!m.faeden) return;
  for (const f of m.faeden) f.rest--;
  m.faeden = m.faeden.filter(f => f.rest > -MEDIEN.geschichteWarten);
}
// Die am längsten fällige Geschichte bekommt ihren Brief.
export function faedenBrief(stand, r) {
  const m = medien(stand);
  for (const f of [...(m.faeden ?? [])].sort((a, b) => a.rest - b.rest)) {
    if (m.ereignis || f.rest > 0) return;
    const id = f.wenn && !LAGE[f.wenn](stand) ? f.sonst : f.brief, e = ereignisDaten(id);
    if (!nochDa(stand, e, f.spieler)) { m.faeden = m.faeden.filter(x => x !== f); continue; }
    if (!neuesEreignis(stand, r, id, false, f)) continue; // passt gerade nicht, wartet noch
    m.faeden = m.faeden.filter(x => x !== f);
    (m.erzaehlt ??= {})[f.brief] = stand.saison;
  }
}

// ---------- Pressekonferenz ----------
export function serie(stand) { // positive Zahl = Siege in Folge, negative = Niederlagen in Folge
  let n = 0;
  for (let i = stand.ergebnisse.length - 1; i >= 0; i--) {
    const e = stand.ergebnisse[i].find(x => x.heim === stand.eigen || x.gast === stand.eigen);
    if (!e) break;
    const d = (e.heim === stand.eigen ? 1 : -1) * (e.th - e.tg);
    if (d === 0 || (n > 0 && d < 0) || (n < 0 && d > 0)) break;
    n += d > 0 ? 1 : -1;
  }
  return n;
}
export function presseLage(stand) {
  const n = naechstesSpiel(stand); if (!n) return null;
  const t = tabelleSortiert(stand).map(x => x.id), ich = t.indexOf(stand.eigen) + 1, du = t.indexOf(n.gegner) + 1, gr = t.length, s = serie(stand);
  if (stand.spieltag >= 3 && ich <= 3 && du <= 3) return 'spitze';
  if (stand.spieltag >= 3 && ich > gr - 3 && du > gr - 3) return 'keller';
  if (s >= 3) return 'serieSieg';
  if (s <= -3) return 'serieNiederlage';
  const d = schnittStaerke(eigenerVerein(stand)) - schnittStaerke(stand.vereine[n.gegner]);
  if (d >= MEDIEN.favorit) return 'favorit';
  if (d <= -MEDIEN.favorit) return 'aussenseiter';
  return 'normal';
}
// Frage passend zur Lage, dieselbe nicht zweimal hintereinander
function pressefrage(stand, r) {
  const m = medien(stand), fragen = PRESSE_FRAGEN[presseLage(stand) ?? 'normal'], frei = fragen.filter(f => f !== m.presseFrage), vorlage = m.presseFrage = r.wahl(frei.length ? frei : fragen);
  return anrede(stand, fuelle(vorlage, { gegner: vereinsDaten(naechstesSpiel(stand).gegner).name, n: Math.abs(serie(stand)) }));
}
// Je Saisonabschnitt eine Pressekonferenz: vor dem ersten wichtigen Spiel darin, spätestens kurz vor seinem Ende.
export function presseFaellig(stand) {
  const n = stand.plan.length, teil = n / MEDIEN.presseJeSaison, von = Math.floor(stand.spieltag / teil) * teil;
  if (stand.spieltag < 1 || (medien(stand).presseZuletzt ?? -99) >= von) return false;
  return stand.spieltag >= von + teil - 3 || (stand.spieltag >= von + 1 && presseLage(stand) !== 'normal');
}

// ---------- Anpfiff und Abpfiff ----------
// Beim Anpfiff: offenes Ereignis bekommt die Standardwahl. Liefert die Moral der eigenen Mannschaft.
export function vorDemSpiel(stand) {
  const m = medien(stand);
  if (m.ereignis) entscheide(stand, ereignisDaten(m.ereignis.id)?.standard ?? 0, true);
  return m.moral;
}
// Nach dem Spiel (stand.spieltag ist schon weitergezählt): Moral zurücksetzen, Zeitung.
export function nachDemSpiel(stand, sp, r) {
  const m = medien(stand), i = sp.heim === stand.eigen ? 0 : 1, ich = sp.tore[i], du = sp.tore[1 - i];
  const gegner = i === 0 ? sp.gast : sp.heim, werte = { verein: vereinsDaten(stand.eigen).name, gegner: vereinsDaten(gegner).name, ich, du };
  m.moral = 1;
  // Zeitung: eigenes Spiel
  const d = ich - du, art = d >= 3 ? 'kantersieg' : d > 0 ? 'sieg' : d === 0 ? 'remis' : d > -3 ? 'niederlage' : 'debakel';
  const ausgang = d > 0 ? 'sieg' : d < 0 ? 'niederlage' : 'remis';
  if (!m.zeitung.some(z => z.saison === stand.saison && z.spieltag === stand.spieltag)) schlagzeile(stand, fuelle(r.wahl(istDerby(stand, sp.heim, sp.gast) ? DERBY_SCHLAGZEILEN[ausgang] : ZEITUNG_SPIEL[art]), werte));
  // Zeitung: Wechsel an der Tabellenspitze der eigenen Liga
  const vorne = tabelleSortiert(stand)[0]?.id;
  if (stand.spieltag >= 2 && m.fuehrer && vorne !== m.fuehrer) schlagzeile(stand, fuelle(ZEITUNG_LIGA.tabellenfuehrer, { verein: vereinsDaten(vorne).name }), { club: vorne });
  m.fuehrer = vorne;
  // Zeitung: Torjäger der Liga zur Saisonmitte und am Ende
  if (stand.spieltag === stand.plan.length / 2 || stand.spieltag === stand.plan.length) {
    const t = torjaeger(stand);
    if (t) schlagzeile(stand, fuelle(ZEITUNG_LIGA.torjaeger, t), { thema: 'torjaeger' });
  }
}
// Neue Ereignisse und Pressekonferenzen fürs nächste Spiel (ganz am Ende des Spieltags).
export function neueMedienFragen(stand, r) {
  faedenWeiter(stand);
  if (saisonVorbei(stand) || karriere(stand).entlassen) return;
  const m = medien(stand);
  derbyBrief(stand, r); // ist an den Spieltag gebunden, darum zuerst
  // Dann bestellte Sonderereignisse (nach Erfolgen), dann der Zufall
  while (m.warte?.length && !m.ereignis) neuesEreignis(stand, r, m.warte.shift());
  // Fällige Krise (passt sie gerade nicht, kommt sie am nächsten passenden Spieltag)
  for (const k of krisenTermine(stand)) if (!m.ereignis && stand.spieltag >= k.tag) neuesEreignis(stand, r, k.id);
  faedenBrief(stand, r); // Fortsetzungen gehen vor neuen Geschichten
  if (!m.ereignis && talentTermine(stand).includes(stand.spieltag)) neuesEreignis(stand, r, '', true);
  if (!m.ereignis && presseFaellig(stand)) neuesEreignis(stand, r, 'phrasenschwein');
  const wurf = r.zahl(); // immer würfeln, damit die Zufallsfolge gleich bleibt
  if (!m.ereignis && wurf < MEDIEN.ereignisChance) neuesEreignis(stand, r);
}
export function derbyBrief(stand, r) { return derbySteht(stand) ? neuesEreignis(stand, r, 'derby') : null; }
export function torjaeger(stand) {
  let best = null;
  for (const id of ligaIds(stand)) for (const s of stand.vereine[id].kader) {
    const tore = stand.statistik?.[s.id]?.[1] ?? 0;
    if (tore > 0 && (!best || tore > best.n)) best = { spieler: `${s.vorname} ${s.name}`, verein: vereinsDaten(id).name, n: tore };
  }
  return best;
}
// Saisonwechsel und Vereinswechsel: offene Fragen verfallen, die Sperre der Saison (gesehen) beginnt neu. m.zuletzt bleibt für die ganze Karriere.
// Bestellte Sonderereignisse bleiben über den Saisonwechsel, beim Vereinswechsel verfallen sie.
export function medienNeueSaison(stand, vereinswechsel = false) {
  const m = medien(stand);
  if (vereinswechsel || !Array.isArray(m.warte)) m.warte = [];
  if (vereinswechsel) m.faeden = []; // Die alten Geschichten bleiben beim alten Verein
  m.ereignis = null; m.moral = 1; m.gesehen = []; delete m.fuehrer; m.presseZuletzt = -99; m.presseFrage = '';
}
// Zum Saisonstart: ein bestelltes Sonderereignis (z. B. Meisterfeier) gleich zustellen.
export function sonderZustellen(stand) {
  const m = medien(stand);
  if (!m.warte?.length || m.ereignis) return null;
  return neuesEreignis(stand, zufall((stand.seed ^ (stand.saison * 2654435761)) >>> 0), m.warte.shift());
}
