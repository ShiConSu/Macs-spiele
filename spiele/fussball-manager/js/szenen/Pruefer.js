// Mini-Game „Der Steuerprüfer“ im Lehrfilm-Stil: peinliche Belege schreddern, solange er liest, echte in den Ordner.
// Hauptfigur ist ein Sparschwein mit Vereinsschal, die Vereinskasse. Regeln und Belege in kern/pruefer.js, Look in ui/lehrfilm.js. Start wie Brand: scene.start('Pruefer', { ort, seed, folgen, fertig }).
import { BREITE, HOEHE } from '../daten.js';
import { hd, text, fett, zahl, ton } from '../ui.js';
import { istStumm, lautstaerke } from '../ui/klang.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, filmtitel, papier, sprechblase, filmbalken, altfilm, startkarte, zeugnis } from '../ui/lehrfilm.js';
import { PRUEFER, neuePruefung, schritt, ablegen, beleg, ordnung, ergebnis } from '../kern/pruefer.js';

export const PRUEFER_TOENE = ['pruefer_schredder', 'pruefer_hm', 'pruefer_ertappt', 'pruefer_stempel', 'pruefer_ablage'];
const FEIN = 1.5, ZETTEL = { x: 810, y: 322, tief: 205 }, KURBEL = { x: 944, y: 520 };
const TITEL = { held: 'Lektion bestanden!', glimpflich: 'Knapp bestanden', abgebrannt: 'Durchgefallen' };
const BERICHT = {
  held: 'Der Prüfer lobt die sauberste Buchhaltung der Liga. Das Konfetti nimmt er als Andenken mit.',
  glimpflich: 'Ein paar Fragen bleiben offen. Der Prüfer kommt nächstes Jahr wieder. Mit Kollegen.',
  abgebrannt: 'Er hat alles gesehen. Wirklich alles.'
};
const inBox = (p, x0, y0, x1, y1) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;

export class Pruefer extends Phaser.Scene {
  constructor() { super('Pruefer'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'pruefer', PRUEFER_TOENE); }

  create() {
    if (this.ladefehler && this.daten.zurueck) { this.daten.zurueck(); return; } // Bilder fehlen (kein Netz): zurück zur Post, nichts ist entschieden
    hd(this);
    this.p = neuePruefung(this.daten.seed ?? 1, this.ort); this.uhr = 0; this.laeuft = false; this.haelt = false; this.jubel = false; this.karte = null; this.wut = 0; this.gezeigt = -1; this.schnipsel = 0; this.streifen = [];
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `pruefer_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.pruefer = this.teil('pruefer_liest0', 300, 448).setOrigin(0.5, 340 / 372); this.teil('tisch', 0, 0);
    this.stapel = [...Array(PRUEFER.anzahl)].map((_, i) => this.teil('blatt', 1202 + (i * 37) % 9 - 4, 622 - i * 5).setOrigin(0.5).setFlipX(i % 2 === 1)); this.teil('hocker', 0, 0); this.stapel.forEach(b => this.welt.bringToTop(b));
    this.zettel = this.add.container(ZETTEL.x, ZETTEL.y).setVisible(false); this.welt.add(this.zettel);
    this.haufen = this.teil('haufen', 812, 694).setOrigin(0.5, 0.94).setVisible(false); this.fall = this.add.graphics(); this.welt.add(this.fall);
    this.schredder = this.teil('schredder', 0, 0); this.kurbel = this.teil('kurbel0', KURBEL.x, KURBEL.y).setOrigin(0.5); this.welt.bringToTop(this.haufen); this.welt.bringToTop(this.fall);
    this.ordner = this.teil('ordner', 0, 0);
    this.held = this.teil('held_ansage', 1096, 700).setOrigin(0.51, 0.985).setScale(0.86 / FEIN);
    this.blick = this.add.graphics(); this.welt.add(this.blick);
    this.blase = sprechblase(this); this.blaseP = sprechblase(this); this.welt.add([this.blase.c, this.blaseP.c]);
    this.aErledigt = filmbalken(this, 24, 20, 290, 'Belege erledigt'); this.aVerdacht = filmbalken(this, 966, 20, 290, 'Verdacht');
    papier(this, 640, 45, 230, 50, { schief: 2 }); text(this, 540, 45, 'Feierabend in', 28, FT.tinte).setOrigin(0, 0.5); this.aZeit = zahl(this, 740, 45, '35', 36, FT.rot).setOrigin(1, 0.5);
    this.film = altfilm(this, this.welt);
    this.input.on('pointerdown', p => { const o = this.wo(p); if (!this.laeuft) return; if (o === 'ordner') this.lege(); else if (o === 'schredder') this.haelt = true; });
    this.input.on('pointermove', p => this.input.setDefaultCursor(this.laeuft && this.wo(p) ? 'pointer' : 'default'));
    this.input.on('pointerup', () => { this.haelt = false; }); this.input.on('gameout', () => { this.haelt = false; });
    this.input.keyboard?.on('keydown-SPACE', () => { if (this.laeuft) this.haelt = true; }); this.input.keyboard?.on('keyup-SPACE', () => { this.haelt = false; }); this.input.keyboard?.on('keydown-LEFT', e => { if (this.laeuft && !e.repeat) this.lege(); });
    this.motor = this.cache.audio.exists('pruefer_schredder') ? this.sound.add('pruefer_schredder', { loop: true, volume: 0 }) : null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.motor?.stop(); this.motor?.destroy(); this.input.setDefaultCursor('default'); });
    this.start = startkarte(this, { nr: 12, titel: this.ort === 'arena' ? 'Hoher Steuerbesuch!' : 'Der Steuerprüfer!', knopf: 'Ich habe nichts!', los: () => this.los(), regeln: [
      ['Peinliches in den Schredder', 'Maus auf dem Schredder gedrückt halten (oder Leertaste).'], ['Echte Belege in den Ordner', 'Ordner anklicken (oder Pfeil nach links). Das geht immer.'], ['Er schaut? Loslassen!', 'Erst sagt er „Hm?“, dann schaut er her. Lärm lockt ihn schneller.']] });
    this.blase.zeige('Ganz normal bleiben!', 99); this.zeichne(0, false);
  }
  teil(name, x, y) { const o = this.add.image(x, y, this.bogen, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }
  wo(p) { const w = this.cameras.main.getWorldPoint(p.x, p.y); return inBox(w, 524, 440, 684, 670) ? 'ordner' : inBox(w, 686, 210, 976, 670) ? 'schredder' : null; }

  los() { this.start.destroy(); this.laeuft = true; this.haelt = false; ton(this, 'papier', 0.3); this.motor?.play(); this.blase.zeige('Zufällig aufgeräumt.', this.uhr + 1.6); this.neuerZettel(); }
  lege() { if (ablegen(this.p)) this.haelt = false; else if (this.p.rein > 0) this.blase.zeige('Der steckt schon fest!', this.uhr + 1.3); }

  // Beleg fliegt vom Stapel über den Schredder
  neuerZettel() {
    this.gezeigt = this.p.nr; const b = beleg(this.p), c = this.zettel; c.removeAll(true); c.setVisible(!!b); if (!b) return;
    c.add([papier(this, 0, 0, 218, 172, { schief: 4 }), filmtitel(this, 0, -58, `Beleg ${this.p.nr + 1}`, 17, FT.petrol).setOrigin(0.5), fett(this, 0, -14, b.was, 28, FT.tinte, { align: 'center', wordWrap: { width: 190 } }).setOrigin(0.5), zahl(this, 0, 42, `${b.preis}${/Mio/.test(b.preis) ? '' : ' €'}`, 36, FT.rot).setOrigin(0.5)]);
    this.anflug = 1; c.setAngle((this.p.nr % 2 ? 1 : -1) * 2);
  }
  // Kopie des Zettels, die in den Ordner flattert
  flatter() { const g = papier(this, ZETTEL.x, ZETTEL.y, 150, 110, { farbe: FF.creme }); this.welt.add(g); this.tweens.add({ targets: g, x: 607, y: 486, scale: 0.3, angle: -30, duration: 200, ease: 'Quad.In', onComplete: () => g.destroy() }); }

  update(_, delta) {
    if (this.ladefehler) return;
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt; let an = false;
    if (this.laeuft) {
      an = schritt(this.p, dt, this.haelt); for (const m of this.p.meldungen.splice(0)) this.melde(m);
      if (this.gezeigt !== this.p.nr) this.neuerZettel();
      if (this.p.fertig) this.ende();
    }
    this.motor?.setVolume(an && !istStumm() ? 0.5 * lautstaerke('effekte') : 0);
    this.zeichne(dt, an && this.laeuft);
  }
  melde({ art, b, finte }) {
    const sag = (t, d = 1.4) => this.blase.zeige(t, this.uhr + d), er = (t, d = 1.4) => this.blaseP.zeige(t, this.uhr + d);
    if (art === 'stutzt') { ton(this, 'pruefer_hm', 0.6); er('Hm?', 0.8); }
    if (art === 'schaut') { er(['War da was?', 'Was rattert da?', 'Alles in Ordnung?', 'Riecht es hier nach Papier?'][this.fragen = ((this.fragen ?? -1) + 1) % 4], 1.6); }
    if (art === 'liest' && finte) er('Ach, nichts.', 1.1);
    if (art === 'ertappt') { ton(this, 'pruefer_ertappt', 0.75); this.wut = this.uhr + 1.3; if (!ruhig()) this.cameras.main.shake(220, 0.005); er('ERTAPPT!', 1.4); sag('Ein Kunstprojekt!', 1.6); }
    if (art === 'geschreddert') { this.schnipsel++; ton(this, 'papier', 0.35); if (this.schnipsel % 3 === 1) sag(['Welcher Beleg?', 'Nie gesehen.', 'Schönes Konfetti!'][Math.floor(this.schnipsel / 3) % 3]); }
    if (art === 'verschreddert') { this.schnipsel++; ton(this, 'fehler', 0.5); sag('Oh. Der war echt.', 1.8); }
    if (art === 'abgelegt') { ton(this, 'pruefer_ablage', 0.6); this.flatter(); if (this.p.blick === 'schaut') { ton(this, 'pruefer_stempel', 0.7); er('Vorbildlich!', 1.2); } }
    if (art === 'peinlich') { ton(this, 'fehler', 0.5); this.flatter(); er(`${b.was}?!`, 1.9); }
  }
  ende() {
    const art = ergebnis(this.p), o = ordnung(this.p), voll = this.p.verdacht >= 1; this.daten.ergebnis?.(art); this.laeuft = false; this.haelt = false; this.jubel = art === 'held'; this.ausgang = art; this.zettel.setVisible(false); this.input.setDefaultCursor('default');
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7); if (art !== 'abgebrannt') ton(this, 'pruefer_stempel', 0.8);
    this.blase.zeige(art === 'held' ? 'Buchhaltung ist Liebe!' : art === 'glimpflich' ? 'Fast alles belegbar.' : 'Ich spare mir die Worte.', 1e9); this.blaseP.zeige(art === 'abgebrannt' ? 'Mitkommen!' : 'Schönen Feierabend.', 1e9);
    this.held.setFrame(art === 'held' ? 'held_jubel' : art === 'glimpflich' ? 'held_ansage' : 'held_pleite').setX(1096);
    this.time.delayedCall(1300, () => { this.karte = zeugnis(this, { art, titel: voll ? 'Aufgeflogen!' : TITEL[art], wert: `${Math.round(o * 100)} % Ordnung`, bericht: art === 'abgebrannt' && !voll ? 'Feierabend, und der Stapel liegt noch da. Der Prüfer nimmt ihn einfach mit.' : BERICHT[art], anteil: o }); });
  }

  zeichne(dt, an) {
    const p = this.p, bild = Math.floor(this.uhr * TAKT), still = ruhig(), schaut = this.laeuft && p.blick === 'schaut'; this.film(this.uhr);
    this.pruefer.setFrame(this.wut > this.uhr || this.ausgang === 'abgebrannt' && !this.laeuft && this.p.fertig ? 'pruefer_ertappt' : p.fertig ? 'pruefer_zufrieden' : schaut ? 'pruefer_schaut' : this.laeuft && p.blick === 'stutzt' ? 'pruefer_stutzt' : 'pruefer_liest' + (still ? 0 : (bild >> 1) % 2));
    this.blick.clear(); if (schaut) this.blick.fillStyle(this.wut > this.uhr ? FF.rot : FF.creme, 0.2).fillPoints([{ x: 372, y: 318 }, { x: BREITE, y: 130 }, { x: BREITE, y: 690 }, { x: 372, y: 326 }], true);
    // Zettel: Anflug vom Stapel, dann Stück für Stück in den Schlitz
    if (this.zettel.visible) { this.anflug = Math.max(0, (this.anflug ?? 0) - dt / 0.16); const a = this.anflug * this.anflug, r = an && !still ? (bild % 2) * 4 - 2 : 0; this.zettel.setPosition(ZETTEL.x + a * 390 + r, ZETTEL.y + a * 280 + p.rein * ZETTEL.tief).setScale(1 - a * 0.7); if (p.rein > 0) this.zettel.setAngle(0); }
    this.schredder.setPosition(an && !still ? (bild % 2) * 3 - 1.5 : 0, 0); this.kurbel.setFrame('kurbel' + (an && !still ? bild % 2 : 0));
    if (this.laeuft) this.held.setFrame(an ? 'held_kurbelt' + (still ? 0 : bild % 2) : p.blick === 'liest' ? 'held_kurbelt0' : 'held_pfeift').setPosition(1050, 700);
    else this.held.setY(700 - (this.jubel && !still ? Math.abs(Math.sin(this.uhr * 7)) * 46 : 0));
    this.stapel.forEach((b, i) => b.setVisible(i < p.belege.length - p.nr - (this.laeuft ? 1 : 0)));
    this.haufen.setVisible(this.schnipsel > 0).setScale((0.5 + 0.06 * Math.min(10, this.schnipsel)) / FEIN, (0.4 + 0.09 * Math.min(10, this.schnipsel)) / FEIN);
    if (an && this.streifen.length < 24) this.streifen.push({ x: 735 + Math.random() * 150, y: 628, d: (Math.random() - 0.5) * 60, f: [FF.creme, FF.creme, FF.papier, FF.mint][Math.floor(Math.random() * 4)] });
    const g = this.fall.clear(); for (const s of this.streifen) { s.y += dt * 210; s.x += s.d * dt; g.lineStyle(8, FF.tinte, 1).lineBetween(s.x, s.y - 20, s.x + s.d * 0.12, s.y).lineStyle(4, s.f, 1).lineBetween(s.x, s.y - 19, s.x + s.d * 0.12, s.y - 1); } this.streifen = this.streifen.filter(s => s.y < 692);
    for (const [bl, x, y] of [[this.blase, Math.min(this.held.x, 1246 - this.blase.b / 2), 402], [this.blaseP, Math.max(34 + this.blaseP.b / 2, 330), 132]]) { if (this.uhr > bl.bis) bl.c.setVisible(false); bl.c.setPosition(x, y); }
    this.aErledigt.setze(p.nr / p.belege.length, FF.petrol, `${p.nr} von ${p.belege.length}`); this.aVerdacht.setze(p.verdacht, p.verdacht > 0.6 ? FF.rot : FF.senf, Math.round(p.verdacht * 100) + ' %');
    const rest = Math.max(0, Math.ceil(PRUEFER.dauer - p.t)) + ' s'; if (this.aZeit.text !== rest) this.aZeit.setText(rest);
  }
}
