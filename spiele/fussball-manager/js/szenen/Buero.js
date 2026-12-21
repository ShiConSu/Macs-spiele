import { BREITE, HOEHE } from '../daten.js';
import { T, F, K } from '../ui/thema.js';
import { text, zahl, knopf, wappen, tafel, stummKnopf, tippflaeche, balken, kuerze, hintergrund, chip, ton, hd, karte } from '../ui.js';
import { POSITIONEN, TAKTIKEN, FORMATIONEN, GELD, LIGEN } from '../daten/inhalte.js';
import {
  vereinsDaten, eigenerVerein, spielerVon, plaetze, besteElf, setzeFormation, setzeSpieler, pruefeAufstellung,
  tabelleSortiert, platz, naechstesSpiel, saisonVorbei, stufeVon, wochenGehaelter, saisonFinanzen, ungelesen, euro, verfuegbar, ausfallGrund
} from '../kern/liga.js';
import { starteSpieltag, startePokal } from '../kern/spieltag.js';
import { pokalFaellig, imPokal, rundenName } from '../kern/pokal.js';
import { positionsStaerke, staerke, frischeFaktor } from '../kern/spieler.js';
import { speichern, exportText, importText, MAX_DATEI } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { dateiSpeichern, dateiLaden } from '../datei.js';
import { meldeBereit } from '../test.js';
import { zeichneTransfers, zeichneVerhandlung, zeichneProfil, oeffneProfil, oeffneVerhandlung, abgeben, verlaengernKlick, schliesse } from './transfers.js';
import { aufListe, fenster, gehaltsWunsch } from '../kern/transfer.js';
import { zeichneVerein, ANSICHTEN } from './verein.js';
import { setzePreis, setzePersonal, aktionPlanen, kapazitaet } from '../kern/verein.js';
import { zeichneTraining, TRAINING_ANSICHTEN, waehleTraining, lagerBuchen, jugendHoch, jugendWeg } from './training.js';
import { zeichneTabelle, TABELLEN_ANSICHTEN } from './ligen.js';
import { zeichneAkte, oeffneAkte, schliesseAkte } from './akte.js';
import { annehmen as jobAnnehmen, ablehnen as jobAblehnen } from './vorstand.js';
import { karriere } from '../kern/karriere.js';
import { zeichnePost, POST_ANSICHTEN, offeneEntscheidungen, entscheidungZu, optionen, waehle } from './post.js';
import { medien, neuesEreignis, neuePresse } from '../kern/medien.js';
import { zufall } from '../kern/zufall.js';

const BEREICHE = ['Aufstellung', 'Kader', 'Training', 'Transfers', 'Post', 'Tabelle', 'Verein', 'Menü'];
const OBEN = 92, UNTEN = 632; // Inhaltsfläche zwischen Kopfleiste und Reitern
const POS_REIHE = ['TW', 'AB', 'MF', 'ST'];
// Reiter der unteren Leiste: gezeichnetes Symbol, Name darunter, Zähler oben rechts.
function reiterKnopf(s, x, y, name, aktion) {
  const c = s.add.container(x, y);
  const r = s.add.rectangle(0, 0, 150, 70, F.akzent, 0).setRounded(16);
  const g = s.add.graphics({ x: 0, y: -14 });
  const t = text(s, 0, 18, name, 24, T.leise, { fontStyle: 'bold' }).setOrigin(0.5);
  const kreis = s.add.circle(22, -26, 13, F.akzent).setVisible(false);
  const zahlText = text(s, 22, -26, '', 18, T.akzentText, { fontStyle: 'bold', fontFamily: '"Barlow Condensed", Barlow, sans-serif' }).setOrigin(0.5);
  c.add([r, g, t, kreis, zahlText]); c.setSize(154, 72).setInteractive({ useHandCursor: true });
  c.t = t; c.aktiv = true;
  const zeichne = an => { r.setFillStyle(F.akzent, an ? 0.14 : 0); t.setColor(an ? T.akzent : T.leise); symbol(g, name, an ? F.akzent : F.leise); };
  c.setFarbe = f => { zeichne(f === K.wahl); return c; };
  c.zaehler = (inhalt, farbe) => { kreis.setVisible(!!inhalt).setFillStyle(farbe); zahlText.setText(inhalt); return c; };
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { ton(s, 'klick', 0.5); s.tweens.add({ targets: c, scale: 0.95, duration: 60, yoyo: true }); aktion(); });
  zeichne(false);
  return c;
}

// Einfache Symbole aus Linien, 28 × 24 Spielpixel, Mitte bei (0, 0).
function symbol(g, name, f) {
  g.clear().lineStyle(2.5, f, 1).fillStyle(f, 1);
  if (name === 'Aufstellung') { g.strokeRoundedRect(-14, -11, 28, 22, 3).lineBetween(0, -11, 0, 11).strokeCircle(0, 0, 5); }
  else if (name === 'Kader') { for (const yy of [-8, 0, 8]) { g.fillCircle(-11, yy, 2.5); g.lineBetween(-5, yy, 13, yy); } }
  else if (name === 'Training') { g.strokeCircle(0, 2, 10).lineBetween(0, 2, 0, -4).lineBetween(0, 2, 5, 5).lineBetween(-3, -12, 3, -12).lineBetween(0, -12, 0, -8); }
  else if (name === 'Transfers') { g.lineBetween(-13, -5, 11, -5).fillTriangle(13, -5, 7, -10, 7, 0).lineBetween(13, 5, -11, 5).fillTriangle(-13, 5, -7, 0, -7, 10); }
  else if (name === 'Post') { g.strokeRoundedRect(-14, -10, 28, 20, 3).lineBetween(-13, -8, 0, 2).lineBetween(13, -8, 0, 2); }
  else if (name === 'Tabelle') { g.fillRect(-13, 2, 7, 9).fillRect(-3, -4, 7, 15).fillRect(7, -11, 7, 22); }
  else if (name === 'Verein') { g.strokePoints([{ x: -13, y: -1 }, { x: 0, y: -12 }, { x: 13, y: -1 }, { x: 13, y: 11 }, { x: -13, y: 11 }], true).strokeRect(-4, 3, 8, 8); }
  else { for (const yy of [-8, 0, 8]) g.lineBetween(-12, yy, 12, yy); }
}

const runde1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');

// Das Trainerbüro: Kopfleiste, sieben Bereiche unten, Inhalt dazwischen.
export class Buero extends Phaser.Scene {
  constructor() { super('Buero'); }
  create({ stand, nr, bereich = 'Aufstellung' }) {
    hd(this);
    this.stand = stand; this.nr = nr;
    if (stand.lauf) { this.scene.start('Spiel', { stand, nr }); return; } // laufender Spieltag geht vor
    this.auswahl = { platz: -1, spieler: 0 }; this.seite = { liste: 0, kader: 0, post: 0, zeitung: 0 }; this.postAnsicht = 'briefe'; this.postOffen = stand.post[0]?.nr ?? 0;
    this.menueWunsch = ''; this.meldungText = '';
    this.transfer = { ansicht: 'markt', pos: '', alter: '', sortierung: 'staerke', nurListe: false, seite: 0 }; this.fenster = null; this.meldung = ''; this.vereinAnsicht = 'finanzen'; this.trainingAnsicht = 'plan'; this.jugendFrage = 0; this.tabellenAnsicht = 'liga'; this.wechselFrage = '';
    const b = BREITE, h = HOEHE;
    hintergrund(this);

    // Kopfleiste
    this.add.rectangle(0, 0, b, 84, F.nacht, 0.72).setOrigin(0);
    this.add.rectangle(0, 84, b, 1, F.karteRand, 0.14).setOrigin(0);
    const vd = vereinsDaten(stand.eigen);
    wappen(this, 46, 42, vd, 60);
    zahl(this, 88, 4, vd.name, 36, T.text, { letterSpacing: 0.5 });
    this.kopfInfo = text(this, 88, 48, '', 24, T.leise, { fontStyle: 'bold' });
    this.zielChip = chip(this, 0, 60, '', { groesse: 22 });
    this.kasseText = zahl(this, 822, 42, '', 38, T.text).setOrigin(1, 0.5);
    stummKnopf(this, 902, 42);
    this.spielKnopf = knopf(this, 1124, 42, 268, 64, '', () => this.zumSpiel(), { groesse: 32, schrift: 'zahl', glanz: true });

    // Reiter unten: Symbol, Name, Zähler
    this.add.rectangle(0, 640, b, 80, F.nacht, 0.92).setOrigin(0);
    this.add.rectangle(0, 640, b, 1, F.karteRand, 0.14).setOrigin(0);
    this.reiter = BEREICHE.map((name, i) => reiterKnopf(this, 80 + i * 160, 680, name, () => { this.fenster = null; this.meldung = ''; this.zeige(name); }));
    this.inhalt = this.add.container(0, 0);
    this.zeige(bereich);
    meldeBereit(this);
  }

  aktualisiereKopf() {
    const s = this.stand, n = s.plan.length;
    const pokalAbend = pokalFaellig(s) && imPokal(s);
    this.kopfInfo.setText(`${s.saison} · ${LIGEN[stufeVon(s)].kurz} · ` + (pokalAbend ? `Pokal, ${rundenName(s.pokal.runde)}` : saisonVorbei(s) ? 'Saison beendet' : `Spieltag ${s.spieltag + 1}/${n}`) + (s.spieltag ? ` · Platz ${platz(s)}` : ''));
    this.zielChip.setInhalt(`Ziel Platz ${s.ziel}`).setX(this.kopfInfo.x + this.kopfInfo.width + 12);
    this.kasseText.setText(euro(s.kasse)).setColor(s.kasse < 0 ? T.schlecht : T.text);
    const raus = karriere(s).entlassen;
    this.spielKnopf.t.setText(raus ? 'ENTLASSEN' : pokalAbend ? 'ZUM POKAL ▶' : saisonVorbei(s) ? 'SAISONABSCHLUSS' : 'ZUM SPIEL ▶');
    this.spielKnopf.setAktiv(!raus && (saisonVorbei(s) || pruefeAufstellung(eigenerVerein(s)).ok));
    const post = ungelesen(s);
    const frage = offeneEntscheidungen(s);
    this.reiter[BEREICHE.indexOf('Post')].zaehler(frage ? '!' : post ? String(post) : '', frage ? F.gelb : F.akzent);
    const ang = s.markt.angebote.length;
    this.reiter[BEREICHE.indexOf('Transfers')].zaehler(ang ? String(ang) : '', F.akzent);
    BEREICHE.forEach((name, i) => this.reiter[i].setFarbe(name === this.bereich ? K.wahl : K.flaeche));
  }

  zeige(bereich) {
    // Nach der Entlassung zählt nur noch die Wahl des neuen Vereins (Post, Tabellen und Menü bleiben offen)
    if (karriere(this.stand).entlassen && !['Post', 'Tabelle', 'Menü', 'Verein'].includes(bereich)) bereich = 'Verein';
    if (karriere(this.stand).entlassen && bereich === 'Verein') this.vereinAnsicht = 'vorstand';
    this.bereich = bereich;
    this.inhalt.removeAll(true);
    this[`zeichne${{ Aufstellung: 'Aufstellung', Kader: 'Kader', Training: 'Training', Transfers: 'Transfers', Post: 'Post', Tabelle: 'Tabelle', Verein: 'Verein', 'Menü': 'Menue' }[bereich]}`]();
    if (this.fenster?.art === 'verhandlung') zeichneVerhandlung(this);
    else if (this.fenster?.art === 'profil') zeichneProfil(this);
    else if (this.fenster?.art === 'akte') zeichneAkte(this);
    this.aktualisiereKopf();
  }
  neu() { this.zeige(this.bereich); }
  rein(...objekte) { this.inhalt.add(objekte.flat()); return objekte[0]; }
  sichern() { speichern(this.stand, this.nr); }

  // ---------- Aufstellung ----------
  zeichneAufstellung() {
    const v = eigenerVerein(this.stand), slots = plaetze(v);
    const fx = 16, fy = OBEN + 6, fb = 640, fh = UNTEN - OBEN - 6;
    const g = this.rein(this.add.graphics());
    g.fillStyle(0x000000, 0.25).fillRoundedRect(fx, fy + 6, fb, fh, 16);
    g.fillStyle(F.rasen1).fillRoundedRect(fx, fy, fb, fh, 16);
    for (let i = 1; i < 7; i += 2) g.fillStyle(F.rasen2).fillRect(fx + i * fb / 8, fy, fb / 8, fh);
    g.lineStyle(2, 0xffffff, 0.55).strokeRect(fx + 12, fy + 12, fb - 24, fh - 24).lineBetween(fx + fb / 2, fy + 12, fx + fb / 2, fy + fh - 12).strokeCircle(fx + fb / 2, fy + fh / 2, 58);
    g.strokeRect(fx + 12, fy + fh / 2 - 120, 92, 240).strokeRect(fx + fb - 104, fy + fh / 2 - 120, 92, 240);
    this.rein(text(this, fx + fb - 24, fy + 20, 'Angriff ▶', 24, T.text2, { fontStyle: 'bold' }).setOrigin(1, 0).setAlpha(0.8));

    // Plätze: eigenes Tor links, Angriff rechts
    slots.forEach((sl, i) => {
      const x = fx + 44 + (1 - sl.y) * (fb - 88), y = fy + sl.x * fh, sp = spielerVon(v, v.aufstellung[i]);
      const gewaehlt = this.auswahl.platz === i, fremd = sp && sp.pos !== sl.pos;
      const kreis = this.rein(this.add.circle(x, y - 10, 30, POSITIONEN[sl.pos].farbe).setStrokeStyle(gewaehlt ? 6 : 3, gewaehlt ? F.gelb : 0xffffff, gewaehlt ? 1 : 0.8));
      kreis.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.tippePlatz(i));
      this.rein(text(this, x, y - 10, sp ? String(Math.round(positionsStaerke(sp, sl.pos) * frischeFaktor(sp))) : sl.pos, 26, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
      this.rein(text(this, x, y + 24, sp ? kuerze(sp.name, 11) : '–', 22, fremd ? T.gelb : T.text, { stroke: T.grund, strokeThickness: 4 }).setOrigin(0.5, 0));
    });

    // Rechts: Formation, Taktik, Spielerliste
    const rx = 672;
    Object.keys(FORMATIONEN).forEach((f, i) => this.rein(knopf(this, rx + 57 + i * 119, OBEN + 40, 113, 64, f, () => { setzeFormation(v, f); this.auswahl.platz = -1; this.sichern(); this.neu(); }, { farbe: f === v.formation ? K.wahl : K.flaeche, groesse: 24 })));
    TAKTIKEN.forEach((t, i) => this.rein(knopf(this, rx + 72 + i * 150, OBEN + 112, 144, 64, t.name, () => { v.taktik = t.id; this.sichern(); this.neu(); }, { farbe: t.id === v.taktik ? K.wahl : K.flaeche, groesse: 22 })));
    this.rein(knopf(this, rx + 518, OBEN + 112, 140, 64, 'Beste Elf', () => { besteElf(v); this.auswahl.platz = -1; this.sichern(); this.neu(); }, { farbe: K.flaeche, groesse: 24 }));

    const p = pruefeAufstellung(v), sl = slots[this.auswahl.platz];
    this.rein(text(this, rx, OBEN + 156, sl ? `Spieler für ${POSITIONEN[sl.pos].name} wählen` : 'Erst Platz, dann Spieler antippen', 24, sl ? T.gelb : T.text2));
    this.rein(text(this, rx, OBEN + 186, p.grund, 24, p.warnung ? T.gelb : T.gut));

    const liste = this.sortierteListe(v, sl?.pos), proSeite = 6, seiten = Math.ceil(liste.length / proSeite);
    this.seite.liste = Math.min(this.seite.liste, seiten - 1);
    this.rein(text(this, rx + 436, OBEN + 180, `${this.seite.liste + 1}/${seiten}`, 24, T.leise).setOrigin(1, 0.5));
    this.rein(knopf(this, rx + 478, OBEN + 180, 64, 56, '◀', () => { this.seite.liste = (this.seite.liste + seiten - 1) % seiten; this.neu(); }, { farbe: K.flaeche, groesse: 26 }));
    this.rein(knopf(this, rx + 556, OBEN + 180, 64, 56, '▶', () => { this.seite.liste = (this.seite.liste + 1) % seiten; this.neu(); }, { farbe: K.flaeche, groesse: 26 }));
    liste.slice(this.seite.liste * proSeite, (this.seite.liste + 1) * proSeite).forEach((sp, i) => {
      const y = OBEN + 216 + i * 52, imTeam = v.aufstellung.includes(sp.id), gewaehlt = this.auswahl.spieler === sp.id;
      this.rein(tippflaeche(this, rx, y, 592, 48, () => this.tippeSpieler(sp.id), { farbe: gewaehlt ? F.gelb : imTeam ? K.wahl : 0xffffff, alpha: gewaehlt ? 0.22 : imTeam ? 0.1 : 0.04, rand: gewaehlt ? 0.9 : imTeam ? 0.5 : 0.08, randFarbe: gewaehlt ? F.gelb : imTeam ? F.akzent : F.karteRand }));
      this.rein(this.add.circle(rx + 24, y + 24, 19, POSITIONEN[sp.pos].farbe), text(this, rx + 24, y + 24, sp.pos, 20, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
      this.rein(text(this, rx + 52, y + 24, kuerze(`${sp.vorname[0]}. ${sp.name}`, 17), 24).setOrigin(0, 0.5));
      if (imTeam) this.rein(text(this, rx + 300, y + 24, '✓', 26, T.gut, { fontStyle: 'bold' }).setOrigin(0.5));
      if (verfuegbar(sp)) this.rein(text(this, rx + 330, y + 24, `${sp.alter} J.`, 24, T.text2).setOrigin(0, 0.5));
      else if (sp.verletzt > 0) this.rein(text(this, rx + 320, y + 24, `✚ ${sp.verletzt} Sp.`, 22, T.schlecht).setOrigin(0, 0.5));
      else this.rein(...karte(this, rx + 330, y + 24, 'rot'), text(this, rx + 346, y + 24, `${sp.sperre} Sp.`, 22, T.text2).setOrigin(0, 0.5)); // gesperrt
      this.rein(balken(this, rx + 410, y + 24, 80, 12, sp.frische / 100));
      const wert = sl ? positionsStaerke(sp, sl.pos) : staerke(sp);
      this.rein(text(this, rx + 580, y + 24, runde1(wert), 26, T.text, { fontStyle: 'bold' }).setOrigin(1, 0.5));
    });
  }

  sortierteListe(v, pos) {
    const l = [...v.kader];
    if (pos) return l.sort((a, b) => positionsStaerke(b, pos) * frischeFaktor(b) - positionsStaerke(a, pos) * frischeFaktor(a));
    return l.sort((a, b) => POS_REIHE.indexOf(a.pos) - POS_REIHE.indexOf(b.pos) || staerke(b) - staerke(a));
  }

  // Erst Platz, dann Spieler, oder umgekehrt. Zweimal derselbe Platz hebt die Auswahl auf.
  tippePlatz(i) {
    const v = eigenerVerein(this.stand);
    if (this.auswahl.spieler) { setzeSpieler(v, i, this.auswahl.spieler); this.auswahl = { platz: -1, spieler: 0 }; this.sichern(); }
    else this.auswahl.platz = this.auswahl.platz === i ? -1 : i;
    this.seite.liste = 0; this.neu();
  }
  tippeSpieler(id) {
    const v = eigenerVerein(this.stand);
    if (this.auswahl.platz >= 0) { setzeSpieler(v, this.auswahl.platz, id); this.auswahl = { platz: -1, spieler: 0 }; this.sichern(); }
    else this.auswahl.spieler = this.auswahl.spieler === id ? 0 : id;
    this.neu();
  }

  zeichneTransfers() { zeichneTransfers(this); }
  zeichneTraining() { zeichneTraining(this); }

  // ---------- Kader ----------
  zeichneKader() {
    const v = eigenerVerein(this.stand), liste = this.sortierteListe(v), proSeite = 9, seiten = Math.ceil(liste.length / proSeite);
    const x = 16, y0 = OBEN + 8;
    this.rein(tafel(this, x, y0, 1248, UNTEN - y0));
    const spalten = [['Pos', 12], ['Name', 92], ['Alter', 360], ['Tec', 450], ['Tmp', 520], ['Kra', 590], ['Üb', 660], ['Tor', 720], ['Stärke', 800], ['Lohn/Wo.', 900], ['Vertrag', 1015], ['Marktwert', 1236]];
    spalten.forEach(([n, sx], i) => this.rein(text(this, x + sx, y0 + 12, n, 24, T.leise).setOrigin(i === spalten.length - 1 ? 1 : 0, 0)));
    liste.slice(this.seite.kader * proSeite, (this.seite.kader + 1) * proSeite).forEach((sp, i) => {
      const y = y0 + 48 + i * 44, imTeam = v.aufstellung.includes(sp.id);
      this.rein(tippflaeche(this, x + 4, y, 1240, 40, () => oeffneProfil(this, sp.id), { farbe: imTeam ? K.wahl : 0xffffff, alpha: imTeam ? 0.09 : 0.03, rand: 0 }));
      this.rein(this.add.circle(x + 34, y + 20, 17, POSITIONEN[sp.pos].farbe), text(this, x + 34, y + 20, sp.pos, 20, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
      const zelle = (inhalt, sx, rechts = false, farbe = T.text) => this.rein(text(this, x + sx, y + 20, String(inhalt), 24, farbe).setOrigin(rechts ? 1 : 0, 0.5));
      const liste = aufListe(this.stand, sp) ? ' · L' : '';
      // Name, dahinter Symbole: Rote Karte = gesperrt (Spiele), Gelbe Karte = Gelbe Karten auf dem Konto, ✚ = verletzt
      const name = this.rein(text(this, x + 92, y + 20, kuerze(`${sp.vorname} ${sp.name}`, sp.sperre > 0 || sp.verletzt > 0 || sp.gelb > 0 ? 15 : 20 - liste.length) + liste, 24, liste ? T.gelb : T.text).setOrigin(0, 0.5));
      let nx = x + 92 + name.width + 14;
      if (sp.verletzt > 0) { const t = text(this, nx - 4, y + 20, `✚ ${sp.verletzt}`, 22, T.schlecht, { fontStyle: 'bold' }).setOrigin(0, 0.5); this.rein(t); nx += t.width + 14; }
      if (sp.sperre > 0) { this.rein(...karte(this, nx, y + 20, 'rot', sp.sperre)); nx += 40; }
      if (sp.gelb > 0 && nx < x + 330) this.rein(...karte(this, nx, y + 20, 'gelb', sp.gelb));
      zelle(sp.alter, 360);
      ['tec', 'tmp', 'kra', 'ueb', 'tor'].forEach((k, j) => zelle(sp.werte[k], [450, 520, 590, 660, 720][j], false, sp.werte[k] >= 14 ? T.gut : sp.werte[k] <= 5 ? T.leise : T.text));
      zelle(runde1(staerke(sp)), 800, false, T.gelb);
      zelle(euro(sp.vertrag.gehalt), 900);
      zelle(sp.vertrag.bis, 1015, false, sp.vertrag.bis <= this.stand.saison ? T.gelb : T.text);
      zelle(euro(sp.marktwert), 1236, true);
    });
    this.rein(text(this, x + 12, UNTEN - 20, `Antippen: Vertrag/Verkauf · Grün = Elf · ✚ verletzt · Karten: Sperre, Gelb-Konto · L = Liste · Gelbes Datum = endet`, 22, T.leise).setOrigin(0, 1));
    this.rein(knopf(this, 1100, UNTEN - 36, 64, 56, '◀', () => { this.seite.kader = (this.seite.kader + seiten - 1) % seiten; this.neu(); }, { farbe: K.flaeche, groesse: 26 }));
    this.rein(knopf(this, 1180, UNTEN - 36, 64, 56, '▶', () => { this.seite.kader = (this.seite.kader + 1) % seiten; this.neu(); }, { farbe: K.flaeche, groesse: 26 }));
  }

  // ---------- Post (Briefe mit Entscheidungen, Zeitung) ----------
  zeichnePost() { zeichnePost(this); }

  // ---------- Tabelle (eigene Liga, andere Ligen, Pokal) ----------
  zeichneTabelle() { zeichneTabelle(this); }

  // ---------- Verein (Finanzen, Sponsoren, Stadion, Fans & Shop, Personal) ----------
  zeichneVerein() { zeichneVerein(this); }

  // ---------- Menü ----------
  zeichneMenue() {
    const b = BREITE, y0 = OBEN + 8;
    this.rein(tafel(this, 290, y0, 700, UNTEN - y0));
    this.rein(text(this, b / 2, y0 + 30, `Spielstand ${this.nr}`, 32, T.text, { fontStyle: 'bold' }).setOrigin(0.5));
    this.rein(text(this, b / 2, y0 + 74, 'Wird nach jeder Änderung automatisch gespeichert.', 24, T.text2).setOrigin(0.5));
    this.rein(knopf(this, b / 2, y0 + 150, 520, 72, 'Spielstand als Datei sichern', () => this.exportieren(), { groesse: 28 }));
    const wirklich = this.menueWunsch === 'import';
    this.rein(knopf(this, b / 2, y0 + 240, 520, 72, wirklich ? 'Wirklich ersetzen? Datei wählen' : 'Spielstand aus Datei laden', () => this.importieren(), { farbe: wirklich ? K.gefahr : K.flaeche, groesse: 28 }));
    this.rein(knopf(this, b / 2, y0 + 330, 520, 72, 'Zum Titelbild', () => { this.sichern(); this.scene.start('Titel'); }, { farbe: K.flaeche, groesse: 28 }));
    this.rein(text(this, b / 2, y0 + 410, this.meldungText, 26, T.gelb, { align: 'center', wordWrap: { width: 640 } }).setOrigin(0.5, 0));
  }
  exportieren() {
    const ok = dateiSpeichern(exportText(this.stand), `tabellenfuehrer-saison-${this.stand.saison}-spieltag-${this.stand.spieltag}.json`);
    this.meldungText = ok ? 'Datei wird heruntergeladen. Bewahre sie gut auf.' : 'Sichern hat nicht geklappt.';
    this.menueWunsch = ''; this.neu();
  }
  async importieren() {
    if (this.menueWunsch !== 'import') { this.menueWunsch = 'import'; this.meldungText = 'Der aktuelle Spielstand wird dabei ersetzt.'; this.neu(); return; }
    this.menueWunsch = '';
    const inhalt = await dateiLaden(MAX_DATEI);
    const e = inhalt === null ? { ok: false, grund: 'Keine Datei geladen' } : importText(inhalt);
    if (!e.ok) { this.meldungText = e.grund + '.'; this.neu(); return; }
    speichern(e.stand, this.nr);
    this.scene.start('Buero', { stand: e.stand, nr: this.nr, bereich: 'Post' });
  }

  // ---------- Spieltag ----------
  zumSpiel() {
    if (karriere(this.stand).entlassen) { this.zeige('Verein'); return; }
    const pokalAbend = pokalFaellig(this.stand) && imPokal(this.stand);
    if (!pokalAbend && saisonVorbei(this.stand)) { this.scene.start('Ende', { stand: this.stand, nr: this.nr }); return; }
    if (!pruefeAufstellung(eigenerVerein(this.stand)).ok) { this.zeige('Aufstellung'); return; }
    if (pokalAbend) startePokal(this.stand); // Pokal unter der Woche, eigener Termin vor dem nächsten Ligaspiel
    else starteSpieltag(this.stand); // ab jetzt läuft der Spieltag und wird mitgespeichert
    this.sichern();
    this.scene.start('Spiel', { stand: this.stand, nr: this.nr });
  }

  zustand() {
    const v = eigenerVerein(this.stand);
    return { szene: 'Buero', bereich: this.bereich, saison: this.stand.saison, spieltag: this.stand.spieltag + 1, platz: platz(this.stand), formation: v.formation, taktik: v.taktik, gueltig: pruefeAufstellung(v).ok, kasse: this.stand.kasse, ungelesen: ungelesen(this.stand), fenster: fenster(this.stand), kader: v.kader.length, angebote: this.stand.markt.angebote.length, overlay: this.fenster?.art ?? '', liga: stufeVon(this.stand), verein: this.stand.eigen, entlassen: karriere(this.stand).entlassen };
  }

  // Selbsttest: Spielregeln plus Oberfläche. Stellt seinen Zustand selbst her und setzt danach den ganzen Spielstand zurück.
  async selbsttest() {
    const t = regelTests(), ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });
    const sicherung = JSON.stringify(this.stand), vorher = this.bereich, filter = { ...this.transfer }, vAnsicht = this.vereinAnsicht, tAnsicht = this.trainingAnsicht, tabAnsicht = this.tabellenAnsicht, pAnsicht = this.postAnsicht, pOffen = this.postOffen;
    try {
      const v = eigenerVerein(this.stand);
      let fehler = '';
      for (const b of BEREICHE) { try { this.zeige(b); } catch (e) { fehler += b + ': ' + e.message + ' '; } }
      ok('Oberfläche: alle Bereiche lassen sich öffnen', !fehler, fehler || undefined);
      this.zeige('Aufstellung'); besteElf(v); this.auswahl = { platz: -1, spieler: 0 };
      const bank = v.kader.find(s => !v.aufstellung.includes(s.id));
      this.tippePlatz(4); this.tippeSpieler(bank.id);
      ok('Oberfläche: Platz antippen, dann Spieler, setzt ihn ein', v.aufstellung[4] === bank.id && pruefeAufstellung(v).ok);
      const zweiter = v.kader.find(s => !v.aufstellung.includes(s.id));
      this.tippeSpieler(zweiter.id); this.tippePlatz(6);
      ok('Oberfläche: Spieler antippen, dann Platz, setzt ihn ein', v.aufstellung[6] === zweiter.id && pruefeAufstellung(v).ok);
      setzeFormation(v, '4-3-3'); this.neu();
      ok('Oberfläche: Formation 4-3-3 hat 3 Stürmer auf dem Feld', plaetze(v).filter(p => p.pos === 'ST').length === 3 && pruefeAufstellung(v).ok);
      // Transfers: Filter, Verhandlung, Profil
      this.stand.spieltag = 0; this.stand.kasse = Math.max(this.stand.kasse, 50000); // Fenster offen, Geld da
      if (v.kader.length >= 24) v.kader.length = 20;
      besteElf(v);
      let tfehler = '';
      for (const ansicht of ['markt', 'angebote', 'verlauf']) for (const pos of ['', 'TW', 'ST']) { try { Object.assign(this.transfer, { ansicht, pos }); this.zeige('Transfers'); } catch (e) { tfehler += ansicht + pos + ': ' + e.message + ' '; } }
      ok('Oberfläche: Transfermarkt mit allen Ansichten und Filtern zeichnet', !tfehler, tfehler || undefined);
      Object.assign(this.transfer, { ansicht: 'markt', pos: '' });
      const frei = this.stand.markt.vereinslos[0];
      if (frei) {
        this.stand.markt.versuche = {};
        oeffneVerhandlung(this, frei.id);
        const offen = this.fenster?.art === 'verhandlung';
        this.fenster.gehalt = Math.max(this.fenster.gehalt, gehaltsWunsch(this.stand, frei, true, this.fenster.laufzeit));
        const e = abgeben(this);
        ok('Oberfläche: Vereinslosen per Verhandlungsfenster verpflichten', offen && (e.ok ? v.kader.includes(frei) && !this.fenster : e.endgueltig), e.grund);
      }
      const eigener = v.kader[0];
      oeffneProfil(this, eigener.id);
      this.fenster.laufzeit = 3; this.fenster.gehalt = gehaltsWunsch(this.stand, eigener, false, 3);
      const ve = verlaengernKlick(this);
      ok('Oberfläche: Vertrag im Spielerprofil verlängern', ve.ok && eigener.vertrag.bis === this.stand.saison + 3, ve.grund);
      oeffneAkte(this, eigener.id);
      const akteOffen = this.fenster?.art === 'akte' && this.fenster.zurueck?.art === 'profil';
      schliesseAkte(this);
      ok('Oberfläche: Laufbahn öffnet sich aus dem Profil und kehrt dorthin zurück', akteOffen && this.fenster?.art === 'profil');
      const fremd1 = Object.values(this.stand.vereine).find(x => x.id !== this.stand.eigen).kader[0];
      oeffneVerhandlung(this, fremd1.id); oeffneAkte(this, fremd1.id);
      ok('Oberfläche: Laufbahn eines fremden Spielers zeichnet aus der Verhandlung', this.fenster?.art === 'akte' && this.fenster.zurueck?.art === 'verhandlung');
      this.fenster = null;
      schliesse(this);
      ok('Oberfläche: Fenster schließt', this.fenster === null && this.zustand().overlay === '');
      // Verein: alle Ansichten, Preis, Personal, Aktion
      let vfehler = '';
      for (const [id] of ANSICHTEN) { try { this.vereinAnsicht = id; this.zeige('Verein'); } catch (e) { vfehler += id + ': ' + e.message + ' '; } }
      ok('Oberfläche: Verein mit Finanzen, Sponsoren, Stadion, Fans & Shop, Personal zeichnet', !vfehler, vfehler || undefined);
      const vs = this.stand.verein, preisVorher = vs.preise.steh;
      setzePreis(this.stand, 'steh', preisVorher + 2); setzePersonal(this.stand, 'physio', 2); const ap = aktionPlanen(this.stand, 'autogramm'); this.vereinAnsicht = 'fans'; this.neu();
      // Training und Jugend
      let trfehler = '';
      for (const [id] of TRAINING_ANSICHTEN) { try { this.trainingAnsicht = id; this.zeige('Training'); } catch (e) { trfehler += id + ': ' + e.message + ' '; } }
      ok('Oberfläche: Training mit Trainingsplan und Jugend zeichnet', !trfehler, trfehler || undefined);
      this.trainingAnsicht = 'plan'; waehleTraining(this, { schwerpunkt: 'technik', intensitaet: 'hart' });
      this.stand.spieltag = 0; this.stand.training.lager = ''; this.stand.kasse = Math.max(this.stand.kasse, 50000); const kv = this.stand.kasse, lg = lagerBuchen(this);
      ok('Oberfläche: Trainingsplan wählen und Trainingslager buchen', this.stand.training.schwerpunkt === 'technik' && this.stand.training.intensitaet === 'hart' && lg.ok && this.stand.kasse === kv - 3000);
      this.trainingAnsicht = 'jugend'; if (v.kader.length >= 24) v.kader.length = 20;
      const tal = this.stand.jugend.spieler[0], tal2 = this.stand.jugend.spieler[1];
      const hz = tal ? jugendHoch(this, tal.id) : { ok: false, grund: 'keine Jugend' };
      const w1 = tal2 ? jugendWeg(this, tal2.id) : null, w2 = tal2 ? jugendWeg(this, tal2.id) : null;
      ok('Oberfläche: Talent zu den Profis holen, Entlassen braucht zweites Tippen', hz.ok && v.kader.includes(tal) && w1?.frage && w2?.ok && !this.stand.jugend.spieler.includes(tal2), hz.grund);
      // Tabellen, Pokal, Vorstand
      let lfehler = '';
      for (const [id] of TABELLEN_ANSICHTEN) { try { this.tabellenAnsicht = id; this.zeige('Tabelle'); } catch (e) { lfehler += id + ': ' + e.message + ' '; } }
      ok('Oberfläche: Tabelle mit eigener Liga, anderen Ligen und Pokal zeichnet', !lfehler, lfehler || undefined);
      const k = karriere(this.stand), fremd = this.stand.ligen[0].find(id => id !== this.stand.eigen);
      k.angebote = [fremd]; this.vereinAnsicht = 'vorstand'; this.zeige('Verein');
      const nein = jobAblehnen(this, fremd);
      ok('Oberfläche: Vorstand zeigt Angebote, Absage entfernt sie', nein.ok && !k.angebote.length);
      k.entlassen = true; k.grund = 'Test.'; k.angebote = [fremd]; this.zeige('Transfers');
      const gesperrt = this.bereich === 'Verein' && this.vereinAnsicht === 'vorstand' && !this.spielKnopf.aktiv;
      const frage = jobAnnehmen(this, fremd);
      ok('Oberfläche: nach der Entlassung führt alles zum Vorstand, Annehmen fragt nach', gesperrt && frage.frage && this.stand.eigen !== fremd);
      k.entlassen = false; k.angebote = []; this.wechselFrage = '';
      // Post: Ereignis entscheiden, Pressefrage beantworten, Zeitung
      const m = medien(this.stand), rz = zufall(5); m.ereignis = null; m.presse = null; m.gesehen = [];
      const ev = neuesEreignis(this.stand, rz, 'maskottchen'); this.postAnsicht = 'briefe'; this.postOffen = ev.nr; this.seite.post = 0; this.zeige('Post');
      const knoepfe = optionen(this.stand, entscheidungZu(this.stand, ev.nr)), fansV = this.stand.verein.fans;
      const ew = waehle(this, 'ereignis', 0);
      ok('Oberfläche: Ereignis im Posteingang zeigt Wahlmöglichkeiten und entscheidet', knoepfe.length === 3 && knoepfe[0].info.includes('Fans +4') && ew.ok && this.stand.verein.fans === Math.min(100, fansV + 4) && !m.ereignis && !offeneEntscheidungen(this.stand));
      const pr = neuePresse(this.stand, { zahl: () => 0, wahl: a => a[0] }); this.postOffen = pr.nr; this.neu();
      const pw = waehle(this, 'presse', 'selbstbewusst');
      ok('Oberfläche: Pressefrage beantworten', pw.ok && m.presse.antwort === 'selbstbewusst' && entscheidungZu(this.stand, pr.nr) === '');
      let zfehler = '';
      for (const [id] of POST_ANSICHTEN) { try { this.postAnsicht = id; this.zeige('Post'); } catch (e) { zfehler += id + ': ' + e.message + ' '; } }
      m.zeitung = Array.from({ length: 30 }, (_, i) => ({ saison: this.stand.saison, spieltag: 1 + (i % 14), titel: 'Schlagzeile Nummer ' + i })); this.seite.zeitung = 4; this.postAnsicht = 'zeitung';
      try { this.zeige('Post'); } catch (e) { zfehler += 'voll: ' + e.message; }
      ok('Oberfläche: Briefe und Zeitung zeichnen (auch volle Zeitung mit Blättern)', !zfehler && this.seite.zeitung === 4, zfehler || undefined);
      ok('Oberfläche: Eintrittspreis, Personal und Aktion lassen sich setzen', vs.preise.steh === preisVorher + 2 && vs.personal.physio === 2 && ap.ok && vs.aktion === 'autogramm' && kapazitaet(this.stand).steh > 0);
    } finally {
      const alt = JSON.parse(sicherung);
      for (const k of Object.keys(this.stand)) if (!(k in alt)) delete this.stand[k];
      Object.assign(this.stand, alt);
      this.auswahl = { platz: -1, spieler: 0 }; this.fenster = null; this.meldung = ''; this.transfer = filter; this.vereinAnsicht = vAnsicht; this.trainingAnsicht = tAnsicht; this.jugendFrage = 0; this.tabellenAnsicht = tabAnsicht; this.wechselFrage = ''; this.postAnsicht = pAnsicht; this.postOffen = pOffen; this.seite.post = 0; this.seite.zeitung = 0;
      this.zeige(vorher);
    }
    return t;
  }
}
