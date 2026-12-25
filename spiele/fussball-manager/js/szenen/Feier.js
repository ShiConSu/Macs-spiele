import { BREITE, HOEHE } from '../daten.js';
import { text, fett, zahl, knopf, hauptknopf, tafel, passend, hd, ton, stummKnopf, wappen, T, F, K } from '../ui.js';
import { Stadion } from '../ui/klang.js';
import { feierszene, festbild, festfarben, konfetti, pokalHeben, wimpelkette } from '../ui/fest.js';
import { feiern, feierInhalt, feierWaehlen, feierWerte, helden } from '../kern/feiern.js';
import { wirkungText } from '../kern/medien.js';
import { trainerBueste } from '../ui/trainerbild.js';
import { stufeVon, vereinsDaten } from '../kern/liga.js';
import { pokalName } from '../kern/pokal.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

// Die Feier nach Titel, Aufstieg oder Pokalsieg: erst den Pokal heben (wenn es einen gibt), dann entscheiden, wie gefeiert wird.
export class Feier extends Phaser.Scene {
  constructor() { super('Feier'); }
  create({ stand, nr }) {
    hd(this);
    this.stand = stand; this.nr = nr; this.art = feiern(stand).offen; this.ziel = this.art === 'pokal' ? 'Buero' : 'Ende';
    this.stufe = stufeVon(stand); this.inhalt = feierInhalt(stand); this.schritt = ''; this.wahl = -1;
    this.stadion = new Stadion(this, this.stufe, true);
    festbild(this, 'kantersieg', this.stufe, { zoom: true });
    this.schleier = this.add.rectangle(0, 0, BREITE, HOEHE, F.nacht, 0.6).setOrigin(0);
    this.seite = this.add.container(0, 0);
    this.rein = o => { this.seite.add(o); return o; };
    if (this.inhalt.pokal) this.zeigePokal(); else this.zeigeFest();
    this.cameras.main.fadeIn(350, 7, 12, 21);
    meldeBereit(this);
  }
  leere() { this.heben?.stopp(); this.heben = null; this.seite.removeAll(true); }

  zeigePokal() {
    this.schritt = 'pokal'; const w = feierWerte(this.stand), pokal = this.art === 'pokal';
    this.heben = pokalHeben(this, { stand: this.stand, bild: pokal ? 'pokal' : 'meisterpokal', titel: pokal ? 'Pokalsieger!' : 'Meister!', unter: pokal ? `${w.verein} gewinnt den Pokal: ${pokalName(this.stand)}` : `${w.verein} gewinnt die ${w.alt}`, rein: this.rein, fertig: () => this.schritt === 'pokal' && this.zeigeFest() });
    const weiter = this.rein(knopf(this, 110, 676, 172, 44, 'Überspringen', () => this.zeigeFest(), { farbe: K.flaeche })); weiter.zweck = 'ueberspringen';
  }

  // Links das Bild der Feier und die Gesichter der Saison, rechts die Entscheidung
  zeigeFest() {
    this.leere(); this.schritt = 'fest';
    const s = this.stand, i = this.inhalt, h = helden(s), farben = festfarben(s), rein = this.rein, x = 24, b = 736;
    ton(this, 'gesang_1', 0.35); this.stadion.auf(0.45);
    rein(tafel(this, x, 24, b, HOEHE - 48)); rein(feierszene(this, this.art, this.stufe, { x: x + b / 2, y: 24 + 199, b: b - 24, h: 374 })); rein(wimpelkette(this, x + 12, 34, b - 24, farben));
    rein(wappen(this, x + 60, 466, vereinsDaten(s.eigen), 72)); rein(zahl(this, x + 112, 450, i.titel, 36).setOrigin(0, 0.5));
    rein(passend(text(this, x + 112, 482, this.art === 'aufstieg' || feiern(s).auf ? `Aufstieg in die ${feierWerte(s).liga}` : feierWerte(s).verein, 28, T.gelb).setOrigin(0, 0.5), b - 310));
    if (s.trainer) { trainerBueste(this, s.trainer.typ, x + b - 104, 512, 150, Infinity, 'jubel').forEach(rein); rein(this.add.rectangle(x + 12, 512, b - 24, 2, 0xffffff, 0.16).setOrigin(0, 0.5)); } // steht unter dem Bild, damit niemand auf dem Wagen verdeckt wird
    const eigen = h.eigen.slice(0, 3).join(', '), zeilen = [['Bester Torschütze', h.torschuetze ? `${h.torschuetze.name}, ${h.torschuetze.tore} Tore` : 'alle ein bisschen'], ['Kapitän', h.kapitaen], ['Das entscheidende Tor', feiern(s).tor], ['Aus der eigenen Jugend', eigen]].filter(([, w]) => w);
    zeilen.forEach(([n, w], k) => { const y = 536 + k * 38; rein(text(this, x + 24, y, n, 28, T.text2).setOrigin(0, 0.5)); rein(passend(fett(this, x + b - 24, y, w, 28).setOrigin(1, 0.5), 430)); });
    this.rechts = rein(this.add.container(0, 0)); this.zeigeWahl();
    konfetti(this, farben, { dauer: 6000 }).forEach(rein); this.seite.bringToTop(this.rechts); // Konfetti nicht über dem Text
  }
  zeigeWahl() {
    const c = this.rechts, x = 776, b = 480, i = this.inhalt; c.removeAll(true);
    c.add([tafel(this, x, 24, b, HOEHE - 48), fett(this, x + 24, 58, this.wahl < 0 ? 'Wie wird gefeiert?' : i.wahl[this.wahl].name, 36).setOrigin(0, 0.5), stummKnopf(this, x + b - 44, 58)]);
    if (this.wahl >= 0) {
      const folge = text(this, x + 24, 104, i.wahl[this.wahl].folge, 28, T.text, { wordWrap: { width: b - 48 }, lineSpacing: 5 }), y = 128 + folge.height;
      c.add([folge, fett(this, x + 24, y, wirkungText(this.stand, i.wahl[this.wahl].wirkung), 28, T.gut, { wordWrap: { width: b - 48 } }), text(this, x + 24, y + 48, 'Das Foto hängt jetzt in der Liga unter „Fotos“.', 28, T.text2, { wordWrap: { width: b - 48 } })]);
      c.add(hauptknopf(this, x + b / 2, HOEHE - 72, b - 48, 56, this.ziel === 'Ende' ? 'Zum Saisonabschluss' : 'Zurück ins Büro', () => this.weiter()));
      return;
    }
    c.add(text(this, x + 24, 96, i.text, 28, T.text2, { wordWrap: { width: b - 48 }, lineSpacing: 5 }));
    this.knoepfe = i.wahl.map((w, k) => {
      const y = 296 + k * 134, kn = knopf(this, x + b / 2, y + 30, b - 48, 52, w.name, () => this.waehle(k), { farbe: k ? K.flaeche : K.haupt });
      c.add([kn, passend(text(this, x + b / 2, y + 76, wirkungText(this.stand, w.wirkung), 28, T.text2).setOrigin(0.5), b - 40)]);
      return kn;
    });
  }
  waehle(k) {
    if (this.wahl >= 0 || !feierWaehlen(this.stand, k)) return;
    this.wahl = k; speichern(this.stand, this.nr);
    this.stadion.menge('jubel', 0.7, 0); konfetti(this, festfarben(this.stand), { stoss: 120, x: 392 }).forEach(this.rein); this.seite.bringToTop(this.rechts);
    this.zeigeWahl();
  }
  weiter() { this.scene.start(this.ziel, { stand: this.stand, nr: this.nr, bereich: 'Post' }); }

  zustand() { return { szene: 'Feier', art: this.art, schritt: this.schritt, wahl: this.wahl }; }
}
