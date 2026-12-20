import { T, F, K } from '../ui/thema.js';
import { text, zahl, knopf, wappen, tafel, tippflaeche, hintergrund, chip, hd } from '../ui.js';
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
    wappen(this, b / 2, 88, VEREINE.find(v => v.eigen), 96);
    zahl(this, b / 2, 196, 'TABELLENFÜHRER', 92, T.text, { letterSpacing: 3, shadow: { offsetY: 6, color: '#000000', blur: 18, fill: true } }).setOrigin(0.5);
    text(this, b / 2, 262, `Fußball-Manager · Start in der ${LIGA.name}`, 28, T.leise).setOrigin(0.5);
    this.meldung = text(this, b / 2, 660, '', 26, T.gelb).setOrigin(0.5);
    this.loeschWunsch = 0;
    this.zeichnePlaetze();
    knopf(this, b - 150, 660, 260, 64, 'Datei laden', () => this.importieren(), { farbe: K.flaeche, groesse: 26 });
    const erster = () => this.starte(1);
    this.input.keyboard?.once('keydown-SPACE', erster);
    this.input.keyboard?.once('keydown-ENTER', erster);
  }

  zeichnePlaetze() {
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0);
    const info = alleplaetze(), b = 380, x0 = (BREITE - 3 * b - 2 * 24) / 2;
    info.forEach((p, i) => {
      const nr = i + 1, x = x0 + i * (b + 24), y = 310;
      g.add(tafel(this, x, y, b, 260, 0.88));
      g.add(tippflaeche(this, x, y, b, 196, () => this.starte(nr), { alpha: p ? 0.04 : 0.02, rand: 0 }));
      g.add(zahl(this, x + 24, y + 18, `SPIELSTAND ${nr}`, 26, T.leise, { letterSpacing: 1 }));
      if (p) {
        g.add(text(this, x + 24, y + 54, p.verein, 32, T.text, { fontStyle: 'bold' }));
        g.add(chip(this, x + 24, y + 112, `Saison ${p.saison}`, { farbe: 0x3ec5ff, textFarbe: T.blau, groesse: 24 }));
        g.add(text(this, x + 24, y + 140, p.spieltag >= p.spieltage ? 'Saison beendet' : p.laeuft !== null ? `Spieltag ${p.spieltag + 1} läuft (${p.laeuft}.)` : `Spieltag ${p.spieltag + 1} von ${p.spieltage}` + (p.platz ? ` · Platz ${p.platz}` : ''), 26, T.text2));
        const wirklich = this.loeschWunsch === nr;
        g.add(knopf(this, x + b / 2, y + 226, b - 40, 56, wirklich ? 'Wirklich löschen?' : 'Löschen', () => this.loesche(nr), { farbe: wirklich ? K.gefahr : K.flaeche, groesse: 24 }));
      } else {
        g.add(this.add.circle(x + b / 2, y + 112, 34, F.akzent, 0.16).setStrokeStyle(2, F.akzent, 0.9));
        g.add(zahl(this, x + b / 2, y + 110, '+', 48, T.akzent).setOrigin(0.5));
        g.add(text(this, x + b / 2, y + 176, 'Neue Karriere starten', 26, T.akzent, { fontStyle: 'bold' }).setOrigin(0.5));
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
