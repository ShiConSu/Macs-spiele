// Spielerakte: Laufbahn eines Spielers Saison für Saison (Verein, Einsätze, Tore, Stärke) und eine Kurve der Stärke.
// Öffnet sich als Fenster über dem Spielerprofil oder der Verhandlung und kehrt beim Schließen dorthin zurück.
// Fremde, nicht gescoutete Spieler zeigen keine Stärke: Die Akte verrät nicht mehr als der Scout.
import { text, knopf, tafel, kuerze } from '../ui.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { vereinsDaten, spielerVon } from '../kern/liga.js';
import { schaetzung, besitzer } from '../kern/transfer.js';
import { akteZeilen } from '../kern/rekorde.js';

const GRAU = 0x24352b;
const komma = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');

function finde(stand, id) {
  for (const v of Object.values(stand.vereine)) { const s = spielerVon(v, id); if (s) return s; }
  return stand.markt.vereinslos.find(s => s.id === id) ?? null;
}

// Öffnet die Akte. Das bisherige Fenster (Profil oder Verhandlung) wird gemerkt.
export function oeffneAkte(sz, id) {
  if (!finde(sz.stand, id)) return;
  sz.fenster = { art: 'akte', id, zurueck: sz.fenster, seite: 0 };
  sz.neu();
}
export function schliesseAkte(sz) { sz.fenster = sz.fenster?.zurueck ?? null; sz.neu(); }

// Knopf „Laufbahn“ für Profil und Verhandlung
export const laufbahnKnopf = (sz, x, y, id) => sz.rein(knopf(sz, x, y, 170, 52, 'Laufbahn', () => oeffneAkte(sz, id), { farbe: GRAU, groesse: 22 }));

export function zeichneAkte(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  if (!s) { sz.fenster = null; return; }
  const v = besitzer(st, s), genau = schaetzung(st, s).genau;
  const zeilen = akteZeilen(st, s, v?.id ?? ''), proSeite = 8, seiten = Math.max(1, Math.ceil(zeilen.length / proSeite));
  f.seite = Math.min(f.seite, seiten - 1);

  const blocker = sz.rein(sz.add.rectangle(0, 0, 1280, 720, 0x000000, 0.6).setOrigin(0).setInteractive());
  blocker.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {}); // fängt Tipps neben dem Fenster ab
  sz.rein(tafel(sz, 200, 60, 880, 600, 0.97));
  sz.rein(text(sz, 228, 76, kuerze(`Laufbahn: ${s.vorname} ${s.name}`, 34), 30, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(knopf(sz, 1036, 100, 64, 64, '✕', () => schliesseAkte(sz), { farbe: GRAU, groesse: 28 }));
  sz.rein(sz.add.circle(250, 142, 22, POSITIONEN[s.pos].farbe), text(sz, 250, 142, s.pos, 20, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5));
  sz.rein(text(sz, 284, 142, `${s.alter} Jahre · ${v ? vereinsDaten(v.id).name : 'vereinslos'}`, 24, '#e1f0e1').setOrigin(0, 0.5));

  // Tabelle links: neueste Saison zuerst
  const kopf = [['Saison', 228], ['Verein', 330], ['Sp', 560, 1], ['Tore', 630, 1], ['Stärke', 720, 1]];
  kopf.forEach(([n, x, rechts]) => sz.rein(text(sz, x, 186, n, 22, '#9fb8a6').setOrigin(rechts ? 1 : 0, 0)));
  zeilen.slice(f.seite * proSeite, (f.seite + 1) * proSeite).forEach((z, i) => {
    const y = 236 + i * 40, farbe = z.laeuft ? '#f2c230' : '#ffffff';
    sz.rein(text(sz, 228, y, String(z.saison), 24, farbe).setOrigin(0, 0.5));
    sz.rein(text(sz, 330, y, z.verein ? kuerze(vereinsDaten(z.verein).name, 15) : 'vereinslos', 24, farbe).setOrigin(0, 0.5));
    sz.rein(text(sz, 560, y, String(z.spiele), 24, farbe).setOrigin(1, 0.5), text(sz, 630, y, String(z.tore), 24, farbe).setOrigin(1, 0.5));
    sz.rein(text(sz, 720, y, genau ? komma(z.staerke) : '?', 24, farbe).setOrigin(1, 0.5));
  });
  const sp = zeilen.reduce((a, z) => a + z.spiele, 0), tore = zeilen.reduce((a, z) => a + z.tore, 0);
  sz.rein(text(sz, 228, 556, `Gesamt (Liga): ${sp} ${sp === 1 ? 'Spiel' : 'Spiele'}, ${tore} ${tore === 1 ? 'Tor' : 'Tore'}`, 24, '#e1f0e1', { fontStyle: 'bold' }));
  sz.rein(text(sz, 228, 590, 'Gelb = laufende Saison', 22, '#9fb8a6'));
  if (seiten > 1) {
    sz.rein(knopf(sz, 810, 548, 64, 52, '◀', () => { f.seite = (f.seite + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 890, 548, 64, 52, '▶', () => { f.seite = (f.seite + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }

  // Kurve rechts: Stärke über die Saisons (älteste links)
  const kx = 770, ky = 190, kb = 280, kh = 300;
  sz.rein(text(sz, kx, ky - 4, 'Stärke im Verlauf', 22, '#9fb8a6'));
  if (!genau) {
    sz.rein(text(sz, kx, ky + 40, 'Unbekannt. Erst ein Scout zeigt, wie stark er ist und war.', 22, '#cfe3d4', { wordWrap: { width: kb } }));
  } else {
    const pkt = [...zeilen].reverse().slice(-12), werte = pkt.map(z => z.staerke);
    const lo = Math.max(1, Math.floor(Math.min(...werte)) - 1), hi = Math.min(20, Math.ceil(Math.max(...werte)) + 1);
    const g = sz.rein(sz.add.graphics()), oben = ky + 36, unten = ky + kh - 40;
    const px = i => kx + 30 + (pkt.length === 1 ? (kb - 40) / 2 : i * (kb - 40) / (pkt.length - 1));
    const py = w => unten - (w - lo) / Math.max(1, hi - lo) * (unten - oben);
    g.lineStyle(2, 0xffffff, 0.15).lineBetween(kx + 20, oben, kx + 20, unten).lineBetween(kx + 20, unten, kx + kb, unten);
    sz.rein(text(sz, kx + 14, oben, String(hi), 22, '#9fb8a6').setOrigin(1, 0.5), text(sz, kx + 14, unten, String(lo), 22, '#9fb8a6').setOrigin(1, 0.5));
    g.lineStyle(4, 0xf2c230, 1);
    for (let i = 1; i < pkt.length; i++) g.lineBetween(px(i - 1), py(werte[i - 1]), px(i), py(werte[i]));
    pkt.forEach((z, i) => g.fillStyle(z.laeuft ? 0xf2c230 : 0xffffff, 1).fillCircle(px(i), py(werte[i]), 6));
    sz.rein(text(sz, px(0), unten + 12, String(pkt[0].saison), 22, '#9fb8a6').setOrigin(pkt.length === 1 ? 0.5 : 0, 0));
    if (pkt.length > 1) sz.rein(text(sz, px(pkt.length - 1), unten + 12, String(pkt.at(-1).saison), 22, '#9fb8a6').setOrigin(1, 0));
  }
  sz.rein(knopf(sz, 840, 618, 240, 64, 'Zurück', () => schliesseAkte(sz), { farbe: GRAU, groesse: 26 }));
}
