// Saisonfinale: Geht es am letzten Spieltag noch um etwas, und wie steht es gerade? Dazu die Rückschau: Tor der Saison,
// Spieler der Saison, Abschiede und die Sonderausgabe der Zeitung.
// Einziges Feld im Spielstand: stand.saisontor = { saison, verein, name, minute, plus?, gegner, ich, du, tag, art, wie, wert }, tag 0 = Pokal.
import { THEMEN, LAGE, FINALE_TICKER, TOR_WERT as W, TOR_WIE, TOR_ART, TOR_KEINS, SPIELER_WERT as P, SPIELER_GRUND, ABSCHIED, SONDER } from '../daten/saisonfinale.js';
import { LIGEN, aufsteiger, absteiger } from '../daten/inhalte.js';
import { stufeVon, tabelleSortiert, saisonVorbei, platz, eigenerVerein, vereinsDaten, eintragen, sommerwechsel } from './liga.js';
import { tabelleAm } from './zeitung.js';
import { istPokal, tabelleLive, spielAus, laufVorbei, torMinute } from './spieltag.js';
import { istDerby } from './derby.js';
import { staerke } from './spieler.js';
import { zufall } from './zufall.js';

const fuelle = (t, w) => t.replace(/\{(\w+)\}/g, (_, k) => w[k] ?? '');
const ortVon = id => vereinsDaten(id).name.split(' ').at(-1);
const kurzName = s => `${s.vorname[0]}. ${s.name}`;

// ---------- Der letzte Spieltag ----------
// Worum es vor dem letzten Spieltag noch ging: { thema, grenze } oder null. Geht auch nach dem Abpfiff, dann aus den Ergebnissen.
// „Offen“ heißt: Mit Sieg und passenden Ergebnissen möglich, aber noch nicht sicher (Punktgleichheit zählt als offen, wie in feiern.js).
export function finaleLage(stand) {
  const tage = stand.plan.length, vorbei = saisonVorbei(stand);
  if ((stand.lauf && istPokal(stand.lauf)) || (!vorbei && stand.spieltag !== tage - 1)) return null;
  const tab = vorbei ? tabelleAm(stand, tage - 1) : tabelleSortiert(stand), ich = tab.find(z => z.id === stand.eigen), n = tab.length, stufe = stufeVon(stand);
  if (!ich || ich.s + ich.u + ich.n !== tage - 1) return null; // Trainer kam erst nach dem letzten Spieltag dieser Liga
  const andere = tab.filter(z => z !== ich);
  const offen = k => k >= 1 && k < n && andere.filter(z => z.pkt > ich.pkt + 3).length < k && andere.filter(z => z.pkt + 3 >= ich.pkt).length >= k;
  const auf = stufe < stand.ligen.length - 1 ? aufsteiger(stufe) : 0, ab = absteiger(stufe);
  for (const [thema, grenze] of [['aufstieg', auf], ['titel', 1], ['klasse', ab ? n - ab : 0], ['ziel', stand.ziel]]) if (offen(grenze)) return { thema, grenze };
  return null;
}
export const worum = (stand, lage) => fuelle(THEMEN[lage.thema].worum, { ziel: stand.ziel });

// Platz, wenn wir (und der Gegner) ab jetzt noch so viele Tore schießen und sonst nichts passiert
function platzMit(stand, wir, sie) {
  const kopie = { ...stand, tabelle: { ...stand.tabelle } };
  for (const sp of stand.lauf.spiele) {
    for (const id of [sp.heim, sp.gast]) kopie.tabelle[id] = { ...stand.tabelle[id] };
    const h = sp.heim === stand.eigen, meins = h || sp.gast === stand.eigen;
    eintragen(kopie.tabelle, { heim: sp.heim, gast: sp.gast, th: sp.tore[0] + (meins ? (h ? wir : sie) : 0), tg: sp.tore[1] + (meins ? (h ? sie : wir) : 0) });
  }
  return tabelleSortiert(kopie).findIndex(z => z.id === stand.eigen) + 1;
}
// Stand der Dinge: { platz, drin, art, text, fehlt }. art: sicher, wackelt, einTor, tore, hilfe, zittern. Nach dem Schlusspfiff nur platz und drin.
export function finaleStand(stand, lage) {
  if (!stand.lauf) { const p = platz(stand); return { platz: p, drin: p <= lage.grenze, art: 'fertig', text: '' }; }
  const p = tabelleLive(stand).findIndex(z => z.id === stand.eigen) + 1, drin = p <= lage.grenze, sp = stand.lauf.spiele.find(x => x.heim === stand.eigen || x.gast === stand.eigen);
  let art, fehlt = 0;
  if (laufVorbei(stand)) art = 'fertig';
  else if (spielAus(stand.lauf, sp)) art = 'zittern';
  else if (drin) art = platzMit(stand, 0, 1) <= lage.grenze ? 'sicher' : 'wackelt';
  else { fehlt = [1, 2, 3].find(k => platzMit(stand, k, 0) <= lage.grenze) ?? 0; art = fehlt === 1 ? 'einTor' : fehlt ? 'tore' : 'hilfe'; }
  return { platz: p, drin, art, fehlt, text: art === 'fertig' ? '' : fuelle(LAGE[art], { n: fehlt }) };
}
export const kurzStand = (lage, drin, fertig = false) => { const t = THEMEN[lage.thema][drin ? 'kurzDrin' : 'kurzRaus']; return fertig ? t[0].toUpperCase() + t.slice(1) : `Stand jetzt: ${t}`; };
// Satz für den Ticker. art: anpfiff, reinFremd, rausFremd, reinSelbst, rausSelbst, zittern, ende
export function finaleSatz(stand, lage, art, r, { drin = false, ort = '' } = {}) {
  const t = THEMEN[lage.thema];
  if (art === 'ende') return t[drin ? 'endeDrin' : 'endeRaus'];
  return fuelle(r.wahl(FINALE_TICKER[art]), { worum: worum(stand, lage), satz: t[drin ? 'drin' : 'raus'], ort });
}

// ---------- Tor der Saison ----------
// Nach jedem eigenen Spiel: Ist ein Tor dabei, das besser war als alle bisherigen?
export function merkeSaisontor(stand, sp, tag) {
  const seite = sp.heim === stand.eigen ? 0 : 1, gegner = seite ? sp.heim : sp.gast, ende = [sp.tore[seite], sp.tore[1 - seite]], d = ende[0] - ende[1];
  const lage = tag && saisonVorbei(stand) ? finaleLage(stand) : null, entschieden = lage && platz(stand) <= lage.grenze;
  const derby = !!tag && istDerby(stand, sp.heim, sp.gast), spitze = !!tag && tabelleSortiert(stand).slice(0, W.spitzeBis).some(z => z.id === gegner), schuetzen = {};
  let ich = 0, du = 0, best = stand.saisontor?.saison === stand.saison && stand.saisontor.verein === stand.eigen ? stand.saisontor : null;
  for (const t of sp.tore_liste) {
    if (t.seite !== seite) { du++; continue; }
    ich++; const treffer = schuetzen[t.name] = (schuetzen[t.name] ?? 0) + 1;
    const sieg = d > 0 && ich === ende[1] + 1, ausgleich = d === 0 && ich === ende[0] && ich > 0 && du === ich, zaehlt = sieg || ausgleich, spaet = zaehlt && t.minute >= W.spaetAb;
    let wert = (t.minute * 7 % 10) / 10 + (sieg ? W.sieg : ausgleich ? W.ausgleich : 0) + (spaet ? W.spaet : zaehlt && t.minute >= W.reifAb ? W.reif : 0) + (zaehlt && t.plus ? W.nachspiel : 0);
    if (derby) wert += W.derby; if (!tag) wert += W.pokal; if (spitze) wert += W.spitze; if (treffer === 3) wert += W.dreier; if (zaehlt && entschieden) wert += W.finale;
    if (best && best.wert >= wert) continue;
    const art = zaehlt && entschieden ? 'finale' : treffer === 3 ? 'dreier' : derby ? 'derby' : spaet && sieg ? 'spaet' : ausgleich ? 'ausgleich' : sieg ? 'sieg' : 'schoen';
    best = { saison: stand.saison, verein: stand.eigen, name: t.name.slice(0, 40), minute: t.minute, ...(t.plus ? { plus: t.plus } : {}), gegner, ich, du, tag, art, wie: (stand.saison * 5 + t.minute + tag) % TOR_WIE.length, wert: Math.round(wert * 10) / 10 };
  }
  if (best) stand.saisontor = best;
}
export function saisontor(stand) {
  const t = stand.saisontor;
  if (!t || t.saison !== stand.saison || t.verein !== stand.eigen) return { name: '', zeilen: [], text: TOR_KEINS };
  return { name: t.name, zeilen: [`${t.ich}:${t.du} gegen ${ortVon(t.gegner)}`, `${torMinute(t)}. Minute, ${t.tag ? `${t.tag}. Spieltag` : 'Pokal'}`], text: `${TOR_WIE[t.wie]} ${TOR_ART[t.art]}` };
}
// Prüfung beim Laden: ungültig oder fehlend = noch kein Tor
export function pruefeSaisontor(t, vids) {
  const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  if (!(t && typeof t === 'object' && ganz(t.saison, 2000, 2200) && vids.includes(t.verein) && vids.includes(t.gegner) && typeof t.name === 'string' && t.name.length >= 1 && t.name.length <= 40
    && ganz(t.minute, 1, 120) && (t.plus === undefined || ganz(t.plus, 1, 20)) && ganz(t.ich, 1, 99) && ganz(t.du, 0, 99) && ganz(t.tag, 0, 60) && Object.hasOwn(TOR_ART, t.art) && ganz(t.wie, 0, TOR_WIE.length - 1) && typeof t.wert === 'number' && t.wert >= 0 && t.wert <= 99)) return undefined;
  return { saison: t.saison, verein: t.verein, name: t.name, minute: t.minute, ...(t.plus ? { plus: t.plus } : {}), gegner: t.gegner, ich: t.ich, du: t.du, tag: t.tag, art: t.art, wie: t.wie, wert: t.wert };
}

// ---------- Spieler der Saison ----------
export function spielerDerSaison(stand) {
  const kader = eigenerVerein(stand).kader, tage = stand.plan.length, st = s => stand.statistik?.[s.id] ?? [0, 0], schnitt = kader.reduce((a, s) => a + staerke(s), 0) / Math.max(1, kader.length);
  const wert = s => { const [sp, t] = st(s); return Math.min(1, sp / tage) * P.einsatz + t * P.tor[s.pos] + (staerke(s) - schnitt) * P.staerke + (s.alter <= P.jungBis ? P.jung : 0); };
  const dabei = kader.filter(s => st(s)[0] >= tage * P.mindestens), s = (dabei.length ? dabei : kader.filter(x => st(x)[0] > 0)).sort((a, b) => wert(b) - wert(a) || a.id - b.id)[0];
  if (!s) return null;
  const [spiele, tore] = st(s), grund = tore >= tage * 0.25 ? 'tore' : s.alter <= P.jungBis ? 'jung' : { TW: 'torwart', AB: 'abwehr', MF: 'mitte', ST: 'sturm' }[s.pos], l = SPIELER_GRUND[grund];
  return { id: s.id, name: `${s.vorname} ${s.name}`, pos: s.pos, alter: s.alter, spiele, tore, grund, kopf: s.kopf, text: fuelle(l[(stand.saison + s.id) % l.length], { spiele, tore, alter: s.alter }) };
}

// ---------- Abschiede ----------
// Wer geht wirklich? Der Saisonwechsel wird an einer Kopie durchgespielt, darum stimmt die Liste genau mit der neuen Saison überein.
export function abschiede(stand) {
  const vorher = eigenerVerein(stand).kader, kopie = JSON.parse(JSON.stringify(stand));
  sommerwechsel(kopie, zufall(stand.zufall));
  const da = new Set(eigenerVerein(kopie).kader.map(s => s.id)), frei = new Set(kopie.markt.vereinslos.map(s => s.id));
  return vorher.filter(s => !da.has(s.id)).map(s => {
    const jetzt = stand.statistik?.[s.id] ?? [0, 0], alt = (s.akte ?? []).filter(z => z[1] === stand.eigen && z[0] !== stand.saison);
    const spiele = alt.reduce((a, z) => a + z[2], jetzt[0]), tore = alt.reduce((a, z) => a + z[3], jetzt[1]), art = frei.has(s.id) ? 'ablauf' : 'ende';
    return { name: kurzName(s), art, spiele, tore, text: fuelle(ABSCHIED[art], { alter: s.alter }), bilanz: spiele ? fuelle(ABSCHIED.bilanz, { spiele, tore: tore === 1 ? '1 Tor' : `${tore} Tore` }).replace(/^1 Spiele/, '1 Spiel') : ABSCHIED.nie };
  }).sort((a, b) => (b.art === 'ende') - (a.art === 'ende') || b.spiele - a.spiele);
}

// ---------- Sonderausgabe ----------
export function sonderArt(stand) {
  const p = platz(stand), a = stand.abschluss ?? {}, l = finaleLage(stand), ziel = a.ziel ?? stand.ziel;
  if (p === 1) return a.bewegung === 'auf' ? 'meisterAuf' : 'meister';
  if (a.bewegung === 'auf') return 'aufstieg';
  if (a.bewegung === 'ab') return 'abstieg';
  if (l?.thema === 'klasse') return 'gerettet';
  if (l && l.thema !== 'ziel') return 'knapp';
  return p <= ziel ? 'ziel' : p > ziel + 3 ? 'verfehlt' : 'mitte';
}
export function sonderausgabe(stand) {
  const art = sonderArt(stand), v = SONDER[art], tab = tabelleSortiert(stand), z = tab.find(x => x.id === stand.eigen), stufe = stufeVon(stand), vd = vereinsDaten(stand.eigen), l = finaleLage(stand);
  const fehlt = l ? tab[l.grenze - 1].pkt - z.pkt : 0, w = { verein: vd.name, ort: ortVon(stand.eigen), liga: LIGEN[stufe].kurz, neu: LIGEN[Math.min(stufe + 1, LIGEN.length - 1)].kurz, platz: tab.indexOf(z) + 1, punkte: z.pkt, siege: z.s, tore: `${z.tf}:${z.tg}`, spiele: stand.plan.length, ziel: stand.abschluss?.ziel ?? stand.ziel,
    fehltSatz: art !== 'knapp' ? '' : fehlt > 0 ? ` Es fehlte${fehlt > 1 ? `n ${fehlt} Punkte` : ' ein Punkt'}.` : ' Nur die Tordifferenz war schlechter.' };
  const wahl = liste => fuelle(liste[stand.saison % liste.length], w).replace(/(?<!\d)1 Punkte\b/g, '1 Punkt').replace(/(?<!\d)1 Siege\b/g, '1 Sieg'), geht = abschiede(stand);
  return { art, bild: v.bild, zeile: v.zeile, titel: wahl(v.titel), text: wahl(v.text), spieler: spielerDerSaison(stand), tor: saisontor(stand), abschiede: geht, bleiben: geht.length ? '' : ABSCHIED.keine[stand.saison % ABSCHIED.keine.length], mehr: n => fuelle(ABSCHIED.mehr, { n }) };
}
