export class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  preload() {
    const { width: b, height: h } = this.scale;
    const rahmen = this.add.rectangle(b / 2, h / 2, b * 0.5, 16).setStrokeStyle(2, 0xffffff);
    const balken = this.add.rectangle(rahmen.x - rahmen.width / 2 + 2, h / 2, 1, 12, 0xffffff).setOrigin(0, 0.5);
    this.load.on(Phaser.Loader.Events.PROGRESS, p => { balken.width = Math.max(1, (rahmen.width - 4) * p); });
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, f => console.error('Datei fehlt: ' + f.src));
    this.load.image('spielfeld', 'assets/bilder/spielfeld.jpg');
    this.load.image('ball', 'assets/bilder/ball.png');
    for (const t of ['anpfiff', 'abpfiff', 'jubel', 'gegentor', 'klick', 'meister']) {
      this.load.audio(t, [`assets/ton/${t}.ogg`, `assets/ton/${t}.mp3`]);
    }
  }
  create() {
    if (!this.textures.exists('ball')) { // Platzhalter, falls das Bild fehlt
      const g = this.add.graphics().fillStyle(0xffffff).fillCircle(32, 32, 30);
      g.generateTexture('ball', 64, 64); g.destroy();
    }
    this.scene.start('Titel');
  }
}
