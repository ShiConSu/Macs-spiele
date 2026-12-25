// Mini-Game „Die Schwalbenschule“ auf gemaltem Platz (drei Orte je nach Liga) mit gemalten Figuren: am Pappbein abheben, Haltung zeigen, glaubwürdig schreien. Alles mit einer Taste.
// Hauptfigur ist eine Schwalbe in kurzer Hose, die Jury sind drei Trillerpfeifen. Regeln in kern/schwalbe.js, Look in ui/lehrfilm.js. Start wie Brand aus szenen/krisenpost.js.
import { BREITE, HOEHE } from '../daten.js';
import { text, zahl, ton } from '../ui.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, filmtitel, papier, sprechblase, altfilm, startkarte, abspann, filmfenster, filmanzeige, trefferwort } from '../ui/lehrfilm.js';
import { lautstaerke } from '../ui/klang.js';
import { SCHWALBE, neueSchule, schritt, druecke, lasse, plan, laufDauer, laufWeg, flugDauer, anteil, ergebnis, bilanz } from '../kern/schwalbe.js';

export const SCHWALBE_TOENE = ['schwalbe_plumps', 'schwalbe_flug', ...[1, 2, 3].flatMap(i => [`schwalbe_schrei${i}_a`, `schwalbe_schrei${i}_b`])];
const SCHREIE = ['AAAAAHHH!', 'AAAUUUAAA!', 'AAAAARGH!'];
const FEIN = 1.5, WEG = { von: 10, bis: 500 }, STEHT = 552, LIEGT = 555, MATTE = 925, WARTET = 578, FUSS = 112, RING = 122, JURY = [892, 1040, 1188], TAFEL = { x: 290, y: 118 };
const TITEL = { held: 'Oscarreif gefallen!', glimpflich: 'Halbwegs glaubwürdig', abgebrannt: 'Durchschaut!' };
const AUFGABE = { lauf: ['Abheben!', 'Klick im grünen Feld'], flug: ['Haltung!', 'Klick, wenn der Ring passt'], gleich: ['Gleich schreien!', 'Erst drücken, wenn sie liegt'], schrei: ['Jetzt schreien!', 'Halten, im Grünen loslassen'] };
// Rückmeldung zu jedem Tastendruck: ab dieser Note, Wort, Farbe
const TREFFER = [[10, 'Perfekt!', FF.mint], [7, 'Gut!', FF.senf], [4, 'Knapp!', FF.creme], [0, '', FF.rot]];
const URTEIL = { elfer: ['Elfmeter!', FF.mint], weiter: ['Weiterspielen!', FF.papier], karte: ['Gelbe Karte!', FF.senf] };

// Startkarte je Variante: Titel und die Regel, auf die es diesmal ankommt
const LAGEN = {
  regen: { titel: 'Hinfallen bei Regen!', regel: ['Am Bein abheben, aber Vorsicht', 'Klick im grünen Feld. Nass wird sie immer schneller.'], platz: 0, ruf: 'Platsch!' },
  kopfweh: { titel: 'Die Jury hat Kopfweh!', regel: ['Leise leiden!', 'Nur kurz halten. Zu laut gibt sofort Gelb.'], platz: 2, ruf: 'Psst!' }
};

export class Schwalbe extends Phaser.Scene {
  constructor() { super('Schwalbe'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'schwalbe', SCHWALBE_TOENE); }

  create() {
    if (this.ladefehler) { this.daten.zurueck(); return; } // Bilder fehlen (kein Netz): zurück zur Post, nichts ist entschieden
    filmfenster(this);
    this.p = neueSchule(this.daten.seed ?? 1, this.daten.variante); this.lage = LAGEN[this.daten.variante]; this.uhr = 0; this.laeuft = false; this.karte = null; this.ausgang = ''; this.absprung = null; this.tafel = null; this.elfer = 0; this.serie = 0;
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `schwalbe_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.jury = JURY.map((x, i) => this.teil(`jury${i}_streng`, x, 386).setOrigin(0.5, 1)); this.teil('jurytisch', 826, 360);
    this.feld = this.add.graphics(); this.welt.add(this.feld); this.pappe = this.teil('pappe', 442, 402);
    this.schatten = this.add.ellipse(0, 664, 120, 16, FF.tinte, 0.22); this.welt.add(this.schatten);
    this.held = this.teil('held_ansage', 1110, WARTET).setOrigin(0.5);
    this.sterne = this.teil('sterne', 0, 0).setOrigin(0.5).setVisible(false);
    this.ring = this.add.graphics(); this.lautstaerke = this.add.graphics(); this.welt.add([this.ring, this.lautstaerke]);
    this.jetzt = this.add.container(0, 0, [papier(this, 0, 0, 250, 92, { schief: 6, farbe: FF.rot }), filmtitel(this, 0, 0, 'JETZT!', 58).setColor(FT.creme ?? '#f3e7c6').setOrigin(0.5)]).setVisible(false); this.welt.add(this.jetzt); // Startsignal für den Schrei
    this.noten = JURY.map((x, i) => { const c = this.add.container(x - 6, 214).setVisible(false), g = papier(this, 0, 0, 92, 84, { schief: 4, farbe: FF.creme }), t = zahl(this, 0, 2, '', 36, FT.tinte).setFontSize(62).setOrigin(0.5); c.add([g, t]).setAngle([-4, 2, 5][i]); c.zahl = t; this.welt.add(c); return c; });
    this.regen = this.add.graphics(); this.welt.add(this.regen); this.blase = sprechblase(this); this.blaseJ = sprechblase(this); this.welt.add([this.blase.c, this.blaseJ.c]);
    this.anzeige = filmanzeige(this, 'Sprung', 'Elfmeter', 'Glaubwürdig');
    this.film = altfilm(this, this.welt, 0.55);
    const an = () => { if (this.laeuft) druecke(this.p); }, aus = () => { if (this.laeuft) lasse(this.p); };
    this.input.on('pointerdown', an); this.input.on('pointerup', aus); this.input.on('gameout', aus);
    this.input.keyboard?.on('keydown-SPACE', e => { if (!e.repeat) an(); }); this.input.keyboard?.on('keyup-SPACE', aus);
    // Drei Schreie im Wechsel, je Teil a (beim Halten) und b (beim Loslassen); eigene Töne, damit man sie anhalten kann
    this.schreie = SCHREIE.map((_, i) => (this.cache.audio.exists(`schwalbe_schrei${i + 1}_a`) ? this.sound.add(`schwalbe_schrei${i + 1}_a`) : null)); this.schrei = null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.schreie.forEach(x => x?.destroy()); this.input.setDefaultCursor('default'); });
    const regeln = [
      ['Am Bein abheben', 'Im grünen Feld klicken oder Leertaste drücken.'], ['Schöne Haltung zeigen', 'In der Luft klicken, wenn der Ring genau passt.'], ['Schreien, aber nicht übertreiben!', 'Sobald sie liegt: gedrückt halten, im Grünen loslassen.']];
    if (this.lage) regeln[this.lage.platz] = this.lage.regel;
    this.start = startkarte(this, { titel: this.lage?.titel ?? (this.ort === 'bundesliga' ? 'Fallen mit Stil!' : 'Die Schwalbenschule!'), knopf: 'Hinfallen!', los: () => this.los(), regeln });
    this.blase.zeige(this.lage?.ruf ?? 'Das lernt jeder!', 99); this.zeichne();
  }
  teil(name, x, y) { const o = this.add.image(x, y, this.bogen, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }

  los() { this.start.destroy(); this.laeuft = true; this.blase.zeige('Achtung, ich falle gleich!', this.uhr + 1.2); this.zeigeTafel('lauf'); }
  // Papiertafel links oben: was jetzt zu tun ist, danach das Urteil
  zeigeTafel(was, zusatz = '') {
    this.tafel?.destroy(); this.tafel = null; if (!was) return;
    const [gross, klein, farbe] = URTEIL[was] ? [URTEIL[was][0], zusatz, URTEIL[was][1]] : [...AUFGABE[was], FF.papier], c = this.tafel = this.add.container(TAFEL.x, TAFEL.y);
    c.add([papier(this, 0, 0, 500, 132, { schief: 5, farbe }), filmtitel(this, 0, -24, gross, 48).setOrigin(0.5), text(this, 0, 32, klein, 28, FT.tinte).setFontSize(31).setOrigin(0.5)]);
    this.welt.add(c); if (!ruhig()) { c.setScale(0.85); this.tweens.add({ targets: c, scale: 1, duration: 140, ease: 'Back.Out' }); }
  }
  // Wort zum Treffer, bei „Perfekt“ mit Sternen; mehrere perfekte Treffer hintereinander zählen hoch und klingen höher
  treffer(x, y, note, frueh, wort = '') {
    const [, name, farbe] = TREFFER.find(([ab]) => note >= ab), perfekt = note >= 10; this.serie = perfekt ? this.serie + 1 : 0;
    trefferwort(this, this.welt, x, y, wort || (perfekt && this.serie > 1 ? `${this.serie}× perfekt!` : name || (frueh ? 'Zu früh!' : 'Zu spät!')), farbe, perfekt);
    ton(this, perfekt ? 'erfolg' : note >= 7 ? 'kasse' : note >= 4 ? 'wechsel' : 'fehler', perfekt ? 0.5 : 0.3, { rate: perfekt ? Math.min(1.5, 1 + (this.serie - 1) * 0.07) : 1 });
  }
  // Farbige Welle am Druckpunkt; still = 1 lässt den Kreis dort stehen, wo er beim Klick war
  welle(x, y, r, note, flach = 1, still = 0) {
    const farbe = still ? FF.rot : TREFFER.find(([ab]) => note >= ab)[2], k = this.add.circle(x, y, r).setStrokeStyle(still ? 7 : 13, farbe).setScale(1, flach); this.welt.add(k);
    this.tweens.add({ targets: k, alpha: 0, scaleX: still || ruhig() ? 1 : 1.55, scaleY: (still || ruhig() ? 1 : 1.55) * flach, duration: 420, ease: 'Cubic.Out', onComplete: () => k.destroy() });
  }
  zeigeNote(i, n) {
    const c = this.noten[i]; c.zahl.setText(String(n)).setColor(n >= 8 ? FT.petrol : n <= 3 ? FT.rot : FT.tinte); c.setVisible(true).setY(300); this.tweens.add({ targets: c, y: 214, duration: 150, ease: 'Back.Out' });
    this.jury[i].setFrame(`jury${i}_${n >= 8 ? 'froh' : n <= 3 ? 'boese' : 'streng'}`);
  }

  update(_, delta) {
    if (this.ladefehler) return;
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt;
    if (this.laeuft) { schritt(this.p, dt); for (const m of this.p.meldungen.splice(0)) this.melde(m); if (this.p.fertig) this.ende(); }
    this.zeichne();
  }
  melde({ art, note, frueh, urteil, summe, zuLaut }) {
    const er = (t, d = 1.7) => this.blaseJ.zeige(t, this.uhr + d), n = this.p.nr;
    if (art === 'absprung' || art === 'gestolpert') {
      this.treffer(WEG.von + (WEG.bis - WEG.von) * SCHWALBE.ziel - 150, 600, note ?? 0, frueh, art === 'gestolpert' ? 'Gestolpert!' : '');
      if (note) this.welle(this.held.x, 664, 50, note, 0.3);
      this.blase.bis = 0; this.absprung = this.held.x; this.zeigeNote(0, note ?? 0); this.zeigeTafel('flug'); ton(this, 'schwalbe_flug', 0.5);
      if (art === 'gestolpert') { ton(this, 'pfosten', 0.4); }
    }
    if (art === 'pose') {
      const rest = flugDauer(this.p) * plan(this.p).pose - this.p.t;
      this.zeigeNote(1, note); this.welle(this.held.x, this.held.y, RING, note); this.welle(this.held.x, this.held.y, Math.max(24, RING * (1 + rest / 0.62)), note, 1, 1); this.treffer(Math.min(650, this.held.x - 190), this.held.y + 30, note, frueh); // links vom Vogel, damit „JETZT!“ frei bleibt
      this.zeigeTafel('gleich'); }
    if (art === 'gelandet') { if (!this.noten[1].visible) this.zeigeNote(1, 0); ton(this, 'schwalbe_plumps', 0.7); this.zeigeTafel('schrei'); if (!ruhig()) this.cameras.main.shake(120, 0.003); }
    if (art === 'schrei') { const k = n % SCHREIE.length; this.blase.zeige(SCHREIE[k], this.uhr + 1.2); this.schrei?.stop(); this.schrei = this.schreie[k]; this.tonlage = n < SCHREIE.length ? 1 : 0.95 + (n * 0.37 % 1) * 0.1; this.schrei?.play({ volume: 0.75 * lautstaerke('effekte'), rate: this.tonlage }); }
    if (art === 'urteil') {
      if (this.schrei?.isPlaying) { this.schrei.stop(); ton(this, `schwalbe_schrei${n % SCHREIE.length + 1}_b`, 0.75, { rate: this.tonlage }); } this.blase.bis = 0; // Loslassen: der Schrei fällt ab, statt abzureißen
      const letzte = this.p.zeugnis[this.p.zeugnis.length - 1]; this.zeigeNote(2, letzte.noten[2]); if (letzte.noten[2] || zuLaut) this.treffer(TAFEL.x, 312, letzte.noten[2], this.p.laut < plan(this.p).zone, zuLaut ? 'Zu laut!' : letzte.noten[2] >= 4 ? '' : this.p.laut < plan(this.p).zone ? 'Zu leise!' : 'Zu laut!'); this.zeigeTafel(urteil, zuLaut ? 'Zu laut! Das war Theater.' : `${summe} von 30 Punkten`);
      if (urteil === 'elfer') { this.elfer++; ton(this, 'foulpfiff', 0.6); ton(this, 'applaus_klein', 0.4); er(['Ich habe geweint!', 'Glasklar!', 'Arzt! Schnell!', 'Das tat ja mir weh!', 'Zugabe!'][n % 5]); }
      else if (urteil === 'karte') { ton(this, 'pfiffe_klein', 0.4); this.jury.forEach((j, i) => j.setFrame(`jury${i}_boese`)); er(zuLaut ? 'Wir sind hier nicht in der Oper!' : letzte.noten[2] === 0 ? 'Hat da wer was gesagt?' : ['Schwalbe!', 'Aufstehen!', 'Netter Versuch!'][n % 3]); }
      else er(['Na ja.', 'Hm. Weiter.', 'Gesehen haben wir schon Besseres.'][n % 3]);
    }
    if (art === 'neu') { this.noten.forEach(c => c.setVisible(false)); this.jury.forEach((j, i) => j.setFrame(`jury${i}_streng`)); this.absprung = null; this.zeigeTafel('lauf'); }
  }
  ende() {
    const art = ergebnis(this.p); this.daten.ergebnis(art, bilanz(this.p)); this.laeuft = false; this.ausgang = art; this.zeigeTafel(null); this.noten.forEach(c => c.setVisible(false)); this.schrei?.stop();
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7); if (art === 'held') ton(this, 'jubel_klein', 0.5);
    this.jury.forEach((j, i) => j.setFrame(`jury${i}_${art === 'held' ? 'froh' : art === 'abgebrannt' ? 'boese' : i === 1 ? 'streng' : 'froh'}`));
    this.held.setFrame(art === 'held' ? 'held_jubel' : art === 'glimpflich' ? 'held_ansage' : 'held_pleite');
    this.blase.zeige(art === 'held' ? 'Danke, Schienbein!' : art === 'glimpflich' ? 'Das üben wir noch.' : 'Ich falle nie wieder.', 1e9);
    this.time.delayedCall(900, () => { this.karte = abspann(this, art, TITEL[art]); });
  }

  // Regen: schräge Striche und Pfützen, die auf dem Rasen Ringe werfen
  zeichneRegen(t) {
    const g = this.regen.clear();
    for (let i = 0; i < 70; i++) { const y = (i * 97 + t * (900 + i % 5 * 90)) % 800 - 60, x = (i * 191) % 1340 - y * 0.18 + 60; g.lineStyle(3, i % 3 ? FF.papier : FF.petrol, 0.55).lineBetween(x, y, x - 7, y + 38); }
    for (let i = 0; i < 7; i++) { const u = (t * 1.4 + i * 0.37) % 1; g.lineStyle(3, FF.papier, 0.8 * (1 - u)).strokeEllipse(90 + (i * 181) % 1120, 640 + (i * 29) % 60, 20 + 70 * u, 5 + 16 * u); }
  }
  zeichne() {
    const p = this.p, S = p.w, still = ruhig(), bild = Math.floor(this.uhr * TAKT), h = this.held; this.film(this.uhr);
    let x = 1110, y = WARTET, boden = WARTET + FUSS, winkel = 0, frame = '';
    if (this.laeuft) {
      const start = this.absprung ?? WEG.von;
      if (p.phase === 'lauf') { boden = STEHT + FUSS; const u = laufWeg(p); x = WEG.von + (WEG.bis - WEG.von) * u; y = STEHT - (still ? 0 : Math.abs(Math.sin(this.uhr * 14)) * 9); frame = 'held_lauf' + bild % 2; }
      else if (p.phase === 'flug') { const u = p.t / flugDauer(p), schoen = p.gedrueckt !== null && p.noten[1] >= 5; x = start + (MATTE - start) * u; boden = STEHT + FUSS - 34 * u; y = STEHT + (LIEGT - STEHT) * u - 4 * 235 * u * (1 - u); frame = schoen ? 'held_flug' : 'held_fall'; winkel = schoen ? 6 + u * 40 : -20 + u * 40 + (still ? 0 : (bild % 2) * 8 - 4); }
      else { x = MATTE; y = LIEGT; boden = STEHT + FUSS - 34; frame = p.schreit ? 'held_schreit' : 'held_liegt'; if (p.schreit && !still) { x += (bild % 2) * 6 - 3; winkel = (bild % 2) * 4 - 2; } }
      h.setFrame(frame);
    } else if (this.ausgang === 'held' && !still) y -= Math.abs(Math.sin(this.uhr * 7)) * 40;
    h.setPosition(x, y).setAngle(winkel); this.schatten.setPosition(x, boden).setScale(p.phase === 'flug' && this.laeuft ? 0.6 : 1, 1);
    this.sterne.setVisible(this.laeuft && p.phase === 'wertung' && !still).setFlipX(bild % 2 === 1).setPosition(MATTE - 76, LIEGT - 84);
    if (S.kurve > 1) this.zeichneRegen(still ? 0 : this.uhr);
    // Grünes Feld am Boden, nur im Anlauf
    this.feld.clear(); if (this.laeuft && p.phase === 'lauf') { const v = (WEG.bis - WEG.von) / laufDauer(p) * S.kurve * S.ziel ** (1 - 1 / S.kurve), m = WEG.von + (WEG.bis - WEG.von) * S.ziel, b = v * 0.15; this.feld.fillStyle(FF.petrol, 0.85).fillEllipse(m, 664, b * 2, 30).lineStyle(4, FF.tinte, 1).strokeEllipse(m, 664, b * 2, 30).fillStyle(FF.creme, 1).fillTriangle(m - 13, 688, m + 13, 688, m, 672); }
    // Ring im Flug: der helle steht, der rote zieht sich zusammen
    this.ring.clear(); if (this.laeuft && p.phase === 'flug' && p.gedrueckt === null) { const rest = flugDauer(p) * plan(p).pose - p.t, r = Math.max(24, RING * (1 + rest / 0.62)), passt = Math.abs(rest) < 0.12; this.ring.lineStyle(15, FF.tinte, 1).strokeCircle(x, y, RING).lineStyle(9, passt ? FF.mint : FF.creme, 1).strokeCircle(x, y, RING).lineStyle(12, FF.tinte, 1).strokeCircle(x, y, r).lineStyle(6, FF.rot, 1).strokeCircle(x, y, r); }
    const wartet = this.laeuft && p.phase === 'schrei' && p.gedrueckt === null; this.jetzt.setVisible(wartet).setPosition(MATTE + 10, LIEGT - 160).setScale(still ? 1 : 1 + 0.1 * Math.abs(Math.sin(this.uhr * 9)));
    // Lautstärke beim Schrei
    const g = this.lautstaerke.clear(); if (this.laeuft && p.phase === 'schrei') { const b = 470, bx = TAFEL.x - b / 2, by = 214, z = plan(p).zone; g.fillStyle(FF.tinte, 1).fillRoundedRect(bx - 6, by - 6, b + 16, 66, 8).fillStyle(FF.papier, 1).fillRect(bx, by, b, 48).fillStyle(FF.petrol, 1).fillRect(bx + (z - S.breite) * b, by, S.breite * 2 * b, 48).fillStyle(FF.rot, 1).fillRect(bx + b * Math.min(0.97, S.grenze), by, b * Math.max(0.03, 1 - S.grenze), 48).fillStyle(FF.senf, 1).fillRect(bx, by + 13, p.laut * b, 22).fillStyle(FF.tinte, 1).fillRect(bx + p.laut * b - 4, by - 4, 8, 56); }
    for (const [bl, bx, by] of [[this.blase, h.x, this.laeuft && p.phase !== 'lauf' ? h.y - 150 : this.laeuft ? 372 : 408], [this.blaseJ, 1036, 126]]) { if (this.uhr > bl.bis) bl.c.setVisible(false); bl.c.setPosition(Math.max((bl === this.blase && this.laeuft && p.phase !== 'lauf' ? 560 : 34) + bl.b / 2, Math.min(bx, 1246 - bl.b / 2)), Math.max(60, by)); }
    const nr = Math.min(p.nr + 1, S.spruenge), g2 = anteil(p); this.anzeige.links.setze(p.zeugnis.length / S.spruenge, FF.petrol, `${nr} von ${S.spruenge}`); this.anzeige.rechts.setze(g2, g2 >= S.stufen.held ? FF.petrol : g2 >= S.stufen.glimpflich ? FF.senf : FF.rot, p.zeugnis.length ? Math.round(g2 * 100) + ' %' : '–'); this.anzeige.zeit(String(this.elfer));
  }
}
