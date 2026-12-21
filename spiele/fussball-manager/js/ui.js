// Bausteine für die Oberfläche im Stil „Flutlicht“: Text, Knopf, Tafel, Wappen, Ton, Balken.
// Farben und Schriften kommen aus ui/thema.js (Quelle: stil/palette.json).
import { T, F, K, SCHRIFT, SCHRIFT_ZAHL, RADIUS, SCHAERFE, SCHRIFT_FAKTOR, SCHRIFT_MIN, farbeVon } from './ui/thema.js';
import { BREITE, HOEHE } from './daten.js';
export { T, F, K, SCHRIFT, SCHRIFT_ZAHL } from './ui/thema.js';

export const schriftGroesse = g => Math.max(Math.min(g, SCHRIFT_MIN), Math.round(g * SCHRIFT_FAKTOR));
export const text = (s, x, y, inhalt, groesse = 26, farbe = T.text, extra = {}) =>
  s.add.text(x, y, inhalt, { fontFamily: SCHRIFT, fontSize: schriftGroesse(groesse) + 'px', color: farbe, resolution: SCHAERFE, ...extra });

// Jede Szene rechnet weiter in 1280 × 720; die Kamera vergrößert auf die interne Auflösung.
export function hd(s) {
  s.cameras.main.setZoom(SCHAERFE).centerOn(BREITE / 2, HOEHE / 2);
}

// Zahlen und Überschriften: schmale, kräftige Schrift (Barlow Condensed).
export const zahl = (s, x, y, inhalt, groesse = 28, farbe = T.text, extra = {}) =>
  text(s, x, y, inhalt, groesse, farbe, { fontFamily: SCHRIFT_ZAHL, fontStyle: 'bold', ...extra });

// Hintergrund: dunkles Stadionblau mit Lichtkegel von oben (Textur entsteht einmal in Laden.js).
export function hintergrund(s) {
  const b = BREITE, h = HOEHE;
  return s.add.image(b / 2, h / 2, 'flutlicht');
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

// Karte mit runden Ecken, leichtem Rand und Schatten.
export function tafel(s, x, y, b, h, alpha = 0.86) {
  const c = s.add.container(0, 0);
  const schatten = s.add.rectangle(x, y + 6, b, h, 0x000000, 0.22).setOrigin(0).setRounded(RADIUS + 2);
  const karte = s.add.rectangle(x, y, b, h, F.karte, alpha).setOrigin(0).setRounded(RADIUS).setStrokeStyle(1.5, F.karteRand, 0.16);
  c.add([schatten, karte]);
  return c;
}

const hell = f => { const r = (f >> 16) & 255, g = (f >> 8) & 255, b = f & 255; return 0.299 * r + 0.587 * g + 0.114 * b > 150; };

// Knopf mit Tippfläche, sofortiger Rückmeldung beim Berühren und Klick-Ton.
// farbe: Knopfart (K.haupt, K.wahl, K.flaeche, K.gefahr) oder eine Farbzahl.
export function knopf(s, x, y, b, h, beschriftung, aktion, { farbe = K.haupt, groesse = 26, schrift = '', glanz: mitGlanz = false } = {}) {
  const c = s.add.container(x, y);
  const rad = Math.min(h / 2, 30);
  const glanz = s.add.rectangle(0, 0, b + 12, h + 12, F.akzent, 0.18).setRounded(rad + 6).setVisible(false);
  const r = s.add.rectangle(0, 0, b, h, F.flaeche).setRounded(rad);
  const t = text(s, 0, 0, beschriftung, groesse, T.text, { fontStyle: 'bold', align: 'center', fontFamily: schrift === 'zahl' ? SCHRIFT_ZAHL : SCHRIFT }).setOrigin(0.5);
  c.add([glanz, r, t]); c.setSize(b, h).setInteractive({ useHandCursor: true });
  c.aktiv = true; c.t = t; c.farbe = farbe;
  const zeichne = () => {
    const f = c.farbe;
    glanz.setVisible(mitGlanz && c.aktiv && f === K.haupt);
    t.setAlpha(c.aktiv ? 1 : 0.5);
    if (!c.aktiv) { r.setFillStyle(F.gesperrt, 1).setStrokeStyle(); t.setColor(T.leise); return; }
    if (f === K.haupt) { r.setFillStyle(F.akzent, 1).setStrokeStyle(); t.setColor(T.akzentText); }
    else if (f === K.wahl) { r.setFillStyle(F.akzent, 0.16).setStrokeStyle(2, F.akzent, 0.95); t.setColor(T.akzent); }
    else if (f === K.zweit) { r.setFillStyle(F.flaeche, 1).setStrokeStyle(2, F.akzent, 0.45); t.setColor(T.akzent); }
    else if (f === K.gefahr) { r.setFillStyle(F.gefahr, 1).setStrokeStyle(); t.setColor('#ffffff'); }
    else if (f === K.flaeche) { r.setFillStyle(F.flaeche, 1).setStrokeStyle(1.5, F.karteRand, 0.14); t.setColor(T.text); }
    else { r.setFillStyle(farbeVon(f), 1).setStrokeStyle(); t.setColor(hell(farbeVon(f)) ? T.akzentText : '#ffffff'); }
  };
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
    if (!c.aktiv) return;
    ton(s, 'klick', 0.5);
    s.tweens.add({ targets: c, scale: 0.95, duration: 60, yoyo: true });
    aktion();
  });
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => { if (c.aktiv) r.setAlpha(0.88); });
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => r.setAlpha(1));
  c.setAktiv = a => { c.aktiv = a; zeichne(); return c; };
  c.setFarbe = f => { c.farbe = f; zeichne(); return c; };
  zeichne();
  return c;
}

// Wappen aus den Vereinsfarben: Schild, Schrägstreifen, Kürzel. Keine Bilddatei nötig.
export function wappen(s, x, y, v, g = 64) {
  const c = s.add.container(x, y), gr = s.add.graphics();
  const w = g * 0.8, h = g;
  const schild = [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w / 2, y: h * 0.1 }, { x: 0, y: h / 2 }, { x: -w / 2, y: h * 0.1 }];
  gr.fillStyle(0x000000, 0.3).fillPoints(schild.map(p => ({ x: p.x, y: p.y + g / 18 })), true);
  gr.fillStyle(v.farbe1).fillPoints(schild, true);
  gr.fillStyle(v.farbe2).fillPoints([{ x: -w / 2, y: -h * 0.05 }, { x: w / 2, y: -h * 0.35 }, { x: w / 2, y: -h * 0.15 }, { x: -w / 2, y: h * 0.15 }], true);
  gr.lineStyle(Math.max(2, g / 24), 0xffffff, 0.9).strokePoints(schild, true);
  const t = text(s, 0, h * 0.1, v.kurz[0], Math.round(g * 0.46), '#ffffff', { fontFamily: SCHRIFT_ZAHL, fontStyle: 'bold', stroke: '#000000', strokeThickness: Math.max(2, g / 16) }).setOrigin(0.5);
  c.add([gr, t]);
  return c;
}

export function ton(s, key, volume = 0.6) {
  if (s.cache.audio.exists(key)) s.sound.play(key, { volume });
}

// Lautsprecher-Symbol (mit Schallwellen oder Kreuz), gezeichnet statt Schriftzeichen.
function lautsprecher(s, an) {
  const g = s.add.graphics();
  g.fillStyle(0xeef3ff, 1).fillRect(-16, -7, 8, 14).fillTriangle(-8, -7, 4, -16, 4, 16).fillTriangle(-8, -7, -8, 7, 4, 16);
  g.lineStyle(3, 0xeef3ff, 1);
  if (an) { g.beginPath(); g.arc(6, 0, 8, -0.9, 0.9); g.strokePath(); g.beginPath(); g.arc(6, 0, 15, -0.9, 0.9); g.strokePath(); }
  else { g.lineBetween(10, -7, 22, 7); g.lineBetween(10, 7, 22, -7); }
  return g;
}

// Stummschalter, Zustand gilt für das ganze Spiel. Zum Testen liest .t den Zustand als Text.
export function stummKnopf(s, x, y) {
  const k = knopf(s, x, y, 76, 68, '', () => { s.sound.mute = !s.sound.mute; zeichne(); }, { farbe: K.flaeche });
  let symbol = null;
  const zeichne = () => { symbol?.destroy(); symbol = lautsprecher(s, !s.sound.mute); k.add(symbol); k.t.setText(''); k.zustand = s.sound.mute ? 'Ton aus' : 'Ton an'; };
  zeichne();
  return k;
}

// Text kürzen, damit er in eine Spalte passt.
export const kuerze = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '.' : s);

// Fortschrittsbalken (z. B. Frische) mit runden Enden. Farbe wechselt von Grün über Gelb nach Rot.
export function balken(s, x, y, b, h, anteil) {
  const a = Math.max(0, Math.min(1, anteil));
  const rahmen = s.add.rectangle(x, y, b, h, 0xffffff, 0.1).setOrigin(0, 0.5).setRounded(h / 2);
  const farbe = a >= 0.75 ? F.gut : a >= 0.55 ? F.gelb : F.schlecht;
  const fuell = s.add.rectangle(x, y, Math.max(h, b * a), h, farbe).setOrigin(0, 0.5).setRounded(h / 2);
  return [rahmen, fuell];
}

// Kleine Spielkarte (gelb oder rot), leicht schräg wie im Stadion, optional mit Zahl daneben. Liefert die Objekte als Liste.
export function karte(s, x, y, art = 'gelb', zahl = '') {
  const r = s.add.rectangle(x, y, 14, 19, art === 'rot' ? F.gefahr : F.gelb).setRounded(2.5).setAngle(8).setStrokeStyle(1, 0x000000, 0.35);
  const o = [r];
  if (zahl !== '') o.push(text(s, x + 12, y, String(zahl), 20, T.text2, { fontStyle: 'bold' }).setOrigin(0, 0.5));
  return o;
}

// Antippbare Fläche ohne Beschriftung (für Tabellenzeilen und Spielerplätze).
export function tippflaeche(s, x, y, b, h, aktion, { farbe = 0xffffff, alpha = 0.05, rand = 0.1, randFarbe = F.karteRand } = {}) {
  const r = s.add.rectangle(x, y, b, h, farbeVon(farbe), alpha).setOrigin(0).setRounded(Math.min(12, h / 4)).setStrokeStyle(rand ? 1.5 : undefined, randFarbe, rand);
  r.setInteractive({ useHandCursor: true });
  r.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { ton(s, 'klick', 0.4); aktion(); });
  return r;
}

// Kleines Etikett mit runden Ecken (z. B. „Ziel Platz 3“).
export function chip(s, x, y, inhalt, { farbe = F.akzent, textFarbe = T.akzent, groesse = 22, alpha = 0.16 } = {}) {
  const t = text(s, 0, 0, inhalt, groesse, textFarbe, { fontStyle: 'bold' }).setOrigin(0, 0.5);
  const r = s.add.rectangle(0, 0, t.width + 24, groesse + 14, farbe, alpha).setOrigin(0, 0.5).setRounded((groesse + 14) / 2);
  t.setX(12);
  const c = s.add.container(x, y, [r, t]);
  c.setInhalt = neu => { t.setText(neu); r.width = t.width + 24; r.setRounded((groesse + 14) / 2); return c; };
  c.breite = () => r.width;
  return c;
}
