// Lehrfilm der 50er: gemeinsamer Look aller Mini-Games (Vorgaben: stil/stilbibel.md, Abschnitt „Mini-Games“).
// Farben, Titelschrift, Papierkarte, Knopf, Sprechblase und der alte Film (Korn, Kratzer, runde Bildecken).
import { BREITE, HOEHE } from '../daten.js';
import { text, fett, zahl, ton } from '../ui.js';
import { SCHAERFE } from './thema.js';
import { buehne } from '../kern/ticker.js';

export const FT = { tinte: '#211c1d', creme: '#fffaf0', papier: '#f3e7c6', rot: '#b93a25', petrol: '#1f6361', leise: '#5c4f43' };
export const FF = { tinte: 0x211c1d, creme: 0xfffaf0, papier: 0xf3e7c6, senf: 0xe3a92f, rot: 0xcf4b33, petrol: 0x2f7f7d, mint: 0xa8cfba, wasser: 0xbfe6e4, spur: 0xcdbd97 };
const TITEL = '"Fontdiner Swanky", "Barlow Condensed", sans-serif';
export const ruhig = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const TAKT = 8; // gezeichnete Bilder je Sekunde, wie im Trickfilm

export const ladeLehrfilm = s => { if (!document.fonts.check('20px "Fontdiner Swanky"') || ![...document.fonts].some(f => /Fontdiner/.test(f.family))) s.load.font('Fontdiner Swanky', 'assets/schrift/fontdiner-swanky.woff2', 'woff2'); };
export const filmtitel = (s, x, y, inhalt, px, farbe = FT.tinte) => text(s, x, y, inhalt, 28, farbe, { fontFamily: TITEL }).setFontSize(px).setPadding(4, 6, 6, 6);

const GROSS = 1.4; // Sprechblasen, damit sie im kleinen Mailfenster lesbar bleiben

// Schiefes Stück Papier mit hartem Schatten. x, y ist die Mitte.
export function papier(s, x, y, b, h, { farbe = FF.papier, schief = 5 } = {}) {
  const g = s.add.graphics({ x, y }), l = b / 2, o = h / 2, k = schief;
  const form = [{ x: -l, y: -o + k }, { x: l, y: -o }, { x: l - k, y: o }, { x: -l + k, y: o - k * 0.6 }];
  g.fillStyle(FF.tinte, 1).fillPoints(form.map(p => ({ x: p.x + 8, y: p.y + 8 })), true).fillStyle(farbe, 1).fillPoints(form, true).lineStyle(3.5, FF.tinte, 1).strokePoints(form, true, true);
  return g;
}
export function filmknopf(s, x, y, b, h, beschriftung, aktion, { haupt = true } = {}) {
  const c = s.add.container(x, y), g = papier(s, 0, 0, b, h, { farbe: haupt ? FF.rot : FF.creme, schief: 3 }), t = filmtitel(s, 0, 1, beschriftung, haupt ? 25 : 19, haupt ? FT.creme : FT.tinte).setOrigin(0.5);
  c.add([g, t]); c.setSize(b, h).setInteractive({ useHandCursor: true }); let unten = false;
  const druck = an => { unten = an; g.setPosition(an ? 3 : 0, an ? 3 : 0); t.setPosition(an ? 3 : 0, an ? 4 : 1); };
  c.on('pointerdown', () => druck(true)); c.on('pointerout', () => druck(false)); c.on('pointerover', () => t.setScale(1.05)); c.on('pointerout', () => t.setScale(1));
  c.on('pointerup', () => { if (!unten) return; druck(false); ton(s, 'klick', 0.5); aktion(); });
  return c;
}
// seite: 'links' setzt die Spitze an die linke, 'rechts' an die rechte Kante statt nach unten
export function sprechblase(s, seite = '') {
  const c = s.add.container(0, 0).setVisible(false), g = s.add.graphics(), t = filmtitel(s, 0, 0, '', 20).setOrigin(0.5); c.add([g, t]);
  return { c, bis: 0, b: 0, zeige(inhalt, bis) {
    t.setText(inhalt); const b = t.width + 34, h = 46; this.b = b * GROSS; this.bis = bis;
    g.clear().fillStyle(FF.creme, 1).lineStyle(4, FF.tinte, 1).fillRoundedRect(-b / 2, -h / 2, b, h, 20).strokeRoundedRect(-b / 2, -h / 2, b, h, 20);
    if (seite) { const v = seite === 'links' ? -1 : 1, k = v * b / 2; g.fillTriangle(k - v * 4, -9, k - v * 4, 9, k + v * 16, 3); g.beginPath(); g.moveTo(k, -9); g.lineTo(k + v * 16, 3); g.lineTo(k, 9); g.strokePath(); }
    else { g.fillTriangle(-10, h / 2 - 3, 12, h / 2 - 3, 4, h / 2 + 14); g.beginPath(); g.moveTo(-10, h / 2); g.lineTo(4, h / 2 + 14); g.lineTo(12, h / 2); g.strokePath(); }
    c.setVisible(true).setScale(0.8); s.tweens.add({ targets: c, scale: GROSS, duration: 160, ease: 'Back.Out' });
  } };
}
// Rückmeldung zu einem Treffer: Wort auf schiefem Papier, bei perfekt mit Sternen. Steigt kurz auf und verschwindet.
export function trefferwort(s, welt, x, y, satz, farbe, perfekt = false) {
  const t = filmtitel(s, 0, -2, satz, 40).setOrigin(0.5); if (farbe === FF.rot) t.setColor('#f3e7c6');
  const c = s.add.container(x, y, [papier(s, 0, 0, t.width + 44, 66, { schief: 5, farbe }), t]).setAngle(-4); welt.add(c);
  if (!ruhig()) {
    c.setScale(0.3); s.tweens.add({ targets: c, scale: perfekt ? 1.15 : 1, duration: 130, ease: 'Back.Out' });
    if (perfekt) for (let i = 0; i < 10; i++) { const w = i * 0.628, st = s.add.star(x, y, 5, 7, 17, i % 2 ? FF.senf : FF.creme).setStrokeStyle(3, FF.tinte); welt.add(st); s.tweens.add({ targets: st, x: x + Math.cos(w) * 175, y: y + Math.sin(w) * 105, angle: 200, scale: 0.8, duration: 480, ease: 'Cubic.Out', onComplete: () => st.destroy() }); }
  }
  s.tweens.add({ targets: c, y: y - 26, alpha: 0, delay: 520, duration: 220, onComplete: () => c.destroy() });
}
// Balken auf Papier: setze(anteil, farbe, zusatz)
export function filmbalken(s, x, y, b, name) {
  const karte = papier(s, x + b / 2, y + 27, b, 54, { schief: 2 }), t = fett(s, x + 16, y + 17, name, 28, FT.tinte).setOrigin(0, 0.5), w = fett(s, x + b - 16, y + 17, '', 28, FT.tinte).setOrigin(1, 0.5);
  const spur = s.add.rectangle(x + 16, y + 33, b - 32, 11, FF.spur).setOrigin(0).setStrokeStyle(2, FF.tinte), balken = s.add.rectangle(x + 16, y + 33, b - 32, 11, FF.petrol).setOrigin(0);
  return { teile: [karte, t, w, spur, balken], setze(anteil, farbe, zusatz) { balken.setScale(Math.max(0.001, anteil), 1).setFillStyle(farbe); if (w.text !== zusatz) w.setText(zusatz); } };
}
// Alter Film über allem. korndichte unter 1 schont gemalte Hintergründe. Liefert bild(uhr): je Trickfilmbild neues Korn, Kratzer und ein Hauch Wackeln der Welt.
export function altfilm(s, welt, korndichte = 1) {
  if (!s.textures.exists('film_korn')) {
    const t = s.textures.createCanvas('film_korn', 256, 256), c = t.getContext(), d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 20 : 250; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v * 0.9; d.data[i + 3] = Math.random() * 34; }
    c.putImageData(d, 0, 0); t.refresh();
    const r = s.textures.createCanvas('film_rahmen', BREITE, HOEHE), k = r.getContext(), v = k.createRadialGradient(BREITE / 2, HOEHE / 2, HOEHE * 0.55, BREITE / 2, HOEHE / 2, BREITE * 0.62);
    v.addColorStop(0, 'rgba(20,14,8,0)'); v.addColorStop(1, 'rgba(20,14,8,0.42)'); k.fillStyle = v; k.fillRect(0, 0, BREITE, HOEHE);
    k.fillStyle = '#0b0908'; k.beginPath(); k.rect(0, 0, BREITE, HOEHE); k.roundRect(7, 7, BREITE - 14, HOEHE - 14, 28); k.fill('evenodd'); r.refresh();
  }
  const korn = s.add.tileSprite(0, 0, BREITE, HOEHE, 'film_korn').setOrigin(0).setDepth(90).setAlpha(korndichte), schaden = s.add.graphics().setDepth(91); s.add.image(0, 0, 'film_rahmen').setOrigin(0).setDepth(92);
  let letztes = -1;
  return uhr => {
    const n = Math.floor(uhr * 12); if (n === letztes || (ruhig() && letztes >= 0)) return; letztes = n;
    korn.setTilePosition(Math.random() * 256, Math.random() * 256); schaden.clear(); if (ruhig()) return;
    welt.setPosition((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2);
    if (n % 40 < 14) schaden.lineStyle(1, FF.creme, 0.22).lineBetween(300 + (Math.floor(n / 40) * 377) % 800, 0, 303 + (Math.floor(n / 40) * 377) % 800, HOEHE);
    for (let i = 0; i < 2; i++) if (Math.random() < 0.4) schaden.fillStyle(Math.random() < 0.5 ? FF.tinte : FF.creme, 0.6).fillCircle(Math.random() * BREITE, Math.random() * HOEHE, 1 + Math.random() * 2);
  };
}

// ---------- Der Film läuft im Mailfenster ----------
// Oben ein Streifen mit den Anzeigen, darunter der Film (16:9). Die Kulisse rechnet weiter in 1280 × 720,
// Karten und Anzeigen rechnen in Büro-Größe, damit ihre Schrift so groß bleibt wie in der Mail.
export const STREIFEN = 66;
export const filmhoehe = b => Math.round(b * HOEHE / BREITE);
export function filmfenster(s) {
  const { x, y, b } = s.daten.fenster, h = filmhoehe(b), S = SCHAERFE; s.mass = BREITE / b;
  s.cameras.main.setViewport(x * S, (y + STREIFEN) * S, b * S, h * S).setZoom(S / s.mass).centerOn(BREITE / 2, HOEHE / 2);
  s.cameras.add(x * S, y * S, b * S, STREIFEN * S).setZoom(S).centerOn(b / 2, WEIT + STREIFEN / 2); // eigener Ausschnitt weit neben der Kulisse
}
const WEIT = -4000;
// Behälter in Büro-Größe über dem Film
const amt = s => s.add.container(0, 0).setScale(s.mass).setDepth(95);
// Drei Anzeigen über dem Film: links und rechts ein Balken, in der Mitte die Zeit
export function filmanzeige(s, links, mitte, rechts) {
  const { b } = s.daten.fenster, o = s.add.container(0, WEIT), w = 250, l = filmbalken(s, 2, 2, w, links), r = filmbalken(s, b - w - 10, 2, w, rechts), m = b / 2 - 4;
  const zeit = zahl(s, m + 86, 29, '', 36, FT.rot).setOrigin(1, 0.5);
  o.add([...l.teile, ...r.teile, papier(s, m, 29, 196, 48, { schief: 2 }), text(s, m - 86, 29, mitte, 28, FT.tinte).setOrigin(0, 0.5), zeit]);
  return { links: l, rechts: r, zeit: t => { if (zeit.text !== t) zeit.setText(t); } };
}
// Startkarte. regeln: drei Paare [Überschrift, Satz], die dritte ist die Warnung
export function startkarte(s, { titel, regeln, knopf, los, zurueck = 'Zurück zum Brief' }) {
  const o = amt(s), m = 282;
  o.add([papier(s, m, 204, 540, 376, { schief: 6 }), filmtitel(s, m, 70, titel, 40).setOrigin(0.5)]);
  regeln.forEach(([a, b], i) => {
    const y = 134 + i * 58;
    o.add([s.add.circle(52, y + 11, 17, i === 2 ? FF.senf : FF.petrol).setStrokeStyle(3, FF.tinte), filmtitel(s, 52, y + 11, i === 2 ? '!' : String(i + 1), 18, i === 2 ? FT.tinte : FT.creme).setOrigin(0.5), fett(s, 84, y, a, 28, FT.tinte).setOrigin(0, 0.5), text(s, 84, y + 23, b, 28, FT.leise).setOrigin(0, 0.5)]);
  });
  o.add([filmknopf(s, 152, 346, 232, 50, knopf, los), filmknopf(s, 412, 346, 232, 50, zurueck, () => s.daten.zurueck(), { haupt: false })]);
  return o;
}
// Abspann: Ausgang in einem Satz, das ausführliche Ergebnis steht danach in der Mail
export function abspann(s, art, titel) {
  const o = amt(s).setAlpha(0), m = 282;
  o.add([papier(s, m, 180, 440, 190, { schief: 6 }), filmtitel(s, m, 136, titel, 34, art === 'abgebrannt' ? FT.rot : FT.petrol).setOrigin(0.5), filmknopf(s, m, 214, 250, 52, 'Zum Ergebnis', () => s.daten.fertig())]);
  s.tweens.add({ targets: o, alpha: 1, duration: 220 }); return o;
}
// Ort eines Mini-Games nach Liga: jedes hat drei gemalte Orte
const BUEHNEN = { klein: 'kreisliga', mittel: 'profi', gross: 'bundesliga' };
export const KRISENORTE = Object.values(BUEHNEN);
export const krisenOrt = stufe => BUEHNEN[buehne(stufe)];
// Lädt Hintergrund und Figurenbogen eines Mini-Games und setzt s.ort, s.bogen.
// lage = Name einer Bildlage je Ort, die vor den Figuren oder dem Hintergrund liegt (Rußflecken, Schreibtisch)
export function ladeKulisse(s, name, toene, lage = '') {
  s.ort = s.daten.ort ?? KRISENORTE[0]; s.bogen = `${name}_figuren`; ladeLehrfilm(s); s.ladefehler = false; s.load.on('loaderror', f => { if (f.type !== 'audio') s.ladefehler = true; });
  const hier = `${name}_${s.ort}`, pfad = 'assets/bilder/krisen/'; s.load.image(`${hier}_hintergrund`, `${pfad}${hier}_hintergrund.webp`);
  for (const b of lage ? [s.bogen, `${hier}_${lage}`] : [s.bogen]) s.load.atlas(b, `${pfad}${b}.webp`, `${pfad}${b}.json`);
  for (const n of toene) if (!s.cache.audio.exists(n)) s.load.audio(n, [`assets/ton/${n}.ogg`, `assets/ton/${n}.mp3`]);
}
