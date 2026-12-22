import { BREITE, HOEHE } from '../daten.js';
import { F } from '../ui/thema.js';
import { TONLISTE, istStumm } from '../ui/klang.js';
import { erzeugeHintergrund, hintergrund, hd } from '../ui.js';

export class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  preload() {
    hd(this);
    const b = BREITE, h = HOEHE;
    erzeugeHintergrund(this); hintergrund(this);
    const breite = b * 0.4;
    this.add.rectangle(b / 2, h / 2, breite, 12, 0xffffff, 0.1).setRounded(6);
    const balken = this.add.rectangle(b / 2 - breite / 2, h / 2, 12, 12, F.akzent).setOrigin(0, 0.5).setRounded(6);
    this.load.on(Phaser.Loader.Events.PROGRESS, p => { balken.width = Math.max(12, breite * p); balken.setRounded(6); });
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, f => console.error('Datei fehlt: ' + f.src));
    this.load.image('spielfeld', 'assets/bilder/spielfeld.jpg');
    this.load.image('ball', 'assets/bilder/ball.png');
    for (const st of ['kreis', 'profi', 'bundes']) for (const g of ['gut', 'mittel', 'schlecht']) {
      this.load.image(`kabine_${st}_${g}`, `assets/bilder/kabine/${st}_${g}.jpg`);
    }
    for (const t of TONLISTE) {
      this.load.audio(t, [`assets/ton/${t}.ogg`, `assets/ton/${t}.mp3`]);
    }
  }
  create() {
    if (!this.textures.exists('ball')) { // Platzhalter, falls das Bild fehlt
      const g = this.add.graphics().fillStyle(0xffffff).fillCircle(32, 32, 30);
      g.generateTexture('ball', 64, 64); g.destroy();
    }
    this.sound.mute = istStumm();
    this.scene.start('Titel');
  }
}
