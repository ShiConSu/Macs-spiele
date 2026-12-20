import { text, knopf, wappen, tafel, tippflaeche } from '../ui.js';
import { VEREINE, LIGA } from '../daten/inhalte.js';
import { SPEICHERPLAETZE, ALTER_SCHLUESSEL } from '../daten.js';
import { neuesSpiel } from '../kern/liga.js';
import { laden, speichern, loeschen, alleplaetze, importText, MAX_DATEI } from '../kern/speicher.js';
import { dateiLaden } from '../datei.js';

// Titelbild mit drei Speicherplätzen: Antippen setzt fort oder beginnt eine neue Karriere.
export class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    const { width: b, height: h } = this.scale;
    try { localStorage.removeItem(ALTER_SCHLUESSEL); } catch { /* egal */ }
    this.add.image(b / 2, h / 2, 'spielfeld');
    this.add.rectangle(0, 0, b, h, 0x0f1a14, 0.6).setOrigin(0);
    wappen(this, b / 2, 92, VEREINE.find(v => v.eigen), 100);
    text(this, b / 2, 196, 'Tabellenführer', 80, '#ffffff', { fontStyle: 'bold', stroke: '#0f1a14', strokeThickness: 8 }).setOrigin(0.5);
    text(this, b / 2, 262, `${LIGA.name} · Fußball-Manager`, 28, '#e1f0e1').setOrigin(0.5);
    this.meldung = text(this, b / 2, 660, '', 26, '#f2c230').setOrigin(0.5);
    this.loeschWunsch = 0;
    this.zeichnePlaetze();
    knopf(this, b - 150, 660, 260, 64, 'Datei laden', () => this.importieren(), { farbe: 0x24352b, groesse: 26 });
    const erster = () => this.starte(1);
    this.input.keyboard?.once('keydown-SPACE', erster);
    this.input.keyboard?.once('keydown-ENTER', erster);
  }

  zeichnePlaetze() {
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0);
    const info = alleplaetze(), b = 380, x0 = (this.scale.width - 3 * b - 2 * 24) / 2;
    info.forEach((p, i) => {
      const nr = i + 1, x = x0 + i * (b + 24), y = 310;
      g.add(tafel(this, x, y, b, 260, 0.88));
      g.add(tippflaeche(this, x, y, b, 196, () => this.starte(nr), { alpha: p ? 0.08 : 0.03 }));
      g.add(text(this, x + 20, y + 16, `Spielstand ${nr}`, 26, '#9fb8a6'));
      if (p) {
        g.add(text(this, x + 20, y + 54, p.verein, 30, '#ffffff', { fontStyle: 'bold' }));
        g.add(text(this, x + 20, y + 98, `Saison ${p.saison}`, 26, '#e1f0e1'));
        g.add(text(this, x + 20, y + 132, p.spieltag >= p.spieltage ? 'Saison beendet' : p.laeuft !== null ? `Spieltag ${p.spieltag + 1} läuft (${p.laeuft}.)` : `Spieltag ${p.spieltag + 1} von ${p.spieltage}` + (p.platz ? ` · Platz ${p.platz}` : ''), 26, '#e1f0e1'));
        const wirklich = this.loeschWunsch === nr;
        g.add(knopf(this, x + b / 2, y + 226, b - 40, 56, wirklich ? 'Wirklich löschen?' : 'Löschen', () => this.loesche(nr), { farbe: wirklich ? 0xb03a2e : 0x24352b, groesse: 24 }));
      } else {
        g.add(text(this, x + b / 2, y + 110, 'Leer', 30, '#cfe3d4').setOrigin(0.5));
        g.add(text(this, x + b / 2, y + 150, 'Antippen: neue Karriere', 26, '#7fd37f').setOrigin(0.5));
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
