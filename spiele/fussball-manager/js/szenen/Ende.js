import { BREITE, HOEHE } from '../daten.js';
import { text, fett, zahl, hauptknopf, umschalter, tafel, ton, wappen, passend, hintergrund, hd, KNOPF_H, T, F } from '../ui.js';
import { zeichneLigatabelle } from './ligen.js';
import { zeichneSonderausgabe } from './sonderausgabe.js';
import { sonderArt } from '../kern/saisonfinale.js';
import { LIGEN } from '../daten/inhalte.js';
import { vereinsDaten, platz, naechsteSaison, euro, stufeVon, abschlussSatz, tabelleSortiert } from '../kern/liga.js';
import { zielSzene } from '../ui/fest.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

// Saisonabschluss: Sonderausgabe der Zeitung (Spieler und Tor der Saison, Abschiede), Tabelle oder Rückblick (Torjäger, eigene Besten, Finanzen, Chronik), dann weiter in die nächste Saison.
export class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ stand, nr }) {
    hd(this);
    if (zielSzene(stand, '')) { this.scene.start(zielSzene(stand, ''), { stand, nr }); return; } // erst feiern
    this.stand = stand; this.nr = nr; this.ansicht = 'zeitung'; this.ausgabe = undefined;
    const b = BREITE, h = HOEHE, p = platz(stand), a = stand.abschluss ?? { platz: p, praemie: 0, ziel: stand.ziel };
    hintergrund(this);
    // Links: Ergebnis der Saison. Rechts: Tabelle oder Rückblick.
    tafel(this, 24, 24, 440, h - 48);
    const auf = a.bewegung === 'auf', ab = a.bewegung === 'ab', m = 244;
    wappen(this, m, 140, vereinsDaten(stand.eigen), 104);
    zahl(this, m, 268, p === 1 ? 'Meister!' : `Platz ${p}`, 84, p === 1 ? T.gelb : T.text).setOrigin(0.5);
    if (auf || ab) fett(this, m, 330, auf ? 'Aufstieg!' : 'Abstieg', 36, auf ? T.gut : T.schlecht).setOrigin(0.5);
    text(this, m, 366, abschlussSatz(p, stand.plan.length / 2 + 1, a.bewegung), 28, T.text2, { align: 'center', wordWrap: { width: 392 } }).setOrigin(0.5, 0);
    fett(this, m, 506, p <= a.ziel ? `Ziel Platz ${a.ziel} geschafft` : `Ziel Platz ${a.ziel} verfehlt`, 28, p <= a.ziel ? T.gut : T.gelb).setOrigin(0.5);
    text(this, m, 546, `Prämie ${euro(a.praemie)}`, 28, T.text2).setOrigin(0.5);
    tafel(this, 480, 24, 776, h - 48);
    this.seite = this.add.container(0, 0); this.rein = o => { this.seite.add(o); return o; };
    if (p === 1) { ton(this, 'meister', 0.9); this.cameras.main.flash(300, 242, 194, 48); } else if (['abstieg', 'knapp'].includes(sonderArt(stand))) ton(this, 'niederlage', 0.6); else ton(this, 'papier', 0.6);
    hauptknopf(this, m, 644, 392, 56, `Saison ${stand.saison + 1} starten`, () => {
      naechsteSaison(this.stand); speichern(this.stand, this.nr);
      this.scene.start('Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' });
    });
    this.zeige('zeitung');
    meldeBereit(this);
  }

  zeige(ansicht) {
    this.ansicht = ansicht; this.seite.removeAll(true);
    const rein = (...o) => this.seite.add(o.flat()), stand = this.stand, x = 504, r = 1232, b = r - x;
    rein(umschalter(this, x, 36, b, KNOPF_H, [['zeitung', 'Sonderausgabe'], ['tabelle', 'Tabelle'], ['rueckblick', 'Rückblick']], ansicht, id => this.zeige(id)));
    if (ansicht === 'zeitung') { zeichneSonderausgabe(this, 480, 36 + KNOPF_H + 12, 776, HOEHE - 24 - 48 - KNOPF_H); return; }
    if (ansicht === 'tabelle') {
      const n = tabelleSortiert(stand).length; // ganze Tabelle auf einer Seite
      rein(zeichneLigatabelle(this, stand, stufeVon(stand), 480, 112, 776, [['Sp', 470, z => z.s + z.u + z.n], ['S', 516, z => z.s], ['U', 562, z => z.u], ['N', 608, z => z.n], ['Tore', 704, z => `${z.tf}:${z.tg}`], ['Pkt', 752, z => z.pkt]], { zh: Math.min(30, Math.floor(548 / n)), namen: 340 }));
      return;
    }
    const a = stand.abschluss ?? {};
    if (a.schlagzeile) rein(passend(text(this, x + b / 2, 146, `„${a.schlagzeile}“`, 28, T.text2, { fontStyle: 'italic' }).setOrigin(0.5), b));
    // Oben links Torjäger der Liga, rechts die eigene Saison
    const mitte = 880;
    rein(fett(this, x, 200, 'Torjäger der Liga', 28).setOrigin(0, 0.5));
    (a.torjaeger ?? []).slice(0, 5).forEach((t, i) => {
      const y = 246 + i * 44, f = t.verein === stand.eigen ? T.gelb : T.text;
      rein(wappen(this, x + 16, y, vereinsDaten(t.verein), 32), passend(text(this, x + 44, y, t.name, 28, f).setOrigin(0, 0.5), 230), fett(this, mitte - 32, y, String(t.tore), 28, f).setOrigin(1, 0.5));
    });
    if (!a.torjaeger?.length) rein(text(this, x, 246, 'Keine Daten.', 24, T.text2).setOrigin(0, 0.5));
    rein(fett(this, mitte, 200, 'Unsere Besten', 28).setOrigin(0, 0.5));
    const wert = w => String(w).replace('.', ',');
    [['Tore', a.torschuetze, w => wert(w)], ['Spiele', a.dauerbrenner, w => wert(w)], ['Fortschritt', a.aufsteiger, w => '+' + wert(w)]].forEach(([n, z, f], i) => {
      const y = 246 + i * 62;
      rein(text(this, mitte, y, n, 24, T.leise).setOrigin(0, 0.5), passend(text(this, mitte, y + 28, z ? z.name : 'niemand', 28).setOrigin(0, 0.5), 270));
      if (z) rein(fett(this, r, y + 28, f(z.wert), 28).setOrigin(1, 0.5));
    });
    if (a.saldo !== undefined) rein(text(this, mitte, 446, 'Gewinn', 24, T.leise).setOrigin(0, 0.5), fett(this, r, 446, (a.saldo > 0 ? '+' : '') + euro(a.saldo), 28, a.saldo < 0 ? T.schlecht : T.gut).setOrigin(1, 0.5));
    rein(this.add.rectangle(x, 482, b, 2, 0xffffff, 0.12).setOrigin(0), fett(this, x, 516, 'Vereinsgeschichte', 28).setOrigin(0, 0.5));
    (stand.chronik ?? []).slice(-3).reverse().forEach((c, i) => {
      const y = 562 + i * 42, weg = c.bewegung === 'auf' ? ', Aufstieg' : c.bewegung === 'ab' ? ', Abstieg' : '';
      rein(text(this, x, y, `${c.saison}: ${LIGEN[c.liga ?? 0].kurz}, Platz ${c.platz}${weg}`, 24, c.platz === 1 ? T.gelb : T.text).setOrigin(0, 0.5), passend(text(this, r, y, `Meister ${vereinsDaten(c.meister).name}`, 24, T.leise).setOrigin(1, 0.5), 340));
    });
  }

  zustand() { return { szene: 'Ende', ansicht: this.ansicht, platz: platz(this.stand), saison: this.stand.saison }; }
}
