// Lokalzeitung: macht aus Schlagzeilen und Ergebnissen eine Ausgabe je Spieltag. Liest nur, ändert nichts am Spielstand.
import { vereinsDaten, ligaIds, leereTabelle, eintragen } from './liga.js';
import { medien } from './medien.js';
import { ZEITUNG_TEXT } from '../daten/medien.js';
import { DERBY_ARTIKEL } from '../daten/derby.js';
import { istDerby } from './derby.js';
import { EIGEN_ARTIKEL } from '../daten/eigengewaechs.js';

// Alle Ausgaben, neueste zuerst: { saison, spieltag, titel: [Schlagzeilen, die wichtigste zuerst], meldungen: [dieselben mit Bildangaben: { titel, kopf?, wer?, thema?, club? }], bild?: { kopf, wer } }
export function ausgaben(stand) {
  const l = [], eigen = vereinsDaten(stand.eigen).name;
  for (const e of medien(stand).zeitung) {
    let a = l.find(x => x.saison === e.saison && x.spieltag === e.spieltag);
    if (!a) l.push(a = { saison: e.saison, spieltag: e.spieltag, meldungen: [] });
    a.meldungen.push({ titel: e.titel, kopf: e.kopf, wer: e.wer, thema: e.thema, club: e.club }); if (e.kopf !== undefined) a.bild ??= { kopf: e.kopf, wer: e.wer };
  }
  // Aufmacher ist das eigene Spiel (die Schlagzeile mit Vereinsname und Ergebnis), sonst die jüngste Meldung
  for (const a of l) { a.meldungen.sort((p, q) => rang(q.titel, eigen) - rang(p.titel, eigen)); a.titel = a.meldungen.map(m => m.titel); }
  return l;
}
const rang = (t, eigen) => (/\d+:\d+/.test(t) ? 2 : 0) + (t.includes(eigen) ? 1 : 0);

export function tabelleAm(stand, spieltag) {
  const ids = ligaIds(stand), tab = leereTabelle(ids);
  for (const tag of stand.ergebnisse.slice(0, spieltag)) for (const e of tag) if (ids.includes(e.heim)) eintragen(tab, e);
  return ids.map(id => ({ id, ...tab[id], diff: tab[id].tf - tab[id].tg })).sort((a, b) => b.pkt - a.pkt || b.diff - a.diff || b.tf - a.tf || vereinsDaten(a.id).name.localeCompare(vereinsDaten(b.id).name));
}

// Inhalt einer Ausgabe. Ältere Saisons haben keine Ergebnisse mehr, dann bleiben spiel, tabelle und partien leer.
export function artikel(stand, a) {
  const da = a.saison === stand.saison && a.spieltag >= 1 && a.spieltag <= stand.ergebnisse.length, ids = ligaIds(stand);
  const tag = da ? stand.ergebnisse[a.spieltag - 1].filter(e => ids.includes(e.heim)) : [], e = tag.find(x => x.heim === stand.eigen || x.gast === stand.eigen);
  const nr = a.saison * 31 + a.spieltag * 7, wahl = (l, k = 0) => l[(nr + k) % l.length];
  if (!e) return { art: 'archiv', satz: [wahl(ZEITUNG_TEXT.archiv)], tabelle: [], partien: [], stimme: -1 };
  const zuhause = e.heim === stand.eigen, ich = zuhause ? e.th : e.tg, du = zuhause ? e.tg : e.th, d = ich - du, art = d >= 3 ? 'kantersieg' : d > 0 ? 'sieg' : d === 0 ? 'remis' : d > -3 ? 'niederlage' : 'debakel';
  const tab = tabelleAm(stand, a.spieltag), z = tab.find(x => x.id === stand.eigen), p = tab.indexOf(z) + 1, n = tab.length;
  const naechste = stand.plan[a.spieltag]?.find(x => x.includes(stand.eigen));
  const w = { verein: vereinsDaten(stand.eigen).name, gegner: vereinsDaten(zuhause ? e.gast : e.heim).name, ich, du, platz: p, punkte: z.pkt, tore: `${z.tf}:${z.tg}`,
    naechster: naechste ? vereinsDaten(naechste.find(id => id !== stand.eigen)).name : '', wo: naechste?.[0] === stand.eigen ? 'zu Hause' : 'auswärts' };
  const f = t => t.replace(/\{(\w+)\}/g, (_, k) => w[k] ?? '').replace(/(?<!\d)1 Punkten?\b/g, '1 Punkt').replace('Erst 1 Punkt stehen', 'Erst 1 Punkt steht');
  const derby = istDerby(stand, e.heim, e.gast), ausgang = d > 0 ? 'sieg' : d < 0 ? 'niederlage' : 'remis';
  const satz = [wahl(derby ? DERBY_ARTIKEL[ausgang] : ZEITUNG_TEXT[art]), wahl(p === 1 ? ZEITUNG_TEXT.erster : p <= n / 3 ? ZEITUNG_TEXT.oben : p > n - n / 4 ? ZEITUNG_TEXT.unten : ZEITUNG_TEXT.mitte, 1), naechste ? wahl(ZEITUNG_TEXT.ausblick, 2) : ZEITUNG_TEXT.ende, wahl(ZEITUNG_TEXT.stimme, 3)].map(f);
  if (a.bild) satz.splice(1, 0, EIGEN_ARTIKEL[nr % EIGEN_ARTIKEL.length].replace('{voll}', a.bild.wer)); // Eigengewächs auf dem Foto
  return { art, satz, tabelle: tab, partien: tag, platz: p, stimme: (nr + 3) % ZEITUNG_TEXT.stimme.length, naechster: naechste ? { id: naechste.find(id => id !== stand.eigen), zuhause: naechste[0] === stand.eigen } : null };
}
