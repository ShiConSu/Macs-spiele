import { text, fett, zahl, knopf, wappen, tafel, tippflaeche, hintergrund, umschalter, passend, ton, hd, schriftzug, fensterRahmen, T, F, K } from '../ui.js';
import { VEREINE, LIGEN } from '../daten/inhalte.js';
import { SPEICHERPLAETZE, ALTER_SCHLUESSEL, BREITE, HOEHE } from '../daten.js';
import { euro, vereinsDaten } from '../kern/liga.js';
import { startKasse } from '../kern/geld.js';
import { laden, speichern, loeschen, alleplaetze, importText, MAX_DATEI } from '../kern/speicher.js';
import { freieLiga, merkeLiga } from '../kern/freischaltung.js';
import { vollendet, ehrentafel } from '../kern/feiern.js';
import { zielSzene } from '../ui/fest.js';
import { trainerBueste } from '../ui/trainerbild.js';
import { EHRENTITEL } from '../daten/feiern.js';
import { dateiLaden } from '../datei.js';

// Kleines Schloss an Ligen, die noch nicht erspielt sind
const schloss = (s, x, y) => s.add.graphics().lineStyle(2, F.leise, 1).beginPath().arc(x, y - 1, 4, Math.PI, 0).strokePath().fillStyle(F.leise, 1).fillRoundedRect(x - 6, y - 1, 12, 9, 2);

// Titelbild mit drei Speicherplätzen: Antippen setzt fort oder beginnt eine neue Karriere.
export class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    hd(this);
    const b = BREITE, h = HOEHE;
    try { localStorage.removeItem(ALTER_SCHLUESSEL); } catch { /* egal */ }
    hintergrund(this);
    this.add.image(b / 2, h / 2, 'spielfeld').setAlpha(0.07);
    schriftzug(this, b / 2, 129, 690);
    text(this, b / 2, 270, 'Von der Kreisliga bis zum Titel in der 1. Liga', 28, T.text2).setOrigin(0.5);
    this.meldung = text(this, 24, 660, '', 28, T.gelb).setOrigin(0, 0.5);
    this.loeschWunsch = 0; this.neu = null;
    this.zeichnePlaetze();
    this.dateiKnopf = knopf(this, b - 124, 660, 200, 48, 'Aus Datei laden', () => this.importieren(), { farbe: K.flaeche });
    this.tafelKnopf = ehrentafel().length ? knopf(this, b - 340, 660, 200, 48, 'Ehrentafel', () => this.zeigeEhrentafel(), { farbe: K.flaeche }) : null;
    const erster = () => this.starte(1);
    this.input.keyboard?.once('keydown-SPACE', erster);
    this.input.keyboard?.once('keydown-ENTER', erster);
  }

  zeichnePlaetze() {
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0);
    const info = alleplaetze(), b = 400;
    merkeLiga(Math.max(0, ...info.map(p => p?.erspielt ?? 0))); // Aufstiege aus älteren Spielständen zählen mit
    info.forEach((p, i) => {
      const nr = i + 1, x = 24 + i * (b + 16), y = 312, m = x + b / 2;
      g.add([tafel(this, x, y, b, 288), tippflaeche(this, x, y, b, p ? 196 : 288, () => (p ? this.starte(nr) : this.waehleStart(nr))), passend(text(this, x + 24, y + 34, `Spielstand ${nr}${p?.trainer ? `, ${p.trainer.name}` : ''}`, 24, T.leise).setOrigin(0, 0.5), b - 48)]);
      if (p) {
        // Oben der Vereinsname über die ganze Breite, darunter Wappen, Stand der Dinge und rechts der Trainer
        const lage = p.vollendet ? ['Karriere', 'vollendet'] : p.spieltag >= p.spieltage ? ['beendet'] : p.laeuft !== null ? [`Spieltag ${p.spieltag + 1} läuft`, `${p.laeuft}. Minute`] : [`Spieltag ${p.spieltag + 1} von ${p.spieltage}`, p.platz ? `Platz ${p.platz}` : ''];
        g.add([passend(zahl(this, x + 24, y + 72, p.verein, 36).setOrigin(0, 0.5), b - 48), wappen(this, x + 57, y + 152, vereinsDaten(p.id), 76)]);
        [`Saison ${p.saison}`, ...lage].forEach((z, k) => g.add(passend(text(this, x + 104, y + 120 + k * 32, z, 28, p.vollendet && k ? T.gelb : T.text2).setOrigin(0, 0.5), b - (p.trainer ? 236 : 128))));
        if (p.trainer) g.add(trainerBueste(this, p.trainer.id, x + b - 86, y + 224, 124, 130, p.vollendet ? 'jubel' : ''));
        if (p.vollendet) g.add(this.add.image(x + b - (p.trainer ? 178 : 64), y + (p.trainer ? 184 : 150), 'feier_grillplatte').setDisplaySize(p.trainer ? 60 : 98, p.trainer ? 70 : 114));
        const wirklich = this.loeschWunsch === nr;
        g.add(knopf(this, m, y + 248, b - 48, 48, wirklich ? 'Wirklich löschen?' : 'Löschen', () => this.loesche(nr), { farbe: wirklich ? K.gefahr : K.flaeche }));
      } else {
        g.add([this.add.circle(m, y + 128, 40, F.akzent), this.add.graphics().lineStyle(6, F.nacht, 1).lineBetween(m - 15, y + 128, m + 15, y + 128).lineBetween(m, y + 113, m, y + 143)]);
        g.add(fett(this, m, y + 212, 'Neue Karriere', 28).setOrigin(0.5));
      }
    });
  }

  // Neue Karriere: Verein aussuchen. Höhere Ligen kann man ansehen, starten erst nach einem Aufstieg dorthin.
  waehleStart(nr, stufe = 0, i = 0) {
    this.neu = { nr, stufe, i }; this.meldung.setText(''); this.dateiKnopf.setVisible(false); this.tafelKnopf?.setVisible(false);
    this.plaetzeGruppe?.destroy();
    const g = this.plaetzeGruppe = this.add.container(0, 0), b = BREITE - 48, x = 24, y = 296, l = LIGEN[stufe], frei = freieLiga(), zu = stufe > frei;
    const liste = VEREINE.filter(v => v.stufe === stufe).sort((p, q) => !!q.eigen - !!p.eigen || q.staerke - p.staerke), n = liste.length, vd = liste[(i + n) % n];
    const rang = [...liste].sort((p, q) => q.staerke - p.staerke).indexOf(vd) + 1, zurAuswahl = d => this.waehleStart(nr, stufe, (i + d + n) % n);
    g.add([tafel(this, x, y, b, 312), fett(this, x + 24, y + 34, frei ? 'In welcher Liga fängst du an?' : 'Mit welchem Verein fängst du an?', 28).setOrigin(0, 0.5), text(this, x + b - 24, y + 34, zu ? `Wird frei, sobald du in die ${l.kurz} aufsteigst` : stufe < 3 ? 'gut zum Einsteigen' : stufe < 5 ? 'mittelschwer' : 'schwer, viel Geld und viel Druck', 24, zu ? T.gelb : stufe < 3 ? T.gut : stufe < 5 ? T.gelb : T.schlecht).setOrigin(1, 0.5)]);
    g.add(umschalter(this, x + 12, y + 64, b - 24, 56, LIGEN.map((q, k) => [k, q.kurz]), stufe, k => this.waehleStart(nr, k), { groesse: 24 }));
    LIGEN.forEach((q, k) => { if (k > frei) g.add(schloss(this, x + 12 + (b - 24) / LIGEN.length * (k + 1) - 18, y + 78)); });
    const pfeil = (px, d) => { const k = knopf(this, px, y + 226, 56, 72, '', () => zurAuswahl(d), { farbe: K.flaeche }); k.add(this.add.graphics().fillStyle(0xeef3ff, 1).fillTriangle(d * -8, -13, d * -8, 13, d * 12, 0)); return k; };
    g.add([pfeil(x + 64, -1), pfeil(x + b - 64, 1), wappen(this, x + 190, y + 226, vd, 104)]);
    g.add([passend(zahl(this, x + 270, y + 192, vd.name, 36).setOrigin(0, 0.5), 480), text(this, x + 270, y + 232, `Verein ${(i + n) % n + 1} von ${n}, ${rang}. stärkster der Liga`, 24, T.text2).setOrigin(0, 0.5), text(this, x + 270, y + 264, l.name, 24, T.leise).setOrigin(0, 0.5)]);
    [['Kasse', euro(startKasse(stufe))], ['Zuschauer im Schnitt', vd.zuschauer.toLocaleString('de-DE')], ['Spieltage', String(2 * (n - 1))]].forEach(([name, w], k) => g.add([text(this, x + 776, y + 188 + k * 38, name, 24, T.text2).setOrigin(0, 0.5), fett(this, x + b - 128, y + 188 + k * 38, w, 28).setOrigin(1, 0.5)]));
    g.add([knopf(this, x + 80, 660, 160, 48, 'Zurück', () => { this.neu = null; this.dateiKnopf.setVisible(true); this.tafelKnopf?.setVisible(true); this.zeichnePlaetze(); }, { farbe: K.flaeche }), knopf(this, x + b - 140, 660, 280, 56, zu ? 'Noch gesperrt' : 'Weiter', () => this.starte(nr, vd.id), { glanz: !zu }).setAktiv(!zu)]);
  }

  // Vollendete Karrieren, bleiben auch nach dem Löschen des Spielstands
  zeigeEhrentafel() {
    const F0 = { x: 140, y: 60, b: 1000, h: 600 }, zu = () => fenster.destroy(), liste = ehrentafel();
    const fenster = this.add.container(0, 0, fensterRahmen(this, 'Ehrentafel', zu, F0)).setDepth(10);
    liste.forEach((e, i) => {
      const y = F0.y + 92 + i * 50, vd = VEREINE.find(v => v.id === e.verein), titel = e.titel.map(t => EHRENTITEL.find(x => x.id === t).name).join(', ') || 'Meistertrainer';
      if (i % 2 === 0) fenster.add(this.add.rectangle(F0.x + 16, y, F0.b - 32, 48, F.flaeche).setOrigin(0, 0.5).setRounded(8));
      fenster.add([fett(this, F0.x + 52, y, `${i + 1}.`, 28, T.gelb).setOrigin(1, 0.5), wappen(this, F0.x + 80, y, vd, 36), passend(fett(this, F0.x + 110, y - 11, vd.name + (e.trainer ? `, ${e.trainer}` : ''), 28).setOrigin(0, 0.5), 560), passend(text(this, F0.x + 110, y + 12, titel, 24, T.text2).setOrigin(0, 0.5), 560),
        text(this, F0.x + F0.b - 32, y, `ab ${LIGEN[e.start].kurz}, ${e.saisons} ${e.saisons === 1 ? 'Saison' : 'Saisons'}`, 28, T.text2).setOrigin(1, 0.5)]);
    });
  }

  starte(nr, verein) {
    const stand = laden(nr);
    if (!stand || (!stand.trainer && !vollendet(stand))) { this.scene.start('Trainerwahl', { nr, verein, stand }); return; } // neue Karriere oder Spielstand aus der Zeit vor der Trainerwahl
    ton(this, 'titel', 0.6);
    this.scene.start(stand.lauf ? 'Spiel' : zielSzene(stand, 'Buero'), { stand, nr });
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
