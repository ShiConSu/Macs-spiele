import { text, knopf, wappen } from '../ui.js';
import { laden, neueSaison, speichern, eigenerVerein } from '../liga.js';

export class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    const { width: b, height: h } = this.scale;
    this.add.image(b / 2, h / 2, 'spielfeld');
    this.add.rectangle(0, 0, b, h, 0x0f1a14, 0.55).setOrigin(0);
    wappen(this, b / 2, h * 0.2, eigenerVerein(), 110);
    text(this, b / 2, h * 0.38, 'Tabellenführer', 84, '#ffffff', { fontStyle: 'bold', stroke: '#0f1a14', strokeThickness: 8 }).setOrigin(0.5);
    text(this, b / 2, h * 0.49, 'Kreisliga Grünland · Deine erste Saison', 30, '#e1f0e1').setOrigin(0.5);
    const stand = laden();
    const neu = () => { const s = neueSaison(); speichern(s); this.scene.start('Buero', { stand: s }); };
    const vorbei = stand && stand.spieltag >= stand.plan.length;
    const weiter = () => this.scene.start(vorbei ? 'Ende' : 'Buero', { stand });
    const haupt = stand ? weiter : neu;
    knopf(this, b / 2, h * 0.65, 420, 84, !stand ? 'Neue Saison' : vorbei ? 'Saisonabschluss ansehen' : `Weiter (Spieltag ${stand.spieltag + 1} von 7)`, haupt, { groesse: 32 });
    if (stand) knopf(this, b / 2, h * 0.8, 320, 64, 'Neue Saison', neu, { farbe: 0x24352b, groesse: 26 });
    this.input.keyboard?.once('keydown-SPACE', haupt);
    this.input.keyboard?.once('keydown-ENTER', haupt);
  }
}
