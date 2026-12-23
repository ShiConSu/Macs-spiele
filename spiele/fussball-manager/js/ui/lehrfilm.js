// Lehrfilm der 50er: gemeinsamer Look aller Mini-Games (Vorgaben: stil/stilbibel.md, Abschnitt „Mini-Games“).
// Farben, Titelschrift, Papierkarte, Knopf, Sprechblase und der alte Film (Korn, Kratzer, runde Bildecken).
import { BREITE, HOEHE } from '../daten.js';
import { text, fett, zahl, ton } from '../ui.js';

export const FT = { tinte: '#211c1d', creme: '#fffaf0', papier: '#f3e7c6', rot: '#b93a25', petrol: '#1f6361', leise: '#5c4f43' };
export const FF = { tinte: 0x211c1d, creme: 0xfffaf0, papier: 0xf3e7c6, senf: 0xe3a92f, rot: 0xcf4b33, petrol: 0x2f7f7d, mint: 0xa8cfba, wasser: 0xbfe6e4, spur: 0xcdbd97 };
const TITEL = '"Fontdiner Swanky", "Barlow Condensed", sans-serif';
export const ruhig = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const TAKT = 8; // gezeichnete Bilder je Sekunde, wie im Trickfilm

export const ladeLehrfilm = s => { if (!document.fonts.check('20px "Fontdiner Swanky"') || ![...document.fonts].some(f => /Fontdiner/.test(f.family))) s.load.font('Fontdiner Swanky', 'assets/schrift/fontdiner-swanky.woff2', 'woff2'); };
export const filmtitel = (s, x, y, inhalt, px, farbe = FT.tinte) => text(s, x, y, inhalt, 28, farbe, { fontFamily: TITEL }).setFontSize(px).setPadding(4, 6, 6, 6);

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
export function sprechblase(s) {
  const c = s.add.container(0, 0).setVisible(false), g = s.add.graphics(), t = filmtitel(s, 0, 0, '', 20).setOrigin(0.5); c.add([g, t]);
  return { c, bis: 0, b: 0, zeige(inhalt, bis) {
    t.setText(inhalt); const b = t.width + 34, h = 46; this.b = b; this.bis = bis;
    g.clear().fillStyle(FF.creme, 1).lineStyle(4, FF.tinte, 1).fillRoundedRect(-b / 2, -h / 2, b, h, 20).strokeRoundedRect(-b / 2, -h / 2, b, h, 20);
    g.fillTriangle(-10, h / 2 - 3, 12, h / 2 - 3, 4, h / 2 + 14); g.beginPath(); g.moveTo(-10, h / 2); g.lineTo(4, h / 2 + 14); g.lineTo(12, h / 2); g.strokePath();
    c.setVisible(true).setScale(0.6); s.tweens.add({ targets: c, scale: 1, duration: 160, ease: 'Back.Out' });
  } };
}
// Balken auf Papier: setze(anteil, farbe, zusatz)
export function filmbalken(s, x, y, b, name) {
  papier(s, x + b / 2, y + 27, b, 54, { schief: 2 }); const t = fett(s, x + 16, y + 17, name, 28, FT.tinte).setOrigin(0, 0.5), w = fett(s, x + b - 16, y + 17, '', 28, FT.tinte).setOrigin(1, 0.5);
  s.add.rectangle(x + 16, y + 33, b - 32, 11, FF.spur).setOrigin(0).setStrokeStyle(2, FF.tinte); const balken = s.add.rectangle(x + 16, y + 33, b - 32, 11, FF.petrol).setOrigin(0);
  return { t, setze(anteil, farbe, zusatz) { balken.setScale(Math.max(0.001, anteil), 1).setFillStyle(farbe); if (w.text !== zusatz) w.setText(zusatz); } };
}
// Alter Film über allem. Liefert bild(uhr): je Trickfilmbild neues Korn, Kratzer und ein Hauch Wackeln der Welt.
export function altfilm(s, welt) {
  if (!s.textures.exists('film_korn')) {
    const t = s.textures.createCanvas('film_korn', 256, 256), c = t.getContext(), d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 20 : 250; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v * 0.9; d.data[i + 3] = Math.random() * 34; }
    c.putImageData(d, 0, 0); t.refresh();
    const r = s.textures.createCanvas('film_rahmen', BREITE, HOEHE), k = r.getContext(), v = k.createRadialGradient(BREITE / 2, HOEHE / 2, HOEHE * 0.55, BREITE / 2, HOEHE / 2, BREITE * 0.62);
    v.addColorStop(0, 'rgba(20,14,8,0)'); v.addColorStop(1, 'rgba(20,14,8,0.42)'); k.fillStyle = v; k.fillRect(0, 0, BREITE, HOEHE);
    k.fillStyle = '#0b0908'; k.beginPath(); k.rect(0, 0, BREITE, HOEHE); k.roundRect(7, 7, BREITE - 14, HOEHE - 14, 28); k.fill('evenodd'); r.refresh();
  }
  const korn = s.add.tileSprite(0, 0, BREITE, HOEHE, 'film_korn').setOrigin(0).setDepth(90), schaden = s.add.graphics().setDepth(91); s.add.image(0, 0, 'film_rahmen').setOrigin(0).setDepth(92);
  let letztes = -1;
  return uhr => {
    const n = Math.floor(uhr * 12); if (n === letztes || (ruhig() && letztes >= 0)) return; letztes = n;
    korn.setTilePosition(Math.random() * 256, Math.random() * 256); schaden.clear(); if (ruhig()) return;
    welt.setPosition((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2);
    if (n % 40 < 14) schaden.lineStyle(1, FF.creme, 0.22).lineBetween(300 + (Math.floor(n / 40) * 377) % 800, 0, 303 + (Math.floor(n / 40) * 377) % 800, HOEHE);
    for (let i = 0; i < 2; i++) if (Math.random() < 0.4) schaden.fillStyle(Math.random() < 0.5 ? FF.tinte : FF.creme, 0.6).fillCircle(Math.random() * BREITE, Math.random() * HOEHE, 1 + Math.random() * 2);
  };
}

// ---------- Startkarte und Zeugnis, gleich für alle Lektionen ----------
const NOTE = { held: 'sehr gut', glimpflich: 'befriedigend', abgebrannt: 'ungenügend' };
// regeln: drei Paare [Überschrift, Satz], die dritte ist die Warnung
export function startkarte(s, { nr, titel, regeln, knopf, los }) {
  const o = s.add.container(0, 0), x = 270, y = 150, arena = s.ort === 'arena';
  o.add([papier(s, 580, y + 192, 640, 400, { schief: 8 }), filmtitel(s, 580, y + 38, `Lektion ${nr}${arena ? ' B' : ''}`, 22, FT.rot).setOrigin(0.5), filmtitel(s, 580, y + 82, titel, 42).setOrigin(0.5)]);
  regeln.forEach(([a, b], i) => {
    const yy = y + 136 + i * 56;
    o.add([s.add.circle(x + 50, yy + 11, 17, i === 2 ? FF.senf : FF.petrol).setStrokeStyle(3, FF.tinte), filmtitel(s, x + 50, yy + 11, i === 2 ? '!' : String(i + 1), 18, i === 2 ? FT.tinte : FT.creme).setOrigin(0.5), fett(s, x + 84, yy, a, 28, FT.tinte).setOrigin(0, 0.5), text(s, x + 84, yy + 23, b, 28, FT.leise).setOrigin(0, 0.5)]);
  });
  o.add(filmknopf(s, 580, y + 342, 260, 52, knopf, los));
  if (s.daten.zurueck) o.add(filmknopf(s, 1096, 130, 250, 42, 'Zurück zur Post', () => s.daten.zurueck(), { haupt: false }));
  if (s.daten.ortwahl) o.add(filmknopf(s, 1096, 130, 250, 42, arena ? 'Zum Dorfplatz' : 'Zur Arena', () => s.scene.restart({ ...s.daten, ort: arena ? 'dorf' : 'arena' }), { haupt: false }));
  return o;
}
export function zeugnis(s, { art, titel, wert, bericht, anteil }) {
  const y = 170, farbe = art === 'held' ? FT.petrol : art === 'glimpflich' ? FT.leise : FT.rot, zwei = !!s.daten.nochmal, o = s.add.container(0, 20).setAlpha(0);
  o.add([papier(s, 580, y + 180, 580, 370, { schief: 8 }), filmtitel(s, 580, y + 42, titel, 34).setOrigin(0.5), zahl(s, 580, y + 102, wert, 84, farbe).setOrigin(0.5), filmtitel(s, 580, y + 154, `Note: ${NOTE[art]}`, 22, FT.rot).setOrigin(0.5),
    text(s, 580, y + 184, bericht, 28, FT.leise, { align: 'center', wordWrap: { width: 530 }, lineSpacing: 4 }).setOrigin(0.5, 0), fett(s, 580, y + 262, s.daten.folgen?.[art] ?? '', 28, farbe).setOrigin(0.5)]);
  if (zwei) o.add(filmknopf(s, s.daten.fertig ? 450 : 580, y + 316, 220, 48, 'Noch mal', () => s.scene.restart({ ...s.daten, ort: s.ort, seed: (s.daten.seed ?? 1) + 1 })));
  if (s.daten.fertig) o.add(filmknopf(s, zwei ? 710 : 580, y + 316, 220, 48, 'Weiter', () => s.daten.fertig(art, anteil), { haupt: !zwei }));
  s.tweens.add({ targets: o, alpha: 1, y: 0, duration: 220, ease: 'Cubic.Out' }); return o;
}
export const krisenOrt = stufe => (stufe >= 4 ? 'arena' : 'dorf');
// Lädt Hintergrund und Bogen eines Mini-Games und setzt s.ort, s.bogen
export function ladeKulisse(s, name, toene) {
  s.ort = s.daten.ort === 'arena' ? 'arena' : 'dorf'; s.bogen = `${name}_${s.ort}_teile`; ladeLehrfilm(s); s.ladefehler = false; s.load.on('loaderror', f => { if (f.type !== 'audio') s.ladefehler = true; }); const pfad = `assets/bilder/krisen/${name}_${s.ort}_`;
  s.load.image(`${name}_${s.ort}_hintergrund`, pfad + 'hintergrund.webp'); s.load.atlas(s.bogen, pfad + 'teile.webp', pfad + 'teile.json');
  for (const n of toene) if (!s.cache.audio.exists(n)) s.load.audio(n, [`assets/ton/${n}.ogg`, `assets/ton/${n}.mp3`]);
}
