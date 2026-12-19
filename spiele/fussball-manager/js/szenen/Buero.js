import { text, knopf, wappen, tafel, stummKnopf } from '../ui.js';
import { POSITIONEN, TAKTIKEN } from '../daten/inhalte.js';
import { pruefeAufstellung, besteElf, tabelleSortiert, naechsterGegner, verein, eigenerVerein, platz, speichern, regelTests, spieltagSpielen } from '../liga.js';
import { meldeBereit } from '../test.js';

// Das Trainerbüro: Kader aufstellen, Taktik wählen, Gegner und Tabelle sehen, Anpfiff.
export class Buero extends Phaser.Scene {
  constructor() { super('Buero'); }
  create({ stand }) {
    this.stand = stand;
    const { width: b, height: h } = this.scale;
    this.add.image(b / 2, h / 2, 'spielfeld');

    // Linke Seite: Kader in zwei Spalten
    tafel(this, 16, 16, 760, h - 32);
    this.kopf = text(this, 36, 30, '', 30, '#ffffff', { fontStyle: 'bold' });
    this.hinweis = text(this, 36, 68, '', 24, '#f2c230');
    knopf(this, 660, 52, 200, 64, 'Beste Elf', () => { besteElf(this.stand.kader); this.zeichneKader(); }, { farbe: 0x24352b, groesse: 26 });
    this.zeilen = this.stand.kader.map((s, i) => this.zeile(s, 36 + (i < 7 ? 0 : 372), 104 + (i % 7) * 84));

    // Rechte Seite: Spieltag, Gegner, Taktik, Tabelle, Anpfiff
    tafel(this, 792, 16, 472, h - 32);
    text(this, 812, 30, `Spieltag ${this.stand.spieltag + 1} von 7`, 30, '#ffffff', { fontStyle: 'bold' });
    stummKnopf(this, 1186, 50);
    const g = naechsterGegner(this.stand), heim = verein(g.heim), gast = verein(g.gast);
    wappen(this, 880, 140, heim, 64); wappen(this, 1176, 140, gast, 64);
    text(this, 1028, 140, 'gegen', 26, '#bbbbbb').setOrigin(0.5);
    text(this, 880, 186, heim.name, 24, '#ffffff', { align: 'center', wordWrap: { width: 200 } }).setOrigin(0.5, 0);
    text(this, 1176, 186, gast.name, 24, '#ffffff', { align: 'center', wordWrap: { width: 200 } }).setOrigin(0.5, 0);

    this.taktikKnoepfe = TAKTIKEN.map((t, i) => knopf(this, 870 + i * 158, 282, 148, 64, t.name, () => { this.stand.taktik = t.id; this.zeichneTaktik(); }, { groesse: 24 }));
    this.zeichneTabelle(812, 326);
    this.anpfiff = knopf(this, 1028, 650, 432, 80, 'Anpfiff!', () => this.anpfeifen(), { groesse: 34 });
    this.zeichneKader(); this.zeichneTaktik();
    meldeBereit(this);
  }

  zeile(s, x, y) {
    const c = this.add.container(x, y), p = POSITIONEN[s.pos];
    const grund = this.add.rectangle(0, 0, 360, 76, 0xffffff, 0.06).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.1);
    const kreis = this.add.circle(36, 38, 24, p.farbe);
    const kuerzel = text(this, 36, 38, s.pos, 24, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5);
    const name = text(this, 72, 8, s.name, 24);
    const staerke = text(this, 72, 42, 'Stärke ' + s.staerke, 24, '#cfe3d4');
    const frischeRahmen = this.add.rectangle(214, 54, 90, 12, 0x000000, 0.4).setOrigin(0, 0.5);
    const frische = this.add.rectangle(214, 54, 90, 12, 0x7fd37f).setOrigin(0, 0.5);
    const haken = text(this, 336, 38, '', 34, '#7fd37f', { fontStyle: 'bold' }).setOrigin(0.5);
    c.add([grund, kreis, kuerzel, name, staerke, frischeRahmen, frische, haken]);
    c.setSize(360, 76).setInteractive({ hitArea: new Phaser.Geom.Rectangle(0, 0, 360, 76), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.umschalten(s));
    c.teile = { grund, frische, haken };
    return c;
  }

  umschalten(s) {
    s.auf = !s.auf;
    if (this.cache.audio.exists('klick')) this.sound.play('klick', { volume: 0.4 });
    this.zeichneKader();
  }

  zeichneKader() {
    this.stand.kader.forEach((s, i) => {
      const { grund, frische, haken } = this.zeilen[i].teile;
      grund.setFillStyle(s.auf ? 0x2f9e5b : 0xffffff, s.auf ? 0.35 : 0.06);
      haken.setText(s.auf ? '✓' : '');
      frische.width = 90 * s.frische / 100;
      frische.setFillStyle(s.frische >= 75 ? 0x7fd37f : s.frische >= 55 ? 0xf2c230 : 0xe0483d);
    });
    const p = pruefeAufstellung(this.stand.kader), anz = this.stand.kader.filter(s => s.auf).length;
    this.kopf.setText(`Dein Kader · ${anz}/11 aufgestellt`);
    this.hinweis.setText(p.ok ? 'Antippen = tauschen · Balken = Frische' : p.grund);
    this.hinweis.setColor(p.ok ? '#cfe3d4' : '#f2c230');
    this.anpfiff?.setAktiv(p.ok);
  }

  zeichneTaktik() {
    TAKTIKEN.forEach((t, i) => this.taktikKnoepfe[i].setFarbe(t.id === this.stand.taktik ? 0x2f9e5b : 0x24352b));
  }

  zeichneTabelle(x, y) {
    const eigen = eigenerVerein().id;
    text(this, x, y, 'Pl  Verein', 24, '#9fb8a6');
    text(this, x + 330, y, 'Sp  Pkt', 24, '#9fb8a6');
    tabelleSortiert(this.stand).forEach((z, i) => {
      const v = verein(z.id), yy = y + 32 + i * 30, farbe = z.id === eigen ? '#f2c230' : '#ffffff';
      text(this, x, yy, `${String(i + 1).padStart(2, ' ')}.  ${v.name}`, 24, farbe);
      text(this, x + 336, yy, String(z.sp), 24, farbe);
      text(this, x + 444, yy, String(z.pkt), 24, farbe).setOrigin(1, 0);
    });
  }

  anpfeifen() {
    if (!pruefeAufstellung(this.stand.kader).ok) return;
    const spiel = spieltagSpielen(this.stand); // Ergebnis steht fest und wird sofort gespeichert
    speichern(this.stand);
    this.scene.start('Spiel', { stand: this.stand, spiel });
  }

  zustand() {
    return { szene: 'Buero', spieltag: this.stand.spieltag + 1, platz: platz(this.stand), aufgestellt: this.stand.kader.filter(s => s.auf).length, taktik: this.stand.taktik, gueltig: pruefeAufstellung(this.stand.kader).ok };
  }
  async selbsttest() {
    const t = regelTests();
    // Oberfläche: Antippen eines Spielers schaltet ihn um und sperrt den Anpfiff
    // (unabhängig davon, was vorher angetippt wurde: Aufstellung sichern, testen, zurücksetzen)
    const vorher = this.stand.kader.map(x => x.auf);
    besteElf(this.stand.kader); this.zeichneKader(); const frei = this.anpfiff.aktiv;
    const s = this.stand.kader.find(x => x.auf && x.pos !== 'TW');
    this.umschalten(s); const gesperrt = !this.anpfiff.aktiv;
    this.stand.kader.forEach((x, i) => (x.auf = vorher[i])); this.zeichneKader();
    t.push({ name: 'Oberfläche: 11 Spieler geben den Anpfiff frei, 10 sperren ihn', ok: frei && gesperrt });
    return t;
  }
}
