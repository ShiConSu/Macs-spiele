// Oberfläche für Post und Zeitung (Bereich „Zentrale“): Briefe mit Entscheidungen zu Ereignissen, Lokalzeitung.
import { text, fett, zahl, tafel, zeile, passend, balken, runde1, spielsymbol, wappen, schriftGroesse, INHALT, T, F } from '../ui.js';
import { POSITIONEN, WERTNAMEN } from '../daten/inhalte.js';
import { zeichneZeitung } from './zeitung.js';
import { derbyLage, rivale } from '../kern/derby.js';
import { eigenerVerein, euro, vereinsDaten, berichtKurz } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { talentSchaetzung } from '../kern/jugend.js';
import { medien, briefSpieler, ereignisDaten, entscheide, wirkungText, spielText, hatNachspiel, wahlName } from '../kern/medien.js';
import { eigenartName, eigenartSymbol } from '../ui/eigenart.js';
import { talentBild } from '../ui/talentkopf.js';
import { leuteBild, vorstandsBild } from './leute.js';
import { plakat, starteFilm, zeichneFilmrahmen, zeichneErgebnis } from './krisenpost.js';

const { x: X, y: Y, b: B, h: H, r: R, u: U } = INHALT;
export const POST_ANSICHTEN = [['briefe', 'Post'], ['berichte', 'Wochenberichte'], ['zeitung', 'Zeitung']];
export const BRIEFE_JE_SEITE = 9;

export function zeichnePost(sz) { ({ zeitung: zeichneZeitung, berichte }[sz.postAnsicht] ?? briefe)(sz); }
// Briefe: alles, was man lesen oder beantworten sollte, die offene Frage immer zuoberst. Berichte: der Alltag, je Spieltag einer.
export function postListe(stand, ansicht) {
  if (ansicht === 'berichte') return stand.post.filter(p => p.bericht);
  const nr = medien(stand).ereignis?.nr, l = stand.post.filter(p => !p.bericht), i = l.findIndex(p => p.nr === nr);
  return i > 0 ? [l[i], ...l.slice(0, i), ...l.slice(i + 1)] : l;
}

export function offeneEntscheidungen(stand) {
  return medien(stand).ereignis ? 1 : 0;
}
// Welche Entscheidung gehört zu diesem Brief? 'ereignis' oder ''
export function entscheidungZu(stand, nr) {
  return medien(stand).ereignis?.nr === nr ? 'ereignis' : '';
}

// ---------- Briefe ----------
function briefe(sz) {
  const post = postListe(sz.stand, 'briefe'), lb = 460, x = X + lb + 16, b = R - x;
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
  const frage = entscheidungZu(sz.stand, p.nr), wahl = frage ? optionen(sz.stand) : [], hz = 56, platz = H - 24 - wahl.length * (hz + 8);
  const von = text(sz, x + 28, Y + 28, `${p.von}, Saison ${p.saison}`, 24, T.leise).setOrigin(0, 0.5);
  const titel = fett(sz, x + 28, Y + 46, p.titel, 36, T.text, { wordWrap: { width: b - 56 } });
  if (sz.filmLaeuft === p.nr) { sz.rein(von, titel); zeichneFilmrahmen(sz, x + 16, b - 32); return; }
  const rueckH = p.rueck ? 62 : 0; // Fortsetzung: Erinnerung an die eigene Antwort von damals
  if (p.rueck) {
    const ry = Y + 60 + titel.height;
    sz.rein(sz.add.rectangle(x + 16, ry, b - 32, 52, F.grund, 0.45).setOrigin(0).setRounded(10), sz.add.rectangle(x + 16, ry, 5, 52, F.gelb).setOrigin(0));
    sz.rein(fett(sz, x + 34, ry + 15, 'Was bisher geschah', 24, T.gelb).setOrigin(0, 0.5), passend(text(sz, x + 34, ry + 37, p.rueck, 24, T.text2).setOrigin(0, 0.5), b - 72));
  }
  const brief = text(sz, x + 28, Y + 60 + titel.height + rueckH, p.text, 28, T.text2, { wordWrap: { width: p.film || p.rueck ? b - 56 : Math.min(640, b - 56) }, lineSpacing: 6 });
  if (60 + titel.height + rueckH + brief.height > platz) brief.setFontSize(schriftGroesse(24)).setLineSpacing(4);
  if (!p.rueck && 60 + titel.height + brief.height > platz) { titel.setFontSize(schriftGroesse(28)); brief.setY(Y + 54 + titel.height); }
  sz.rein(von, titel, brief);
  if (p.laune) { // Brief vom Vorstand: sein Gesicht zeigt, wie er es meint
    const oben = brief.y + brief.height + 20, h = Math.min(U - 16 - oben, 340), bb = Math.min(b - 56, h * 16 / 9);
    if (h > 150) leuteBild(sz, vorstandsBild(sz.stand, p.laune), x + 28, oben, bb, bb * 9 / 16);
  }
  const wer = frage ? briefSpieler(sz.stand) : null, kopf = p.kopf ?? wer?.sp.kopf;
  if (kopf !== undefined || wer) { // Brief über einen Spieler: Porträt (Talente und Eigengewächse) und Steckbrief
    const oben = brief.y + brief.height + 20, g = Math.min(U - 16 - wahl.length * (hz + 8) - oben, 240), mitBild = kopf !== undefined && g > 90;
    if (mitBild) sz.rein(talentBild(sz, kopf, x + 28, oben, g, g));
    if (wer) steckbrief(sz, wer, x + 28 + (mitBild ? g + 24 : 0), oben, R - 28, U - 12 - wahl.length * (hz + 8));
  }
  if (frage && ereignisDaten(medien(sz.stand).ereignis.id).derby) derbyVergleich(sz, x + 28, brief.y + brief.height + 20, R - 28);
  if (p.film) zeichneErgebnis(sz, p.film, x + 16, brief.y + brief.height + 14, b - 32);
  if (frage === 'ereignis') plakat(sz, x + 16, brief.y + brief.height + 16, b - 32, U - 12 - wahl.length * (hz + 8) - 8, id => waehle(sz, id));
  wahl.forEach((w, i) => {
    const yy = U - 12 - (wahl.length - i) * (hz + 8) + 8;
    sz.rein(zeile(sz, x + 16, yy, b - 32, hz, { hell: true, aktion: () => waehle(sz, w.id) })).wahl = w.id;
    sz.rein(passend(fett(sz, x + 32, yy + 17, w.name, 28).setOrigin(0, 0.5), b - 64), passend(text(sz, x + 32, yy + 39, w.info, 24, T.akzent).setOrigin(0, 0.5), b - 64));
  });
}
// ---------- Wochenberichte ----------
const TEILNAME = { ausfall: 'Ausfälle', training: 'Training' };
function berichte(sz) {
  const l = postListe(sz.stand, 'berichte'), lb = 460, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  if (!l.length) { sz.rein(text(sz, x + b / 2, Y + H / 2, 'Nach dem ersten Spiel liegt hier der Wochenbericht', 28, T.leise).setOrigin(0.5)); return; }
  const p = l.find(z => z.nr === sz.berichtOffen) ?? l[0]; sz.berichtOffen = p.nr;
  if (!p.gelesen) { p.gelesen = true; sz.sichern(); }
  sz.blaettern('berichte', l, BRIEFE_JE_SEITE, X + lb - 12, U - 32).forEach((q, i) => {
    const yy = Y + 12 + i * 58, kurz = berichtKurz(q);
    sz.rein(zeile(sz, X + 12, yy, lb - 24, 54, { gewaehlt: q === p, blank: true, aktion: () => { sz.berichtOffen = q.nr; sz.neu(); } })).brief = q.nr;
    if (!q.gelesen) sz.rein(sz.add.circle(X + 34, yy + 27, 6, F.blau));
    sz.rein(passend((q.gelesen ? text : fett)(sz, X + 56, yy + 16, q.titel, 28).setOrigin(0, 0.5), lb - 84), passend(text(sz, X + 56, yy + 38, kurz || (q.titel.startsWith('Pokal') ? 'Verbandspokal' : 'Keine besonderen Vorkommnisse'), 24, T.leise).setOrigin(0, 0.5), lb - 84));
  });
  const kopf = [text(sz, x + 28, Y + 28, `${p.von}, Saison ${p.saison}`, 24, T.leise).setOrigin(0, 0.5), fett(sz, x + 28, Y + 46, p.titel, 36, T.text, { wordWrap: { width: b - 56 } })];
  // Erst groß setzen; passt es nicht auf die Seite, alles eine Stufe kleiner und enger
  const oben = Y + 60 + kopf[1].height;
  for (const [groesse, luft] of [[28, 20], [24, 14], [24, 6]]) {
    const teile = []; let y = oben;
    const absatz = (titel, t, farbe) => {
      if (titel) { const k = fett(sz, x + 28, y, titel, 28, farbe); teile.push(k); y += k.height + 2; }
      const a = text(sz, x + 28, y, t, groesse, T.text2, { wordWrap: { width: b - 56 }, lineSpacing: luft > 6 ? 4 : 0 }); teile.push(a); y += a.height + luft;
    };
    absatz('', p.text);
    for (const t of p.teile ?? []) absatz(TEILNAME[t.art] ?? t.titel, t.text, t.art === 'ausfall' ? T.gelb : T.text);
    if (y - luft <= U - 16 || luft === 6) { sz.rein(...kopf, ...teile); sz.berichtUnten = y - luft; return; }
    teile.forEach(t => t.destroy());
  }
}
// Vor dem Derby: beide Vereine im Vergleich und wer vor einer Gelbsperre steht. Danach richtet sich, welche Antwort klug ist.
function derbyVergleich(sz, x, y, rechts) {
  const st = sz.stand, l = derbyLage(st); if (!l) return;
  const b = rechts - x, ml = x + 250, mr = x + 420, [ich, du] = l.zuhause ? [ml, mr] : [mr, ml], g = vereinsDaten(rivale(st));
  sz.rein(sz.add.rectangle(x - 12, y - 8, b + 24, 152, F.grund, 0.45).setOrigin(0).setRounded(10));
  sz.rein(wappen(sz, ich, y + 18, vereinsDaten(st.eigen), 38), wappen(sz, du, y + 18, g, 38), text(sz, x + 4, y + 18, l.zuhause ? 'Heimspiel' : 'Auswärtsspiel', 24, T.text2).setOrigin(0, 0.5));
  const reihe = (m, name, a, c, besser) => sz.rein(text(sz, x + 4, m, name, 24, T.text2).setOrigin(0, 0.5), fett(sz, ich, m, a, 28, besser > 0 ? T.gut : T.text).setOrigin(0.5), fett(sz, du, m, c, 28, besser < 0 ? T.gut : T.text).setOrigin(0.5));
  reihe(y + 50, 'Stärke der Elf', runde1(l.staerke[0]), runde1(l.staerke[1]), l.staerke[0] - l.staerke[1]);
  if (l.platz) reihe(y + 76, 'Tabellenplatz', `${l.platz[0]}.`, `${l.platz[1]}.`, l.platz[1] - l.platz[0]);
  sz.rein(text(sz, x + 4, y + 102, 'Derby-Bilanz', 24, T.text2).setOrigin(0, 0.5), text(sz, x + 236, y + 102, l.bilanz, 24).setOrigin(0, 0.5));
  sz.rein(text(sz, x + 4, y + 128, 'Nächste Gelbe = Sperre', 24, T.text2).setOrigin(0, 0.5), passend(text(sz, x + 236, y + 128, l.gelb.length ? l.gelb.join(', ') : 'niemand', 24, l.gelb.length ? T.gelb : T.text).setOrigin(0, 0.5), b - 240));
}
// Steckbrief, solange die Entscheidung offen ist: links die wichtigsten Angaben, rechts die Werte seiner Position, darunter ein Vergleich.
// Talente: geschätztes Talent und bester eigener Profi. Profis: Frische, Vertrag, Marktwert und wer ihn ersetzen könnte.
function steckbrief(sz, { sp, talent }, x, y, rechts, unten) {
  const st = sz.stand, v = eigenerVerein(st), mx = Math.max(x + 236, rechts - 330), elf = v.aufstellung.includes(sp.id), lw = talent ? 60 : 90;
  const angabe = (m, name, wert, farbe = T.text) => sz.rein(text(sz, x, m, name, 24, T.text2).setOrigin(0, 0.5), passend(text(sz, x + lw, m, wert, 24, farbe).setOrigin(0, 0.5), mx - 12 - x - lw));
  const kopf = sz.rein(passend(fett(sz, x, y + 12, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre`, 28).setOrigin(0, 0.5), 200));
  if (elf) sz.rein(spielsymbol(sz, x + kopf.displayWidth + 18, y + 12, 'trikot', 18)); // steht in der Startelf
  if (!talent) { // Charakter: mit Namen, wenn neben Position und Trikot genug Platz ist
    const cx = x + kopf.displayWidth + (elf ? 38 : 12), platz = mx - 16 - cx;
    sz.rein(platz > 110 ? eigenartName(sz, cx, y + 12, sp, platz) : eigenartSymbol(sz, cx + 9, y + 12, sp));
  }
  sz.rein(text(sz, x, y + 40, 'Stärke', 24, T.text2).setOrigin(0, 0.5), zahl(sz, x + lw, y + 39, runde1(staerke(sp)), 36).setOrigin(0, 0.5));
  if (talent) {
    const t = talentSchaetzung(st, sp);
    sz.rein(text(sz, x, y + 66, 'Talent', 24, T.text2).setOrigin(0, 0.5), text(sz, x + lw, y + 66, '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne), 28).setOrigin(0, 0.5));
    sz.rein(text(sz, x, y + 88, t.fehler ? `geschätzt, ± ${String(t.fehler).replace('.', ',')} Sterne` : 'sicher eingeschätzt', 24, T.leise).setOrigin(0, 0.5));
  } else {
    if (sp.verletzt > 0) angabe(y + 66, 'Verletzt', `noch ${sp.verletzt} ${sp.verletzt === 1 ? 'Spiel' : 'Spiele'}`, T.schlecht);
    else angabe(y + 66, 'Frische', `${Math.round(sp.frische)} %`, sp.frische >= 60 ? T.gut : T.schlecht);
    angabe(y + 90, 'Vertrag', `bis ${sp.vertrag.bis}, ${euro(sp.vertrag.gehalt)} je Woche`, sp.vertrag.bis <= st.saison ? T.gelb : T.text);
    angabe(y + 114, 'Marktwert', euro(sp.marktwert));
  }
  Object.keys(POSITIONEN[sp.pos].gewichte).forEach((k, i) => {
    const m = y + 12 + i * 25;
    sz.rein(text(sz, mx, m, WERTNAMEN[k], 24, T.text2).setOrigin(0, 0.5), balken(sz, mx + 80, m, rechts - mx - 116, 8, sp.werte[k] / 20), fett(sz, rechts, m, String(sp.werte[k]), 24).setOrigin(1, 0.5));
  });
  const andere = v.kader.filter(s => s.pos === sp.pos && s !== sp).sort((a, b) => staerke(b) - staerke(a)), einer = talent ? andere[0] : andere.find(s => !v.aufstellung.includes(s.id) && !s.verletzt && !s.sperre);
  const satz = einer ? `${talent ? 'Dein bester Profi auf der Position' : elf ? 'Dein bester Ersatz für ihn' : 'Außer ihm auf der Bank'}: ${einer.vorname} ${einer.name}, Stärke ${runde1(staerke(einer))}` : talent ? '' : 'Auf seiner Position hast du sonst keinen Ersatz.';
  if (satz && y + (talent ? 116 : 144) + 14 <= unten) sz.rein(passend(text(sz, x, y + (talent ? 116 : 144), satz, 24, einer ? T.text2 : T.gelb).setOrigin(0, 0.5), rechts - x));
}
// Knöpfe für die offene Entscheidung: Name und Wirkung.
export function optionen(stand) {
  const e = ereignisDaten(medien(stand).ereignis.id);
  return e.wahl.map((w, i) => ({ id: i, name: wahlName(stand, w) + (w.spiel && hatNachspiel(stand, e.id, i) ? ' (Nachspiel möglich)' : ''), info: (w.spiel ? spielText(stand, w.spiel) : wirkungText(stand, w.wirkung, w.wagnis)) + (!w.spiel && hatNachspiel(stand, e.id, i) ? ' · Nachspiel möglich' : '') }));
}
export function waehle(sz, id) {
  const sp = ereignisDaten(medien(sz.stand).ereignis?.id)?.wahl[id]?.spiel;
  if (sp && !sz.stand.lauf) return starteFilm(sz, id, sp);
  const e = entscheide(sz.stand, id);
  if (e.ok) sz.sichern();
  sz.neu();
  return e;
}
