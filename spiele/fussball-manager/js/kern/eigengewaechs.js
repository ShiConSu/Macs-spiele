// Eigengewächse: Debüt, erstes Tor, Liebling der Fans, Vereinsikone und was ein Verkauf anrichtet.
// s.heimat = { v: Verein, seit: Saison des Aufstiegs, sp: Ligaspiele für ihn, tor: 1 nach dem ersten Ligator }.
// Zählt nur für den Verein, aus dessen Jugend der Spieler kommt. Ohne Würfeln: Schlagzeilen wählt die Spieler-Id.
import { STUFEN_EIGEN, EIGEN, EIGEN_TITEL, EIGEN_POST, EIGEN_FOLGE } from '../daten/eigengewaechs.js';
import { WERTE } from '../daten.js';
import { vereinsDaten, eigenerVerein } from './liga.js';
import { schlagzeile } from './medien.js';

export const neueHeimat = stand => ({ v: stand.eigen, seit: stand.saison, sp: 0 });
// Ältere Spielstände: Nur wer aus der Jugend kam, hat im Profikader ein Porträt
export function heimatErgaenzen(stand) { for (const s of eigenerVerein(stand).kader) if (s.kopf !== undefined && !s.heimat) s.heimat = { ...neueHeimat(stand), sp: stand.statistik?.[s.id]?.[0] ?? 0 }; }
export const istEigen = (stand, s) => !!s?.heimat && s.heimat.v === stand.eigen;
const stufeBei = sp => STUFEN_EIGEN.findLast(x => sp >= x.ab);
export const eigenStufe = (stand, s) => (istEigen(stand, s) ? stufeBei(s.heimat.sp) : null);
export const naechsteEigenStufe = s => STUFEN_EIGEN.find(x => x.ab > s.heimat.sp) ?? null;
// Fans-Punkte, die ein Abschied kostet. Wer nie in der Liga gespielt hat, wird nicht vermisst.
export const verkaufsAerger = (stand, s) => (istEigen(stand, s) && s.heimat.sp > 0 ? stufeBei(s.heimat.sp).verkauf : 0);
export const gehaltsTreue = (stand, s) => (istEigen(stand, s) ? EIGEN.gehalt : 1);

const fuelle = (t, w) => t.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m);
const fans = (stand, x) => { if (stand.verein) stand.verein.fans = Math.round(Math.max(0, Math.min(100, stand.verein.fans + x)) * 10) / 10; };
function melde(stand, s, anlass, titel, wert, brief = true) {
  const w = { name: s.name, voll: `${s.vorname} ${s.name}`, alter: s.alter, verein: vereinsDaten(stand.eigen).name, spiele: s.heimat.sp, wert: Math.abs(wert), folge: EIGEN_FOLGE[stufeBei(s.heimat.sp).id] };
  fans(stand, wert);
  schlagzeile(stand, fuelle(titel[s.id % titel.length], w), s.kopf === undefined ? undefined : { kopf: s.kopf, wer: w.voll });
  if (!brief) return;
  const p = EIGEN_POST[anlass];
  stand.post.unshift({ nr: ++stand.postNr, saison: stand.saison, spieltag: stand.spieltag, von: p.von, titel: fuelle(p.titel, w), text: fuelle(p.text, w), gelesen: false, ...(s.kopf === undefined ? {} : { kopf: s.kopf }) });
  if (stand.post.length > WERTE.postMax) stand.post.length = WERTE.postMax;
}

// Nach einem Ligaspiel. minuten: Id → gespielte Minuten, tore: Ids der eigenen Torschützen.
export function eigenSpieltag(stand, minuten, tore) {
  for (const s of eigenerVerein(stand).kader) {
    if (!istEigen(stand, s) || !(minuten[s.id] > 0)) continue;
    const h = s.heimat, vorher = stufeBei(h.sp);
    h.sp++;
    if (h.sp === 1) melde(stand, s, 'debuet', EIGEN_TITEL.debuet, EIGEN.debuet);
    if (!h.tor && tore.includes(s.id)) { h.tor = 1; melde(stand, s, 'tor', EIGEN_TITEL.tor, EIGEN.tor, false); }
    const jetzt = stufeBei(h.sp);
    if (jetzt !== vorher) melde(stand, s, jetzt.id, EIGEN_TITEL[jetzt.id], jetzt.fans);
  }
}
// Abschied. art: 'verkauf', 'ablauf' (Vertrag ausgelaufen) oder 'ende' (Karriereende, niemand ist böse).
export function eigenAbschied(stand, s, art) {
  const aerger = verkaufsAerger(stand, s);
  if (!aerger) return;
  if (art === 'ende') { if (stufeBei(s.heimat.sp).ab) melde(stand, s, art, EIGEN_TITEL.ende, 0, false); return; }
  melde(stand, s, art, art === 'verkauf' ? EIGEN_TITEL.verkauf[stufeBei(s.heimat.sp).id] : EIGEN_TITEL.ablauf, -aerger);
}
// Zurückgeholt: Freude nur, wenn er schon für den Verein gespielt hat.
export function eigenHeimkehr(stand, s) { if (istEigen(stand, s) && s.heimat.sp > 0) melde(stand, s, 'heimkehr', EIGEN_TITEL.heimkehr, EIGEN.heimkehr); }
