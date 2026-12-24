// Bausteine für die Oberfläche im Stil „Flutlicht“: Text, Knopf, Karte, Listenzeile, Umschalter, Auswahlblatt, Balken, Wappen, Ton.
// Farben und Schriften kommen aus ui/thema.js (Quelle: stil/palette.json).
import { T, F, K, SCHRIFT, SCHRIFT_ZAHL, RADIUS, KNOPF_RADIUS, SCHAERFE, KNOPF_H, ZEILE_H, schriftGroesse } from './ui/thema.js';
import { BREITE, HOEHE } from './daten.js';
export { T, F, K, SCHRIFT, SCHRIFT_ZAHL, KNOPF_H, ZEILE_H, LUECKE, schriftGroesse } from './ui/thema.js';
import { ton, istStumm, setzeStumm } from './ui/klang.js';
export { ton } from './ui/klang.js';
export { wappen } from './ui/wappen.js';
import { spielsymbol, kachel } from './ui/symbole.js';
export { spielsymbol, kachel } from './ui/symbole.js';

// Raster aller Bildschirme (großer Bildschirm zuerst): oben Bereichsleiste (56) und Reiterleiste (40), darunter der Inhalt mit Rand.
export const KOPF = 96, RAND = 16, INHALT = { x: 16, y: 108, b: 1248, h: 596, r: 1264, u: 704 };

export const text = (s, x, y, inhalt, groesse = 28, farbe = T.text, extra = {}) =>
  s.add.text(x, y, inhalt, { fontFamily: SCHRIFT, fontSize: schriftGroesse(groesse) + 'px', color: farbe, resolution: SCHAERFE, ...extra });
export const fett = (s, x, y, inhalt, groesse = 28, farbe = T.text, extra = {}) => text(s, x, y, inhalt, groesse, farbe, { fontStyle: 'bold', ...extra });
// Zahlen und Überschriften: schmale, kräftige Schrift (Barlow Condensed).
export const zahl = (s, x, y, inhalt, groesse = 28, farbe = T.text, extra = {}) =>
  text(s, x, y, inhalt, groesse, farbe, { fontFamily: SCHRIFT_ZAHL, fontStyle: 'bold', ...extra });
export const runde1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');

// Text kürzen: nach Zeichen (kuerze) oder nach Pixelbreite (passend).
export const kuerze = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '.' : s);
export function passend(t, breite) {
  let inhalt = t.text;
  while (t.width > breite && inhalt.length > 3) { inhalt = inhalt.slice(0, -1).trimEnd(); t.setText(inhalt + '…'); }
  return t;
}

// Jede Szene rechnet weiter in 1280 × 720; die Kamera vergrößert auf die interne Auflösung.
export function hd(s) {
  s.cameras.main.setZoom(SCHAERFE).centerOn(BREITE / 2, HOEHE / 2);
}

// Name des Spiels als Comic-Schriftzug (Bild). Fehlt das Bild, steht der Name als Text da.
export function schriftzug(s, x, y, breite) {
  if (!s.textures.exists('schriftzug')) return zahl(s, x, y, 'Tore, Titel & Tantiemen', 84).setOrigin(0.5);
  const bild = s.add.image(x, y, 'schriftzug');
  return bild.setScale(breite / bild.width);
}

// Hintergrund: dunkles Stadionblau mit Lichtkegel von oben (Textur entsteht einmal in Laden.js).
export function hintergrund(s) {
  return s.add.image(BREITE / 2, HOEHE / 2, 'flutlicht');
}
export function erzeugeHintergrund(s) {
  const b = BREITE, h = HOEHE;
  if (s.textures.exists('flutlicht')) return;
  const t = s.textures.createCanvas('flutlicht', b, h), c = t.getContext();
  const grund = c.createLinearGradient(0, 0, 0, h);
  grund.addColorStop(0, '#0c1626'); grund.addColorStop(1, '#070c15');
  c.fillStyle = grund; c.fillRect(0, 0, b, h);
  const kegel = (x, y, r, farbe) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, farbe); g.addColorStop(1, 'rgba(31,59,92,0)');
    c.fillStyle = g; c.fillRect(0, 0, b, h);
  };
  kegel(b * 0.72, -h * 0.12, h * 1.05, 'rgba(38,72,112,0.95)');
  kegel(b * 0.12, -h * 0.2, h * 0.7, 'rgba(31,59,92,0.55)');
  t.refresh();
}

// Karte: ruhige Fläche mit runden Ecken, ohne Umriss.
export const tafel = (s, x, y, b, h, alpha = 1) => s.add.rectangle(x, y, b, h, F.karte, alpha).setOrigin(0).setRounded(RADIUS);

// Antippen: Rückmeldung beim Berühren, Auslösen beim Loslassen. Wer vom Knopf rutscht, bricht ab.
function tippbar(s, o, aktion, { ziel = o, an = () => true, druck = () => {} } = {}) {
  let gedrueckt = false;
  const E = Phaser.Input.Events;
  o.on(E.GAMEOBJECT_POINTER_DOWN, () => { if (!an()) return; gedrueckt = true; druck(true); });
  o.on(E.GAMEOBJECT_POINTER_UP, () => { const war = gedrueckt; gedrueckt = false; if (!ziel.active) return; druck(false); if (war && an()) { ton(s, 'klick', 0.5); aktion(); } });
  o.on(E.GAMEOBJECT_POINTER_OUT, () => { if (gedrueckt) { gedrueckt = false; druck(false); } });
}

// Knopf. farbe: Knopfart (K.haupt, K.flaeche, K.wahl, K.gefahr). Passt die Beschriftung nicht, wird sie eine Stufe kleiner.
export function knopf(s, x, y, b, h, beschriftung, aktion, { farbe = K.haupt, groesse = 28, schrift = '', glanz = false } = {}) {
  const c = s.add.container(x, y);
  const r = s.add.rectangle(0, 0, b, h, F.flaecheHoch).setRounded(Math.min(h / 2, KNOPF_RADIUS));
  const t = text(s, 0, 0, '', groesse, T.text, { fontStyle: 'bold', align: 'center', fontFamily: schrift === 'zahl' || glanz ? SCHRIFT_ZAHL : SCHRIFT }).setOrigin(0.5);
  c.add([r, t]); c.setSize(b, h).setInteractive({ useHandCursor: true });
  c.aktiv = true; c.t = t; c.farbe = farbe;
  const zeichne = () => {
    const f = c.farbe;
    r.setStrokeStyle();
    if (!c.aktiv) { r.setFillStyle(F.gesperrt, 1); t.setColor(T.leise).setAlpha(0.6); return; }
    t.setAlpha(1);
    if (f === K.haupt) { r.setFillStyle(F.akzent, 1); t.setColor(T.akzentText); }
    else if (f === K.wahl) { r.setFillStyle(F.flaecheHoch, 1).setStrokeStyle(3, F.akzent, 1); t.setColor(T.text); }
    else if (f === K.gefahr) { r.setFillStyle(F.gefahr, 1); t.setColor('#ffffff'); }
    else { r.setFillStyle(F.flaecheHoch, 1); t.setColor(T.text); }
  };
  tippbar(s, c, aktion, { an: () => c.aktiv, druck: an => { c.setScale(an ? 0.96 : 1); r.setAlpha(an ? 0.8 : 1); } });
  c.setAktiv = a => { c.aktiv = a; zeichne(); return c; };
  c.setFarbe = f => { c.farbe = f; zeichne(); return c; };
  c.beschrifte = inhalt => {
    t.setFontSize(schriftGroesse(groesse)).setText(inhalt);
    if (t.width > b - 20) t.setFontSize(schriftGroesse(24));
    if (!String(inhalt).includes('\n')) passend(t, b - 12);
    return c;
  };
  c.beschrifte(beschriftung); zeichne();
  return c;
}
// Die eine Hauptaktion eines Bildschirms: Limette, schmale Titelschrift.
export const hauptknopf = (s, x, y, b, h, name, aktion) => knopf(s, x, y, b, h, name, aktion, { groesse: 36, glanz: true });

// Umschalter: mehrere Möglichkeiten in einer Leiste, die aktive liegt hell darunter. optionen = [[id, Name], …], x/y = links oben.
export function umschalter(s, x, y, b, h, optionen, aktiv, wahl, { groesse = 28, umriss = false } = {}) {
  const w = b / optionen.length, o = [s.add.rectangle(x, y, b, h, F.flaeche).setOrigin(0).setRounded(KNOPF_RADIUS)];
  optionen.forEach(([id, name], i) => {
    const an = id === aktiv, cx = x + w * (i + 0.5);
    const r = s.add.rectangle(cx, y + h / 2, w - 6, h - 6, F.spur, an ? 1 : 0.001).setRounded(KNOPF_RADIUS - 3);
    if (an && umriss) r.setStrokeStyle(3, F.akzent, 1);
    r.setInteractive({ useHandCursor: true });
    const t = fett(s, cx, y + h / 2, name, groesse, an ? T.text : T.leise, { align: 'center' }).setOrigin(0.5);
    if (t.width > w - 14) t.setFontSize(schriftGroesse(24));
    if (!name.includes('\n')) passend(t, w - 8);
    r.wert = id; r.t = t;
    tippbar(s, r, () => wahl(id), { druck: d => t.setAlpha(d ? 0.6 : 1) });
    o.push(r, t);
  });
  return o;
}

// Auswahlknopf: kleine Beschriftung oben, Wert darunter, Pfeil rechts. Öffnet ein Auswahlblatt.
export function auswahlKnopf(s, x, y, b, name, wert, aktion, h = 48) {
  const k = knopf(s, x + b / 2, y + h / 2, b, h, '', aktion, { farbe: K.flaeche });
  const g = s.add.graphics().lineStyle(2, F.leise, 1);
  g.beginPath(); g.moveTo(b / 2 - 24, -3); g.lineTo(b / 2 - 18, 3); g.lineTo(b / 2 - 12, -3); g.strokePath();
  k.add([text(s, -b / 2 + 12, -h / 4 + 1, name, 24, T.leise).setOrigin(0, 0.5), passend(fett(s, -b / 2 + 12, h / 4, wert, 28).setOrigin(0, 0.5), b - 40), g]);
  return k;
}
// Auswahlblatt über dem Bildschirm: Titel, je Möglichkeit eine Zeile mit Erklärung. optionen = [{ id, name, info }].
export function auswahlBlatt(s, titel, optionen, aktiv, wahl, zu) {
  const zh = Math.min(optionen.some(e => e.info) ? 52 : 40, 520 / optionen.length), h = 72 + optionen.length * (zh + 6) + 10, y = (HOEHE - h) / 2, x = 400, b = 480;
  const o = [abdunkeln(s, zu), tafel(s, x, y, b, h).setInteractive(), zahl(s, x + 20, y + 32, titel, 36).setOrigin(0, 0.5), schliessKnopf(s, x + b - 32, y + 32, zu)];
  optionen.forEach((e, i) => {
    const yy = y + 64 + i * (zh + 6);
    const r = zeile(s, x + 12, yy, b - 24, zh, { gewaehlt: e.id === aktiv, aktion: () => wahl(e.id) });
    r.wert = e.id;
    o.push(r);
    if (e.info) o.push(fett(s, x + 28, yy + zh / 2 - 11, e.name, 28).setOrigin(0, 0.5), passend(text(s, x + 28, yy + zh / 2 + 11, e.info, 24, T.text2).setOrigin(0, 0.5), b - 56));
    else o.push(fett(s, x + 28, yy + zh / 2, e.name, 28).setOrigin(0, 0.5));
  });
  return o;
}

// Dunkler Schleier hinter Fenstern. Antippen daneben schließt, wenn zu angegeben ist.
export function abdunkeln(s, zu = null, alpha = 0.72) {
  const r = s.add.rectangle(0, 0, BREITE, HOEHE, F.nacht, alpha).setOrigin(0).setInteractive();
  if (zu) tippbar(s, r, zu);
  return r;
}
export function schliessKnopf(s, x, y, zu) {
  const k = knopf(s, x, y, KNOPF_H, KNOPF_H, '', zu, { farbe: K.flaeche });
  k.add(s.add.graphics().lineStyle(3, 0xeef3ff, 1).lineBetween(-7, -7, 7, 7).lineBetween(7, -7, -7, 7));
  k.zweck = 'schliessen';
  return k;
}
// Fensterrahmen: Schleier, Karte, Titel, Schließen oben rechts. Liefert die Objekte als Liste.
export const FENSTER = { x: 200, y: 80, b: 880, h: 560, r: 1080, u: 640 };
export function fensterRahmen(s, titel, zu, { x, y, b, h } = FENSTER) {
  return [abdunkeln(s), tafel(s, x, y, b, h).setInteractive(), passend(zahl(s, x + 24, y + 32, titel, 36).setOrigin(0, 0.5), b - 100), schliessKnopf(s, x + b - 32, y + 32, zu)];
}

// Listenzeile: eine Form für alle Listen. Ohne aktion nur Fläche. Ausgewählt = heller mit Limetten-Umriss.
export function zeile(s, x, y, b, h, { gewaehlt = false, hell = false, aktion = null, blank = false } = {}) {
  const grund = gewaehlt || hell ? F.flaecheHoch : blank ? F.karte : F.flaeche;
  const r = s.add.rectangle(x + b / 2, y + h / 2, b, h, grund, 1).setRounded(Math.min(8, h / 2));
  if (gewaehlt) r.setStrokeStyle(2, F.akzent, 1);
  if (aktion) {
    r.setInteractive({ useHandCursor: true }); tippbar(s, r, aktion, { druck: an => r.setAlpha(an ? 0.6 : 1) });
    // Maus darüber: Zeile hellt auf (großer Bildschirm)
    r.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => r.setFillStyle(F.flaecheHoch, 1));
    r.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => r.setFillStyle(grund, 1));
  }
  return r;
}
// Spaltenkopf zum Sortieren: antippen sortiert, nochmal antippen dreht um. sort = { nach, ab }.
export function sortierKopf(s, x, y, name, nach, sort, aktion, origin = 0) {
  const an = sort.nach === nach, t = text(s, x, y, name + (an ? (sort.ab ? '▾' : '▴') : ''), 24, an ? T.text : T.leise, { padding: { y: 6 } }).setOrigin(origin, 0.5);
  t.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(s, 'klick', 0.5); aktion({ nach, ab: an ? !sort.ab : true }); });
  return t;
}
// Positionskürzel: ruhige schmale Schrift statt bunter Kreise.
export const position = (s, x, y, pos) => zahl(s, x, y, pos, 28, T.leise).setOrigin(0, 0.5);

// Blättern: ◀ 1/3 ▶ rechtsbündig bei x. Bei nur einer Seite erscheint nichts.
export function blaettern(s, x, y, seite, seiten, geh, h = KNOPF_H) {
  if (seiten < 2) return [];
  const pfeil = (px, d) => {
    const k = knopf(s, px, y, h, h, '', () => geh((seite + d + seiten) % seiten), { farbe: K.flaeche });
    k.add(s.add.graphics().fillStyle(0xeef3ff, 1).fillTriangle(d * -5, -8, d * -5, 8, d * 7, 0));
    k.zweck = d > 0 ? 'weiter' : 'zurueck';
    return k;
  };
  // Lücke zwischen den Pfeilen wächst mit der Anzeige (z. B. „10/34“)
  const t = text(s, 0, y, `${seite + 1}/${seiten}`, 24, T.text2).setOrigin(0.5), l = Math.max(40, Math.ceil(t.width) + 16);
  t.x = x - h - l / 2;
  return [pfeil(x - h * 2 - l + h / 2, -1), t, pfeil(x - h / 2, 1)];
}
export const BLAETTERN_B = 2 * KNOPF_H + 40;

// Lautsprecher-Symbol (mit Schallwellen oder Kreuz), gezeichnet statt Schriftzeichen.
function lautsprecher(s, an) {
  const g = s.add.graphics().setScale(0.7);
  g.fillStyle(0xeef3ff, 1).fillRect(-16, -7, 8, 14).fillTriangle(-8, -7, 4, -16, 4, 16).fillTriangle(-8, -7, -8, 7, 4, 16);
  g.lineStyle(3, 0xeef3ff, 1);
  if (an) { g.beginPath(); g.arc(6, 0, 8, -0.9, 0.9); g.strokePath(); g.beginPath(); g.arc(6, 0, 15, -0.9, 0.9); g.strokePath(); }
  else { g.lineBetween(10, -7, 22, 7); g.lineBetween(10, 7, 22, -7); }
  return g;
}
// Stummschalter, Zustand gilt für das ganze Spiel. Zum Testen liest .zustand den Zustand als Text.
export function stummKnopf(s, x, y) {
  const k = knopf(s, x, y, KNOPF_H, KNOPF_H, '', () => { setzeStumm(s, !istStumm()); zeichne(); }, { farbe: K.flaeche });
  let symbol = null;
  const zeichne = () => { symbol?.destroy(); symbol = lautsprecher(s, !istStumm()); k.add(symbol); k.zustand = istStumm() ? 'Ton aus' : 'Ton an'; };
  zeichne();
  return k;
}

// Balken mit runden Enden. Standard ist Himmelblau (neutraler Messwert). y = Mitte.
export function balken(s, x, y, b, h, anteil, farbe = F.blau) {
  const a = Math.max(0, Math.min(1, anteil));
  return [s.add.rectangle(x, y, b, h, 0xffffff, 0.12).setOrigin(0, 0.5).setRounded(h / 2),
    s.add.rectangle(x, y, Math.max(h, b * a), h, farbe).setOrigin(0, 0.5).setRounded(h / 2).setVisible(a > 0)];
}
// Frische: ab 60 grün, darunter rot, dazu immer die Zahl.
export const frischeFarbe = f => (f >= 60 ? F.gut : F.schlecht);
export const frische = (s, x, y, b, f) => [...balken(s, x, y, b, 8, f / 100, frischeFarbe(f)), text(s, x + b + 8, y, String(Math.round(f)), 24, T.text2).setOrigin(0, 0.5)];
// Vergleich zweier Werte: Zahlen außen, Name in der Mitte, darunter ein geteilter Balken (farben: links, rechts; wir blau, Gegner lila).
export function vergleich(s, x, y, b, name, a, g, na = parseFloat(a) || 0, ng = parseFloat(g) || 0, farben = [F.blau, F.gegner]) {
  const teil = na + ng > 0 ? na / (na + ng) : 0.5, w = (b - 4) * Math.max(0.03, Math.min(0.97, teil));
  return [fett(s, x, y, String(a), 24), text(s, x + b / 2, y, name, 24, T.text2).setOrigin(0.5, 0), fett(s, x + b, y, String(g), 24).setOrigin(1, 0),
    s.add.rectangle(x, y + 26, w, 6, farben[0]).setOrigin(0, 0.5).setRounded(3), s.add.rectangle(x + w + 4, y + 26, b - 4 - w, 6, farben[1]).setOrigin(0, 0.5).setRounded(3)];
}
// Form der letzten Spiele als Quadrate mit S, U, N. x = Mitte.
export function formZeile(s, x, y, form, g = 24) {
  const farben = { S: F.gut, U: F.leise, N: F.schlecht }, o = [], x0 = x - (form.length * (g + 6) - 6) / 2;
  form.forEach((e, i) => o.push(kachel(s, x0 + i * (g + 6) + g / 2, y, g, farben[e], 6), fett(s, x0 + i * (g + 6) + g / 2, y, e, 24, T.akzentText).setOrigin(0.5)));
  return o;
}

// Kleine Spielkarte (gelb oder rot), leicht schräg wie im Stadion, optional mit Zahl daneben. Liefert die Objekte als Liste.
export function karte(s, x, y, art = 'gelb', zahlDaneben = '') {
  const o = [spielsymbol(s, x, y, art, 22)];
  if (zahlDaneben !== '') o.push(fett(s, x + 10, y, String(zahlDaneben), 24, T.text2).setOrigin(0, 0.5));
  return o;
}
// Pflaster mit Zahl der Spieltage
export const verletzt = (s, x, y, n) => [spielsymbol(s, x, y, 'verletzt', 20), fett(s, x + 11, y, String(n), 24, T.schlecht).setOrigin(0, 0.5)];
// Zeichen hinter einem Namen: verletzt, gesperrt, Gelbe Karten.
export function zeichen(s, x, y, sp) {
  const o = []; let nx = x;
  if (sp.verletzt > 0) { o.push(...verletzt(s, nx, y, sp.verletzt)); nx += 32; }
  if (sp.sperre > 0) { o.push(...karte(s, nx, y, 'rot', sp.sperre)); nx += 30; }
  if (sp.gelb > 0 && nx === x) o.push(...karte(s, nx, y, 'gelb', sp.gelb));
  return o;
}
// Zählmarke, z. B. offene Aufgaben (Gelb = Achtung)
export function marke(s, x, y, inhalt, farbe = F.gelb, g = 22) {
  const t = fett(s, 0, 0, String(inhalt), 24, T.akzentText).setOrigin(0.5);
  const r = s.add.rectangle(0, 0, Math.max(g, t.width + 12), g, farbe).setRounded(g / 2);
  return s.add.container(x, y, [r, t]);
}

// Antippbare Fläche ohne Beschriftung (z. B. Spielerplätze).
export function tippflaeche(s, x, y, b, h, aktion) {
  const r = s.add.rectangle(x, y, b, h, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
  tippbar(s, r, aktion);
  return r;
}
