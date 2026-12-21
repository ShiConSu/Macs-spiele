import { T, F, K } from '../ui/thema.js';
// Oberfläche für den Reiter „Post“: Briefe (mit Entscheidungen zu Ereignissen und Pressefragen) und die Lokalzeitung.
import { text, knopf, tafel, tippflaeche, kuerze } from '../ui.js';
import { ZEITUNG, PRESSE_ANTWORTEN } from '../daten/medien.js';
import { medien, ereignisDaten, entscheide, antworte, wirkungText, PRESSE_ARTEN } from '../kern/medien.js';

const OBEN = 92, UNTEN = 632, GRAU = K.flaeche, GRUEN = K.wahl;
export const POST_ANSICHTEN = [['briefe', 'Briefe'], ['zeitung', 'Zeitung']];
const PAPIER = '"Georgia", "Times New Roman", serif';

export function zeichnePost(sz) {
  const y0 = OBEN + 8;
  POST_ANSICHTEN.forEach(([id, name], i) => sz.rein(knopf(sz, 124 + i * 208, y0 + 34, 200, 56, name, () => { sz.postAnsicht = id; sz.neu(); }, { farbe: sz.postAnsicht === id ? GRUEN : GRAU, groesse: 22 })));
  const offen = offeneEntscheidungen(sz.stand);
  if (offen) sz.rein(text(sz, 448, y0 + 34, offen === 1 ? '1 Entscheidung offen' : `${offen} Entscheidungen offen`, 22, T.gelb, { fontStyle: 'bold' }).setOrigin(0, 0.5));
  (sz.postAnsicht === 'zeitung' ? zeitung : briefe)(sz, y0 + 72);
}

export function offeneEntscheidungen(stand) {
  const m = medien(stand);
  return (m.ereignis ? 1 : 0) + (m.presse && !m.presse.antwort ? 1 : 0);
}
// Welche Entscheidung gehört zu diesem Brief? 'ereignis', 'presse' oder ''
export function entscheidungZu(stand, nr) {
  const m = medien(stand);
  if (m.ereignis?.nr === nr) return 'ereignis';
  if (m.presse?.nr === nr && !m.presse.antwort) return 'presse';
  return '';
}

// ---------- Briefe ----------
function briefe(sz, y) {
  const post = sz.stand.post, proSeite = 6, seiten = Math.max(1, Math.ceil(post.length / proSeite)), h = UNTEN - y;
  if (sz.seite.post >= seiten) sz.seite.post = 0;
  sz.rein(tafel(sz, 16, y, 500, h), tafel(sz, 532, y, 732, h));
  post.slice(sz.seite.post * proSeite, (sz.seite.post + 1) * proSeite).forEach((p, i) => {
    const yy = y + 10 + i * 66, offen = p.nr === sz.postOffen, frage = entscheidungZu(sz.stand, p.nr);
    sz.rein(tippflaeche(sz, 26, yy, 480, 60, () => { sz.postOffen = p.nr; p.gelesen = true; sz.sichern(); sz.neu(); }, { farbe: offen ? GRUEN : 0xffffff, alpha: offen ? 0.12 : 0.04, rand: offen ? 0.9 : 0.08, randFarbe: offen ? F.akzent : F.karteRand }));
    if (frage) sz.rein(sz.add.circle(44, yy + 30, 12, F.gelb), text(sz, 44, yy + 30, '!', 22, T.akzentText, { fontStyle: 'bold' }).setOrigin(0.5));
    else if (!p.gelesen) sz.rein(sz.add.circle(44, yy + 30, 8, F.gelb));
    sz.rein(text(sz, 62, yy + 6, kuerze(p.titel, 30), 24, T.text, { fontStyle: p.gelesen ? 'normal' : 'bold' }));
    sz.rein(text(sz, 62, yy + 34, `${p.von} · Saison ${p.saison}`, 20, T.leise));
  });
  if (seiten > 1) {
    sz.rein(knopf(sz, 380, UNTEN - 30, 64, 52, '◀', () => { sz.seite.post = (sz.seite.post + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 456, UNTEN - 30, 64, 52, '▶', () => { sz.seite.post = (sz.seite.post + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  const p = post.find(x => x.nr === sz.postOffen);
  if (!p) { sz.rein(text(sz, 898, y + h / 2, 'Keine Nachricht ausgewählt', 26, T.leise).setOrigin(0.5)); return; }
  if (!p.gelesen) { p.gelesen = true; sz.sichern(); }
  const frage = entscheidungZu(sz.stand, p.nr), wahl = frage ? optionen(sz.stand, frage) : [];
  sz.rein(text(sz, 556, y + 14, `Von: ${p.von}`, 22, T.leise));
  const titel = sz.rein(text(sz, 556, y + 44, p.titel, 28, T.text, { fontStyle: 'bold', wordWrap: { width: 690 } }));
  sz.rein(text(sz, 556, y + 56 + titel.height, p.text, frage ? 22 : 26, T.text2, { wordWrap: { width: 690 }, lineSpacing: frage ? 5 : 8 }));
  wahl.forEach((w, i) => {
    const yy = UNTEN - 10 - (wahl.length - i) * 66;
    sz.rein(tippflaeche(sz, 548, yy, 700, 60, () => waehle(sz, frage, w.id), { farbe: GRUEN, alpha: 0.1, rand: 0.9, randFarbe: F.akzent }));
    const n = text(sz, 564, yy + 30, w.name, 24, T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5), info = text(sz, 1236, yy + 30, w.info, 22, T.akzent).setOrigin(1, 0.5);
    // Lange Wirkung (z. B. mit Wagnis): Name oben, Wirkung darunter
    if (n.width + info.width > 650) { n.setFontSize(21).setY(yy + 17); info.setOrigin(0, 0.5).setPosition(564, yy + 44).setFontSize(20); }
    sz.rein(n, info);
  });
}
// Knöpfe für die offene Entscheidung: Name und Wirkung.
export function optionen(stand, frage) {
  if (frage === 'ereignis') {
    const e = ereignisDaten(medien(stand).ereignis.id);
    return e.wahl.map((w, i) => ({ id: i, name: w.name, info: wirkungText(stand, w.wirkung, w.wagnis) }));
  }
  return PRESSE_ARTEN.map(id => ({ id, name: PRESSE_ANTWORTEN[id].name, info: PRESSE_ANTWORTEN[id].hinweis }));
}
export function waehle(sz, frage, id) {
  const e = frage === 'ereignis' ? entscheide(sz.stand, id) : antworte(sz.stand, id);
  if (e.ok) sz.sichern();
  sz.neu();
  return e;
}

// ---------- Zeitung ----------
function zeitung(sz, y) {
  const z = medien(sz.stand).zeitung, proSeite = 7, seiten = Math.max(1, Math.ceil(z.length / proSeite)), h = UNTEN - y;
  if (sz.seite.zeitung >= seiten) sz.seite.zeitung = 0;
  sz.rein(sz.add.rectangle(16, y, 1248, h, 0xf3ecd8).setOrigin(0).setStrokeStyle(2, 0x000000, 0.2));
  sz.rein(text(sz, 640, y + 14, ZEITUNG, 40, '#1d1a14', { fontFamily: PAPIER, fontStyle: 'bold' }).setOrigin(0.5, 0));
  const g = sz.rein(sz.add.graphics()); g.lineStyle(2, 0x1d1a14, 0.8).lineBetween(40, y + 66, 1240, y + 66).lineBetween(40, y + 70, 1240, y + 70);
  if (!z.length) { sz.rein(text(sz, 640, y + h / 2, `Noch keine Schlagzeilen. Nach dem ersten Spieltag schreibt der ${ZEITUNG} über euch.`, 26, '#5a5246', { fontFamily: PAPIER, align: 'center', wordWrap: { width: 1000 } }).setOrigin(0.5)); return; }
  z.slice(sz.seite.zeitung * proSeite, (sz.seite.zeitung + 1) * proSeite).forEach((e, i) => {
    const yy = y + 84 + i * 46;
    sz.rein(text(sz, 40, yy + 4, `${e.saison} · ${e.spieltag}. Sp.`, 20, '#6b6253', { fontFamily: PAPIER }));
    sz.rein(text(sz, 210, yy, kuerze(e.titel, 78), 26, '#1d1a14', { fontFamily: PAPIER, fontStyle: i === 0 && sz.seite.zeitung === 0 ? 'bold' : 'normal' }));
  });
  if (seiten > 1) {
    sz.rein(knopf(sz, 1124, UNTEN - 30, 64, 52, '◀', () => { sz.seite.zeitung = (sz.seite.zeitung + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1200, UNTEN - 30, 64, 52, '▶', () => { sz.seite.zeitung = (sz.seite.zeitung + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
}
