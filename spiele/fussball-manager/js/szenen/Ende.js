import { text, knopf, tafel, ton, wappen } from '../ui.js';
import { ABSCHLUSS } from '../daten/inhalte.js';
import { tabelleSortiert, vereinsDaten, platz, naechsteSaison, euro } from '../kern/liga.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

// Saisonabschluss: Tabelle, Vorstandsurteil, Prämie, weiter in die nächste Saison.
export class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ stand, nr }) {
    this.stand = stand; this.nr = nr;
    const { width: b, height: h } = this.scale, p = platz(stand), a = stand.abschluss ?? { platz: p, praemie: 0, ziel: stand.ziel };
    this.add.image(b / 2, h / 2, 'spielfeld');
    tafel(this, 190, 16, 900, h - 32);
    text(this, b / 2, 58, p === 1 ? 'Meister!' : `Platz ${p}`, 64, p === 1 ? '#f2c230' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    text(this, b / 2, 104, ABSCHLUSS[p - 1], 26, '#e1f0e1', { align: 'center', wordWrap: { width: 840 } }).setOrigin(0.5, 0);
    text(this, b / 2, 172, `Ziel war Platz ${a.ziel}${p <= a.ziel ? ' – geschafft!' : ' – verfehlt.'} · Prämie: ${euro(a.praemie)}`, 26, p <= a.ziel ? '#7fd37f' : '#f2c230').setOrigin(0.5, 0);
    text(this, 270, 222, 'Pl  Verein', 24, '#9fb8a6'); text(this, 760, 222, 'S-U-N   Tore   Pkt', 24, '#9fb8a6');
    tabelleSortiert(stand).forEach((z, i) => {
      const f = z.id === stand.eigen ? '#f2c230' : '#ffffff', y = 256 + i * 40;
      text(this, 270, y, `${i + 1}.`, 26, f); wappen(this, 330, y + 15, vereinsDaten(z.id), 30);
      text(this, 356, y, vereinsDaten(z.id).name, 26, f);
      text(this, 760, y, `${z.s}-${z.u}-${z.n}   ${z.tf}:${z.tg}`, 26, f);
      text(this, 1010, y, String(z.pkt), 26, f).setOrigin(1, 0);
    });
    if (p === 1) { ton(this, 'meister', 0.9); this.cameras.main.flash(300, 242, 194, 48); }
    knopf(this, b / 2, 646, 420, 76, `Weiter in die Saison ${stand.saison + 1}`, () => {
      naechsteSaison(this.stand); speichern(this.stand, this.nr);
      this.scene.start('Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' });
    }, { groesse: 28 });
    meldeBereit(this);
  }
  zustand() { return { szene: 'Ende', platz: platz(this.stand), saison: this.stand.saison }; }
}
