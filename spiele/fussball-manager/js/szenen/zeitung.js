// Die Lokalzeitung als farbige Titelseite: Zeitungskopf, Aufmacher mit großem Bild und Artikel, darunter die Stimme des Tages,
// rechts Meldungen mit kleinen Bildern, Tabelle, Kleinanzeige und Anzeige. Bewusst anders als der Rest: Papier und eigene Schriften.
import { knopf, passend, INHALT, KOPF as KOPFLEISTE, K } from '../ui.js';
import { BREITE, HOEHE } from '../daten.js';
import { SCHAERFE } from '../ui/thema.js';
import { maleArena } from '../ui/arena.js';
import { comicOrt, maleAusschnitt } from '../ui/comicstadion.js';
import { wappen } from '../ui/wappen.js';
import { firmenlogo } from '../ui/firmenlogo.js';
import { krisenOrt } from '../ui/lehrfilm.js';
import { ZEITUNG } from '../daten/medien.js';
import { MELDUNGSBILD, STIMMENBILD, BILDZEILE, KABINENZEILE, DATUMSZEILE, KLEINANZEIGEN } from '../daten/zeitungsbild.js';
import { talentName } from '../ui/talentkopf.js';
import { buestenTextur } from '../ui/trainerbild.js';
import { ausgaben, artikel } from '../kern/zeitung.js';
import { kabinenStufe } from '../kern/spieltag.js';
import { stadionBild } from '../kern/verein.js';
import { bandenFirmen, stadionName } from '../kern/sponsoren.js';
import { stufeVon, vereinsDaten, ligaName } from '../kern/liga.js';

const { x: X, y: Y, b: B, r: R, u: U } = INHALT;
export const TINTE = '#1d1a14', GRAU = '#5b5142', GRUEN = 0x1f5a3a, ROT = '#a8321f';
const TEXT = 'Zeitungstext, Georgia, serif', TITEL = 'Schlagzeile, Georgia, serif';
export const KOPF = 'Zeitungskopf, Georgia, serif';
export const satz = (sz, x, y, inhalt, px, extra = {}) => sz.rein(sz.add.text(x, y, inhalt, { fontFamily: TEXT, fontSize: px + 'px', color: TINTE, resolution: SCHAERFE, ...extra }));
export const titelSatz = (sz, x, y, inhalt, px, extra = {}) => satz(sz, x, y, inhalt, px, { fontFamily: TITEL, ...extra });
// Farbfoto auf Zeitungspapier: Ausschnitt füllt das Feld, das Papier schimmert leicht durch
export function druck(sz, name, x, y, b, h, key, male) {
  const alt = sz.textures.exists(name) ? sz.textures.get(name) : null;
  if (alt?.fotoStand !== key) {
    if (alt) sz.textures.remove(name);
    const w = Math.round(b * 2), hh = Math.round(h * 2), t = sz.textures.createCanvas(name, w, hh), c = t.getContext();
    male(c, w, hh);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, hh);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = '#0e0b06'; c.fillRect(0, 0, w, hh); c.globalCompositeOperation = 'source-over';
    t.fotoStand = key; t.refresh();
  }
  sz.rein(sz.add.image(x, y, name).setOrigin(0).setDisplaySize(b, h));
}
// quelle: Texturname, wahlweise [Texturname, Bild im Atlas]. rand: so viel vom Bildrand fällt weg. oben: 0 = oben, 0.5 = Mitte.
export function ausschnitt(sz, c, w, h, quelle, rand = 0, oben = 0.5) {
  const f = sz.textures.getFrame(...[quelle].flat()), qb = f.cutWidth * (1 - rand), qh = f.cutHeight * (1 - rand), m = Math.max(w / qb, h / qh), aw = w / m, ah = h / m;
  c.drawImage(f.source.image, f.cutX + (f.cutWidth - aw) / 2, f.cutY + (f.cutHeight - ah) * oben, aw, ah, 0, 0, w, h);
}
// Aufmacher: gemalte Szene zum Ergebnis, jede dritte Ausgabe das eigene Stadion, ohne Szene die Kabine. Liefert die Bildzeile.
function foto(sz, x, y, b, h, art, nr) {
  const st = sz.stand, stadion = art === 'archiv' || nr % 3 === 0, bild = `zeitung_${art}_${krisenOrt(stufeVon(st))}`, szene = !stadion && sz.textures.exists(bild), vd = vereinsDaten(st.eigen);
  const kabine = `kabine_${kabinenStufe(st)}_${{ kantersieg: 'gut', sieg: 'gut', remis: 'mittel' }[art] ?? 'schlecht'}`;
  const key = JSON.stringify([Math.round(b), Math.round(h), stadion ? [stadionBild(st), st.eigen, bandenFirmen(st)] : szene ? bild : kabine]);
  druck(sz, 'zeitungsfoto', x, y, b, h, key, (c, w, hh) => {
    if (!stadion) return ausschnitt(sz, c, w, hh, szene ? bild : kabine, szene ? 0.1 : 0.18, szene ? 0.62 : 0.5);
    const o = { ausbau: stadionBild(st), farbe1: vd.farbe1, farbe2: vd.farbe2, voll: { steh: 0.8, sitz: 0.8 }, firmen: bandenFirmen(st) }, male = comicOrt(sz, o.ausbau);
    if (male) maleAusschnitt(male, 'foto')(sz, c, w, hh, o); else maleArena(c, w, hh, { kamera: 'foto', ...o });
  });
  return stadion ? `Das Stadion: ${stadionName(st) ?? vd.name}` : szene ? BILDZEILE[art] : KABINENZEILE[art] ?? 'Lange Gesichter in der Kabine';
}
// Geht es um den eigenen Trainer? Dann erscheint sein Porträt.
const ueberTrainer = (sz, m) => !!sz.stand.trainer && /^((Der|Die|Nasser?) )?Trainer(in)?\b(?! (von|des) )/.test(m.titel) && sz.textures.exists(buestenTextur(sz.stand.trainer.typ));
// Büste vor heller Pressewand, der ganze Kopf ist zu sehen
function pressefoto(sz, c, w, h, name) {
  const q = sz.textures.get(name).getSourceImage(), m = h * 1.2 / q.height, v = c.createLinearGradient(0, 0, w, h);
  v.addColorStop(0, '#dfe6da'); v.addColorStop(1, '#9fb39c'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high'; c.drawImage(q, (w - q.width * m) / 2, h * 0.05, q.width * m, q.height * m);
}
// Welches Bild gehört zu einer Meldung? Porträt, Ergebnisbild eines Mini-Games oder kleines Motiv; sonst null
function meldungsbild(sz, m, art) {
  if (m.kopf !== undefined) return talentName(m.kopf);
  if (ueberTrainer(sz, m)) { const id = sz.stand.trainer.typ, mit = buestenTextur(id, { kantersieg: 'jubel', sieg: 'jubel', niederlage: 'aerger', debakel: 'aerger' }[art]); return sz.textures.exists(mit) ? mit : buestenTextur(id); }
  const krise = `ergebnis_${m.thema}_${krisenOrt(stufeVon(sz.stand))}`, teil = MELDUNGSBILD[m.thema?.split('_')[0]];
  if (m.thema && sz.textures.exists(krise)) return krise;
  return teil && sz.textures.exists('zeitungsteile') ? ['zeitungsteile', teil] : null;
}
// Text mit großem Anfangsbuchstaben über drei Zeilen. Liefert die Höhe.
export function artikelText(sz, x, y, b, inhalt) {
  const kopf = /^[„\d]*./.exec(inhalt)[0], initial = titelSatz(sz, x, y - 13, kopf, 74, { color: ROT }), ein = initial.width + 8, probe = satz(sz, 0, 0, '', 17), zeilen = [''];
  for (const wort of inhalt.slice(kopf.length).split(' ')) {
    const n = zeilen.length - 1, neu = (zeilen[n] ? zeilen[n] + ' ' : '') + wort; probe.setText(neu);
    if (zeilen[n] && probe.width > b - (n < 3 ? ein : 0)) zeilen.push(wort); else zeilen[n] = neu;
  }
  probe.destroy();
  satz(sz, x + ein, y, zeilen.slice(0, 3).join('\n'), 17, { lineSpacing: 2 });
  const rest = satz(sz, x, y + 71, zeilen.slice(3).join('\n'), 17, { lineSpacing: 2 });
  return 72 + (zeilen.length > 3 ? rest.height : 0);
}

// Papier und Falten decken den ganzen Bereich unter der Kopfleiste ab. Die Falten liegen über allem, auch über Bildern und Schrift.
const blattBild = (sz, name) => sz.rein(sz.add.image(0, KOPFLEISTE, name).setOrigin(0).setDisplaySize(BREITE, HOEHE - KOPFLEISTE));
export function zeichneZeitung(sz) {
  blattBild(sz, 'zeitung_papier'); zeichneSeite(sz);
  blattBild(sz, 'zeitung_falten').setBlendMode(Phaser.BlendModes.MULTIPLY);
}
function zeichneSeite(sz) {
  const l = ausgaben(sz.stand), n = sz.seite.zeitung = Math.max(0, Math.min(sz.seite.zeitung ?? 0, l.length - 1)), a = l[n], g = sz.rein(sz.add.graphics()), st = sz.stand;
  const strich = (x1, y1, x2, y2, d = 1, alpha = 0.45) => g.lineStyle(d, 0x1d1a14, alpha).lineBetween(x1, y1, x2, y2);
  const links = X + 24, rechts = R - 24;
  // Zeitungskopf: Name in Fraktur, darunter die grüne Datumszeile
  const kopf = satz(sz, X + B / 2, Y + 36, ZEITUNG, 58, { fontFamily: KOPF, padding: { x: 6, y: 6 } }).setOrigin(0.5);
  if (sz.textures.exists('zeitungsteile')) { const w = sz.rein(sz.add.image(kopf.x - kopf.width / 2 - 44, Y + 37, 'zeitungsteile', 'wahrzeichen')); w.setScale(62 / w.height); }
  g.fillStyle(GRUEN, 1).fillRect(links, Y + 72, rechts - links, 24);
  const datum = (x, inhalt, o) => satz(sz, x, Y + 84, inhalt, 15, { color: '#f8f2e2' }).setOrigin(o, 0.5);
  if (!a) { datum(X + B / 2, DATUMSZEILE[0], 0.5); titelSatz(sz, X + B / 2, Y + 300, `Die erste Ausgabe erscheint\nnach dem ersten Spieltag.`, 30, { align: 'center', color: GRAU }).setOrigin(0.5); return; }
  datum(links + 10, `${a.spieltag}. Spieltag ${a.saison}`, 0); datum(X + B / 2, DATUMSZEILE[a.spieltag % DATUMSZEILE.length], 0.5); datum(rechts - 10, 'Preis: eine Bratwurst', 1);
  const blatt = d => () => { sz.seite.zeitung = n + d; sz.neu(); };
  sz.rein(knopf(sz, R - 92, Y + 36, 40, 36, '◀', blatt(1), { farbe: K.flaeche }).setAktiv(n < l.length - 1), knopf(sz, R - 44, Y + 36, 40, 36, '▶', blatt(-1), { farbe: K.flaeche }).setAktiv(n > 0));

  // Aufmacher: Dachzeile, Schlagzeile, Bild
  const art = artikel(st, a), lb = 812, rx = links + lb + 44, rb = rechts - rx, fb = 508, nr = a.saison * 31 + a.spieltag * 7, unten = U - 16, stimmeH = art.stimme >= 0 ? 88 : 0;
  satz(sz, links, Y + 104, art.art === 'archiv' ? 'Aus dem Archiv' : `${ligaName(st)}, ${a.spieltag}. Spieltag`, 16, { fontStyle: 'bold', color: ROT });
  let gr = 40; const titel = titelSatz(sz, links, Y + 122, a.titel[0], gr, { wordWrap: { width: lb }, lineSpacing: -7 });
  while (titel.height > 104 && gr > 26) titel.setFontSize(gr -= 2);
  if (titel.getWrappedText().length > 1) while (gr > 34 && titel.getWrappedText().length > 1) titel.setFontSize(gr -= 1); // lieber etwas kleiner in einer Zeile
  if (titel.getWrappedText().length > 1) titel.setFontSize(gr = 38);
  while (titel.height > 104 && gr > 26) titel.setFontSize(gr -= 2);
  const oben = titel.y + titel.height + 6, fh = unten - stimmeH - 26 - oben;
  const zeile = foto(sz, links, oben, fb, fh, art.art, a.spieltag);
  g.lineStyle(1, 0x1d1a14, 0.8).strokeRect(links, oben, fb, fh);
  passend(satz(sz, links, oben + fh + 3, zeile, 15, { fontStyle: 'italic', color: GRAU }), fb);
  // Stimme des Tages unter dem Bild
  if (stimmeH) {
    const sy = unten - 78, bild = sz.textures.exists('zeitungsteile') ? 88 : 0;
    g.fillStyle(GRUEN, 0.1).fillRect(links, sy, fb, 78); g.fillStyle(GRUEN, 1).fillRect(links, sy, 4, 78);
    if (bild) { const f = sz.rein(sz.add.image(links + 52, unten, 'zeitungsteile', STIMMENBILD[art.stimme]).setOrigin(0.5, 1)); f.setScale(Math.min(84 / f.height, 84 / f.width)); }
    satz(sz, links + 18 + bild, sy + 8, 'Am Spielfeldrand', 15, { fontStyle: 'bold', color: ROT });
    satz(sz, links + 18 + bild, sy + 28, art.satz.at(-1), 17, { fontStyle: 'italic', wordWrap: { width: fb - 34 - bild } });
  }
  // Artikel rechts neben dem Bild, darunter das nächste Spiel
  const tx = links + fb + 24, tb = lb - fb - 24, naechstesH = art.naechster ? 92 : 0, saetze = stimmeH ? art.satz.slice(0, -1) : [...art.satz];
  if (art.naechster && saetze.length > 1) saetze.pop(); // der Ausblick steht im Kasten
  const th = artikelText(sz, tx, oben, tb, saetze.join(' '));
  // Freier Platz unter dem Artikel: Ergebnisse der anderen Spiele
  const fy = oben + th + 12, partien = art.partien.filter(e => e.heim !== st.eigen && e.gast !== st.eigen), passen = Math.min(partien.length, Math.floor((unten - naechstesH - 2 - fy - 26) / 22));
  if (passen >= 2) {
    strich(tx, fy - 4, tx + tb, fy - 4, 2, 0.8); satz(sz, tx, fy, 'So spielten die anderen', 15, { fontStyle: 'bold', color: ROT });
    partien.slice(0, passen).forEach((e, i) => {
      const py = fy + 24 + i * 22, name = id => vereinsDaten(id).name.replace(/^(SV|FC|SC|TSV|TSG|SSV|FSV|FV|TuS|VfL|VfB|VfR|SG|DJK|SpVgg|Eintracht) (?=\S)/, '');
      passend(satz(sz, tx, py, `${name(e.heim)} – ${name(e.gast)}`, 15), tb - 40); satz(sz, tx + tb, py, `${e.th}:${e.tg}`, 15, { fontStyle: 'bold' }).setOrigin(1, 0);
    });
  }
  if (art.naechster && oben + th < unten - naechstesH - 6) {
    const ny = unten - naechstesH + 14, v = vereinsDaten(art.naechster.id);
    strich(tx, ny - 8, tx + tb, ny - 8, 2, 0.8); satz(sz, tx, ny, 'Nächster Gegner', 15, { fontStyle: 'bold', color: ROT });
    sz.rein(wappen(sz, tx + 26, ny + 50, v, 48)); passend(titelSatz(sz, tx + 60, ny + 24, v.name, 19), tb - 60); satz(sz, tx + 60, ny + 51, art.naechster.zuhause ? 'Heimspiel' : 'Auswärtsspiel', 15, { color: GRAU });
  }

  // Rechte Spalte: Meldungen mit Bild, Tabelle, Kleinanzeige, Anzeige des Sponsors
  strich(rx - 22, Y + 108, rx - 22, unten);
  let y = Y + 108;
  // Meldungen mit Porträt zuerst: Das Bild eines Eigengewächses oder des Trainers soll immer zu sehen sein
  const wer = m => m.kopf !== undefined || ueberTrainer(sz, m);
  const meldungen = a.meldungen.slice(1).sort((p, q) => wer(q) - wer(p)).slice(0, 2);
  meldungen.forEach((m, i) => {
    const quelle = meldungsbild(sz, m, art.art), club = m.club && vereinsDaten(m.club), bb = quelle ? 96 : club ? 56 : 0;
    const t = titelSatz(sz, rx + (bb ? bb + 12 : 0), y - 3, m.titel, 18, { wordWrap: { width: rb - (bb ? bb + 12 : 0) }, lineSpacing: -3 }), h = Math.max(t.height, quelle ? 72 : club ? 56 : 0);
    if (quelle) { druck(sz, 'zeitungsmeldung' + i, rx, y, 96, 72, String(quelle), (c, w, hh) => { c.fillStyle = '#d9e3cf'; c.fillRect(0, 0, w, hh); if (ueberTrainer(sz, m)) return pressefoto(sz, c, w, hh, quelle); ausschnitt(sz, c, w, hh, quelle, 0, 0.3); }); g.lineStyle(1, 0x1d1a14, 0.8).strokeRect(rx, y, 96, 72); }
    else if (club) sz.rein(wappen(sz, rx + 27, y + 27, club, 48));
    y += h + 8; strich(rx, y, rx + rb, y); y += 9;
  });
  const sponsor = st.verein.sponsoren?.haupt?.name, ende = unten - (sponsor ? 74 : 0);
  if (art.tabelle.length) {
    const zeilen = Math.min(art.tabelle.length, Math.floor((ende - y - 30) / 24)), ab = Math.max(0, Math.min(art.tabelle.length - zeilen, art.platz - 1 - Math.floor(zeilen / 2)));
    if (zeilen >= 3) {
      satz(sz, rx, y, 'Die Tabelle', 16, { fontStyle: 'bold', color: ROT }); satz(sz, rx + rb, y, 'Punkte', 15, { color: GRAU }).setOrigin(1, 0); y += 24;
      art.tabelle.slice(ab, ab + zeilen).forEach((z, i) => {
        const v = vereinsDaten(z.id), ich = z.id === st.eigen, fs = { fontStyle: ich ? 'bold' : 'normal' };
        if (ich) g.fillStyle(GRUEN, 0.16).fillRect(rx - 6, y - 1, rb + 12, 24);
        satz(sz, rx + 24, y, `${ab + i + 1}.`, 16, fs).setOrigin(1, 0); sz.rein(wappen(sz, rx + 42, y + 11, v, 19)); passend(satz(sz, rx + 58, y, v.name, 16, fs), rb - 96); satz(sz, rx + rb, y, String(z.pkt), 16, fs).setOrigin(1, 0); y += 24;
      });
      y += 10;
    }
  }
  // Freier Platz: Kleinanzeigen, so viele hineinpassen
  for (let i = 0; i < 5 && ende - y > (i ? 54 : 78); i++) {
    if (!i) { satz(sz, rx, y, 'Kleinanzeigen', 16, { fontStyle: 'bold', color: ROT }); y += 25; }
    y += satz(sz, rx, y, KLEINANZEIGEN[(nr + i) % KLEINANZEIGEN.length], 16, { wordWrap: { width: rb } }).height + 10;
  }
  if (sponsor) {
    g.fillStyle(0xffffff, 0.45).fillRect(rx, unten - 64, rb, 64); g.lineStyle(2, GRUEN, 1).strokeRect(rx, unten - 64, rb, 64);
    sz.rein(firmenlogo(sz, rx + 36, unten - 32, sponsor, 44)); passend(titelSatz(sz, rx + 70, unten - 57, sponsor, 21), rb - 82); satz(sz, rx + 70, unten - 29, 'Ihr Partner am Spielfeldrand', 15, { fontStyle: 'italic', color: GRAU });
  }
}
