// Oberfläche für Post und Zeitung (Bereich „Zentrale“): Briefe mit Entscheidungen zu Ereignissen und Pressefragen, Lokalzeitung.
import { text, fett, tafel, zeile, passend, schriftGroesse, INHALT, T, F } from '../ui.js';
import { zeichneZeitung } from './zeitung.js';
import { PRESSE_ANTWORTEN } from '../daten/medien.js';
import { medien, ereignisDaten, entscheide, antworte, wirkungText, spielText, AUSGAENGE, PRESSE_ARTEN } from '../kern/medien.js';
import { stufeVon } from '../kern/liga.js';
import { speichern } from '../kern/speicher.js';
import { krisenOrt } from '../ui/lehrfilm.js';

const { x: X, y: Y, b: B, h: H, r: R, u: U } = INHALT;
export const POST_ANSICHTEN = [['briefe', 'Post'], ['zeitung', 'Zeitung']];
export const BRIEFE_JE_SEITE = 9;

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
  sz.blaettern('post', post, BRIEFE_JE_SEITE, X + lb - 12, U - 32).forEach((p, i) => {
    const yy = Y + 12 + i * 58, frage = entscheidungZu(sz.stand, p.nr), art = p.gelesen ? text : fett;
    sz.rein(zeile(sz, X + 12, yy, lb - 24, 54, { gewaehlt: p.nr === sz.postOffen, blank: true, aktion: () => { sz.postOffen = p.nr; p.gelesen = true; sz.sichern(); sz.neu(); } })).brief = p.nr;
    if (frage) sz.rein(sz.add.circle(X + 34, yy + 27, 11, F.gelb), fett(sz, X + 34, yy + 27, '!', 24, T.akzentText).setOrigin(0.5));
    else if (!p.gelesen) sz.rein(sz.add.circle(X + 34, yy + 27, 6, F.blau));
    sz.rein(passend(art(sz, X + 56, yy + 16, p.titel, 28).setOrigin(0, 0.5), lb - 84), text(sz, X + 56, yy + 38, frage ? `${p.von}, braucht Antwort` : p.von, 24, frage ? T.gelb : T.leise).setOrigin(0, 0.5));
  });
  const p = post.find(z => z.nr === sz.postOffen);
  if (!p) { sz.rein(text(sz, x + b / 2, Y + H / 2, 'Links eine Nachricht antippen', 28, T.leise).setOrigin(0.5)); return; }
  if (!p.gelesen) { p.gelesen = true; sz.sichern(); }
  const frage = entscheidungZu(sz.stand, p.nr), wahl = frage ? optionen(sz.stand, frage) : [], hz = 56, platz = H - 24 - wahl.length * (hz + 8);
  const von = text(sz, x + 28, Y + 28, `${p.von}, Saison ${p.saison}`, 24, T.leise).setOrigin(0, 0.5);
  const titel = fett(sz, x + 28, Y + 46, p.titel, 36, T.text, { wordWrap: { width: b - 56 } });
  const brief = text(sz, x + 28, Y + 60 + titel.height, p.text, 28, T.text2, { wordWrap: { width: Math.min(640, b - 56) }, lineSpacing: 6 });
  if (60 + titel.height + brief.height > platz) brief.setFontSize(schriftGroesse(24)).setLineSpacing(4);
  if (60 + titel.height + brief.height > platz) { titel.setFontSize(schriftGroesse(28)); brief.setY(Y + 54 + titel.height); }
  sz.rein(von, titel, brief);
  if (frage === 'ereignis') plakat(sz, x + 16, brief.y + brief.height + 16, b - 32, U - 12 - wahl.length * (hz + 8) - 8);
  wahl.forEach((w, i) => {
    const yy = U - 12 - (wahl.length - i) * (hz + 8) + 8;
    sz.rein(zeile(sz, x + 16, yy, b - 32, hz, { hell: true, aktion: () => waehle(sz, frage, w.id) })).wahl = w.id;
    sz.rein(passend(fett(sz, x + 32, yy + 17, w.name, 28).setOrigin(0, 0.5), b - 64), passend(text(sz, x + 32, yy + 39, w.info, 24, T.akzent).setOrigin(0, 0.5), b - 64));
  });
}
// Filmplakat bei Krisen: füllt den Platz zwischen Text und Antworten, ein Klick startet das Mini-Game
function plakat(sz, x, oben, breite, unten) {
  const id = medien(sz.stand).ereignis.id, wahl = ereignisDaten(id).wahl.findIndex(w => w.spiel), bild = `plakat_${id}_${krisenOrt(stufeVon(sz.stand))}`;
  if (wahl < 0 || !sz.textures.exists(bild) || unten - oben < 110) return;
  const h = Math.min(unten - oben, breite * 0.314), i = sz.add.image(x + breite / 2, oben + (unten - oben) / 2, bild).setDisplaySize(h / 0.314, h).setInteractive({ useHandCursor: true }), s = i.scale;
  i.on('pointerover', () => i.setScale(s * 1.012)).on('pointerout', () => i.setScale(s)).on('pointerup', () => waehle(sz, 'ereignis', wahl));
  i.plakat = true; sz.rein(i);
}
// Knöpfe für die offene Entscheidung: Name und Wirkung.
export function optionen(stand, frage) {
  if (frage === 'ereignis') {
    const e = ereignisDaten(medien(stand).ereignis.id);
    return e.wahl.map((w, i) => ({ id: i, name: w.name, info: w.spiel ? spielText(stand, w.spiel) : wirkungText(stand, w.wirkung, w.wagnis) }));
  }
  return PRESSE_ARTEN.map(id => ({ id, name: PRESSE_ANTWORTEN[id].name, info: PRESSE_ANTWORTEN[id].hinweis }));
}
export function waehle(sz, frage, id) {
  const sp = frage === 'ereignis' && ereignisDaten(medien(sz.stand).ereignis?.id)?.wahl[id]?.spiel;
  if (sp && !sz.stand.lauf) return starteMinispiel(sz, id, sp);
  const e = frage === 'ereignis' ? entscheide(sz.stand, id) : antworte(sz.stand, id);
  if (e.ok) sz.sichern();
  sz.neu();
  return e;
}
// Mini-Game starten. Erst das Ergebnis entscheidet den Brief; wer vorher zurückgeht, behält die Wahl.
function starteMinispiel(sz, id, sp) {
  const { stand, nr } = sz, brief = medien(stand).ereignis.nr, zurueck = () => sz.scene.get(sp.szene).scene.start('Buero', { stand, nr, bereich: 'Post', brief }); // beendet die Mini-Game-Szene
  sz.sichern();
  sz.scene.start(sp.szene, {
    ort: krisenOrt(stufeVon(stand)), seed: (stand.seed ^ (stand.saison * 131 + stand.spieltag)) >>> 0,
    folgen: Object.fromEntries(AUSGAENGE.map(a => [a, wirkungText(stand, sp[a].wirkung)])),
    ergebnis: art => { entscheide(stand, id, false, art); speichern(stand, nr); }, // zählt sofort, auch wenn danach das Fenster zugeht
    fertig: zurueck, zurueck
  });
  return { ok: true, spiel: sp.szene };
}
