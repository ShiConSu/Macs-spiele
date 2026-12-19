import { text, knopf, wappen, tafel, ton, stummKnopf } from '../ui.js';
import { TICKER } from '../daten/inhalte.js';
import { WERTE } from '../daten.js';
import { vereinsDaten, saisonVorbei } from '../kern/liga.js';
import { zufall } from '../kern/zufall.js';
import { meldeBereit } from '../test.js';

// Liveticker: das feststehende Ergebnis wird Minute für Minute erzählt.
export class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ stand, nr, spiel }) {
    this.stand = stand; this.nr = nr; this.spiel = spiel;
    const { width: b, height: h } = this.scale;
    this.eigenSeite = spiel.heim === stand.eigen ? 0 : 1;
    this.r = zufall(stand.zufall ^ 0x5eed);  // nur für Textauswahl
    this.minute = 0; this.tore = [0, 0]; this.schnell = false; this.fertig = false; this.zeilen = [];
    this.add.image(b / 2, h / 2, 'spielfeld');
    this.ball = this.add.image(b / 2, h / 2, 'ball').setDisplaySize(40, 40);

    // Anzeigetafel
    tafel(this, 200, 16, 880, 132);
    const heim = vereinsDaten(spiel.heim), gast = vereinsDaten(spiel.gast);
    wappen(this, 256, 82, heim, 80); wappen(this, 1024, 82, gast, 80);
    text(this, 308, 62, heim.name, 24).setOrigin(0, 0.5);
    text(this, 972, 62, gast.name, 24).setOrigin(1, 0.5);
    this.stand_ = text(this, b / 2, 92, '0 : 0', 56, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    this.uhr = text(this, b / 2, 132, "0'", 24, '#cfe3d4').setOrigin(0.5);
    stummKnopf(this, 1196, 50);

    // Tickerliste
    tafel(this, 140, 420, 1000, 284);
    this.hinweis = text(this, b / 2, 400, 'Antippen spult vor', 24, '#e1f0e1', { stroke: '#0f1a14', strokeThickness: 4 }).setOrigin(0.5);
    this.zeige(this.satz('anpfiff', 0), '#ffffff');
    ton(this, 'anpfiff', 0.9);

    this.takt = this.time.addEvent({ delay: WERTE.sekundenProMinute * 1000, loop: true, callback: () => this.naechsteMinute() });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.vorspulen());
    this.input.keyboard?.on('keydown-SPACE', () => this.vorspulen());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.input.removeAllListeners(); this.input.keyboard?.removeAllListeners(); });
    meldeBereit(this);
  }

  vorspulen() {
    if (this.fertig) return;
    this.schnell = !this.schnell;
    this.takt.timeScale = this.schnell ? WERTE.vorspulFaktor : 1;
    this.hinweis.setText(this.schnell ? 'Schnell ▶▶ (Antippen für normal)' : 'Antippen spult vor');
  }

  satz(art, seite, e = {}) {
    const v = vereinsDaten(seite === 0 ? this.spiel.heim : this.spiel.gast), g = vereinsDaten(seite === 0 ? this.spiel.gast : this.spiel.heim);
    const spieler = art === 'parade' ? e.keeper : e.schuetze;
    return this.r.wahl(TICKER[art]).replaceAll('{verein}', v.name).replaceAll('{gegner}', g.name).replaceAll('{spieler}', spieler ?? 'jemand')
      .replaceAll('{tore}', `${this.tore[0]} : ${this.tore[1]}`);
  }

  zeige(inhalt, farbe = '#ffffff') {
    const zeile = text(this, 164, 0, `${String(this.minute).padStart(2, ' ')}'  ${inhalt}`, 26, farbe, { wordWrap: { width: 950 } });
    this.zeilen.unshift(zeile);
    while (this.zeilen.length > 7) this.zeilen.pop().destroy();
    this.zeilen.forEach((z, i) => { z.y = 436 + i * 38; z.setAlpha(1 - i * 0.11); });
  }

  naechsteMinute() {
    this.minute++;
    this.uhr.setText(this.minute + "'");
    const jetzt = this.spiel.ereignisse.filter(e => e.minute === this.minute);
    for (const e of jetzt) this.ereignis(e);
    if (!jetzt.length && this.minute % 9 === 4) this.zeige(this.satz('ruhe', this.r.ganz(0, 1)), '#cfe3d4');
    if (this.minute === 45) this.zeige(this.satz('halbzeit', 0), '#9fb8a6');
    if (this.minute >= 90) this.abpfiff();
  }

  ereignis(e) {
    const fuerMich = e.seite === this.eigenSeite;
    const tor = this.scale.width * (e.seite === 0 ? 0.86 : 0.14);
    this.tweens.add({ targets: this.ball, x: tor, y: this.scale.height * 0.5 + Phaser.Math.Between(-60, 60), duration: 260, ease: 'Quad.easeOut',
      onComplete: () => this.tweens.add({ targets: this.ball, x: this.scale.width / 2, y: this.scale.height / 2, duration: 500, delay: 200 }) });
    if (e.art === 'tor') {
      this.tore[e.seite]++;
      this.stand_.setText(`${this.tore[0]} : ${this.tore[1]}`);
      this.zeige(this.satz('tor', e.seite, e), fuerMich ? '#7fd37f' : '#ff8a80');
      if (fuerMich) {
        ton(this, 'jubel', 0.8);
        this.cameras.main.shake(250, 0.006);
        const gross = text(this, this.scale.width / 2, 300, 'TOR!', 120, '#f2c230', { fontStyle: 'bold', stroke: '#0f1a14', strokeThickness: 10 }).setOrigin(0.5).setScale(0.3);
        this.tweens.add({ targets: gross, scale: 1, duration: 260, ease: 'Back.easeOut', yoyo: true, hold: 500, onComplete: () => gross.destroy() });
      } else {
        ton(this, 'gegentor', 0.6);
        this.stand_.setColor('#ff8a80'); this.time.delayedCall(700, () => this.stand_.setColor('#ffffff'));
      }
      this.tweens.add({ targets: this.stand_, scale: 1.25, duration: 120, yoyo: true, repeat: 2 });
    } else {
      this.zeige(this.satz(e.art, e.seite, e), '#ffffff');
    }
  }

  abpfiff() {
    this.takt.remove(); this.fertig = true;
    this.zeige(this.satz('abpfiff', 0), '#f2c230');
    ton(this, 'abpfiff', 0.9);
    const eigen = this.tore[this.eigenSeite], fremd = this.tore[1 - this.eigenSeite];
    this.hinweis.setText(eigen > fremd ? 'Sieg! 3 Punkte' : eigen === fremd ? 'Unentschieden, 1 Punkt' : 'Niederlage');
    const vorbei = saisonVorbei(this.stand);
    if (this.spiel.zuschauer) this.zeige(`${this.spiel.zuschauer.toLocaleString('de-DE')} Zuschauer waren heute da.`, '#cfe3d4');
    knopf(this, this.scale.width / 2, 250, 360, 80, vorbei ? 'Zur Abschlusstabelle' : 'Zurück ins Büro', () => this.scene.start(vorbei ? 'Ende' : 'Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' }), { groesse: 30 });
  }

  zustand() { return { szene: 'Spiel', minute: this.minute, tore: [...this.tore], ergebnis: [this.spiel.th, this.spiel.tg], fertig: this.fertig }; }
  async selbsttest() {
    const toreImTicker = [0, 1].map(i => this.spiel.ereignisse.filter(e => e.art === 'tor' && e.seite === i).length);
    return [{ name: 'Ticker erzählt genau das feststehende Ergebnis', ok: toreImTicker[0] === this.spiel.th && toreImTicker[1] === this.spiel.tg }];
  }
}
