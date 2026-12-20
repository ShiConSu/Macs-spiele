import { text, knopf, tafel, ton, wappen } from '../ui.js';
import { ABSCHLUSS, LIGEN, AUFSTEIGER } from '../daten/inhalte.js';
import { tabelleSortiert, vereinsDaten, platz, naechsteSaison, euro, stufeVon } from '../kern/liga.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

// Saisonabschluss: Tabelle oder Rückblick (Torjäger, eigene Besten, Finanzen, Chronik), dann weiter in die nächste Saison.
export class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ stand, nr }) {
    this.stand = stand; this.nr = nr; this.ansicht = 'tabelle';
    const { width: b, height: h } = this.scale, p = platz(stand), a = stand.abschluss ?? { platz: p, praemie: 0, ziel: stand.ziel };
    this.add.image(b / 2, h / 2, 'spielfeld');
    tafel(this, 190, 16, 900, h - 32);
    const bew = a.bewegung === 'auf' ? ' · Aufstieg!' : a.bewegung === 'ab' ? ' · Abstieg' : '';
    text(this, b / 2, 58, (p === 1 ? 'Meister!' : `Platz ${p}`) + bew, 64, a.bewegung === 'ab' ? '#ff8a80' : p === 1 || a.bewegung === 'auf' ? '#f2c230' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    text(this, b / 2, 104, ABSCHLUSS[p - 1], 26, '#e1f0e1', { align: 'center', wordWrap: { width: 840 } }).setOrigin(0.5, 0);
    text(this, b / 2, 172, `Ziel war Platz ${a.ziel}${p <= a.ziel ? ' – geschafft!' : ' – verfehlt.'} · Prämie: ${euro(a.praemie)}`, 26, p <= a.ziel ? '#7fd37f' : '#f2c230').setOrigin(0.5, 0);
    this.seite = this.add.container(0, 0);
    this.knoepfe = [['tabelle', 'Tabelle', 330], ['rueckblick', 'Rückblick', 950]].map(([id, name, x]) => [id, knopf(this, x, 646, 180, 76, name, () => this.zeige(id), { farbe: 0x24352b, groesse: 26 })]);
    if (p === 1) { ton(this, 'meister', 0.9); this.cameras.main.flash(300, 242, 194, 48); }
    knopf(this, b / 2, 646, 420, 76, `Weiter in die Saison ${stand.saison + 1}`, () => {
      naechsteSaison(this.stand); speichern(this.stand, this.nr);
      this.scene.start('Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' });
    }, { groesse: 28 });
    this.zeige('tabelle');
    meldeBereit(this);
  }

  zeige(ansicht) {
    this.ansicht = ansicht; this.seite.removeAll(true);
    for (const [id, k] of this.knoepfe) k.setFarbe(id === ansicht ? 0x2f9e5b : 0x24352b);
    const rein = (...o) => this.seite.add(o.flat()), stand = this.stand;
    if (ansicht === 'tabelle') {
      rein(text(this, 270, 222, 'Pl  Verein', 24, '#9fb8a6'), text(this, 760, 222, 'S-U-N   Tore   Pkt', 24, '#9fb8a6'));
      const st = stufeVon(stand);
      tabelleSortiert(stand).forEach((z, i, tab) => {
        const f = z.id === stand.eigen ? '#f2c230' : '#ffffff', y = 256 + i * 40;
        if (i < AUFSTEIGER && st < LIGEN.length - 1) rein(this.add.rectangle(254, y + 2, 6, 32, 0x2f9e5b).setOrigin(0));
        if (i >= tab.length - AUFSTEIGER && st > 0) rein(this.add.rectangle(254, y + 2, 6, 32, 0xe0483d).setOrigin(0));
        rein(text(this, 270, y, `${i + 1}.`, 26, f), wappen(this, 330, y + 15, vereinsDaten(z.id), 30), text(this, 356, y, vereinsDaten(z.id).name, 26, f));
        rein(text(this, 760, y, `${z.s}-${z.u}-${z.n}   ${z.tf}:${z.tg}`, 26, f), text(this, 1010, y, String(z.pkt), 26, f).setOrigin(1, 0));
      });
      return;
    }
    const a = stand.abschluss ?? {};
    rein(text(this, 640, 216, a.schlagzeile ? `„${a.schlagzeile}“` : 'Saison beendet', 24, '#f2c230', { fontStyle: 'italic', align: 'center', wordWrap: { width: 840 } }).setOrigin(0.5, 0));
    // Links: Torjäger der Liga
    rein(text(this, 230, 284, 'Torjäger der Liga', 24, '#ffffff', { fontStyle: 'bold' }));
    (a.torjaeger ?? []).forEach((t, i) => {
      const y = 324 + i * 42, f = t.verein === stand.eigen ? '#f2c230' : '#ffffff';
      rein(text(this, 230, y, `${i + 1}.`, 24, f), wappen(this, 282, y + 14, vereinsDaten(t.verein), 28), text(this, 306, y, t.name, 24, f), text(this, 620, y, `${t.tore} Tore`, 24, f).setOrigin(1, 0));
    });
    if (!a.torjaeger?.length) rein(text(this, 230, 324, 'Keine Daten für diese Saison.', 22, '#9fb8a6'));
    // Rechts: eigene Saison und Chronik
    rein(text(this, 670, 284, 'Unsere Saison', 24, '#ffffff', { fontStyle: 'bold' }));
    const zeile = (n, w, i, f = '#ffffff') => rein(text(this, 670, 322 + i * 34, n, 22, '#cfe3d4'), text(this, 800, 322 + i * 34, w, 22, f));
    const best = (x, einheit) => (x ? `${x.name} (${String(x.wert).replace('.', ',')}${einheit})` : '–');
    zeile('Torjäger', best(a.torschuetze, ' Tore'), 0);
    zeile('Einsätze', best(a.dauerbrenner, ' Spiele'), 1);
    zeile('Fortschritt', a.aufsteiger ? `${a.aufsteiger.name} (+${String(a.aufsteiger.wert).replace('.', ',')})` : '–', 2);
    if (a.saldo !== undefined) zeile('Finanzen', (a.saldo > 0 ? '+' : '') + euro(a.saldo), 3, a.saldo < 0 ? '#ff8a80' : '#7fd37f');
    rein(text(this, 670, 474, 'Vereinsgeschichte', 24, '#ffffff', { fontStyle: 'bold' }));
    (stand.chronik ?? []).slice(-3).reverse().forEach((c, i) => {
      const f = c.platz === 1 ? '#f2c230' : '#ffffff';
      rein(text(this, 670, 510 + i * 30, `${c.saison}: ${LIGEN[c.liga ?? 0].kurz}, Platz ${c.platz}${c.bewegung === 'auf' ? ' ↑' : c.bewegung === 'ab' ? ' ↓' : ''}`, 21, f), text(this, 1060, 510 + i * 30, `Meister ${vereinsDaten(c.meister).kurz}`, 21, '#9fb8a6').setOrigin(1, 0));
    });
  }

  zustand() { return { szene: 'Ende', ansicht: this.ansicht, platz: platz(this.stand), saison: this.stand.saison }; }
}
