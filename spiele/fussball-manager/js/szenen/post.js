// Oberfläche für Post und Zeitung (Bereich „Zentrale“): Briefe mit Entscheidungen zu Ereignissen und Pressefragen, Lokalzeitung.
import { text, fett, tafel, zeile, passend, INHALT, T, F } from '../ui.js';
import { zeichneZeitung } from './zeitung.js';
import { PRESSE_ANTWORTEN } from '../daten/medien.js';
import { medien, ereignisDaten, entscheide, antworte, wirkungText, PRESSE_ARTEN } from '../kern/medien.js';

const { x: X, y: Y, b: B, h: H, r: R, u: U } = INHALT;
export const POST_ANSICHTEN = [['briefe', 'Post'], ['zeitung', 'Zeitung']];

export function zeichnePost(sz) { (sz.postAnsicht === 'zeitung' ? zeichneZeitung : briefe)(sz); }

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
function briefe(sz) {
  const post = sz.stand.post, lb = 460, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  const pro = post.length > 6 ? 5 : 6;
  sz.blaettern('post', post, pro, X + lb / 2 + 118, U - 46).forEach((p, i) => {
    const yy = Y + 12 + i * (pro === 5 ? 82 : 81), frage = entscheidungZu(sz.stand, p.nr), art = p.gelesen ? text : fett;
    sz.rein(zeile(sz, X + 12, yy, lb - 24, 76, { gewaehlt: p.nr === sz.postOffen, blank: true, aktion: () => { sz.postOffen = p.nr; p.gelesen = true; sz.sichern(); sz.neu(); } })).brief = p.nr;
    if (frage) sz.rein(sz.add.circle(X + 38, yy + 38, 15, F.gelb), fett(sz, X + 38, yy + 38, '!', 24, T.akzentText).setOrigin(0.5));
    else if (!p.gelesen) sz.rein(sz.add.circle(X + 38, yy + 38, 8, F.blau));
    sz.rein(passend(art(sz, X + 64, yy + 23, p.titel, 28).setOrigin(0, 0.5), lb - 92), text(sz, X + 64, yy + 55, frage ? `${p.von}, braucht Antwort` : p.von, 24, frage ? T.gelb : T.leise).setOrigin(0, 0.5));
  });
  const p = post.find(z => z.nr === sz.postOffen);
  if (!p) { sz.rein(text(sz, x + b / 2, Y + H / 2, 'Links eine Nachricht antippen', 28, T.leise).setOrigin(0.5)); return; }
  if (!p.gelesen) { p.gelesen = true; sz.sichern(); }
  const frage = entscheidungZu(sz.stand, p.nr), wahl = frage ? optionen(sz.stand, frage) : [], hz = 80, platz = H - 24 - wahl.length * (hz + 8);
  const von = text(sz, x + 28, Y + 34, `${p.von}, Saison ${p.saison}`, 24, T.leise).setOrigin(0, 0.5);
  const titel = fett(sz, x + 28, Y + 58, p.titel, 36, T.text, { wordWrap: { width: b - 56 } });
  const brief = text(sz, x + 28, Y + 72 + titel.height, p.text, 28, T.text2, { wordWrap: { width: b - 56 }, lineSpacing: 8 });
  if (72 + titel.height + brief.height > platz) brief.setFontSize(24).setLineSpacing(4);
  if (72 + titel.height + brief.height > platz) { titel.setFontSize(28); brief.setY(Y + 64 + titel.height); }
  sz.rein(von, titel, brief);
  wahl.forEach((w, i) => {
    const yy = U - 12 - (wahl.length - i) * (hz + 8) + 8;
    sz.rein(zeile(sz, x + 16, yy, b - 32, hz, { hell: true, aktion: () => waehle(sz, frage, w.id) })).wahl = w.id;
    sz.rein(passend(fett(sz, x + 36, yy + 25, w.name, 28).setOrigin(0, 0.5), b - 72), passend(text(sz, x + 36, yy + 56, w.info, 24, T.akzent).setOrigin(0, 0.5), b - 72));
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
