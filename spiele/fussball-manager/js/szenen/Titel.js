import { text, fett, zahl, knopf, wappen, tafel, tippflaeche, hintergrund, passend, hd, T, F, K } from '../ui.js';
import { VEREINE, LIGA } from '../daten/inhalte.js';
import { SPEICHERPLAETZE, ALTER_SCHLUESSEL, BREITE, HOEHE } from '../daten.js';
import { neuesSpiel } from '../kern/liga.js';
import { laden, speichern, loeschen, alleplaetze, importText, MAX_DATEI } from '../kern/speicher.js';
import { dateiLaden } from '../datei.js';

// Titelbild mit drei Speicherplätzen: Antippen setzt fort oder beginnt eine neue Karriere.
export class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    hd(this);
    const b = BREITE, h = HOEHE;
    try { localStorage.removeItem(ALTER_SCHLUESSEL); } catch { /* egal */ }
    hintergrund(this);
    this.add.image(b / 2, h / 2, 'spielfeld').setAlpha(0.07);
    wappen(this, b / 2, 92, VEREINE.find(v => v.eigen), 110);
    zahl(this, b / 2, 202, 'Tabellenführer', 84, T.text, { shadow: { offsetY: 6, color: '#000000', blur: 18, fill: true } }).setOrigin(0.5);
    text(this, b / 2, 262, `Fußball-Manager, Start in der ${LIGA.name}`, 28, T.text2).setOrigin(0.5);
    this.meldung = text(this, 24, 660, '', 28, T.gelb).setOrigin(0, 0.5);
    this.loeschWunsch = 0;
    this.zeichnePlaetze();
    knopf(this, b - 164, 660, 280, 72, 'Aus Datei laden', () => this.importieren(), { farbe: K.flaeche });
    const erster = () => this.starte(1);
    this.input.keyboard?.once('keydown-SPACE', erster);
    this.input.keyboard?.once('keydown-ENTER', erster);
  }

  zeichnePlaetze() {
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0);
    const info = alleplaetze(), b = 400;
    info.forEach((p, i) => {
      const nr = i + 1, x = 24 + i * (b + 16), y = 312, m = x + b / 2;
      g.add([tafel(this, x, y, b, 288), tippflaeche(this, x, y, b, p ? 196 : 288, () => this.starte(nr)), text(this, x + 24, y + 34, `Spielstand ${nr}`, 24, T.leise).setOrigin(0, 0.5)]);
      if (p) {
        const lage = p.spieltag >= p.spieltage ? 'Saison beendet' : p.laeuft !== null ? `Spieltag ${p.spieltag + 1} läuft (${p.laeuft}. Minute)` : `Spieltag ${p.spieltag + 1} von ${p.spieltage}` + (p.platz ? `, Platz ${p.platz}` : '');
        g.add([passend(zahl(this, x + 24, y + 80, p.verein, 36).setOrigin(0, 0.5), b - 48), text(this, x + 24, y + 126, `Saison ${p.saison}`, 28, T.text2).setOrigin(0, 0.5), text(this, x + 24, y + 164, lage, 28, T.text2).setOrigin(0, 0.5)]);
        const wirklich = this.loeschWunsch === nr;
        g.add(knopf(this, m, y + 236, b - 48, 72, wirklich ? 'Wirklich löschen?' : 'Löschen', () => this.loesche(nr), { farbe: wirklich ? K.gefahr : K.flaeche }));
      } else {
        g.add([this.add.circle(m, y + 128, 40, F.akzent), this.add.graphics().lineStyle(6, F.nacht, 1).lineBetween(m - 15, y + 128, m + 15, y + 128).lineBetween(m, y + 113, m, y + 143)]);
        g.add(fett(this, m, y + 212, 'Neue Karriere', 28).setOrigin(0.5));
      }
    });
  }

  starte(nr) {
    let stand = laden(nr);
    if (!stand) { stand = neuesSpiel(); speichern(stand, nr); }
    this.scene.start(stand.lauf ? 'Spiel' : 'Buero', { stand, nr });
  }

  // Zweimal tippen zum Löschen, damit kein Spielstand aus Versehen verschwindet.
  loesche(nr) {
    if (this.loeschWunsch !== nr) { this.loeschWunsch = nr; this.meldung.setText(''); }
    else { loeschen(nr); this.loeschWunsch = 0; this.meldung.setText(`Spielstand ${nr} gelöscht.`); }
    this.zeichnePlaetze();
  }

  async importieren() {
    const frei = alleplaetze().findIndex(p => !p) + 1;
    if (!frei) { this.meldung.setText('Alle drei Plätze belegt. Bitte erst einen löschen.'); return; }
    const inhalt = await dateiLaden(MAX_DATEI);
    if (inhalt === null) { this.meldung.setText('Keine Datei geladen.'); return; }
    const e = importText(inhalt);
    if (!e.ok) { this.meldung.setText(e.grund + '.'); return; }
    speichern(e.stand, frei);
    this.meldung.setText(`Datei in Spielstand ${frei} geladen.`);
    this.zeichnePlaetze();
  }
}
