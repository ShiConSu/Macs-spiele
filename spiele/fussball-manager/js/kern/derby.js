// Rivale und Derby: wer der Erzrivale ist, sein Trainer, die Bilanz, Wette und Wirkung des Derbys.
// stand.derby = { eigen, rival, bilanz: { 'eigen/rival': [Siege, Remis, Niederlagen, letztes Derby: Tore wir, Tore sie] }, antwort }
// antwort: '' (keine), 'wette', 'kontern' oder 'ruhig', gilt für das nächste Derby.
import { DERBY, TRAINERTYPEN, TRAINER_VORNAMEN, WETTEN, WETTE_REMIS, URSPRUNG } from '../daten/derby.js';
import { NAMEN_ANFANG, NAMEN_ENDE, SPERRE } from '../daten/inhalte.js';
import { ligaIds, naechstesSpiel, vereinsDaten, schnittStaerke, schreibePost, tabelleSortiert, eigenerVerein, spielerVon } from './liga.js';
import { WERTE } from '../daten.js';

// Fester Zufall aus Karriere und Verein: Trainer und Ursprung des Streits brauchen kein Feld im Spielstand.
function streuwert(stand, text) {
  let h = (stand.seed ^ 0x3d2b) >>> 0;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}
const aus = (liste, h) => liste[h % liste.length];
const fuelle = (vorlage, werte) => vorlage.replace(/\{(\w+)\}/g, (m, k) => (werte[k] ?? m));
export const ortVon = id => vereinsDaten(id).name.split(' ').at(-1);

export const rivale = stand => stand.derby?.rival ?? null;
export const istDerby = (stand, heim, gast) => !!rivale(stand) && ((heim === stand.eigen && gast === rivale(stand)) || (gast === stand.eigen && heim === rivale(stand)));
export const derbySteht = stand => { const n = naechstesSpiel(stand); return !!n && n.gegner === rivale(stand); };

export function trainerVon(stand, id) {
  const h = streuwert(stand, 'trainer' + id), typ = aus(TRAINERTYPEN, h >>> 3), vorname = aus(TRAINER_VORNAMEN, h >>> 7);
  for (let i = 0; ; i++) {
    const name = aus(NAMEN_ANFANG, (h >>> 11) + i) + aus(NAMEN_ENDE, (h >>> 17) + i);
    if (!SPERRE.includes(name)) return { name: `${vorname} ${name}`, typ };
  }
}

// ---------- Bilanz ----------
const key = (stand, id) => `${stand.eigen}/${id}`;
export const bilanz = (stand, id = rivale(stand)) => stand.derby?.bilanz[key(stand, id)] ?? [0, 0, 0, 0, 0];
export const derbys = (stand, id) => bilanz(stand, id).slice(0, 3).reduce((a, b) => a + b, 0);
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export function bilanzText(stand) {
  const [s, u, n] = bilanz(stand);
  return derbys(stand) ? `${mehrzahl(s, 'Sieg', 'Siege')}, ${u} Remis, ${mehrzahl(n, 'Niederlage', 'Niederlagen')}` : 'noch kein Derby';
}
function trageEin(stand, id, ich, du) {
  const b = [...bilanz(stand, id)];
  b[ich > du ? 0 : ich === du ? 1 : 2]++; b[3] = ich; b[4] = du;
  stand.derby.bilanz[key(stand, id)] = b;
}

// ---------- Wer ist der Rivale? ----------
// In der eigenen Liga: der alte Rivale mit den meisten Derbys, sonst ein ähnlich starker Verein.
function sucheRivalen(stand) {
  const ids = ligaIds(stand).filter(id => id !== stand.eigen), alt = ids.filter(id => derbys(stand, id));
  if (alt.length) return alt.sort((a, b) => derbys(stand, b) - derbys(stand, a) || (b === rivale(stand)) - (a === rivale(stand)))[0];
  if (ids.includes(rivale(stand))) return rivale(stand);
  const ich = schnittStaerke(eigenerVerein(stand)), abstand = id => Math.abs(schnittStaerke(stand.vereine[id]) - ich);
  const nah = ids.sort((a, b) => abstand(a) - abstand(b) || (a < b ? -1 : 1)).slice(0, 5);
  return nah.sort((a, b) => streuwert(stand, 'rivale' + a) - streuwert(stand, 'rivale' + b))[0];
}
// Beim Start, nach jedem Saison- oder Vereinswechsel und beim Laden älterer Spielstände. Stellt einen neuen Rivalen per Post vor.
export function derbyPruefen(stand) {
  const d = stand.derby ??= { rival: null, bilanz: {}, antwort: '' }, vorher = d.rival, neu = sucheRivalen(stand);
  if (neu === vorher && d.eigen === stand.eigen) return false;
  const bekannt = derbys(stand, neu) > 0;
  d.rival = neu; d.eigen = stand.eigen; d.antwort = '';
  // Schon gespielte Partien dieser Saison zählen mit (ältere Spielstände, Vereinswechsel)
  if (!bekannt) for (const tag of stand.ergebnisse) for (const e of tag) if (istDerby(stand, e.heim, e.gast)) trageEin(stand, neu, ...(e.heim === stand.eigen ? [e.th, e.tg] : [e.tg, e.th]));
  const t = trainerVon(stand, neu);
  schreibePost(stand, bekannt ? 'rivaleZurueck' : 'rivaleNeu', { rivale: vereinsDaten(neu).name, gegnerort: ortVon(neu), trainer: t.name, art: t.typ.art, ursprung: aus(URSPRUNG, streuwert(stand, 'streit' + neu)), bilanz: bilanzText(stand) });
  return true;
}

// ---------- Vor dem Derby ----------
// Sprüche und Wetten kommen der Reihe nach, darum wiederholt sich gegen denselben Rivalen lange nichts.
const werte = stand => ({ verein: vereinsDaten(stand.eigen).name, ort: ortVon(stand.eigen), rivale: vereinsDaten(rivale(stand)).name, gegnerort: ortVon(rivale(stand)), trainer: trainerVon(stand, rivale(stand)).name });
const naechsteWette = stand => WETTEN[(streuwert(stand, 'wette' + rivale(stand)) + derbys(stand)) % WETTEN.length];
export function briefWerte(stand) {
  const n = naechstesSpiel(stand), w = werte(stand), t = trainerVon(stand, rivale(stand)).typ, nr = derbys(stand), [, , , ich, du] = bilanz(stand);
  const letztes = !nr ? 'Es ist unser erstes Derby.' : ich > du ? `Das letzte Derby haben wir ${ich}:${du} gewonnen.` : ich < du ? `Das letzte Derby ging ${ich}:${du} verloren.` : `Das letzte Derby endete ${ich}:${du}.`;
  return { ...w, anlass: `${n?.zuhause ? `Am nächsten Spieltag kommt ${w.rivale} zu uns.` : `Am nächsten Spieltag müssen wir zu ${w.rivale}.`} ${letztes}`, spott: fuelle(t.spott[(streuwert(stand, 'spott' + rivale(stand)) + nr) % t.spott.length], w), wette: naechsteWette(stand).text };
}
export function derbyAntwort(stand, art) { if (stand.derby && art in DERBY.fouls) stand.derby.antwort = art; }
// Alles, was man für die Antwort wissen muss: Tabellenplätze, Stärken, Bilanz und wer vor einer Gelbsperre steht.
export function derbyLage(stand) {
  const n = naechstesSpiel(stand), r = rivale(stand); if (!n || n.gegner !== r) return null;
  const tab = tabelleSortiert(stand).map(z => z.id), v = eigenerVerein(stand);
  const gelb = v.aufstellung.map(id => spielerVon(v, id)).filter(s => s && s.gelb === WERTE.gelbSperre - 1);
  return { zuhause: n.zuhause, platz: stand.spieltag ? [tab.indexOf(stand.eigen) + 1, tab.indexOf(r) + 1] : null, staerke: [schnittStaerke(v), schnittStaerke(stand.vereine[r])], bilanz: bilanzText(stand), gelb: gelb.map(s => s.name) };
}

// ---------- Wirkung ----------
export const derbyFouls = stand => DERBY.fouls[stand.derby?.antwort ?? ''] ?? 1;
export const derbyZuschauer = (stand, gegner) => (gegner === rivale(stand) ? DERBY.zuschauer : 1);
// Zusätzliche Fans nach dem Derby, Wette eingerechnet
export function derbyFans(stand, gegner, ergebnis) {
  if (gegner !== rivale(stand) || ergebnis === 'remis') return 0;
  const w = stand.derby.antwort === 'wette' ? DERBY.wette : 0;
  return ergebnis === 'sieg' ? DERBY.fansSieg + w : -DERBY.fansNiederlage - w;
}
// Nach dem Abpfiff: Bilanz, Reaktion des Rivalen und Einlösen der Wette in einem Brief.
export function nachDerby(stand, ich, du) {
  const art = ich > du ? 'sieg' : ich === du ? 'remis' : 'niederlage', nr = derbys(stand), w = { ...werte(stand), ich, du }, typ = trainerVon(stand, rivale(stand)).typ;
  const spruch = aus({ sieg: typ.ausrede, remis: typ.remis, niederlage: typ.triumph }[art], streuwert(stand, art + rivale(stand)) + bilanz(stand)[{ sieg: 0, remis: 1, niederlage: 2 }[art]]);
  const wette = stand.derby.antwort !== 'wette' ? '' : art === 'remis' ? aus(WETTE_REMIS, nr) : fuelle(naechsteWette(stand)[art], w);
  const fans = derbyFans(stand, rivale(stand), art);
  trageEin(stand, rivale(stand), ich, du);
  stand.derby.antwort = '';
  schreibePost(stand, { sieg: 'derbySieg', remis: 'derbyRemis', niederlage: 'derbyNiederlage' }[art], {
    ...w, spruch: fuelle(spruch, w), wette: wette ? `Die Wette: ${wette}\n\n` : '', fans: Math.abs(fans), bilanz: bilanzText(stand)
  });
}

// Spielstand prüfen: Unbekanntes fällt weg, dann sucht derbyPruefen neu.
export function pruefeDerby(d, vids) {
  if (!d || typeof d !== 'object' || !vids.includes(d.rival) || !vids.includes(d.eigen) || !d.bilanz || typeof d.bilanz !== 'object') return null;
  const ok = b => Array.isArray(b) && b.length === 5 && b.every(x => Number.isInteger(x) && x >= 0 && x <= 999);
  return { rival: d.rival, bilanz: Object.fromEntries(Object.entries(d.bilanz).filter(([k, b]) => { const p = k.split('/'); return p.length === 2 && p.every(id => vids.includes(id)) && ok(b); }).map(([k, b]) => [k, [...b]])), antwort: d.antwort in DERBY.fouls ? d.antwort : '', eigen: d.eigen };
}
