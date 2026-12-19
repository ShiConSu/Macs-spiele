import { text, knopf, tafel, ton } from '../ui.js';
import { ABSCHLUSS } from '../daten/inhalte.js';
import { tabelleSortiert, verein, eigenerVerein, platz, loeschen, neueSaison, speichern } from '../liga.js';
import { meldeBereit } from '../test.js';

export class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ stand }) {
    this.stand = stand;
    const { width: b, height: h } = this.scale, p = platz(stand), eigen = eigenerVerein().id;
    this.add.image(b / 2, h / 2, 'spielfeld');
    tafel(this, 190, 24, 900, h - 48);
    text(this, b / 2, 70, p === 1 ? 'Meister!' : `Platz ${p}`, 72, p === 1 ? '#f2c230' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    text(this, b / 2, 140, ABSCHLUSS[p - 1], 28, '#e1f0e1', { align: 'center', wordWrap: { width: 820 } }).setOrigin(0.5, 0);
    text(this, 300, 214, 'Pl  Verein', 24, '#9fb8a6'); text(this, 760, 214, 'S-U-N   Tore   Pkt', 24, '#9fb8a6');
    tabelleSortiert(stand).forEach((z, i) => {
      const f = z.id === eigen ? '#f2c230' : '#ffffff', y = 248 + i * 34;
      text(this, 300, y, `${i + 1}.  ${verein(z.id).name}`, 26, f);
      text(this, 760, y, `${z.s}-${z.u}-${z.n}   ${z.tf}:${z.tg}`, 26, f);
      text(this, 980, y, String(z.pkt), 26, f).setOrigin(1, 0);
    });
    if (p === 1) { ton(this, 'meister', 0.9); this.cameras.main.flash(300, 242, 194, 48); }
    loeschen();
    knopf(this, b / 2, 640, 360, 80, 'Neue Saison', () => { const s = neueSaison(); speichern(s); this.scene.start('Buero', { stand: s }); }, { groesse: 30 });
    meldeBereit(this);
  }
  zustand() { return { szene: 'Ende', platz: platz(this.stand) }; }
}
