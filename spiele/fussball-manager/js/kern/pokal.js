// Pokal im K.-o.-System mit 32 Vereinen: die eigene Liga und so viele aus den Nachbarligen, wie noch Platz ist. Der klassentiefere Verein hat Heimrecht.
// Unentschieden nach 90 Minuten: Verlängerung, danach Elfmeterschießen.
// Die Pokalrunde hat einen eigenen Termin unter der Woche nach den Spieltagen aus POKAL.nachSpieltag.
// Ist der eigene Verein noch dabei, wird sie live gespielt (stand.lauf mit art 'pokal'), sonst im Hintergrund.
import { trainerWert } from './trainer.js';
import { stabWert, dauerMitPhysio } from './stab.js';
import { POKAL, WERTE } from '../daten.js';
import { zufall } from './zufall.js';
import { testSpiel, verlaengerung, spielerAufPlatz, meinSpiel, istPokal } from './spieltag.js';
import { neuesElfer } from './elfmeter.js';
import { charakter, kapitaenDerElf } from './charakter.js';
import { vereinsDaten, eigenerVerein, stufeVon, buche, schreibePost, euro, ersetzeAusfaelle, besteElf, pruefeAufstellung, spielerVon, ligaIds, nachEinsatz } from './liga.js';
import { FAZIT, LIGEN } from '../daten/inhalte.js';
import { pokalPraemie } from './geld.js';
import { rekordePokal } from './rekorde.js';
import { ELFER, STRAFSTOSS } from '../daten/elfmeter.js';

export function neuerPokal(stand) {
  const alt = stand.ligen.length < LIGEN.length; // Spielstand mit drei kleinen Ligen: 16 Vereine, die Landesliga kommt später dazu
  let dabei = [...stand.ligen[0], ...stand.ligen[1]];
  if (!alt) {
    const r = zufall((stand.seed ^ (stand.saison * 6151) ^ 0x70ca) >>> 0), eigene = ligaIds(stand);
    const andere = Object.keys(stand.vereine).filter(id => !eigene.includes(id)).map(id => [r.zahl(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    dabei = [...eigene, ...andere].slice(0, POKAL.teilnehmer);
  }
  return (stand.pokal = { runde: 0, dabei, spiele: [], sieger: '' });
}
// Nach einem Vereinswechsel haben andere Ligen volle Kader als bei der Auslosung. Vor der ersten Runde wird neu gemeldet,
// danach rücken für Vereine ohne Kader andere nach, zuerst solche, die in dieser Saison noch nicht im Pokal gespielt haben.
export function pokalAnpassen(stand) {
  const p = stand.pokal;
  if (!p || p.sieger || p.dabei.every(id => stand.vereine[id])) return p;
  if (p.runde === 0) return neuerPokal(stand);
  const gespielt = new Set(p.spiele.flat().flatMap(x => [x.heim, x.gast]));
  const frei = Object.keys(stand.vereine).filter(id => id !== stand.eigen && !p.dabei.includes(id)).sort((a, b) => gespielt.has(a) - gespielt.has(b));
  p.dabei = p.dabei.map(id => (stand.vereine[id] ? id : frei.shift()));
  return p;
}
export const pokalTage = stand => POKAL.nachSpieltag[stand.plan.length] ?? POKAL.nachSpieltag[34];
export const pokalName = stand => (stufeVon(stand) >= 5 ? 'Nationaler Pokal' : 'Verbandspokal');
export const pokalRundeNach = stand => pokalTage(stand).indexOf(stand.spieltag);
export const imPokal = stand => !!stand.pokal && stand.pokal.dabei.includes(stand.eigen) && !stand.pokal.sieger;
export const rundenName = i => POKAL.runden[i] ?? '';
// Steht eine Pokalrunde an? (So viele Runden, wie Pokaltermine bis zum aktuellen Spieltag vergangen sind.)
export const pokalFaellig = stand => !!stand.pokal && !stand.pokal.sieger && stand.pokal.runde < Math.min(POKAL.runden.length, pokalTage(stand).filter(t => t <= stand.spieltag).length);

// Elfmeterschießen: fünf Schützen je Seite, abwechselnd; vorzeitig vorbei, wenn es nicht mehr zu drehen ist; danach Sudden Death.
// Liefert den Endstand und die Folge der Schüsse ([seite, getroffen]).
// quote: Trefferquote je Seite (ein guter Torwarttrainer drückt die des Gegners).
export function elfmeterSchiessen(r, quote = [POKAL.elfmeter, POKAL.elfmeter]) {
  const tore = [0, 0], folge = [];
  for (let n = 0; n < 5; n++) for (const i of [0, 1]) {
    const drin = r.zahl() < quote[i];
    if (drin) tore[i]++;
    folge.push([i, drin]);
    const offen = [4 - n, 5 - n - (i === 1 ? 1 : 0)]; // Schüsse, die jede Seite noch hat
    if (tore[0] + offen[0] < tore[1] || tore[1] + offen[1] < tore[0]) return { tore, folge };
  }
  for (let n = 0; tore[0] === tore[1] && n < 30; n++) {
    for (const i of [0, 1]) { const drin = r.zahl() < quote[i]; if (drin) tore[i]++; folge.push([i, drin]); }
  }
  if (tore[0] === tore[1]) tore[r.ganz(0, 1)]++; // nur theoretisch: nach 30 Runden entscheidet das Los
  return { tore, folge };
}

const elferQuote = (stand, heim, gast) => [gast, heim].map(imTor => POKAL.elfmeter - (imTor === stand.eigen ? stabWert(stand, 'elfmeter') : 0));

// Steht nach der Verlängerung im eigenen Pokalspiel ein Elfmeterschießen an? Dann kommen hier alle dran, die noch auf dem Platz stehen (kern/elfmeter.js).
export function elferAufbauen(stand) {
  const sp = istPokal(stand.lauf) ? meinSpiel(stand) : null;
  if (!sp?.nv || sp.tore[0] !== sp.tore[1]) return null;
  const [ich, wir, sie] = elferTeams(stand, sp);
  return neuesElfer((stand.lauf.zufall ^ 0xe1fe) >>> 0, ich, wir, sie, stabWert(stand, 'elfmeter'));
}
// Ein einzelner Elfmeter im laufenden Ligaspiel (lauf.elfer, siehe spieltag.js)
export function strafstossAufbauen(stand) {
  const l = stand.lauf, q = l?.elfer, sp = q && meinSpiel(stand); if (!sp) return null;
  const [ich, wir, sie] = elferTeams(stand, sp), druck = q.minute >= STRAFSTOSS.spaet && Math.abs(sp.tore[0] - sp.tore[1]) <= 1;
  return neuesElfer(q.seed, ich, wir, sie, stabWert(stand, 'elfmeter'), { seite: q.seite, druck, tore: sp.tore });
}
function elferTeams(stand, sp) {
  const ich = sp.heim === stand.eigen ? 0 : 1;
  return [ich, ...[ich, 1 - ich].map(i => {
    const da = spielerAufPlatz(stand, sp.seiten[i]).filter(k => k.s), tw = da.find(k => k.pos === 'TW')?.s ?? da[0].s;
    return { torwart: { name: tw.name, wert: tw.werte.tor }, schuetzen: da.filter(k => k.s !== tw).map(({ s }) => ({ id: s.id, name: s.name, wert: s.werte.tec * 0.6 + s.werte.kra * 0.4, typ: charakter(s)?.id, art: charakter(s)?.name, muede: (sp.seiten[i].kond[s.id] ?? s.frische) < ELFER.muede })) };
  })];
}

// Auslosung der nächsten Runde: Paarungen mit Heimrecht für den klassentieferen Verein.
export function pokalAuslosung(stand, r) {
  const p = pokalAnpassen(stand); // rettet auch Spielstände, die vor der Korrektur gewechselt haben
  if (p.runde === 1 && stand.ligen.length < LIGEN.length) p.dabei.push(...stand.ligen[2].filter(id => !p.dabei.includes(id))); // Landesligisten steigen ein
  const lose = [...p.dabei];
  for (let i = lose.length - 1; i > 0; i--) { const j = r.ganz(0, i); [lose[i], lose[j]] = [lose[j], lose[i]]; }
  const eigen = eigenerVerein(stand);
  if (!pruefeAufstellung(eigen).ok) { ersetzeAusfaelle(eigen); if (!pruefeAufstellung(eigen).ok) besteElf(eigen); }
  for (const id of lose) if (id !== stand.eigen) besteElf(stand.vereine[id]);
  const paare = [];
  for (let i = 0; i + 1 < lose.length; i += 2) {
    let [heim, gast] = [lose[i], lose[i + 1]];
    if (stufeVon(stand, gast) < stufeVon(stand, heim)) [heim, gast] = [gast, heim];
    paare.push([heim, gast]);
  }
  return paare;
}

// Folgen eines Pokalspiels für die Spieler: Müdigkeit nach Einsatzminuten und Verletzungen zählen auch im Pokal.
// Karten gelten nur im Pokal und verfallen danach (wie im echten Verbandspokal: keine Sperre in der Liga).
function pokalFolgen(stand, sp) {
  for (const seite of sp.seiten) {
    const v = stand.vereine[seite.id], binde = (charakter(kapitaenDerElf(v))?.kapitaen?.muede ?? 1) * (seite.id === stand.eigen ? trainerWert(stand, 'muede') : 1);
    for (const [id, e] of Object.entries(seite.einsatz)) {
      const s = spielerVon(v, Number(id));
      if (s && e[1] > e[0]) nachEinsatz(s, e[1] - e[0], WERTE.pokalMuedigkeit * binde);
    }
    for (const x of seite.neueVerletzte) { const s = spielerVon(v, x.id); if (s) s.verletzt = Math.max(s.verletzt || 0, seite.id === stand.eigen ? dauerMitPhysio(stand, x.dauer) : x.dauer); }
  }
}

// Wertet eine gespielte Runde aus: wer weiterkommt, Prämie, Post, Rekorde. spiele: [{ heim, gast, th, tg, elf, nv }]
function pokalAuswerten(stand, spiele, partien) {
  const p = stand.pokal, runde = p.runde, weiter = spiele.map(x => ((x.elf ? x.elf[0] > x.elf[1] : x.th > x.tg) ? x.heim : x.gast));
  for (const sp of partien) pokalFolgen(stand, sp);
  p.spiele.push(spiele); p.dabei = weiter; p.runde++;
  if (p.runde >= POKAL.runden.length) p.sieger = weiter[0];
  const meins = spiele.find(s => s.heim === stand.eigen || s.gast === stand.eigen);
  let gewonnen = null;
  const praemie = pokalPraemie(stufeVon(stand), runde);
  if (meins) {
    gewonnen = weiter.includes(stand.eigen);
    if (gewonnen) buche(stand, 'praemie', praemie);
    const ich = meins.heim === stand.eigen ? 0 : 1, gegner = ich ? meins.heim : meins.gast;
    schreibePost(stand, 'pokal', {
      runde: rundenName(runde), heim: vereinsDaten(meins.heim).name, gast: vereinsDaten(meins.gast).name, heimKurz: vereinsDaten(meins.heim).kurz, gastKurz: vereinsDaten(meins.gast).kurz,
      th: meins.th, tg: meins.tg, nv: meins.elf ? ' i. E.' : meins.nv ? ' n. V.' : '', elf: (meins.nv ? ' nach Verlängerung' : '') + (meins.elf ? `, ${meins.elf[0]}:${meins.elf[1]} im Elfmeterschießen` : ''),
      fazit: gewonnen ? (p.sieger ? 'Pokalsieg!' : `Wir sind eine Runde weiter, Prämie: ${euro(praemie)}.`) : `${FAZIT.niederlage} Für uns ist der Pokal vorbei.`
    });
    if (gewonnen && p.sieger === stand.eigen) schreibePost(stand, 'pokalSieg', { gegner: vereinsDaten(gegner).name, praemie: euro(praemie) });
    rekordePokal(stand, meins, gewonnen);
  }
  return { runde, spiele, gewonnen };
}

// Spielt die nächste Pokalrunde komplett im Hintergrund (wenn der eigene Verein nicht mehr dabei ist, und für Tests).
export function pokalRunde(stand, r = zufall((stand.zufall ^ 0x90ca1) >>> 0)) {
  const p = stand.pokal;
  if (!p || p.sieger || p.runde >= POKAL.runden.length) return null;
  const spiele = [], partien = [];
  for (const [heim, gast] of pokalAuslosung(stand, r)) {
    const e = testSpiel(stand, heim, gast, r, true);
    const nv = e.sp.tore[0] === e.sp.tore[1]; // Unentschieden nach 90 Minuten: Verlängerung
    if (nv) verlaengerung(stand, e.sp, r);
    const [th, tg] = e.sp.tore, elf = th === tg ? elfmeterSchiessen(r, elferQuote(stand, heim, gast)).tore : null;
    spiele.push({ heim, gast, th, tg, elf, nv }); partien.push(e.sp);
  }
  return pokalAuswerten(stand, spiele, partien);
}

// Live-Pokal: Auswertung, wenn alle Partien der Runde (inkl. Verlängerung) abgepfiffen sind. Elfmeterschießen hier.
// elfer: selbst gespieltes Elfmeterschießen { tore, folge } für die eigene Partie, sonst wird gewürfelt.
export function pokalLiveAuswerten(stand, lauf, r, elfer = null) {
  const spiele = [], folgen = {};
  for (const sp of lauf.spiele) {
    const [th, tg] = sp.tore;
    let elf = null;
    if (th === tg) { const e = elfer && (sp.heim === stand.eigen || sp.gast === stand.eigen) ? elfer : elfmeterSchiessen(r, elferQuote(stand, sp.heim, sp.gast)); elf = [...e.tore]; folgen[`${sp.heim}-${sp.gast}`] = e.folge; }
    spiele.push({ heim: sp.heim, gast: sp.gast, th, tg, elf, nv: !!sp.nv });
  }
  const e = pokalAuswerten(stand, spiele, lauf.spiele);
  const meins = spiele.find(s => s.heim === stand.eigen || s.gast === stand.eigen);
  return { ...e, meins, folge: meins ? folgen[`${meins.heim}-${meins.gast}`] ?? null : null };
}
