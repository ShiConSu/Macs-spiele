import { BREITE, HOEHE } from '../daten.js';
import { T, F, K } from '../ui/thema.js';
import { text, zahl, knopf, tafel, ton, wappen, hintergrund, hd } from '../ui.js';
import { ABSCHLUSS, LIGEN, AUFSTEIGER } from '../daten/inhalte.js';
import { tabelleSortiert, vereinsDaten, platz, naechsteSaison, euro, stufeVon } from '../kern/liga.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

// Saisonabschluss: Tabelle oder Rückblick (Torjäger, eigene Besten, Finanzen, Chronik), dann weiter in die nächste Saison.
export class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ stand, nr }) {
    hd(this);
    this.stand = stand; this.nr = nr; this.ansicht = 'tabelle';
    const b = BREITE, h = HOEHE, p = platz(stand), a = stand.abschluss ?? { platz: p, praemie: 0, ziel: stand.ziel };
    hintergrund(this);
    tafel(this, 190, 16, 900, h - 32);
    const bew = a.bewegung === 'auf' ? ' · Aufstieg!' : a.bewegung === 'ab' ? ' · Abstieg' : '';
    zahl(this, b / 2, 58, ((p === 1 ? 'Meister!' : `Platz ${p}`) + bew).toUpperCase(), 68, a.bewegung === 'ab' ? T.schlecht : p === 1 || a.bewegung === 'auf' ? T.akzent : T.text, { letterSpacing: 1 }).setOrigin(0.5);
    text(this, b / 2, 104, ABSCHLUSS[p - 1], 26, T.text2, { align: 'center', wordWrap: { width: 840 } }).setOrigin(0.5, 0);
    text(this, b / 2, 172, `Ziel war Platz ${a.ziel}${p <= a.ziel ? ' – geschafft!' : ' – verfehlt.'} · Prämie: ${euro(a.praemie)}`, 26, p <= a.ziel ? T.gut : T.gelb).setOrigin(0.5, 0);
    this.seite = this.add.container(0, 0);
    this.knoepfe = [['tabelle', 'Tabelle', 330], ['rueckblick', 'Rückblick', 950]].map(([id, name, x]) => [id, knopf(this, x, 646, 180, 76, name, () => this.zeige(id), { farbe: K.flaeche, groesse: 26 })]);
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
    for (const [id, k] of this.knoepfe) k.setFarbe(id === ansicht ? K.wahl : K.flaeche);
    const rein = (...o) => this.seite.add(o.flat()), stand = this.stand;
    if (ansicht === 'tabelle') {
      rein(text(this, 270, 222, 'Pl  Verein', 24, T.leise), text(this, 760, 222, 'S-U-N   Tore   Pkt', 24, T.leise));
      const st = stufeVon(stand);
      tabelleSortiert(stand).forEach((z, i, tab) => {
        const f = z.id === stand.eigen ? T.gelb : T.text, y = 256 + i * 40;
        if (i < AUFSTEIGER && st < LIGEN.length - 1) rein(this.add.rectangle(254, y + 2, 6, 32, F.gut).setOrigin(0));
        if (i >= tab.length - AUFSTEIGER && st > 0) rein(this.add.rectangle(254, y + 2, 6, 32, F.schlecht).setOrigin(0));
        rein(text(this, 270, y, `${i + 1}.`, 26, f), wappen(this, 330, y + 15, vereinsDaten(z.id), 30), text(this, 356, y, vereinsDaten(z.id).name, 26, f));
        rein(text(this, 760, y, `${z.s}-${z.u}-${z.n}   ${z.tf}:${z.tg}`, 26, f), text(this, 1010, y, String(z.pkt), 26, f).setOrigin(1, 0));
      });
      return;
    }
    const a = stand.abschluss ?? {};
    rein(text(this, 640, 216, a.schlagzeile ? `„${a.schlagzeile}“` : 'Saison beendet', 24, T.gelb, { fontStyle: 'italic', align: 'center', wordWrap: { width: 840 } }).setOrigin(0.5, 0));
    // Links: Torjäger der Liga
    rein(text(this, 230, 284, 'Torjäger der Liga', 24, T.text, { fontStyle: 'bold' }));
    (a.torjaeger ?? []).forEach((t, i) => {
      const y = 324 + i * 42, f = t.verein === stand.eigen ? T.gelb : T.text;
      rein(text(this, 230, y, `${i + 1}.`, 24, f), wappen(this, 282, y + 14, vereinsDaten(t.verein), 28), text(this, 306, y, t.name, 24, f), text(this, 620, y, `${t.tore} Tore`, 24, f).setOrigin(1, 0));
    });
    if (!a.torjaeger?.length) rein(text(this, 230, 324, 'Keine Daten für diese Saison.', 22, T.leise));
    // Rechts: eigene Saison und Chronik
    rein(text(this, 670, 284, 'Unsere Saison', 24, T.text, { fontStyle: 'bold' }));
    const zeile = (n, w, i, f = T.text) => rein(text(this, 670, 322 + i * 34, n, 22, T.text2), text(this, 800, 322 + i * 34, w, 22, f));
    const best = (x, einheit) => (x ? `${x.name} (${String(x.wert).replace('.', ',')}${einheit})` : '–');
    zeile('Torjäger', best(a.torschuetze, ' Tore'), 0);
    zeile('Einsätze', best(a.dauerbrenner, ' Spiele'), 1);
    zeile('Fortschritt', a.aufsteiger ? `${a.aufsteiger.name} (+${String(a.aufsteiger.wert).replace('.', ',')})` : '–', 2);
    if (a.saldo !== undefined) zeile('Finanzen', (a.saldo > 0 ? '+' : '') + euro(a.saldo), 3, a.saldo < 0 ? T.schlecht : T.gut);
    rein(text(this, 670, 474, 'Vereinsgeschichte', 24, T.text, { fontStyle: 'bold' }));
    (stand.chronik ?? []).slice(-3).reverse().forEach((c, i) => {
      const f = c.platz === 1 ? T.gelb : T.text;
      rein(text(this, 670, 510 + i * 30, `${c.saison}: ${LIGEN[c.liga ?? 0].kurz}, Platz ${c.platz}${c.bewegung === 'auf' ? ' ↑' : c.bewegung === 'ab' ? ' ↓' : ''}`, 21, f), text(this, 1060, 510 + i * 30, `Meister ${vereinsDaten(c.meister).kurz}`, 21, T.leise).setOrigin(1, 0));
    });
  }

  zustand() { return { szene: 'Ende', ansicht: this.ansicht, platz: platz(this.stand), saison: this.stand.saison }; }
}
