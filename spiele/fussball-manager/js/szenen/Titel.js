import { text, fett, zahl, knopf, wappen, tafel, tippflaeche, hintergrund, umschalter, passend, ton, hd, T, F, K } from '../ui.js';
import { VEREINE, LIGEN } from '../daten/inhalte.js';
import { SPEICHERPLAETZE, ALTER_SCHLUESSEL, BREITE, HOEHE } from '../daten.js';
import { neuesSpiel, euro } from '../kern/liga.js';
import { startKasse } from '../kern/geld.js';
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
    text(this, b / 2, 262, 'Fußball-Manager, von der Kreisliga bis zur 1. Liga', 28, T.text2).setOrigin(0.5);
    this.meldung = text(this, 24, 660, '', 28, T.gelb).setOrigin(0, 0.5);
    this.loeschWunsch = 0; this.neu = null;
    this.zeichnePlaetze();
    this.dateiKnopf = knopf(this, b - 164, 660, 280, 72, 'Aus Datei laden', () => this.importieren(), { farbe: K.flaeche });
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
      g.add([tafel(this, x, y, b, 288), tippflaeche(this, x, y, b, p ? 196 : 288, () => (p ? this.starte(nr) : this.waehleStart(nr))), text(this, x + 24, y + 34, `Spielstand ${nr}`, 24, T.leise).setOrigin(0, 0.5)]);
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

  // Neue Karriere: Startliga und Verein aussuchen
  waehleStart(nr, stufe = 0, i = 0) {
    this.neu = { nr, stufe, i }; this.meldung.setText(''); this.dateiKnopf.setVisible(false);
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0), b = BREITE - 48, x = 24, y = 296, l = LIGEN[stufe];
    const liste = VEREINE.filter(v => v.stufe === stufe).sort((p, q) => !!q.eigen - !!p.eigen || q.staerke - p.staerke), n = liste.length, vd = liste[(i + n) % n];
    const rang = [...liste].sort((p, q) => q.staerke - p.staerke).indexOf(vd) + 1, zurAuswahl = d => this.waehleStart(nr, stufe, (i + d + n) % n);
    g.add([tafel(this, x, y, b, 312), fett(this, x + 24, y + 34, 'In welcher Liga fängst du an?', 28).setOrigin(0, 0.5), text(this, x + b - 24, y + 34, stufe < 3 ? 'gut zum Einsteigen' : stufe < 5 ? 'mittelschwer' : 'schwer, viel Geld und viel Druck', 24, stufe < 3 ? T.gut : stufe < 5 ? T.gelb : T.schlecht).setOrigin(1, 0.5)]);
    g.add(umschalter(this, x + 12, y + 64, b - 24, 76, LIGEN.map((q, k) => [k, q.kurz]), stufe, k => this.waehleStart(nr, k), { groesse: 24 }));
    const pfeil = (px, d) => { const k = knopf(this, px, y + 226, 80, 96, '', () => zurAuswahl(d), { farbe: K.flaeche }); k.add(this.add.graphics().fillStyle(0xeef3ff, 1).fillTriangle(d * -8, -13, d * -8, 13, d * 12, 0)); return k; };
    g.add([pfeil(x + 64, -1), pfeil(x + b - 64, 1), wappen(this, x + 190, y + 226, vd, 104)]);
    g.add([passend(zahl(this, x + 270, y + 192, vd.name, 36).setOrigin(0, 0.5), 480), text(this, x + 270, y + 232, `Verein ${(i + n) % n + 1} von ${n}, ${rang}. stärkster der Liga`, 24, T.text2).setOrigin(0, 0.5), text(this, x + 270, y + 264, l.name, 24, T.leise).setOrigin(0, 0.5)]);
    [['Kasse', euro(startKasse(stufe))], ['Zuschauer im Schnitt', vd.zuschauer.toLocaleString('de-DE')], ['Spieltage', String(2 * (n - 1))]].forEach(([name, w], k) => g.add([text(this, x + 776, y + 188 + k * 38, name, 24, T.text2).setOrigin(0, 0.5), fett(this, x + b - 128, y + 188 + k * 38, w, 28).setOrigin(1, 0.5)]));
    g.add([knopf(this, x + 110, 660, 220, 72, 'Zurück', () => { this.neu = null; this.dateiKnopf.setVisible(true); this.zeichnePlaetze(); }, { farbe: K.flaeche }), knopf(this, x + b - 170, 660, 340, 88, 'Karriere starten', () => this.starte(nr, vd.id), { glanz: true })]);
  }

  starte(nr, verein) {
    let stand = laden(nr);
    if (!stand) { stand = neuesSpiel(undefined, verein); speichern(stand, nr); }
    ton(this, 'titel', 0.6);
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
