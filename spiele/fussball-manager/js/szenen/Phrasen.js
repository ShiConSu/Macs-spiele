// Mini-Game „Das Phrasenschwein“: Pressekonferenz, neun Reporterfragen, Abwehr mit leeren Fußballphrasen. Karten antippen oder Tasten 1 bis 4.
// Hauptfigur ist das Phrasenschwein mit Glasbauch, für jede Phrase fällt eine Münze hinein. Regeln in kern/phrasen.js, Texte in daten/phrasen.js,
// gemalte Bilder phrasen_* (Bogen und ein Presseraum je Ort). Start wie Brand aus szenen/krisenpost.js.
import { fett, ton } from '../ui.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, filmtitel, papier, sprechblase, altfilm, startkarte, abspann, filmfenster, filmanzeige } from '../ui/lehrfilm.js';
import { PHRASE, neueRunde, schritt, waehle, aufgabe, geduld, gesagt, fuellung, ergebnis, bilanz, schlagzeile } from '../kern/phrasen.js';

export const PHRASEN_TOENE = ['phrasen_muenze', 'phrasen_oink', 'phrasen_kamera'];
const SCHWEIN = { x: 112, y: 512, start: 1010 }, LEUTE = [[665, 312], [890, 306], [1125, 304]], KLEIN = 1 / 1.5, // Schwein: Mitte des Bauchfensters, Leute: Fußpunkt (hinter dem Zettel)
  HALTUNG = { normal: 'ruhig', froh: 'froh', panik: 'panik', stumm: 'stumm', jubel: 'jubel', scham: 'scham' }, STAPEL = [[36, 3], [22, 4], [8, 4], [-6, 4], [-20, 3]].flatMap(([y, n]) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 20, y])),
  ZETTEL = { x: 790, y: 348, b: 900, h: 132 }, KARTE = { x: [562, 1018], y: [488, 588], b: 436, h: 84 };
const TITEL = { held: 'Nichts verraten!', glimpflich: 'Fast nichts verraten', abgebrannt: 'Um Kopf und Kragen!' };
const GAEHN = ['Ah ja …', 'Schreib ich hin.', 'Hm. Danke.', 'Gähn!', 'Wie immer.'], FREUDE = ['Das ist die Schlagzeile!', 'Bitte noch mal!', 'Hast du das?!', 'Titelseite!'];

let zuletzt = []; // Phrasen der letzten Runden, damit sich in einer Sitzung möglichst nichts wiederholt
export class Phrasen extends Phaser.Scene {
  constructor() { super('Phrasen'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'phrasen', PHRASEN_TOENE); }
  teil(name, x, y) { return this.add.image(x, y, this.bogen, name).setScale(KLEIN); }

  create() {
    if (this.ladefehler) { this.daten.zurueck(); return; }
    filmfenster(this);
    this.p = neueRunde(this.daten.seed ?? 1, zuletzt); zuletzt = [...zuletzt, ...this.p.plan.map(a => a.id)].slice(-45); this.uhr = 0; this.laeuft = false; this.karten = []; this.laune = 'normal'; this.schweinStand = ''; this.muenzen = 0; this.karte = null; this.stand = 0; this.schweinY = SCHWEIN.y;
    this.welt = this.add.container(0, 0); this.welt.add(this.add.image(640, 360, `phrasen_${this.ort}_hintergrund`).setDisplaySize(1280, 720));
    this.leute = LEUTE.map(([x, y], i) => { const g = this.teil(`reporter${i}_wartet`, x, y).setOrigin(0.5, 1); this.welt.add(g); return g; });
    this.figur = this.teil('schwein_ruhig', 0, 0).setOrigin(190 / 670, 335 / 610);
    this.schatz = STAPEL.map(([x, y], i) => this.teil('muenze', x, y).setScale(0.26).setAngle(i * 67).setVisible(false)); // Münzen im Bauchfenster
    this.schwein = this.add.container(SCHWEIN.start, SCHWEIN.y, [this.figur, ...this.schatz]); this.welt.add(this.schwein);
    this.zettel = this.add.container(ZETTEL.x, ZETTEL.y).setVisible(false); this.satz = filmtitel(this, 0, -8, '', 40).setOrigin(0.5).setAlign('center').setWordWrapWidth(1040); this.uhrbalken = this.add.graphics();
    this.zettel.add([papier(this, 0, 0, ZETTEL.b, ZETTEL.h, { schief: 5 }), this.satz, this.uhrbalken]); this.welt.add(this.zettel);
    const zt = filmtitel(this, 0, -1, 'Berühmtes Zitat: Was wurde gesagt?', 26).setOrigin(0.5); this.zitatschild = this.add.container(-ZETTEL.b / 2 + zt.width / 2 + 6, -ZETTEL.h / 2 - 8, [papier(this, 0, 0, zt.width + 36, 44, { schief: 3, farbe: FF.senf }), zt]).setAngle(-1.5).setVisible(false); this.zettel.add(this.zitatschild);
    this.welt.add(this.teil('mikrofone', ZETTEL.x, 754).setOrigin(0.5, 1));
    this.lage = this.add.container(0, 0); this.welt.add(this.lage); // Antwortkarten
    this.blase = sprechblase(this); this.blaseS = sprechblase(this); this.welt.add([this.blase.c, this.blaseS.c]);
    this.anzeige = filmanzeige(this, 'Frage', 'Am Stück', 'Schwein');
    this.film = altfilm(this, this.welt, 0.55);
    this.input.keyboard?.on('keydown', e => { if (!e.repeat && /^[1-4]$/.test(e.key)) this.tippe(+e.key - 1); });
    this.start = startkarte(this, { titel: 'Das Phrasenschwein!', knopf: 'Vors Mikrofon!', los: () => this.los(), regeln: [
      ['Die Phrase richtig beenden', 'Karte antippen oder Taste 1 bis 4.'], ['Zitate und Satzteile', 'Beim Zitat stimmt oft das unsinnigste Ende.'], ['Bloß kein Versprecher!', 'Der steht morgen in der Zeitung.']] });
    this.zeichne();
  }
  los() { this.start.destroy(); this.schwein.x = SCHWEIN.x; this.laeuft = true; this.neueFrage(); }
  tippe(i) { if (this.laeuft) waehle(this.p, i); }

  neueFrage() {
    const a = aufgabe(this.p); this.laune = 'normal'; this.zettel.setVisible(true); this.lage.removeAll(true);
    this.leute.forEach((g, i) => g.setFrame(`reporter${i}_${i === a.reporter ? 'fragt' : 'wartet'}`)); this.blase.zeige(a.frage, 1e9); this.blaseS.bis = 0;
    this.zitatschild.setVisible(!!a.zitat);
    this.karten = a.karten.map((wort, i) => {
      const drei = a.karten.length === 3, x = drei && i === 2 ? ZETTEL.x : KARTE.x[i % 2], y = KARTE.y[i >> 1], c = this.add.container(x, y);
      c.wort = wort; c.nr = i; c.male = farbe => { c.papier?.destroy(); c.papier = papier(this, 0, 0, KARTE.b, KARTE.h, { schief: 4, farbe }); c.addAt(c.papier, 0); };
      c.male(FF.creme); const t = filmtitel(this, 18, 0, wort, 34).setOrigin(0.5); if (t.width > KARTE.b - 92) t.setScale((KARTE.b - 92) / t.width);
      c.add([this.add.circle(-KARTE.b / 2 + 36, 0, 19, FF.petrol).setStrokeStyle(3, FF.tinte), fett(this, -KARTE.b / 2 + 36, 0, String(i + 1), 28, FT.creme).setOrigin(0.5), t]); c.text_ = t;
      c.setSize(KARTE.b, KARTE.h).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.tippe(i)).on('pointerover', () => c.setAngle(-1)).on('pointerout', () => c.setAngle(0));
      if (!ruhig()) { c.setScale(0.8); this.tweens.add({ targets: c, scale: 1, duration: 140, delay: i * 40, ease: 'Back.Out' }); }
      this.lage.add(c); return c;
    });
    ton(this, 'phrasen_kamera', 0.4); this.schreibe();
  }
  schreibe() {
    const a = aufgabe(this.p), rest = a.art === 'kette' ? a.teile.length - this.p.gelegt.length : 0;
    this.satz.setText(a.art === 'kette' && this.p.phase === 'frage' ? [...this.p.gelegt, ...Array(rest).fill('____')].join(' ') : gesagt(this.p).replace(' …', '\u00a0…'));
    if (a.art === 'kette' && this.p.phase === 'wertung' && this.p.zeugnis[this.p.zeugnis.length - 1].urteil !== 'phrase') this.satz.setText('Richtig: ' + a.teile.join(' ')); // nach einem Fehler steht die Lösung da
    this.satz.setY(this.p.phase === 'wertung' ? 6 : -8); this.satz.setScale(Math.min(1, (ZETTEL.b - 60) / this.satz.width, (ZETTEL.h - 26) / this.satz.height));
  }
  muenze() { // eine Münze fliegt vom Zettel in den Schlitz
    const m = this.teil('muenze', ZETTEL.x - 200, ZETTEL.y), ziel = { x: SCHWEIN.x + 25, y: SCHWEIN.y - 104 }, von = { x: m.x, y: m.y }, da = () => { m.destroy(); this.muenzen = fuellung(this.p); ton(this, 'phrasen_muenze', 0.6, { rate: Math.min(1.5, 1 + this.p.serie * 0.05) }); };
    this.welt.add(m); if (ruhig()) return da();
    this.tweens.addCounter({ from: 0, to: 1, duration: 420, onUpdate: w => { const u = w.getValue(); m.setPosition(von.x + (ziel.x - von.x) * u, von.y + (ziel.y - von.y) * u - 520 * u * (1 - u)).setScale(KLEIN * (1 - u * 0.4) * Math.abs(Math.cos(u * 14)), KLEIN * (1 - u * 0.4)); }, onComplete: da });
  }
  schild(wort, farbe, hell = false) { // kurzes Urteil am Zettel
    const rechts = aufgabe(this.p).reporter !== 2; if (!rechts) this.zitatschild.setVisible(false); // nie vor dem Gesicht, das gerade antwortet
    const t = filmtitel(this, 0, -2, wort, 38, hell ? FT.creme : FT.tinte).setOrigin(0.5), c = this.add.container(rechts ? ZETTEL.x + 310 : ZETTEL.x + 90, ZETTEL.y - 106, [papier(this, 0, 0, t.width + 44, 62, { schief: 5, farbe }), t]).setAngle(4); this.lage.add(c);
    if (!ruhig()) { c.setScale(0.3); this.tweens.add({ targets: c, scale: 1, duration: 130, ease: 'Back.Out' }); }
  }

  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt;
    if (this.laeuft) { schritt(this.p, dt); for (const m of this.p.meldungen.splice(0)) this.melde(m); if (this.p.fertig) this.ende(); }
    this.zeichne();
  }
  melde({ art, karte, urteil, punkte }) {
    const n = this.p.nr, a = aufgabe(this.p);
    if (art === 'teil') { this.karten[karte].disableInteractive().setVisible(false); ton(this, 'klick', 0.5); this.schreibe(); }
    if (art === 'neu') this.neueFrage();
    if (art === 'urteil') {
      this.schreibe(); this.karten.forEach(c => c.disableInteractive()); const gut = urteil === 'phrase', richtig = a.art === 'kette' ? null : a.ende;
      this.karten.forEach(c => { if (c.nr === karte) { c.setVisible(true); c.male(gut ? FF.mint : FF.rot); if (!gut) c.text_.setColor(FT.creme); } else if (!gut && c.wort === richtig) c.male(FF.mint); else c.setVisible(false); }); // nach einem Fehler sieht man die richtige Karte
      this.leute[a.reporter].setFrame(`reporter${a.reporter}_${gut ? 'gaehnt' : 'froh'}`); this.blase.zeige((gut ? GAEHN : FREUDE)[n % (gut ? GAEHN : FREUDE).length], 1e9); this.laune = gut ? (this.p.serie > 2 ? 'jubel' : 'froh') : urteil === 'stumm' ? 'stumm' : 'panik';
      if (gut) { this.muenze(); this.schild(punkte === 10 ? (this.p.serie > 2 ? `${this.p.serie}× am Stück!` : 'Blitzsauber!') : 'Sitzt!', punkte === 10 ? FF.mint : FF.senf); }
      else {
        ton(this, 'phrasen_oink', 0.7); ton(this, 'fehler', 0.3); this.schild(urteil === 'stumm' ? 'Zu langsam!' : 'Versprochen!', FF.rot, true); this.blaseS.zeige(urteil === 'stumm' ? 'Äh …' : 'Oh nein!', this.uhr + 1.8);
        if (urteil === 'stumm' || a.art === 'kette') this.blase.zeige(urteil === 'stumm' ? 'Hallo? Ist das an?' : 'Das ergibt keinen Sinn!', 1e9);
        if (!ruhig()) { const [x, y] = LEUTE[a.reporter], blitz = this.teil('blitz', x - 40, y - 90); this.welt.addAt(blitz, this.welt.getIndex(this.zettel)); this.tweens.add({ targets: blitz, alpha: 0, scale: 1.1, duration: 380, onComplete: () => blitz.destroy() }); }
      }
    }
  }
  ende() {
    const art = ergebnis(this.p); this.daten.ergebnis(art, bilanz(this.p)); this.laeuft = false; this.ausgang = art; this.lage.removeAll(true); this.zettel.setVisible(false); this.blase.bis = 0; this.blaseS.bis = 0;
    this.laune = art === 'held' ? 'jubel' : art === 'abgebrannt' ? 'scham' : 'normal'; this.leute.forEach((g, i) => g.setFrame(`reporter${i}_${art === 'held' ? 'gaehnt' : 'froh'}`));
    this.stand = 500; if (this.daten.fenster.b < 900) { this.leute.forEach(g => g.setVisible(false)); this.schwein.x = 950; this.schweinY = 400; } // hinter der Zeitung; im Postfach ist nur Platz fürs Schwein
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7);
    this.time.delayedCall(700, () => { this.karte = abspann(this, art, TITEL[art]); this.zeitung(); });
  }
  zeitung() { // die Schlagzeile von morgen
    const c = this.add.container(790, 586), t = filmtitel(this, 0, 20, schlagzeile(this.p), 36).setOrigin(0.5).setAlign('center').setWordWrapWidth(820); if (t.height > 104) t.setScale(104 / t.height);
    c.add([this.teil('zeitung', 0, 0), fett(this, 0, -62, 'GRÜNLAND-BOTE · morgen auf Seite 1', 28, FT.rot).setOrigin(0.5), this.add.rectangle(0, -42, 820, 3, FF.tinte), t]); this.welt.add(c);
    ton(this, 'papier', 0.6); if (!ruhig()) { c.setAngle(-14).setScale(0.4); this.tweens.add({ targets: c, angle: -1.5, scale: 1, duration: 260, ease: 'Back.Out' }); }
  }
  zeichne() {
    const p = this.p, bild = Math.floor(this.uhr * TAKT); this.film(this.uhr);
    if (this.schweinStand !== this.laune) this.figur.setFrame('schwein_' + HALTUNG[this.schweinStand = this.laune]);
    const voll = Math.round(this.muenzen * STAPEL.length); this.schatz.forEach((m, i) => m.setVisible(i < voll));
    this.figur.x = this.laune === 'panik' && !ruhig() ? (bild % 2) * 4 - 2 : 0;
    this.schwein.y = this.schweinY - (['froh', 'jubel'].includes(this.laune) && !ruhig() ? Math.abs(Math.sin(this.uhr * 9)) * 14 : 0);
    const a = aufgabe(p), [lx] = LEUTE[a.reporter]; this.leute.forEach((g, i) => g.setY((this.stand || LEUTE[i][1]) - (this.laeuft && i === a.reporter && p.phase === 'frage' && !ruhig() ? 6 + 6 * Math.sin(this.uhr * 6) : 0)));
    // Geduld der Reporter als Balken unten am Zettel
    const g = this.uhrbalken.clear(); if (this.laeuft && p.phase === 'frage') { const u = Math.max(0, 1 - p.t / geduld(p)), b = ZETTEL.b - 60; g.fillStyle(FF.spur, 1).fillRect(-b / 2, 46, b, 12).fillStyle(u > 1 - PHRASE.schnell ? FF.petrol : u > 0.25 ? FF.senf : FF.rot, 1).fillRect(-b / 2, 46, b * u, 12).lineStyle(2, FF.tinte, 1).strokeRect(-b / 2, 46, b, 12); }
    for (const [bl, x, y] of [[this.blase, lx, 46], [this.blaseS, SCHWEIN.x + 100, SCHWEIN.y - 230]]) { if (this.uhr > bl.bis) bl.c.setVisible(false); bl.c.setPosition(Math.max(24 + bl.b / 2, Math.min(x, 1250 - bl.b / 2)), y); }
    this.anzeige.links.setze(p.zeugnis.length / PHRASE.fragen, FF.petrol, `${Math.min(p.nr + 1, PHRASE.fragen)} von ${PHRASE.fragen}`);
    const f = fuellung(p); this.anzeige.rechts.setze(f, f >= PHRASE.stufen.held ? FF.petrol : f >= PHRASE.stufen.glimpflich ? FF.senf : FF.rot, Math.round(f * 100) + ' %'); this.anzeige.zeit(String(p.serie));
  }
}
