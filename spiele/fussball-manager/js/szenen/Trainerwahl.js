import { text, fett, zahl, knopf, hauptknopf, tafel, passend, ton, hd, hintergrund, T, F, K } from '../ui.js';
import { BREITE } from '../daten.js';
import { TRAINERTYPEN, NAME_MAX } from '../daten/trainer.js';
import { neuesSpiel } from '../kern/liga.js';
import { trainerTyp, setzeTrainer, saubererName } from '../kern/trainer.js';
import { speichern } from '../kern/speicher.js';
import { zielSzene } from '../ui/fest.js';
import { trainerBild } from '../ui/trainerbild.js';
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
    text(this, BREITE - 24, 48, stand ? 'Neu für deinen Spielstand: Such dir einen Trainer aus.' : 'Jeder kann etwas besonders gut und etwas nicht so gut.', 24, T.text2).setOrigin(1, 0.5);
    this.raster = this.add.container(0, 0); this.steckbrief = this.add.container(0, 0);
    tafel(this, DX, GY, DB, 2 * KH + LUFT); this.children.bringToTop(this.steckbrief);
    text(this, DX + 20, GY + 440, 'Dein Name', 24, T.text2).setOrigin(0, 0.5);
    this.feld = textfeld(this, DX + 20, GY + 462, DB - 40, 52, { name: 'Dein Name', max: NAME_MAX, sauber: saubererName, beiEingabe: () => { this.eigenerName = true; } });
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
      const flaeche = this.add.rectangle(kx, ky, KB, KH, an ? F.flaecheHoch : F.karte).setOrigin(0).setRounded(10).setInteractive({ useHandCursor: true });
      if (an) flaeche.setStrokeStyle(3, F.akzent, 1);
      flaeche.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(this, 'klick', 0.5); this.waehle(q.id); });
      r.add([flaeche, ...trainerBild(this, q.id, kx + 8, ky + 8, KB - 16, 214), passend(zahl(this, kx + KB / 2, ky + 248, q.art.replace(/^(Der|Die) /, ''), 28, an ? T.text : T.text2).setOrigin(0.5), KB - 12)]);
    });
    d.add(trainerBild(this, id, x, GY + 20, 132, 176));
    d.add([fett(this, x + 148, GY + 14, t.art, 36, T.text, { wordWrap: { width: b - 148 } })]);
    d.add(text(this, x + 148, GY + 20 + d.list.at(-1).height, t.text, 24, T.text2, { wordWrap: { width: b - 148 } }));
    const punkt = (y, kopf, satz, farbe) => d.add([fett(this, x, y, kopf, 24, farbe).setOrigin(0, 0.5), text(this, x, y + 16, satz, 28, T.text, { wordWrap: { width: b } })]);
    punkt(GY + 222, 'Stärke', t.plus, T.gut); punkt(GY + 326, 'Schwäche', t.minus, T.schlecht);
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
