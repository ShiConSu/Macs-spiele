// Mini-Game „Der Steuerprüfer“: gemaltes Büro (drei Orte je nach Liga) mit gemalten Figuren. Peinliche Belege schreddern, solange er liest, echte in den Ordner.
// Hauptfigur ist ein Sparschwein mit Vereinsschal, die Vereinskasse. Regeln und Belege in kern/pruefer.js, Look in ui/lehrfilm.js. Start wie Brand aus szenen/post.js.
import { BREITE, HOEHE } from '../daten.js';
import { fett, zahl, ton } from '../ui.js';
import { istStumm, lautstaerke } from '../ui/klang.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, filmtitel, papier, sprechblase, altfilm, startkarte, abspann, filmfenster, filmanzeige } from '../ui/lehrfilm.js';
import { PRUEFER, neuePruefung, schritt, ablegen, beleg, ergebnis, bilanz } from '../kern/pruefer.js';

export const PRUEFER_TOENE = ['pruefer_schredder', 'pruefer_hm', 'pruefer_ertappt', 'pruefer_stempel', 'pruefer_ablage'];
const FEIN = 1.5, ZETTEL = { x: 730, y: 196, tief: 228 }, KASTEN = { x: 579, y: 279 }, KURBEL = { x: 880, y: 576 }, HELD = { x: 1054, y: 702 }, STAPEL = { x: 1132, y: 503, hoch: 56 };
const GRIFF = [-34, 53, 100]; // Kurbelwinkel: Faust oben, Faust unten, hängt
const TITEL = { held: 'Alles in Ordnung!', glimpflich: 'Halbwegs ordentlich', abgebrannt: 'Alles aufgeflogen' };
const inBox = (p, x0, y0, x1, y1) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;

// Startkarte je Variante: Titel und die dritte Regel, auf die es diesmal ankommt
const LAGEN = {
  nervoes: { titel: 'Der nervöse Prüfer!', regel: ['Er schaut ständig hoch!', 'Kurz drücken. Halbe Belege warten im Schredder.'] },
  schlaf: { titel: 'Psst, er schläft!', regel: ['Nicht zu lange am Stück!', 'Lärm weckt ihn. Bei „Z… hm?“ sofort loslassen.'] }
};

export class Pruefer extends Phaser.Scene {
  constructor() { super('Pruefer'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'pruefer', PRUEFER_TOENE, 'vorn'); }

  create() {
    if (this.ladefehler) { this.daten.zurueck(); return; } // Bilder fehlen (kein Netz): zurück zur Post, nichts ist entschieden
    filmfenster(this);
    this.p = neuePruefung(this.daten.seed ?? 1, this.ort, this.daten.variante); this.uhr = 0; this.laeuft = false; this.haelt = false; this.jubel = false; this.karte = null; this.wut = 0; this.gezeigt = -1; this.schnipsel = 0; this.streifen = [];
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `pruefer_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.pruefer = this.teil('pruefer_liest', 330, 442).setOrigin(0.5, 1);
    this.welt.add(this.add.image(0, 0, `pruefer_${this.ort}_vorn`, 'tisch').setOrigin(0).setScale(1 / FEIN)); // Schreibtisch vor dem Prüfer
    this.teil('hocker', STAPEL.x, STAPEL.y); this.stapel = this.teil('stapel', STAPEL.x, STAPEL.y);
    this.kurbel = this.teil('kurbel', KURBEL.x, KURBEL.y).setOrigin(0.5); this.kasten = [this.teil('schredder_hinten', KASTEN.x, KASTEN.y)];
    this.zettel = this.add.container(ZETTEL.x, ZETTEL.y).setVisible(false); this.welt.add(this.zettel); // zwischen Rückwand und Vorderseite des Schredders
    this.kasten.push(this.teil('schredder_vorn', KASTEN.x, KASTEN.y)); this.haufen = this.teil('haufen', ZETTEL.x, 708).setOrigin(0.5, 0.97).setVisible(false); this.fall = this.add.graphics(); this.welt.add(this.fall);
    this.teil('ordner', 428, 430); this.held = this.teil('held_ansage', HELD.x, HELD.y).setOrigin(0.5, 1);
    this.blick = this.add.graphics(); this.welt.add(this.blick);
    this.blase = sprechblase(this); this.blaseP = sprechblase(this); this.welt.add([this.blase.c, this.blaseP.c]);
    this.anzeige = filmanzeige(this, 'Belege erledigt', 'Feierabend in', 'Verdacht');
    this.film = altfilm(this, this.welt, 0.55);
    this.input.on('pointerdown', p => { const o = this.wo(p); if (!this.laeuft) return; if (o === 'ordner') this.lege(); else if (o === 'schredder') this.haelt = true; });
    this.input.on('pointermove', p => this.input.setDefaultCursor(this.laeuft && this.wo(p) ? 'pointer' : 'default'));
    this.input.on('pointerup', () => { this.haelt = false; }); this.input.on('gameout', () => { this.haelt = false; });
    this.input.keyboard?.on('keydown-SPACE', () => { if (this.laeuft) this.haelt = true; }); this.input.keyboard?.on('keyup-SPACE', () => { this.haelt = false; }); this.input.keyboard?.on('keydown-LEFT', e => { if (this.laeuft && !e.repeat) this.lege(); });
    this.motor = this.cache.audio.exists('pruefer_schredder') ? this.sound.add('pruefer_schredder', { loop: true, volume: 0 }) : null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.motor?.stop(); this.motor?.destroy(); this.input.setDefaultCursor('default'); });
    const lage = LAGEN[this.daten.variante];
    this.start = startkarte(this, { titel: lage?.titel ?? (this.ort === 'bundesliga' ? 'Hoher Steuerbesuch!' : 'Der Steuerprüfer!'), knopf: 'Ich habe nichts!', los: () => this.los(), regeln: [
      ['Peinliches in den Schredder', 'Auf dem Schredder gedrückt halten (oder Leertaste).'], ['Echte Belege in den Ordner', 'Ordner anklicken (oder Pfeil nach links). Das geht immer.'], lage?.regel ?? ['Er schaut? Loslassen!', 'Erst sagt er „Hm?“, dann schaut er. Lärm lockt ihn an.']] });
    this.blase.zeige('Psst!', 99); this.zeichne(0, false);
  }
  teil(name, x, y) { const o = this.add.image(x, y, this.bogen, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }
  wo(p) { const w = this.cameras.main.getWorldPoint(p.x, p.y); return inBox(w, 428, 425, 582, 706) ? 'ordner' : inBox(w, 583, 85, 935, 706) ? 'schredder' : null; }

  los() { this.start.destroy(); this.laeuft = true; this.haelt = false; ton(this, 'papier', 0.3); this.motor?.play(); this.blase.zeige('Zufällig aufgeräumt.', this.uhr + 1.6); this.neuerZettel(); }
  lege() { if (ablegen(this.p)) this.haelt = false; else if (this.p.rein > 0) this.blase.zeige('Der steckt schon fest!', this.uhr + 1.3); }

  // Beleg fliegt vom Stapel über den Schredder
  neuerZettel() {
    this.gezeigt = this.p.nr; const b = beleg(this.p), c = this.zettel; c.removeAll(true); c.setVisible(!!b); if (!b) return;
    c.add([papier(this, 0, 0, 200, 204, { schief: 4 }), filmtitel(this, 0, -76, `Beleg ${this.p.nr + 1}`, 21, FT.petrol).setOrigin(0.5), fett(this, 0, -18, b.was, 28, FT.tinte, { align: 'center', wordWrap: { width: 178 } }).setFontSize(25).setLineSpacing(-2).setOrigin(0.5), zahl(this, 0, 58, `${b.preis}${/Mio/.test(b.preis) ? '' : ' €'}`, 36, FT.rot).setFontSize(36).setOrigin(0.5)]);
    this.anflug = 1; c.setAngle((this.p.nr % 2 ? 1 : -1) * 2);
  }
  // Kopie des Zettels, die in den Ordner flattert
  flatter() { const g = papier(this, ZETTEL.x, ZETTEL.y, 150, 110, { farbe: FF.creme }); this.welt.add(g); this.tweens.add({ targets: g, x: 506, y: 480, scale: 0.3, angle: -30, duration: 200, ease: 'Quad.In', onComplete: () => g.destroy() }); }

  update(_, delta) {
    if (this.ladefehler) return;
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt; let an = false;
    if (this.laeuft) {
      an = schritt(this.p, dt, this.haelt); for (const m of this.p.meldungen.splice(0)) this.melde(m);
      if (this.gezeigt !== this.p.nr) this.neuerZettel();
      if (this.p.w.wecken && this.p.blick === 'liest' && !this.p.fertig) {
        const laut = this.p.laerm < 0.35 ? 'Zzzzzz' : this.p.laerm < 0.68 ? 'Zzz …' : 'Z… hm?';
        if (laut !== this.schnarcht || !this.blaseP.c.visible) this.blaseP.zeige(laut, 0); // nur bei neuem Text aufklappen
        this.schnarcht = laut; this.blaseP.bis = this.uhr + 0.2;
      }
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
    const art = ergebnis(this.p), voll = this.p.verdacht >= 1; this.daten.ergebnis(art, bilanz(this.p)); this.laeuft = false; this.haelt = false; this.jubel = art === 'held'; this.ausgang = art; this.zettel.setVisible(false); this.input.setDefaultCursor('default');
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7); if (art !== 'abgebrannt') ton(this, 'pruefer_stempel', 0.8);
    this.blase.zeige(art === 'held' ? 'Buchhaltung ist Liebe!' : art === 'glimpflich' ? 'Fast alles belegbar.' : 'Ich spare mir die Worte.', 1e9); this.blaseP.zeige(art === 'abgebrannt' ? 'Mitkommen!' : 'Schönen Feierabend.', 1e9);
    this.held.setFrame(art === 'held' ? 'held_jubel' : art === 'glimpflich' ? 'held_ansage' : 'held_pleite');
    this.time.delayedCall(1300, () => { this.karte = abspann(this, art, voll ? 'Aufgeflogen!' : TITEL[art]); });
  }

  zeichne(dt, an) {
    const p = this.p, bild = Math.floor(this.uhr * TAKT), still = ruhig(), schaut = this.laeuft && p.blick === 'schaut'; this.film(this.uhr);
    this.pruefer.setFrame(this.wut > this.uhr || this.ausgang === 'abgebrannt' && !this.laeuft && this.p.fertig ? 'pruefer_ertappt' : p.fertig ? 'pruefer_zufrieden' : schaut ? 'pruefer_schaut' : this.laeuft && p.blick === 'stutzt' ? 'pruefer_stutzt' : 'pruefer_liest').setAngle(!still && this.laeuft && p.blick === 'liest' ? (p.w.wecken ? [2, 3, 4, 3][(bild >> 2) % 4] : [0, 0.7, 0, -0.7][(bild >> 1) % 4]) : 0);
    this.blick.clear(); if (schaut) this.blick.fillStyle(this.wut > this.uhr ? FF.rot : FF.creme, 0.2).fillPoints([{ x: 404, y: 266 }, { x: BREITE, y: 110 }, { x: BREITE, y: 690 }, { x: 404, y: 280 }], true);
    // Zettel: Anflug vom Stapel, dann Stück für Stück in den Schlitz
    if (this.zettel.visible) { this.anflug = Math.max(0, (this.anflug ?? 0) - dt / 0.16); const a = this.anflug * this.anflug, r = an && !still ? (bild % 2) * 4 - 2 : 0; this.zettel.setPosition(ZETTEL.x + a * 475 + r, ZETTEL.y + a * 330 + p.rein * ZETTEL.tief).setScale(1 - a * 0.7); if (p.rein > 0) this.zettel.setAngle(0); }
    const ruckel = an && !still ? (bild % 2) * 3 - 1.5 : 0, griff = !this.laeuft || p.blick !== 'liest' && !an ? 2 : an && !still ? bild % 2 : 0;
    this.kasten.forEach(k => k.setX(KASTEN.x + ruckel)); this.kurbel.setAngle(GRIFF[griff]);
    if (this.laeuft) this.held.setFrame(griff === 2 ? 'held_pfeift' : `held_kurbelt${griff}`).setY(HELD.y);
    else this.held.setY(HELD.y - (this.jubel && !still ? Math.abs(Math.sin(this.uhr * 7)) * 46 : 0));
    // Der Stapel sinkt: unten abschneiden, was schon erledigt ist
    const voll = Math.max(0, p.belege.length - p.nr - (this.laeuft ? 1 : 0)) / p.belege.length, weg = (1 - voll) * STAPEL.hoch;
    this.stapel.setVisible(voll > 0).setY(STAPEL.y + weg).setCrop(0, 0, this.stapel.frame.realWidth, this.stapel.frame.realHeight - weg * FEIN);
    this.haufen.setVisible(this.schnipsel > 0).setScale((0.5 + 0.05 * Math.min(10, this.schnipsel)) / FEIN, (0.35 + 0.065 * Math.min(10, this.schnipsel)) / FEIN);
    if (an && this.streifen.length < 24) this.streifen.push({ x: 660 + Math.random() * 140, y: 600, d: (Math.random() - 0.5) * 60, f: [FF.creme, FF.creme, FF.papier, FF.mint][Math.floor(Math.random() * 4)] });
    const g = this.fall.clear(); for (const s of this.streifen) { s.y += dt * 210; s.x += s.d * dt; g.lineStyle(8, FF.tinte, 1).lineBetween(s.x, s.y - 20, s.x + s.d * 0.12, s.y).lineStyle(4, s.f, 1).lineBetween(s.x, s.y - 19, s.x + s.d * 0.12, s.y - 1); } this.streifen = this.streifen.filter(s => s.y < 692);
    for (const [bl, x, y] of [[this.blase, Math.min(this.held.x, 1246 - this.blase.b / 2), 368], [this.blaseP, Math.max(34 + this.blaseP.b / 2, 330), 62]]) { if (this.uhr > bl.bis) bl.c.setVisible(false); bl.c.setPosition(x, y); }
    this.anzeige.links.setze(p.nr / p.belege.length, FF.petrol, `${p.nr} von ${p.belege.length}`); this.anzeige.rechts.setze(p.verdacht, p.verdacht > 0.6 ? FF.rot : FF.senf, Math.round(p.verdacht * 100) + ' %');
    const rest = Math.max(0, Math.ceil(p.w.dauer - p.t)) + ' s'; this.anzeige.zeit(rest);
  }
}
