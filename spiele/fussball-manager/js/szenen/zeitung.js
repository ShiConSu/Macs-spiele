// Die Lokalzeitung als Titelseite: Zeitungskopf, Aufmacher mit Rasterfoto und Artikel, rechts Meldungen, Tabelle und Anzeige.
// Bewusst anders als der Rest: Papier und Serifenschrift.
import { knopf, passend, INHALT, F, K } from '../ui.js';
import { SCHAERFE } from '../ui/thema.js';
import { maleArena } from '../ui/arena.js';
import { comicOrt, maleAusschnitt } from '../ui/comicstadion.js';
import { ZEITUNG } from '../daten/medien.js';
import { talentName } from '../ui/talentkopf.js';
import { ausgaben, artikel } from '../kern/zeitung.js';
import { kabinenStufe } from '../kern/spieltag.js';
import { stadionBild } from '../kern/verein.js';
import { bandenFirmen, stadionName } from '../kern/sponsoren.js';
import { stufeVon, vereinsDaten } from '../kern/liga.js';

const { x: X, y: Y, b: B, h: H, r: R, u: U } = INHALT, SERIF = '"Georgia", "Times New Roman", serif', TINTE = '#1d1a14', GRAU = '#574f42';
const satz = (sz, x, y, inhalt, px, extra = {}) => sz.rein(sz.add.text(x, y, inhalt, { fontFamily: SERIF, fontSize: px + 'px', color: TINTE, resolution: SCHAERFE, ...extra }));
const zz = i => { const t = Math.sin(i * 91.7 + 3.1) * 43758.5453; return t - Math.floor(t); };

function papier(sz) {
  if (sz.textures.exists('papier')) return;
  const t = sz.textures.createCanvas('papier', B, H), c = t.getContext();
  c.beginPath(); c.roundRect(0, 0, B, H, 6); c.clip();
  const g = c.createLinearGradient(0, 0, B, H); g.addColorStop(0, '#f4ecd6'); g.addColorStop(0.55, '#efe5cb'); g.addColorStop(1, '#e4d7b6'); c.fillStyle = g; c.fillRect(0, 0, B, H);
  for (let i = 0; i < 5200; i++) { c.fillStyle = i % 2 ? 'rgba(90,70,30,0.05)' : 'rgba(255,255,255,0.13)'; c.fillRect(zz(i) * B, zz(i + 9000) * H, 1 + zz(i + 77) * 5, 1); }
  // Falz in der Mitte und nachgedunkelter Rand
  const f = c.createLinearGradient(0, H / 2 - 12, 0, H / 2 + 12); f.addColorStop(0, 'rgba(80,60,20,0)'); f.addColorStop(0.48, 'rgba(80,60,20,0.10)'); f.addColorStop(0.52, 'rgba(255,255,255,0.28)'); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, H / 2 - 12, B, 24);
  const r = c.createRadialGradient(B / 2, H / 2, H * 0.7, B / 2, H / 2, B * 0.62); r.addColorStop(0, 'rgba(110,80,30,0)'); r.addColorStop(1, 'rgba(110,80,30,0.2)'); c.fillStyle = r; c.fillRect(0, 0, B, H);
  t.refresh();
}
// Zeitungsfoto im Druckraster: Kabine passend zum Ergebnis oder das eigene Stadion
// bild: Porträt eines Eigengewächses statt Kabine oder Stadion
function foto(sz, b, h, art, nr, bild) {
  const st = sz.stand, stadion = !bild && (art === 'archiv' || nr % 3 === 0), stufe = stufeVon(st), key = JSON.stringify([Math.round(h), art, stadion, stufe, st.eigen, stadionBild(st), bandenFirmen(st), bild?.kopf ?? '']);
  const alt = sz.textures.exists('zeitungsfoto') ? sz.textures.get('zeitungsfoto') : null;
  if (alt?.fotoStand === key) return stadion;
  if (alt) sz.textures.remove('zeitungsfoto');
  const q = 2, w = Math.round(b * q), hh = Math.round(h * q), t = sz.textures.createCanvas('zeitungsfoto', w, hh), c = t.getContext(), vd = vereinsDaten(st.eigen);
  if (bild) {
    const q = sz.textures.get(talentName(bild.kopf)).getSourceImage(), m = Math.max(w / q.width, hh / q.height), aw = w / m, ah = hh / m;
    c.drawImage(q, (q.width - aw) / 2, (q.height - ah) * 0.35, aw, ah, 0, 0, w, hh);
  }
  else if (stadion) {
    const o = { ausbau: stadionBild(st), farbe1: vd.farbe1, farbe2: vd.farbe2, voll: { steh: 0.8, sitz: 0.8 }, firmen: bandenFirmen(st) }, male = comicOrt(sz, o.ausbau);
    if (male) maleAusschnitt(male, 'foto')(sz, c, w, hh, o); else maleArena(c, w, hh, { kamera: 'foto', ...o });
  }
  else {
    const bild = sz.textures.get(`kabine_${kabinenStufe(st)}_${{ kantersieg: 'gut', sieg: 'gut', remis: 'mittel' }[art] ?? 'schlecht'}`).getSourceImage();
    const iw = bild.width * 0.84, ih = bild.height * 0.8, m = Math.max(w / iw, hh / ih), aw = w / m, ah = hh / m;
    c.drawImage(bild, (bild.width - aw) / 2, (bild.height - ah) / 2, aw, ah, 0, 0, w, hh);
  }
  const d = c.getImageData(0, 0, w, hh), p = d.data, hell = new Float32Array(w * hh); let min = 1, max = 0;
  for (let i = 0; i < hell.length; i++) { hell[i] = Math.sqrt((p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11) / 255); if (i % 97 === 0) { min = Math.min(min, hell[i]); max = Math.max(max, hell[i]); } }
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { // Punktraster unter 45 Grad
    const i = y * w + x, l = Math.max(0, Math.min(1, (hell[i] - min) / Math.max(0.1, max - min))) ** (stadion ? 0.75 : 1.15), u = (x + y) * 1.05, v = (x - y) * 1.05, punkt = (Math.sin(u) * Math.sin(v) + 1) / 2, a = Math.max(0, Math.min(1, l * 0.62 + (l > punkt * 0.9 + 0.05 ? 0.38 : 0)));
    p[i * 4] = 34 + a * 204; p[i * 4 + 1] = 30 + a * 198; p[i * 4 + 2] = 24 + a * 178; p[i * 4 + 3] = 255;
  }
  c.putImageData(d, 0, 0); t.fotoStand = key; t.refresh();
  return stadion;
}

export function zeichneZeitung(sz) {
  papier(sz); sz.rein(sz.add.image(X, Y, 'papier').setOrigin(0));
  const l = ausgaben(sz.stand), n = sz.seite.zeitung = Math.max(0, Math.min(sz.seite.zeitung ?? 0, l.length - 1)), a = l[n], g = sz.rein(sz.add.graphics());
  const strich = (x1, y1, x2, y2, d = 1.5, alpha = 0.8) => g.lineStyle(d, 0x1d1a14, alpha).lineBetween(x1, y1, x2, y2);
  // Zeitungskopf
  satz(sz, X + B / 2, Y + 34, ZEITUNG, 44, { fontStyle: 'bold' }).setOrigin(0.5);
  strich(X + 24, Y + 66, R - 24, Y + 66, 3); strich(X + 24, Y + 71, R - 24, Y + 71, 1);
  if (!a) { satz(sz, X + B / 2, Y + 280, `Die erste Ausgabe erscheint\nnach dem ersten Spieltag.`, 26, { align: 'center', color: GRAU }).setOrigin(0.5); return; }
  satz(sz, X + 24, Y + 34, `${a.spieltag}. Spieltag ${a.saison}`, 17, { color: GRAU }).setOrigin(0, 0.5);
  const blatt = d => () => { sz.seite.zeitung = n + d; sz.neu(); };
  sz.rein(knopf(sz, R - 92, Y + 34, 40, 36, '◀', blatt(1), { farbe: K.flaeche }).setAktiv(n < l.length - 1), knopf(sz, R - 44, Y + 34, 40, 36, '▶', blatt(-1), { farbe: K.flaeche }).setAktiv(n > 0));
  // Aufmacher
  const art = artikel(sz.stand, a), x = X + 24, lb = 820, rx = x + lb + 40, rb = R - 24 - rx;
  const titel = satz(sz, x, Y + 84, a.titel[0], 34, { fontStyle: 'bold', wordWrap: { width: lb }, lineSpacing: -4 }), oben = titel.y + titel.height + 12, fb = 400, fh = U - 44 - oben;
  const stadion = foto(sz, fb, fh, art.art, a.spieltag, a.bild);
  sz.rein(sz.add.image(x, oben, 'zeitungsfoto').setOrigin(0).setDisplaySize(fb, fh)); g.lineStyle(1.5, 0x1d1a14, 0.9).strokeRect(x, oben, fb, fh);
  passend(satz(sz, x, U - 36, a.bild ? `Aus der eigenen Jugend: ${a.bild.wer}` : stadion ? `Das Stadion: ${stadionName(sz.stand) ?? vereinsDaten(sz.stand.eigen).name}` : { kantersieg: 'Beste Laune in der Kabine', sieg: 'Zufriedene Gesichter in der Kabine', remis: 'Gemischte Gefühle in der Kabine' }[art.art] ?? 'Lange Gesichter in der Kabine', 17, { fontStyle: 'italic', color: GRAU }), fb);
  const tb = lb - fb - 24, saetze = [...art.satz], tx = satz(sz, x + fb + 24, oben - 4, saetze.join(' '), 18, { wordWrap: { width: tb }, lineSpacing: 5 });
  while (tx.height > U - 12 - oben && saetze.length > 1) { saetze.pop(); tx.setText(saetze.join(' ')); }
  // Rechte Spalte: weitere Meldungen, Tabelle, Anzeige
  strich(rx - 20, Y + 86, rx - 20, U - 16, 1, 0.5);
  let y = Y + 84;
  a.titel.slice(1, 3).forEach(t => { const m = satz(sz, rx, y, t, 20, { fontStyle: 'bold', wordWrap: { width: rb }, lineSpacing: -2 }); y += m.height + 10; strich(rx, y, rx + rb, y, 1, 0.5); y += 10; });
  const st = sz.stand, sponsor = st.verein.sponsoren?.haupt?.name, anzeige = sponsor ? 72 : 0;
  if (art.tabelle.length) {
    const platzFuer = Math.floor((U - 16 - anzeige - y - 32) / 26), zeilen = Math.min(art.tabelle.length, platzFuer), ab = Math.max(0, Math.min(art.tabelle.length - zeilen, art.platz - 1 - Math.floor(zeilen / 2)));
    if (zeilen >= 3) {
      satz(sz, rx, y, 'Die Tabelle', 20, { fontStyle: 'bold' }); y += 30;
      art.tabelle.slice(ab, ab + zeilen).forEach((z, i) => {
        const ich = z.id === st.eigen, fs = { fontStyle: ich ? 'bold' : 'normal' };
        if (ich) g.fillStyle(0x1d1a14, 0.1).fillRect(rx - 6, y - 2, rb + 12, 25);
        satz(sz, rx + 26, y, `${ab + i + 1}.`, 17, fs).setOrigin(1, 0); passend(satz(sz, rx + 36, y, vereinsDaten(z.id).name, 17, fs), rb - 80); satz(sz, rx + rb, y, String(z.pkt), 17, fs).setOrigin(1, 0); y += 26;
      });
    }
  }
  if (anzeige && y < U - anzeige) { g.lineStyle(2, 0x1d1a14, 0.85).strokeRect(rx, U - 72, rb, 60); passend(satz(sz, rx + rb / 2, U - 52, sponsor, 22, { fontStyle: 'bold' }).setOrigin(0.5), rb - 24); satz(sz, rx + rb / 2, U - 27, 'Ihr Partner am Spielfeldrand', 17, { fontStyle: 'italic', color: GRAU }).setOrigin(0.5); }
}
