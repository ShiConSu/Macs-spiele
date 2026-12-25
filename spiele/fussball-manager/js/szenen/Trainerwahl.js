import { text, fett, zahl, knopf, hauptknopf, tafel, passend, ton, hd, hintergrund, T, F, K } from '../ui.js';
import { BREITE } from '../daten.js';
import { TRAINERTYPEN, NAME_MAX } from '../daten/trainer.js';
import { neuesSpiel } from '../kern/liga.js';
import { trainerTyp, setzeTrainer, saubererName } from '../kern/trainer.js';
import { speichern } from '../kern/speicher.js';
import { zielSzene } from '../ui/fest.js';
import { trainerKarte, trainerBuehne } from '../ui/trainerbild.js';
import { textfeld } from '../ui/eingabe.js';

const GX = 24, GY = 88, KB = 150, KH = 274, LUFT = 10, DX = 840, DB = BREITE - 24 - DX; // Raster links, Steckbrief rechts

// Wer sitzt auf der Trainerbank? Kommt nach der Vereinswahl. Ältere Spielstände (stand) fragen beim Laden einmal danach.
export class Trainerwahl extends Phaser.Scene {
  constructor() { super('Trainerwahl'); }
  create({ nr, verein, stand = null }) {
    hd(this);
    this.nr = nr; this.verein = verein; this.stand = stand; this.typ = TRAINERTYPEN[0].id; this.eigenerName = false;
    hintergrund(this);
    zahl(this, GX, 44, 'Wer bist du an der Seitenlinie?', 60).setOrigin(0, 0.5);
    text(this, GX + 390, 684, stand ? 'Neu für deinen Spielstand: Such dir einen Trainer aus.' : 'Jeder kann etwas besonders gut und etwas nicht so gut.', 24, T.text2).setOrigin(0, 0.5);
    this.raster = this.add.container(0, 0); this.steckbrief = this.add.container(0, 0);
    tafel(this, DX, GY, DB, 2 * KH + LUFT); this.children.bringToTop(this.steckbrief);
    text(this, DX + 20, GY + 476, 'Dein Name', 24, T.text2).setOrigin(0, 0.5);
    this.feld = textfeld(this, DX + 20, GY + 494, DB - 40, 48, { name: 'Dein Name', max: NAME_MAX, sauber: saubererName, beiEingabe: () => { this.eigenerName = true; } });
    knopf(this, GX + 80, 684, 160, 44, 'Zurück', () => this.scene.start('Titel'), { farbe: K.flaeche });
    this.zufallKnopf = knopf(this, GX + 270, 684, 200, 44, 'Überrasch mich', () => { const andere = TRAINERTYPEN.filter(t => t.id !== this.typ); this.waehle(andere[Math.floor(Math.random() * andere.length)].id); }, { farbe: K.flaeche });
    this.losKnopf = hauptknopf(this, DX + DB / 2, 684, DB, 48, stand ? 'Weiter geht’s' : 'Karriere starten', () => this.los());
    this.waehle(this.typ);
  }

  waehle(id) {
    this.typ = id;
    const t = trainerTyp(id), r = this.raster, d = this.steckbrief, x = DX + 20, b = DB - 40;
    if (!this.eigenerName || !this.feld.value.trim()) { this.feld.value = t.name; this.eigenerName = false; }
    r.removeAll(true); d.removeAll(true);
    TRAINERTYPEN.forEach((q, i) => {
      const kx = GX + (i % 5) * (KB + LUFT), ky = GY + Math.floor(i / 5) * (KH + LUFT), an = q.id === id;
      const karte = trainerKarte(this, q.id, kx, ky, KB, KH), rahmen = this.add.rectangle(kx, ky, KB, KH, F.nacht, an ? 0 : 0.3).setOrigin(0).setRounded(10).setInteractive({ useHandCursor: true });
      if (an) rahmen.setStrokeStyle(4, F.akzent, 1);
      else { rahmen.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => rahmen.setFillStyle(F.nacht, 0)); rahmen.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => rahmen.setFillStyle(F.nacht, 0.3)); }
      rahmen.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(this, 'klick', 0.5); this.waehle(q.id); });
      r.add([...karte, rahmen, passend(zahl(this, kx + KB / 2, ky + KH - 20, q.art.replace(/^(Der|Die) /, ''), 28, an ? T.akzent : T.text).setOrigin(0.5), KB - 12)]);
    });
    d.add(trainerBuehne(this, id, DX, GY, DB, 246, 256));
    d.add([passend(zahl(this, x, GY + 280, t.art.replace(/^(Der|Die) /, ''), 60).setOrigin(0, 0.5), b), text(this, x, GY + 310, t.text, 28, T.text2, { wordWrap: { width: b } })]);
    const punkt = (y, zeichen, satz, farbe) => d.add([this.add.circle(x + 13, y, 13, farbe), fett(this, x + 13, y - 1, zeichen, 28, T.akzentText).setOrigin(0.5), text(this, x + 38, y, satz, 28, T.text, { wordWrap: { width: b - 38 } }).setOrigin(0, 0.5)]);
    punkt(GY + 384, '+', t.plus, F.gut); punkt(GY + 436, '−', t.minus, F.schlecht);
  }

  los() {
    const s = this.stand ?? neuesSpiel(undefined, this.verein, { typ: this.typ, name: this.feld.value });
    if (this.stand) setzeTrainer(s, this.typ, this.feld.value);
    speichern(s, this.nr);
    ton(this, 'titel', 0.6);
    this.scene.start(s.lauf ? 'Spiel' : zielSzene(s, 'Buero'), { stand: s, nr: this.nr });
  }
  zustand() { return { szene: 'Trainerwahl', typ: this.typ, name: this.feld.value }; }
}
