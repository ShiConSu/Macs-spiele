import { zeichneTrainerfenster } from './trainerfenster.js';
import { trainerMedaillon } from '../ui/trainerbild.js';
import { lagerPreis } from '../kern/geld.js';
import { BREITE, HOEHE } from '../daten.js';
import {
  text, fett, zahl, knopf, hauptknopf, auswahlKnopf, auswahlBlatt, wappen, tafel, stummKnopf, hintergrund, ton, hd, zeile, position, blaettern, balken, frische,
  umschalter, marke, zeichen, passend, runde1, sortierKopf, INHALT, KNOPF_H, T, F, K
} from '../ui.js';
import { LAUTSTAERKEN, lautstaerke, setzeLautstaerke } from '../ui/klang.js';
import { zeichneFeld } from '../ui/feld.js';
import { spielsymbol } from '../ui/symbole.js';
import { talentBild } from '../ui/talentkopf.js';
import { eigenartSymbol, eigenartName, binde } from '../ui/eigenart.js';
import { charakter, bindeText, kapitaenDerElf, setzeKapitaen } from '../kern/charakter.js';
import { eigenStufe, naechsteEigenStufe, verkaufsAerger } from '../kern/eigengewaechs.js';
import { zielSzene } from '../ui/fest.js';
import { SCHAERFE } from '../ui/thema.js';
import { POSITIONEN, TAKTIKEN, FORMATIONEN, WERTNAMEN } from '../daten/inhalte.js';
import {
  vereinsDaten, eigenerVerein, spielerVon, plaetze, besteElf, setzeFormation, setzeSpieler, pruefeAufstellung,
  platz, saisonVorbei, stufeVon, ungelesen, ungeleseneBerichte, euro, verfuegbar, wertAuf, belastbarkeit
} from '../kern/liga.js';
import { starteSpieltag, startePokal } from '../kern/spieltag.js';
import { pokalFaellig, imPokal } from '../kern/pokal.js';
import { staerke } from '../kern/spieler.js';
import { speichern, exportText, importText, MAX_DATEI } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { dateiSpeichern, dateiLaden } from '../datei.js';
import { meldeBereit } from '../test.js';
import { zeichneZentrale, kopfZeile, erledige } from './zentrale.js';
import { aufgaben, rotation } from '../kern/zentrale.js';
import { zeichneTransfers, zeichneVerhandlung, zeichneProfil, oeffneProfil, oeffneVerhandlung, abgeben, verlaengernKlick, schliesse, TRANSFER_ANSICHTEN } from './transfers.js';
import { aufListe, fenster, fensterHinweis, gehaltsWunsch } from '../kern/transfer.js';
import { zeichneVerein, ANSICHTEN } from './verein.js';
import { zeichneSponsorfenster } from './sponsorfenster.js';
import { setzePreis, setzePersonal, aktionPlanen, kapazitaet } from '../kern/verein.js';
import { personal, personVon, einstellen, trennen } from '../kern/stab.js';
import { sichtungFragen, sichtungStarten } from './sichtungstag.js';
import { zeichneTraining, TRAINING_ANSICHTEN, waehleTraining, lagerBuchen, jugendHoch, jugendWeg, sortiereEinzel } from './training.js';
import { zeichneTabelle, TABELLEN_ANSICHTEN } from './ligen.js';
import { zeichneAkte, oeffneAkte, schliesseAkte } from './akte.js';
import { annehmen as jobAnnehmen, ablehnen as jobAblehnen } from './vorstand.js';
import { karriere } from '../kern/karriere.js';
import { zeichnePost, postListe, POST_ANSICHTEN, offeneEntscheidungen, entscheidungZu, optionen, waehle } from './post.js';
import { medien, neuesEreignis } from '../kern/medien.js';
import { zufall } from '../kern/zufall.js';

// Alle Bildschirme des Büros. Fünf Hauptbereiche unten, ihre Ansichten als Reiter in der Kopfleiste.
const BEREICHE = ['Zentrale', 'Aufstellung', 'Kader', 'Training', 'Transfers', 'Post', 'Tabelle', 'Verein', 'Menü'];
// Welche Eigenschaft der Szene die Ansicht eines Bereichs hält
const ANSICHT_IN = { Training: 'trainingAnsicht', Post: 'postAnsicht', Tabelle: 'tabellenAnsicht', Verein: 'vereinAnsicht' };
const reiterAus = (bereich, liste) => liste.map(([id, name]) => ({ bereich, ansicht: id, name }));
export const HAUPT = [
  ['Zentrale', [{ bereich: 'Zentrale', name: 'Übersicht' }, ...reiterAus('Post', POST_ANSICHTEN)]],
  ['Team', [{ bereich: 'Aufstellung', name: 'Aufstellung' }, { bereich: 'Kader', name: 'Kader' }, ...reiterAus('Training', TRAINING_ANSICHTEN)]],
  ['Transfers', reiterAus('Transfers', TRANSFER_ANSICHTEN)],
  ['Liga', reiterAus('Tabelle', TABELLEN_ANSICHTEN)],
  ['Verein', reiterAus('Verein', ANSICHTEN)]
];
const POS_REIHE = ['TW', 'AB', 'MF', 'ST'];
const { x: X, y: Y, h: H, r: R, u: U } = INHALT;

// Symbole der Bereichsleiste, 32 × 32 Spielpixel, Mitte bei (0, 0).
function symbol(g, name, f) {
  g.clear().lineStyle(3, f, 1).fillStyle(f, 1);
  const linie = p => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath(); };
  if (name === 'Zentrale') { linie([[-13, -2], [0, -13], [13, -2], [13, 12], [-13, 12], [-13, -3]]); linie([[-4, 12], [-4, 3], [4, 3], [4, 12]]); }
  else if (name === 'Team') { g.strokeRoundedRect(-14, -11, 28, 22, 4); linie([[0, -11], [0, 11]]); g.strokeCircle(0, 0, 4.5); }
  else if (name === 'Transfers') { linie([[-13, -5], [12, -5]]); linie([[6, -11], [12, -5], [6, 1]]); linie([[13, 6], [-12, 6]]); linie([[-6, 0], [-12, 6], [-6, 12]]); }
  else if (name === 'Liga') { for (const [x, h] of [[-14, 11], [-4, 17], [6, 24]]) g.fillRoundedRect(x, 12 - h, 8, h, 3); }
  else if (name === 'Verein') { linie([[-14, 12], [-14, -3], [-9, -8], [0, -10], [9, -8], [14, -3], [14, 12], [-14, 12]]); linie([[-14, 2], [14, 2]]); linie([[-6, 12], [-6, 7], [6, 7], [6, 12]]); }
  else { linie([[-14, -7], [0, -7]]); linie([[9, -7], [14, -7]]); g.strokeCircle(4.5, -7, 4.5); linie([[-14, 7], [-9, 7]]); linie([[0, 7], [14, 7]]); g.strokeCircle(-4.5, 7, 4.5); }
}
// Eintrag der Bereichsleiste oben: Symbol, Name, gelbe Marke für offene Aufgaben. x = linker Rand.
function bereichsKnopf(s, x, y, name, aktion) {
  const c = s.add.container(0, y), g = s.add.graphics().setScale(0.7), t = fett(s, 0, 0, name, 28, T.leise).setOrigin(0, 0.5);
  const b = 22 + 10 + t.width + 40, links = -b / 2 + 12;
  g.setX(links + 11); t.setX(links + 32);
  c.add([g, t]); c.setX(x + b / 2).setSize(b, 56).setInteractive({ useHandCursor: true });
  c.breite = b;
  let m = null;
  c.name = name;
  c.waehle = an => { t.setColor(an ? T.akzent : T.leise); symbol(g, name, an ? F.akzent : F.leise); return c; };
  c.zaehler = n => { m?.destroy(); m = n ? marke(s, t.x + t.width + 16, 0, n) : null; if (m) c.add(m); c.anzahl = n; return c; };
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(s, 'klick', 0.5); aktion(); });
  return c.waehle(false);
}

// Das Trainerbüro: oben die fünf Bereiche, darunter die Reiter des Bereichs, dann der Inhalt.
export class Buero extends Phaser.Scene {
  constructor() { super('Buero'); }
  create({ stand, nr, bereich = 'Zentrale'}) {
    hd(this);
    this.stand = stand; this.nr = nr;
    if (stand.lauf) { this.scene.start('Spiel', { stand, nr }); return; } // laufender Spieltag geht vor
    if (zielSzene(stand, '')) { this.scene.start(zielSzene(stand, ''), { stand, nr }); return; } // offene Feier oder vollendete Karriere
    this.auswahl = { platz: -1, spieler: 0 }; this.seite = { liste: 0, kader: 0, post: 0, zeitung: 0, markt: 0 }; this.zuletzt = {};
    this.postAnsicht = 'briefe'; this.postOffen = postListe(stand, 'briefe')[0]?.nr ?? 0; this.berichtOffen = 0; this.filmLaeuft = 0; this.kaderAnsicht = 'vertrag'; this.kaderWahl = 0;
    this.menueWunsch = ''; this.meldungText = ''; this.meldung = ''; this.fenster = null; this.kasseAlt = undefined;
    this.transfer = { ansicht: 'markt', pos: '', alter: '', sortierung: 'staerke', nurListe: false };
    this.vereinAnsicht = 'finanzen'; this.trainingAnsicht = 'plan'; this.jugendFrage = 0; this.talentWahl = 0; this.pateFuer = 0; this.sichtungOffen = false; this.sichtungLaeuft = false; this.tabellenAnsicht = 'liga'; this.planTag = null; this.wechselFrage = ''; this.antragFrage = '';
    const b = BREITE;
    hintergrund(this);
    this.add.rectangle(0, 0, b, 56, F.nacht, 0.95).setOrigin(0);
    this.add.rectangle(0, 56, b, 40, F.nacht, 0.55).setOrigin(0);
    this.add.rectangle(0, 56, b, 1, 0xffffff, 0.06).setOrigin(0);
    wappen(this, 36, 28, vereinsDaten(stand.eigen), 40);
    let bx = 68;
    if (stand.trainer) { // eigenes Porträt, Antippen öffnet den Steckbrief
      this.trainerFeld = this.add.rectangle(bx, 0, 40, 56, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
      this.trainerFeld.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(this, 'klick', 0.5); this.zeigeTrainer(); });
      trainerMedaillon(this, stand.trainer.typ, bx + 19, 28, 42); bx += 46;
    }
    this.bereiche = HAUPT.map(([name]) => { const c = bereichsKnopf(this, bx, 28, name, () => this.haupt(name)); bx += c.breite; return c; });
    this.inhalt = this.add.container(0, 0);
    this.kopf = this.add.container(0, 0);
    this.spielKnopf = hauptknopf(this, R - 80, 28, 160, 40, '', () => this.zumSpiel());
    this.wischen();
    this.zeige(bereich);
    meldeBereit(this);
  }

  // ---------- Navigation ----------
  hauptVon(bereich = this.bereich) { return HAUPT.find(([, r]) => r.some(x => x.bereich === bereich))?.[0] ?? ''; }
  ansichtVon(bereich) { return bereich === 'Transfers' ? this.transfer.ansicht : ANSICHT_IN[bereich] ? this[ANSICHT_IN[bereich]] : undefined; }
  // Zu einem Bildschirm springen, z. B. gehe('Verein', 'stadion')
  gehe(bereich, ansicht) {
    this.fenster = null; this.jugendFrage = 0; this.pateFuer = 0; this.sichtungOffen = false; this.sichtungLaeuft = false; this.wechselFrage = ''; this.antragFrage = ''; this.stabFrage = ''; this.stabSuche = false; this.menueWunsch = ''; this.meldungText = '';
    if (bereich === 'Post') ton(this, 'papier', 0.6);
    if (bereich === 'Transfers') this.transfer.ansicht = ansicht;
    else if (bereich === 'Kader' && ansicht) this.kaderAnsicht = ansicht;
    else if (ANSICHT_IN[bereich]) this[ANSICHT_IN[bereich]] = ansicht;
    this.zeige(bereich);
  }
  // Bereich unten antippen: zurück zur zuletzt benutzten Ansicht, nochmal antippen: zur ersten.
  haupt(name) {
    const reiter = HAUPT.find(([n]) => n === name)[1], z = this.hauptVon() === name ? null : this.zuletzt[name];
    this.gehe(...(z ?? [reiter[0].bereich, reiter[0].ansicht]));
  }
  spielName() {
    const s = this.stand, pokal = pokalFaellig(s) && imPokal(s);
    if (karriere(s).entlassen) return 'Entlassen';
    if (!pokal && saisonVorbei(s)) return 'Abschluss';
    if (!pruefeAufstellung(eigenerVerein(s)).ok) return 'Elf prüfen';
    return pokal ? 'Zum Pokal' : 'Zum Spiel';
  }
  zeichneKopf() {
    const s = this.stand, k = this.kopf; k.removeAll(true);
    if (this.kasseAlt !== undefined && this.kasseAlt !== s.kasse) ton(this, 'kasse', 0.6); // jede Buchung klingelt
    this.kasseAlt = s.kasse;
    const mitKnopf = this.bereich !== 'Zentrale', rechts = mitKnopf ? R - 176 : R + 16;
    this.spielKnopf.setVisible(mitKnopf).setAktiv(!karriere(s).entlassen).beschrifte(this.spielName());
    let x = 16;
    const haupt = this.hauptVon(), reiter = HAUPT.find(([n]) => n === haupt)?.[1] ?? [];
    this.reiter = reiter.map(r => {
      const an = r.bereich === this.bereich && r.ansicht === this.ansichtVon(r.bereich);
      const t = zahl(this, x + 12, 76, r.name, 28, an ? T.text : T.leise).setOrigin(0, 0.5), b = t.width + 24;
      const f = this.add.rectangle(x, 56, b, 40, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
      f.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(this, 'klick', 0.5); this.gehe(r.bereich, r.ansicht); });
      f.reiter = r;
      k.add([f, t]);
      if (an) k.add(this.add.rectangle(x + 6, 93, b - 12, 3, F.weiss).setOrigin(0));
      x += b;
      const n = r.ansicht === 'briefe' ? ungelesen(s) : r.ansicht === 'berichte' ? ungeleseneBerichte(s) : r.ansicht === 'angebote' ? s.markt.angebote.length : 0;
      if (n) { k.add(marke(this, x + 6, 76, n, r.ansicht === 'berichte' || r.ansicht === 'briefe' && !offeneEntscheidungen(s) ? F.leise : F.gelb)); x += 28; }
      return f;
    });
    if (this.bereich === 'Menü') k.add(zahl(this, x + 12, 76, 'Einstellungen', 28).setOrigin(0, 0.5));
    // Einstellungen und Kasse
    const mx = rechts - 24, m = this.add.graphics({ x: mx, y: 28 }).setScale(0.7), feld = this.add.rectangle(mx, 28, 40, 48, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    symbol(m, 'Menü', this.bereich === 'Menü' ? F.akzent : 0xc9d6ea);
    feld.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { ton(this, 'klick', 0.5); this.gehe('Menü'); });
    this.menueFeld = feld;
    const geld = zahl(this, mx - 32, 28, euro(s.kasse), 36, s.kasse < 0 ? T.schlecht : T.text).setOrigin(1, 0.5);
    k.add([m, feld, geld]);
    const hinweis = this.bereich === 'Transfers' ? fensterHinweis(s) : this.bereich === 'Zentrale' ? kopfZeile(s) : '';
    const luft = R - (x + 24);
    if (hinweis && luft > 160) k.add(passend(text(this, R, 76, hinweis, 24, T.text2).setOrigin(1, 0.5), luft));
    // Bereichsleiste
    const offen = aufgaben(s).filter(a => a.art === 'achtung').length;
    this.bereiche.forEach(c => c.waehle(c.name === haupt).zaehler(c.name === 'Zentrale' && this.bereich !== 'Zentrale' ? offen : 0));
  }

  zeige(bereich) {
    // Nach der Entlassung zählt nur noch die Wahl des neuen Vereins (Post, Tabellen und Einstellungen bleiben offen)
    if (karriere(this.stand).entlassen && !['Post', 'Tabelle', 'Menü', 'Verein'].includes(bereich)) bereich = 'Verein';
    if (karriere(this.stand).entlassen && bereich === 'Verein') this.vereinAnsicht = 'vorstand';
    if (bereich !== this.bereich) this.auswahl = { platz: -1, spieler: 0 };
    this.bereich = bereich;
    const h = this.hauptVon(); if (h) this.zuletzt[h] = [bereich, this.ansichtVon(bereich)];
    this.inhalt.removeAll(true); this.wisch = null;
    const f = this.fenster;
    ({ Zentrale: () => zeichneZentrale(this), Aufstellung: () => this.zeichneAufstellung(), Kader: () => this.zeichneKader(), Training: () => zeichneTraining(this), Transfers: () => zeichneTransfers(this),
      Post: () => zeichnePost(this), Tabelle: () => zeichneTabelle(this), Verein: () => zeichneVerein(this), 'Menü': () => this.zeichneMenue() })[bereich]();
    this.zeichneKopf();
    if (f) {
      this.wisch = null;
      if (f.art === 'verhandlung') zeichneVerhandlung(this);
      else if (f.art === 'profil') zeichneProfil(this);
      else if (f.art === 'trainer') zeichneTrainerfenster(this);
      else if (f.art === 'akte') zeichneAkte(this);
      else if (f.art === 'sponsor') zeichneSponsorfenster(this);
      else if (f.art === 'auswahl') this.rein(auswahlBlatt(this, f.titel, f.optionen, f.aktiv, id => { this.fenster = null; f.wahl(id); }, () => { this.fenster = null; this.neu(); }));
    }
    // Fenster liegen auch über Kopf- und Bereichsleiste
    if (this.fenster || this.pateFuer) this.children.bringToTop(this.inhalt); else { this.children.bringToTop(this.kopf); this.children.bringToTop(this.spielKnopf); }
    this.zeigeMeldung();
  }
  neu() { this.zeige(this.bereich); }
  zeigeTrainer() { this.fenster = { art: 'trainer' }; this.neu(); }
  rein(...objekte) { this.inhalt.add(objekte.flat(3)); return objekte[0]; }
  sichern() { speichern(this.stand, this.nr); }
  waehleAus(titel, optionen, aktiv, wahl) { this.fenster = { art: 'auswahl', titel, optionen, aktiv, wahl }; this.neu(); }

  // Kurze Rückmeldung als Streifen über der Bereichsleiste, verschwindet von selbst.
  zeigeMeldung() {
    const m = this.meldung; if (!m) return;
    this.meldung = ''; this.letzteMeldung = m; this.streifen?.destroy();
    const t = fett(this, 0, 0, m, 24, T.akzentText, { align: 'center', wordWrap: { width: 800 } }).setOrigin(0.5);
    const r = this.add.rectangle(0, 0, t.width + 40, t.height + 20, 0xeef3ff).setRounded(10);
    this.streifen = this.add.container(BREITE / 2, 700 - (t.height + 20) / 2, [r, t]).setDepth(50);
    this.tweens.add({ targets: this.streifen, alpha: 0, delay: 2600 + m.length * 30, duration: 400, onComplete: (_, z) => z[0].destroy() });
  }
  // Listen mit mehreren Seiten: Pfeile rechts bei (x, y), Wischen nach oben oder unten blättert auch. Liefert den Ausschnitt.
  blaettern(schluessel, liste, proSeite, x, y, h = 72) {
    const seiten = Math.max(1, Math.ceil(liste.length / proSeite)), geh = n => { this.seite[schluessel] = n; this.neu(); };
    const n = this.seite[schluessel] = Math.min(this.seite[schluessel] ?? 0, seiten - 1);
    this.rein(blaettern(this, x, y, n, seiten, geh, h));
    if (seiten > 1) this.wisch = d => { const z = n + d; if (z >= 0 && z < seiten) geh(z); };
    return liste.slice(n * proSeite, (n + 1) * proSeite);
  }
  wischen() {
    this.input.on(Phaser.Input.Events.POINTER_UP, p => {
      const dy = (p.upY - p.downY) / SCHAERFE, dx = (p.upX - p.downX) / SCHAERFE;
      if (Math.abs(dy) > 90 && Math.abs(dy) > 2 * Math.abs(dx) && !this.fenster) this.wisch?.(dy < 0 ? 1 : -1);
    });
  }

  // ---------- Aufstellung ----------
  zeichneAufstellung() {
    const v = eigenerVerein(this.stand), slots = plaetze(v), kap = kapitaenDerElf(v);
    const leute = slots.map((sl, i) => {
      const sp = spielerVon(v, v.aufstellung[i]);
      return { x: sl.x, y: sl.y, pos: sl.pos, name: sp ? sp.name : 'leer', gewaehlt: this.auswahl.platz === i, ...(sp ? { wert: wertAuf(sp, sl.pos), frische: sp.frische, fremd: sp.pos !== sl.pos, rot: !verfuegbar(sp), kapitaen: sp === kap } : {}) };
    });
    this.rein(zeichneFeld(this, X, Y, 560, H, leute, i => this.tippePlatz(i)));

    // Rechts: Formation, Ausrichtung, Kapitän, beste Elf, Lage der Elf, darunter der ganze Kader
    const x = X + 576, b = R - x, t = TAKTIKEN.find(z => z.id === v.taktik) ?? TAKTIKEN[1];
    const prozent = w => `${w > 1 ? '+' : '−'}${Math.round(Math.abs(w - 1) * 100)} %`;
    this.rein(auswahlKnopf(this, x, Y, 140, 'Formation', v.formation, () => this.waehleAus('Formation', Object.keys(FORMATIONEN).map(f => ({ id: f, name: f })), v.formation, f => { setzeFormation(v, f); this.auswahl.platz = -1; this.sichern(); this.neu(); })));
    this.rein(auswahlKnopf(this, x + 148, Y, 170, 'Ausrichtung', t.name, () => this.waehleAus('Ausrichtung', TAKTIKEN.map(z => ({ id: z.id, name: z.name, info: z.angriff === 1 ? 'Angriff und Abwehr gleich stark' : `Angriff ${prozent(z.angriff)}, Abwehr ${prozent(z.abwehr)}` })), v.taktik, id => { v.taktik = id; this.sichern(); this.neu(); })));
    this.rein(auswahlKnopf(this, x + 326, Y, 210, 'Kapitän', kap?.name ?? 'keiner', () => this.waehleKapitaen()));
    this.rein(knopf(this, x + 544 + (b - 544) / 2, Y + 24, b - 544, 48, 'Beste Elf', () => { besteElf(v); this.auswahl.platz = -1; this.sichern(); this.neu(); }, { farbe: K.flaeche }));

    const p = pruefeAufstellung(v), sl = slots[this.auswahl.platz], gew = this.auswahl.spieler && spielerVon(v, this.auswahl.spieler);
    const muede = v.aufstellung.map(id => spielerVon(v, id)).filter(s => s && s.frische < 60).length;
    const [status, farbe] = !p.ok ? [p.grund, T.schlecht] : p.warnung ? [p.grund.replace('Elf steht · ', ''), T.gelb] : muede >= 3 ? [`${muede} Spieler sind müde`, T.gelb] : ['Elf ist bereit', T.gut];
    this.rein(passend(fett(this, x + 4, Y + 68, sl ? `${POSITIONEN[sl.pos].name}: wer spielt?` : gew ? `${gew.name}: wohin?` : 'Spieler wechseln', 28).setOrigin(0, 0.5), b / 2));
    this.rein(passend(text(this, x + b - 4, Y + 68, sl || gew ? 'Stärke mit heutiger Frische' : status, 24, sl || gew ? T.text2 : farbe).setOrigin(1, 0.5), b / 2 - 16));
    const liste = this.sortierteListe(v, sl?.pos), ty = Y + 86, rh = Math.min(28, Math.floor((H - 86 - 40) / Math.max(1, liste.length)));
    this.rein(tafel(this, x, ty, b, H - 86));
    this.rein(text(this, x + 16, ty + 18, 'Pos', 24, T.leise).setOrigin(0, 0.5), text(this, x + 52, ty + 18, 'Spieler', 24, T.leise).setOrigin(0, 0.5), text(this, x + 334, ty + 18, 'Frische', 24, T.leise).setOrigin(0, 0.5), spielsymbol(this, x + 308, ty + 18, 'trikot', 16), text(this, x + 444, ty + 18, 'Charakter', 24, T.leise).setOrigin(0, 0.5),
      text(this, x + b - 16, ty + 18, sl ? `Als ${sl.pos}` : 'Stärke', 24, T.leise).setOrigin(1, 0.5));
    liste.forEach((sp, i) => {
      const y = ty + 34 + i * rh, imTeam = v.aufstellung.includes(sp.id), m = y + rh / 2;
      this.rein(zeile(this, x + 8, y, b - 16, rh, { gewaehlt: this.auswahl.spieler === sp.id, hell: imTeam, blank: !imTeam, aktion: () => this.tippeSpieler(sp.id) })).spieler = sp.id;
      this.rein(position(this, x + 16, m, sp.pos));
      const n = this.rein(passend(fett(this, x + 52, m, `${sp.vorname} ${sp.name}`, 24).setOrigin(0, 0.5), 200));
      this.rein(zeichen(this, x + 52 + n.width + 14, m, { ...sp, gelb: 0 }));
      if (sp === kap) this.rein(binde(this, x + 308, m)); else if (imTeam) this.rein(spielsymbol(this, x + 308, m, 'trikot', 20)); // Kapitän oder in der Startelf
      this.rein(frische(this, x + 334, m, 64, sp.frische), eigenartName(this, x + 444, m, sp, 172));
      this.rein(zahl(this, x + b - 16, m, runde1(wertAuf(sp, sl?.pos ?? sp.pos)), 28).setOrigin(1, 0.5));
    });
  }

  // Kapitän wählen: die Elf mit dem, was jeder mit der Binde bewirkt. Wer wirkt, steht oben.
  waehleKapitaen() {
    const v = eigenerVerein(this.stand), elf = v.aufstellung.map(id => spielerVon(v, id)).filter(Boolean), auto = kapitaenDerElf({ ...v, kapitaen: 0 });
    const rang = s => (charakter(s).id === 'nerven' ? 2 : charakter(s).kapitaen ? 0 : 1);
    const liste = [...elf].sort((a, b) => rang(a) - rang(b) || staerke(b) - staerke(a)).map(s => ({ id: s.id, name: `${s.name}, ${charakter(s).name}`, info: bindeText(s) }));
    this.waehleAus('Wer trägt die Binde?', [{ id: 0, name: 'Automatisch', info: `Der Passendste auf dem Platz, gerade ${auto?.name ?? 'keiner'}` }, ...liste], elf.some(s => s.id === v.kapitaen) ? v.kapitaen : 0, id => { setzeKapitaen(v, id); this.sichern(); this.neu(); });
  }

  sortierteListe(v, pos) {
    const l = [...v.kader];
    if (pos) return l.sort((a, b) => verfuegbar(b) - verfuegbar(a) || wertAuf(b, pos) - wertAuf(a, pos));
    return l.sort((a, b) => POS_REIHE.indexOf(a.pos) - POS_REIHE.indexOf(b.pos) || staerke(b) - staerke(a));
  }

  // Erst Platz, dann Spieler, oder umgekehrt. Zweimal derselbe Platz hebt die Auswahl auf, zwei Plätze tauschen.
  tippePlatz(i) {
    const v = eigenerVerein(this.stand), a = this.auswahl.platz;
    if (this.auswahl.spieler) { setzeSpieler(v, i, this.auswahl.spieler); this.auswahl = { platz: -1, spieler: 0 }; this.sichern(); }
    else if (a >= 0 && a !== i && (v.aufstellung[a] || v.aufstellung[i])) {
      if (v.aufstellung[a]) setzeSpieler(v, i, v.aufstellung[a]); else setzeSpieler(v, a, v.aufstellung[i]);
      this.auswahl.platz = -1; this.sichern();
    } else this.auswahl.platz = a === i ? -1 : i;
    this.seite.liste = 0; this.neu();
  }
  tippeSpieler(id) {
    const v = eigenerVerein(this.stand);
    if (this.auswahl.platz >= 0) { setzeSpieler(v, this.auswahl.platz, id); this.auswahl = { platz: -1, spieler: 0 }; this.sichern(); }
    else this.auswahl.spieler = this.auswahl.spieler === id ? 0 : id;
    this.neu();
  }

  // ---------- Kader: der ganze Kader als Tabelle links, der gewählte Spieler rechts ----------
  // Spaltenköpfe sortieren die Tabelle (nochmal antippen dreht die Reihenfolge um).
  zeichneKader() {
    const st = this.stand, v = eigenerVerein(st), lb = 904, kap = kapitaenDerElf(v), sort = this.kaderSort ??= { nach: 'pos', ab: true };
    const stat = sp => st.statistik[sp.id] ?? [0, 0];
    // Spalten: [Schlüssel, Überschrift, rechter Rand, Inhalt(sp), Sortierwert(sp), Farbe(sp)]
    const wert = (k, r) => [k, WERTNAMEN[k].slice(0, 3), r, sp => String(sp.werte[k]), sp => sp.werte[k], sp => (sp.werte[k] >= 14 ? T.gut : T.text)];
    const spalten = [
      ['alter', 'Alter', 306, sp => String(sp.alter), sp => -sp.alter],
      wert('tec', 350), wert('tmp', 388), wert('kra', 426), wert('ueb', 464), wert('tor', 502),
      ['frische', 'Frische', 590, () => '', sp => sp.frische],
      ['spiele', 'Sp.', 638, sp => String(stat(sp)[0]), sp => stat(sp)[0]],
      ['tore', 'Tore', 678, sp => String(stat(sp)[1]), sp => stat(sp)[1]],
      ['marktwert', 'Marktwert', 778, sp => euro(sp.marktwert), sp => sp.marktwert],
      ['bis', 'bis', 830, sp => String(sp.vertrag.bis), sp => -sp.vertrag.bis, sp => (sp.vertrag.bis <= st.saison ? T.gelb : T.text)],
      ['staerke', 'Stärke', lb - 16, sp => runde1(staerke(sp)), sp => staerke(sp)]
    ];
    const liste = this.sortierteListe(v);
    const s = spalten.find(z => z[0] === sort.nach);
    if (s) liste.sort((a, b) => s[4](b) - s[4](a));
    else if (sort.nach === 'name') liste.sort((a, b) => a.name.localeCompare(b.name, 'de'));
    else if (sort.nach === 'charakter') liste.sort((a, b) => charakter(a).name.localeCompare(charakter(b).name, 'de'));
    if (!sort.ab) liste.reverse();
    if (!spielerVon(v, this.kaderWahl)) this.kaderWahl = liste[0]?.id ?? 0;
    this.rein(tafel(this, X, Y, lb, H));
    const ky = Y + 22, rh = Math.min(26, Math.floor((H - 48) / Math.max(1, liste.length)));
    const kopf = (schluessel, name, x, origin) => this.rein(sortierKopf(this, x, ky, name, schluessel, sort, neu => { this.kaderSort = neu; this.neu(); }, origin));
    kopf('pos', 'Pos', X + 18, 0); kopf('name', 'Spieler', X + 80, 0); this.rein(spielsymbol(this, X + 66, ky, 'trikot', 16)); kopf('charakter', 'Typ', X + 268, 1);
    spalten.forEach(([k, n, r]) => kopf(k, n, X + r, 1));
    liste.forEach((sp, i) => {
      const y = Y + 40 + i * rh, m = y + rh / 2;
      this.rein(zeile(this, X + 8, y, lb - 16, rh, { gewaehlt: sp.id === this.kaderWahl, blank: i % 2 === 1, aktion: () => { this.kaderWahl = sp.id; this.neu(); } })).spieler = sp.id;
      this.rein(position(this, X + 18, m, sp.pos));
      const da = sp.verletzt > 0 || sp.sperre > 0 || sp.gelb > 0;
      if (sp === kap) this.rein(binde(this, X + 66, m)); else if (v.aufstellung.includes(sp.id)) this.rein(spielsymbol(this, X + 66, m, 'trikot', 18)); // Kapitän oder in der Startelf
      this.rein(eigenartSymbol(this, X + 260, m, sp));
      const n = this.rein(passend(fett(this, X + 80, m, `${sp.vorname} ${sp.name}`, 28).setOrigin(0, 0.5), (da ? 134 : 166) - (eigenStufe(st, sp) ? 16 : 0)));
      const eig = eigenStufe(st, sp); if (eig) this.rein(spielsymbol(this, X + 90 + n.displayWidth, m, 'herz', 13));
      this.rein(zeichen(this, X + 80 + n.displayWidth + 14 + (eig ? 16 : 0), m, sp));
      spalten.forEach(([k, , r, inhalt, , farbe]) => { if (k !== 'frische' && k !== 'staerke') this.rein(text(this, X + r, m, inhalt(sp), 24, farbe?.(sp) ?? T.text).setOrigin(1, 0.5)); });
      this.rein(frische(this, X + 524, m, 36, sp.frische));
      this.rein(zahl(this, X + lb - 16, m, runde1(staerke(sp)), 28).setOrigin(1, 0.5));
    });
    this.zeichneSpieler(spielerVon(v, this.kaderWahl), X + lb + 12);
  }
  zeichneSpieler(sp, x) {
    if (!sp) return;
    const st = this.stand, b = R - x, l = aufListe(st, sp), stat = st.statistik[sp.id] ?? [0, 0];
    this.rein(tafel(this, x, Y, b, H));
    this.rein(zahl(this, x + b - 20, Y + 40, runde1(staerke(sp)), 84).setOrigin(1, 0.5));
    this.rein(text(this, x + 20, Y + 24, sp.vorname, 24, T.text2).setOrigin(0, 0.5), passend(fett(this, x + 20, Y + 48, sp.name, 36).setOrigin(0, 0.5), b - 130));
    const lage = sp.verletzt > 0 ? `, verletzt (${sp.verletzt} Sp.)` : sp.sperre > 0 ? `, gesperrt (${sp.sperre} Sp.)` : sp.gelb > 0 ? `, ${sp.gelb} Gelbe` : '';
    this.rein(text(this, x + 20, Y + 80, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre${lage}`, 24, sp.verletzt > 0 || sp.sperre > 0 ? T.schlecht : T.text2).setOrigin(0, 0.5));
    const werte = [...Object.keys(POSITIONEN[sp.pos].gewichte)].sort((a, c) => POSITIONEN[sp.pos].gewichte[c] - POSITIONEN[sp.pos].gewichte[a]);
    werte.forEach((k, i) => { const y = Y + 112 + i * 24; this.rein(text(this, x + 20, y, WERTNAMEN[k], 24, T.text2).setOrigin(0, 0.5), balken(this, x + 116, y, b - 168, 8, sp.werte[k] / 20), fett(this, x + b - 20, y, String(sp.werte[k]), 24).setOrigin(1, 0.5)); });
    let y = Y + 112 + werte.length * 24 + 8;
    const info = (links, rechts, farbe = T.text) => { this.rein(text(this, x + 20, y, links, 24, T.text2).setOrigin(0, 0.5), passend(fett(this, x + b - 20, y, rechts, 24, farbe).setOrigin(1, 0.5), b - 150)); y += 26; };
    this.rein(this.add.rectangle(x + 20, y - 8, b - 40, 1, 0xffffff, 0.08).setOrigin(0));
    y += 8;
    // Charakter: Name, Spruch, Wirkung und was er mit der Binde bewirkt
    const c = charakter(sp), satz = (inhalt, farbe) => { const t = text(this, x + 20, y, inhalt, 24, farbe, { wordWrap: { width: b - 40 } }); this.rein(t); y += t.height + 2; };
    y += 6; this.rein(eigenartSymbol(this, x + 30, y, sp, 22), fett(this, x + 48, y, c.name, 28).setOrigin(0, 0.5));
    if (sp === kapitaenDerElf(eigenerVerein(st))) this.rein(binde(this, x + b - 30, y));
    y += 14; satz(c.wirkung + '.', T.text); satz(`Als Kapitän: ${bindeText(sp)}.`, T.text2);
    y += 6; this.rein(this.add.rectangle(x + 20, y, b - 40, 1, 0xffffff, 0.08).setOrigin(0)); y += 18;
    info('Frische', `${Math.round(sp.frische)} %, belastbar: ${belastbarkeit(sp)}`, sp.frische >= 60 ? T.gut : T.schlecht);
    info('Saison', `${stat[0]} Spiele, ${stat[1]} Tore`);
    info('Vertrag', `bis ${sp.vertrag.bis}, ${euro(sp.vertrag.gehalt)} pro Woche`, sp.vertrag.bis <= st.saison ? T.gelb : T.text);
    info(l ? 'Auf der Liste' : 'Marktwert', euro(l ? l.preis : sp.marktwert), l ? T.gelb : T.text);
    const h = (b - 48) / 2, ky = Y + H - 72, ei = eigenStufe(st, sp);
    if (ei) { // Eigengewächs: Porträt, Stufe und was ein Verkauf kosten würde
      const n = naechsteEigenStufe(sp), g = 72, oy = ky - 32 - g, aerger = verkaufsAerger(st, sp), sn = sp.heimat.sp;
      this.rein(talentBild(this, sp.kopf, x + 20, oy, g, g));
      const tx = x + 32 + g, tb = b - 52 - g;
      this.rein(passend(fett(this, tx, oy + 12, ei.name, 28).setOrigin(0, 0.5), tb));
      this.rein(passend(text(this, tx, oy + 36, `${sn} ${sn === 1 ? 'Ligaspiel' : 'Ligaspiele'}` + (n ? `, ab ${n.ab}: ${n.id === 'ikone' ? 'Ikone' : 'Liebling'}` : ''), 24, T.text2).setOrigin(0, 0.5), tb));
      this.rein(passend(text(this, tx, oy + 59, aerger ? `Verkauf: Fans −${aerger}` : 'Wartet aufs Ligadebüt', 24, aerger ? T.gelb : T.akzent).setOrigin(0, 0.5), tb));
    }
    this.rein(knopf(this, x + b / 2, ky, b - 40, KNOPF_H, 'Vertrag verlängern', () => oeffneProfil(this, sp.id, 'vertrag'), { farbe: K.flaeche }));
    this.rein(knopf(this, x + 20 + h / 2, ky + 48, h, KNOPF_H, l ? 'Verkauf' : 'Verkaufen', () => oeffneProfil(this, sp.id, 'verkauf'), { farbe: K.flaeche }), knopf(this, x + b - 20 - h / 2, ky + 48, h, KNOPF_H, 'Laufbahn', () => oeffneAkte(this, sp.id), { farbe: K.flaeche }));
  }

  // ---------- Einstellungen ----------
  zeichneMenue() {
    const b = 480, r = X + b + 16;
    this.rein(tafel(this, X, Y, b, 300), tafel(this, r, Y, b, 300));
    this.rein(fett(this, X + 24, Y + 32, `Spielstand ${this.nr}`, 36).setOrigin(0, 0.5), text(this, X + 24, Y + 60, 'Speichert nach jeder Änderung von selbst.', 28, T.text2).setOrigin(0, 0.5));
    this.rein(knopf(this, X + b / 2, Y + 112, b - 48, KNOPF_H, 'Als Datei sichern', () => this.exportieren(), { farbe: K.flaeche }));
    const wirklich = this.menueWunsch === 'import';
    this.rein(knopf(this, X + b / 2, Y + 160, b - 48, KNOPF_H, wirklich ? 'Wirklich ersetzen? Datei wählen' : 'Aus Datei laden', () => this.importieren(), { farbe: wirklich ? K.gefahr : K.flaeche }));
    this.rein(text(this, X + b / 2, Y + 196, this.meldungText, 24, T.gelb, { align: 'center', wordWrap: { width: b - 48 } }).setOrigin(0.5, 0));
    this.rein(fett(this, r + 24, Y + 32, 'Spiel', 36).setOrigin(0, 0.5));
    this.rein(text(this, r + 24, Y + 84, 'Alle Töne', 28).setOrigin(0, 0.5), stummKnopf(this, r + b - 44, Y + 84));
    [['stadion', 'Stadion', 'applaus_klein'], ['effekte', 'Effekte', 'wechsel']].forEach(([art, name, probe], i) => {
      const y = Y + 112 + i * 52;
      this.rein(text(this, r + 24, y + 20, name, 28).setOrigin(0, 0.5), umschalter(this, r + 120, y, b - 144, KNOPF_H, LAUTSTAERKEN, lautstaerke(art), w => { setzeLautstaerke(art, w); ton(this, probe, 0.7); this.neu(); }));
    });
    this.rein(knopf(this, r + b / 2, Y + 252, b - 48, KNOPF_H, 'Zum Titelbild', () => { this.sichern(); this.scene.start('Titel'); }, { farbe: K.flaeche }));
  }
  exportieren() {
    const ok = dateiSpeichern(exportText(this.stand), `tore-titel-tantiemen-saison-${this.stand.saison}-spieltag-${this.stand.spieltag}.json`);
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
    return { szene: 'Buero', bereich: this.bereich, saison: this.stand.saison, spieltag: this.stand.spieltag + 1, platz: platz(this.stand), formation: v.formation, taktik: v.taktik, gueltig: pruefeAufstellung(v).ok, kasse: this.stand.kasse, ungelesen: ungelesen(this.stand), aufgaben: aufgaben(this.stand).map(a => a.id), fenster: fenster(this.stand), kader: v.kader.length, angebote: this.stand.markt.angebote.length, overlay: this.fenster?.art ?? '', liga: stufeVon(this.stand), verein: this.stand.eigen, entlassen: karriere(this.stand).entlassen };
  }

  // Selbsttest: Spielregeln plus Oberfläche. Stellt seinen Zustand selbst her und setzt danach den ganzen Spielstand zurück.
  async selbsttest() {
    const t = regelTests(), ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });
    const sicherung = JSON.stringify(this.stand), vorher = this.bereich, filter = { ...this.transfer }, vAnsicht = this.vereinAnsicht, tAnsicht = this.trainingAnsicht, tabAnsicht = this.tabellenAnsicht, pAnsicht = this.postAnsicht, pOffen = this.postOffen, kAnsicht = this.kaderAnsicht;
    try {
      const v = eigenerVerein(this.stand);
      // Gleiche Ausgangslage für jeden Spielstand, auch nach Saisonende, Entlassung oder mit Verletzten
      const ka = karriere(this.stand); ka.entlassen = false; ka.angebote = []; this.stand.spieltag = 0;
      for (const s of v.kader) { s.verletzt = 0; s.sperre = 0; }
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
      const sechs = v.aufstellung[6], sieben = v.aufstellung[7];
      this.tippePlatz(6); this.tippePlatz(7);
      ok('Oberfläche: zwei Plätze nacheinander antippen tauscht die Spieler', v.aufstellung[6] === sieben && v.aufstellung[7] === sechs);
      let nfehler = '';
      for (const [name, reiter] of HAUPT) for (const r of reiter) { try { this.gehe(r.bereich, r.ansicht); if (this.hauptVon() !== name) nfehler += r.name + ' '; } catch (e) { nfehler += r.name + ': ' + e.message + ' '; } }
      this.haupt('Liga'); this.gehe('Tabelle', 'pokal'); this.haupt('Verein'); this.haupt('Liga');
      ok('Oberfläche: jeder Reiter führt in seinen Bereich, Bereich merkt sich die letzte Ansicht', !nfehler && this.tabellenAnsicht === 'pokal', nfehler || undefined);
      for (const s of v.kader) { s.frische = v.aufstellung.includes(s.id) ? 40 : 100; s.verletzt = 0; s.sperre = 0; }
      const muede = aufgaben(this.stand).find(a => a.id === 'muede'), plan = rotation(v).length;
      if (muede) erledige(this, muede);
      ok('Oberfläche: Zentrale meldet die müde Elf, Rotieren stellt frische Spieler auf', !!muede && plan > 0 && this.bereich === 'Aufstellung' && v.kader.filter(s => v.aufstellung.includes(s.id) && s.frische === 100).length === plan && pruefeAufstellung(v).ok, { plan });
      this.zeige('Aufstellung'); this.waehleKapitaen();
      const kf = this.fenster, neuK = kf?.optionen.at(-1).id; kf?.wahl(neuK); this.fenster = null; this.neu();
      ok('Oberfläche: Kapitän aus der Elf wählen, zwölf Möglichkeiten mit Wirkung', kf?.optionen.length === 12 && kf.optionen.every(o => o.info) && kapitaenDerElf(v)?.id === neuK && v.kapitaen === neuK);
      this.kaderAnsicht = 'werte'; this.zeige('Kader'); this.kaderAnsicht = 'form'; this.neu();
      this.zeige('Aufstellung'); setzeFormation(v, '4-3-3'); this.neu();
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
      this.vereinAnsicht = 'stadion'; this.zeige('Verein');
      const haus = this.inhalt.getByName('gebaeude-heim'), schild = this.inhalt.getByName('gebaeudeschild'), zu = !schild?.visible;
      haus?.emit('pointerover', {}); const auf = !!schild?.visible; haus?.emit('pointerout', {});
      ok('Oberfläche: Gebäudenamen erscheinen nur, solange die Maus darauf liegt', !!haus && zu && auf && !schild.visible);
      const vs = this.stand.verein, preisVorher = vs.preise.steh;
      setzePreis(this.stand, 'steh', preisVorher + 2); setzePersonal(this.stand, 'physio', 2); const ap = aktionPlanen(this.stand, 'autogramm'); this.vereinAnsicht = 'fans'; this.neu();
      // Training und Jugend
      let trfehler = '';
      for (const [id] of TRAINING_ANSICHTEN) { try { this.trainingAnsicht = id; this.zeige('Training'); } catch (e) { trfehler += id + ': ' + e.message + ' '; } }
      ok('Oberfläche: Training mit Trainingsplan und Jugend zeichnet', !trfehler, trfehler || undefined);
      // Einzeltraining: jede Spalte sortiert, Trikots zeigen genau die Startelf
      const est = sp => v.aufstellung.includes(sp.id), sortAlt = this.einzelSort; let ezf = '';
      for (const nach of ['pos', 'elf', 'name', 'alter', 'fortschritt', 'staerke']) for (const ab of [true, false]) {
        try { this.einzelSort = { nach, ab }; this.trainingAnsicht = 'einzel'; this.zeige('Training'); } catch (e) { ezf += nach + ': ' + e.message + ' '; }
        if (new Set(sortiereEinzel(v, { nach, ab })).size !== v.kader.length) ezf += nach + ': Spieler fehlen ';
      }
      const nachElf = sortiereEinzel(v, { nach: 'elf', ab: true }), nachSt = sortiereEinzel(v, { nach: 'staerke', ab: true }), elfZahl = v.kader.filter(est).length;
      if (!nachElf.slice(0, elfZahl).every(est) || nachSt.some((sp, i) => i && staerke(sp) > staerke(nachSt[i - 1]))) ezf += 'Reihenfolge falsch';
      this.einzelSort = sortAlt;
      ok('Oberfläche: Einzeltraining lässt sich nach jeder Spalte sortieren', !ezf, ezf || undefined);
      this.trainingAnsicht = 'plan'; waehleTraining(this, { schwerpunkt: 'technik', intensitaet: 'hart' });
      this.stand.spieltag = 0; this.stand.training.lager = ''; this.stand.kasse = Math.max(this.stand.kasse, 50000); const kv = this.stand.kasse, lg = lagerBuchen(this);
      ok('Oberfläche: Trainingsplan wählen und Trainingslager buchen', this.stand.training.schwerpunkt === 'technik' && this.stand.training.intensitaet === 'hart' && lg.ok && this.stand.kasse === kv - lagerPreis(stufeVon(this.stand)));
      this.trainingAnsicht = 'jugend'; if (v.kader.length >= 24) v.kader.length = 20;
      const tal = this.stand.jugend.spieler[0], tal2 = this.stand.jugend.spieler[1];
      // Sichtungstag: Fenster mit der Wahl, danach die Kandidaten
      let sif = ''; const sif0 = this.stand.jugend.sichtung, kasse0 = this.stand.kasse; delete this.stand.jugend.sichtung; this.stand.kasse = 1e7;
      try { const j = this.stand.jugend, voll = j.spieler; j.spieler = voll.slice(0, 5); this.zeige('Training'); if (!sichtungFragen(this).ok || !this.sichtungOffen) sif = 'Fenster geht nicht auf'; const e = sichtungStarten(this); if (!e.ok || j.sichtung.kandidaten.length !== 3) sif = 'keine Kandidaten'; j.spieler = voll; } catch (e) { sif = String(e.message); }
      if (sif0) this.stand.jugend.sichtung = sif0; else delete this.stand.jugend.sichtung; this.stand.kasse = kasse0; this.sichtungOffen = false;
      ok('Oberfläche: Sichtungstag fragt nach und zeigt drei Kandidaten', !sif, sif || undefined);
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
      const m = medien(this.stand), rz = zufall(5); m.ereignis = null; m.gesehen = [];
      const ev = neuesEreignis(this.stand, rz, 'maskottchen'); this.postAnsicht = 'briefe'; this.postOffen = ev.nr; this.seite.post = 0; this.zeige('Post');
      const knoepfe = optionen(this.stand), fansV = this.stand.verein.fans;
      const ew = waehle(this, 0);
      ok('Oberfläche: Ereignis im Posteingang zeigt Wahlmöglichkeiten und entscheidet', knoepfe.length === 3 && knoepfe[0].info.includes('Fans +4') && ew.ok && this.stand.verein.fans === Math.min(100, fansV + 4) && !m.ereignis && !offeneEntscheidungen(this.stand));
      const kr = neuesEreignis(this.stand, rz, 'steuerpruefer'); this.postOffen = kr.nr; this.neu();
      const kk = optionen(this.stand);
      ok('Oberfläche: Krise bietet ein Mini-Game und zwei Antworten ohne', kk.length === 3 && kk[0].info.startsWith('Mini-Game') && waehle(this, 1).ok && !m.ereignis);
      const pr = neuesEreignis(this.stand, rz, 'phrasenschwein'); this.postOffen = pr.nr; this.neu();
      ok('Oberfläche: Pressekonferenz bietet das Mini-Game und den Pressesprecher', optionen(this.stand).length === 2 && waehle(this, 1).ok && entscheidungZu(this.stand, pr.nr) === '');
      let zfehler = '';
      for (const [id] of POST_ANSICHTEN) { try { this.postAnsicht = id; this.zeige('Post'); } catch (e) { zfehler += id + ': ' + e.message + ' '; } }
      m.zeitung = Array.from({ length: 30 }, (_, i) => ({ saison: this.stand.saison, spieltag: 1 + (i % 14), titel: 'Schlagzeile Nummer ' + i })); this.seite.zeitung = 3; this.postAnsicht = 'zeitung';
      try { this.zeige('Post'); } catch (e) { zfehler += 'voll: ' + e.message; }
      ok('Oberfläche: Briefe und Zeitung zeichnen (auch volle Zeitung mit Blättern)', !zfehler && this.seite.zeitung === 3, zfehler || undefined);
      const persoOk = vs.personal.physio === 2; let sfehler = ''; this.vereinAnsicht = 'personal';
      const suche = f => { let e = null; const geh = o => { if (!e && f(o)) e = o; o.list?.forEach(geh); }; geh(this.inhalt); return e; };
      this.stand.kasse = Math.max(this.stand.kasse, 1e6);
      for (const rolle of ['co', 'tw', 'physio', 'scout', 'jugend']) {
        try {
          if (personal(this.stand, rolle)) trennen(this.stand, rolle);
          this.stabRolle = rolle; this.stabSuche = false; this.zeige('Verein');
          const kn = suche(o => o.bewerber); if (!kn) { sfehler += rolle + ': keine Bewerber '; continue; }
          einstellen(this.stand, rolle, kn.bewerber); this.neu();
          if (!personVon(this.stand, rolle) || !suche(o => o.auftrag)) sfehler += rolle + ': Person fehlt ';
        } catch (e) { sfehler += rolle + ': ' + e.message + ' '; }
      }
      ok('Oberfläche: Trainerstab zeigt Bewerber, stellt ein und zeigt Aufträge', !sfehler, sfehler || undefined);
      ok('Oberfläche: Eintrittspreis, Personal und Aktion lassen sich setzen', vs.preise.steh === preisVorher + 2 && persoOk && ap.ok && vs.aktion === 'autogramm' && kapazitaet(this.stand).steh > 0);
    } finally {
      const alt = JSON.parse(sicherung);
      for (const k of Object.keys(this.stand)) if (!(k in alt)) delete this.stand[k];
      Object.assign(this.stand, alt);
      this.auswahl = { platz: -1, spieler: 0 }; this.fenster = null; this.meldung = ''; this.transfer = filter; this.vereinAnsicht = vAnsicht; this.trainingAnsicht = tAnsicht; this.jugendFrage = 0; this.tabellenAnsicht = tabAnsicht; this.wechselFrage = ''; this.postAnsicht = pAnsicht; this.postOffen = pOffen; this.seite.post = 0; this.seite.zeitung = 0; this.kaderAnsicht = kAnsicht; this.meldung = '';
      this.zeige(vorher);
    }
    return t;
  }
}
