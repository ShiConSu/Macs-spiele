import { T, F, K } from '../ui/thema.js';
import { text, zahl, knopf, wappen, tafel, ton, stummKnopf, tippflaeche, balken, kuerze, hintergrund, hd, karte } from '../ui.js';
import { TICKER, TAKTIKEN, PRESSING, HAERTE, ANSPRACHE, POSITIONEN, FORMATIONEN, HALBZEIT } from '../daten/inhalte.js';
import { WERTE, BREITE, HOEHE } from '../daten.js';
import { vereinsDaten, saisonVorbei, wertAuf } from '../kern/liga.js';
import { istHalbzeit, spielAus, minutenText, istPokal, maxWechselJetzt, verlaengerungSteht, beendePokal, tauschePlaetze, stelleUm, setzePressing, setzeHaerte } from '../kern/spieltag.js';
import { planSetzen, schwaecheTipp, praemieBetrag } from '../kern/spieltag.js';
import { euro } from '../kern/liga.js';
import { naechsteMinute, beendeSpieltag, meinSpiel, meineSeite, bankVon, wechsle, setzeLaufTaktik, halbzeitAnsprache, tabelleLive, spielerAufPlatz, kabinenBild } from '../kern/spieltag.js';
import { rundenName } from '../kern/pokal.js';
import { speichern } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { zufall } from '../kern/zufall.js';
import { meldeBereit } from '../test.js';

const TEMPO = [1, 4, 16];
const runde1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
const FARBE = { gut: T.gut, schlecht: T.schlecht, normal: T.text, leise: T.text2, grau: T.leise, gelb: T.gelb };

// Spieltag live: Ticker, Konferenz, Statistik. Aufstellung (Wechsel, Positionen, Formation), Taktik (Ausrichtung,
// Pressing, Härte) und Halbzeitansprache greifen sofort. Pokalabende laufen hier auch, mit Verlängerung und Elfmeterschießen.
export class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ stand, nr }) {
    hd(this);
    this.stand = stand; this.nr = nr;
    this.sp = meinSpiel(stand); this.seite = meineSeite(stand);
    this.ich = this.sp.heim === stand.eigen ? 0 : 1;
    this.r = zufall((stand.lauf.zufall ^ 0x5eed) >>> 0); this.ruheGenutzt = new Set(); this.seltenDa = false; // nur für die Textauswahl
    this.pause = false; this.tempo = 0; this.fertig = false; this.fenster = null; this.auswahlPlatz = -1; this.endText = '';
    this.pokal = istPokal(stand.lauf);
    const b = BREITE, h = HOEHE;
    hintergrund(this);

    // Anzeigetafel
    tafel(this, 200, 16, 880, 132);
    const heim = vereinsDaten(this.sp.heim), gast = vereinsDaten(this.sp.gast);
    wappen(this, 256, 82, heim, 80); wappen(this, 1024, 82, gast, 80);
    text(this, 308, 64, heim.name, 26, T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5);
    text(this, 972, 64, gast.name, 26, T.text, { fontStyle: 'bold' }).setOrigin(1, 0.5);
    this.add.rectangle(b / 2, 78, 196, 76, F.nacht, 0.85).setRounded(14).setStrokeStyle(1.5, F.karteRand, 0.18);
    this.anzeige = zahl(this, b / 2, 78, '0 : 0', 68, T.text).setOrigin(0.5);
    this.uhr = zahl(this, b / 2, 132, "0'", 26, T.akzent, { letterSpacing: 1 }).setOrigin(0.5);
    stummKnopf(this, 1196, 50);
    if (this.pokal) text(this, 308, 104, `Pokal · ${rundenName(stand.lauf.runde)}`, 22, T.akzent, { fontStyle: 'bold' }).setOrigin(0, 0.5);

    tafel(this, 16, 160, 760, 476);
    tafel(this, 792, 160, 472, 476);
    this.tickerZeilen = []; this.rechts = this.add.container(0, 0);

    // Steuerleiste
    this.pauseKnopf = knopf(this, 116, 680, 200, 64, 'Pause', () => this.umschaltenPause(), { farbe: K.flaeche, groesse: 26 });
    this.tempoKnopf = knopf(this, 316, 680, 184, 64, '', () => { this.tempo = (this.tempo + 1) % TEMPO.length; this.taktGeben(); }, { farbe: K.flaeche, groesse: 26 });
    this.wechselKnopf = knopf(this, 530, 680, 228, 64, '', () => this.zeigeWechsel(), { farbe: K.zweit, groesse: 26 });
    this.taktikKnopf = knopf(this, 800, 680, 296, 64, '', () => this.zeigeTaktik(), { farbe: K.flaeche, groesse: 26 });
    this.weiterKnopf = knopf(this, 1110, 680, 360, 68, '', () => this.verlassen(), { groesse: 28, glanz: true });
    this.weiterKnopf.setVisible(false);

    if (!stand.lauf.ticker.length) { this.schreibe(this.satz('anpfiff', this.ich), FARBE.normal); ton(this, 'anpfiff', 0.9); }
    this.zeichneAlles();
    this.takt = this.time.addEvent({ delay: 1000, loop: true, callback: () => this.minute() });
    this.taktGeben();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.removeAllListeners());
    this.input.keyboard?.on('keydown-SPACE', () => this.umschaltenPause());
    meldeBereit(this);
    if (spielAus(stand.lauf, this.sp)) this.abpfiff();
    else if (istHalbzeit(stand.lauf) && !stand.lauf.ansprache) this.zeigeHalbzeit();
    else if (verlaengerungSteht(stand.lauf)) this.zeigeVerlaengerung();
  }

  sichern() { speichern(this.stand, this.nr); }
  taktGeben() {
    this.takt.delay = WERTE.sekundenProMinute * 1000 / TEMPO[this.tempo];
    this.takt.paused = this.pause || !!this.fenster || this.fertig;
    this.tempoKnopf.t.setText(`Tempo ${TEMPO[this.tempo]}×`);
  }
  umschaltenPause() {
    if (this.fertig || this.fenster) return;
    this.pause = !this.pause; this.pauseKnopf.t.setText(this.pause ? 'Weiter ▶' : 'Pause'); this.taktGeben();
  }
  get gegner() { return this.sp.seiten[1 - this.ich]; }

  // ---------- Ticker ----------
  satz(art, seite, e = {}) {
    const v = vereinsDaten(seite === 0 ? this.sp.heim : this.sp.gast), g = vereinsDaten(seite === 0 ? this.sp.gast : this.sp.heim);
    let vorlage;
    if (art === 'ruhe') { // jeder Satz einmal je Spiel, ganz selten ein besonderer Moment (Hund, Flitzer …)
      this.ruheGenutzt ??= new Set();
      if (!this.seltenDa && this.r.zahl() < 0.08) { this.seltenDa = true; vorlage = this.r.wahl(TICKER.selten); }
      else { const frei = TICKER.ruhe.filter(x => !this.ruheGenutzt.has(x)); vorlage = this.r.wahl(frei.length ? frei : TICKER.ruhe); this.ruheGenutzt.add(vorlage); }
    } else vorlage = this.r.wahl(TICKER[art]);
    return vorlage.replaceAll('{verein}', v.name).replaceAll('{gegner}', g.name).replaceAll('{spieler}', e.spieler ?? 'jemand')
      .replaceAll('{raus}', e.raus ?? 'jemand').replaceAll('{tore}', `${this.sp.tore[0]} : ${this.sp.tore[1]}`)
      .replaceAll('{spiel}', e.spiel ?? '').replaceAll('{stand}', e.stand ?? '');
  }
  schreibe(inhalt, farbe) {
    const l = this.stand.lauf ?? this.endLauf; if (!l) return;
    l.ticker.push({ text: `${minutenText(l).padStart(2, ' ')}'  ${inhalt}`.slice(0, 300), farbe });
    if (l.ticker.length > 40) l.ticker.splice(0, l.ticker.length - 40);
    this.zeichneTicker();
  }
  zeichneTicker() {
    this.tickerZeilen.forEach(z => z.destroy());
    const liste = (this.stand.lauf ?? this.endLauf).ticker.slice(-11).reverse();
    this.tickerZeilen = liste.map((z, i) => text(this, 36, 176 + i * 41, z.text, 24, z.farbe, { wordWrap: { width: 720 }, maxLines: 1 }).setAlpha(1 - i * 0.06));
  }

  // ---------- Rechte Seite: Konferenz und Statistik ----------
  zeichneAlles() {
    const l = this.stand.lauf ?? this.endLauf, sp = this.sp;
    this.anzeige.setText(`${sp.tore[0]} : ${sp.tore[1]}`);
    this.uhr.setText(this.fertig ? this.endText || 'Abpfiff' : istHalbzeit(l) ? 'Halbzeit' : verlaengerungSteht(l) ? 'Verlängerung' : minutenText(l) + "'");
    this.wechselKnopf.t.setText(`Aufstellung ${this.seite.wechsel}/${maxWechselJetzt(l)}`);
    this.wechselKnopf.setAktiv(!this.fertig);
    this.taktikKnopf.t.setText('Taktik: ' + (TAKTIKEN.find(t => t.id === this.seite.taktik)?.name ?? ''));
    this.zeichneTicker();
    const c = this.rechts; c.removeAll(true);
    const add = (...o) => c.add(o);
    add(zahl(this, 812, 172, 'KONFERENZ', 26, T.leise, { letterSpacing: 1 }));
    const andere = l.spiele.filter(x => x !== sp), zweiSpalten = andere.length > 3;
    andere.forEach((x, i) => add(text(this, zweiSpalten ? 812 + (i % 2) * 226 : 812, zweiSpalten ? 206 + Math.floor(i / 2) * 30 : 210 + i * 34,
      `${vereinsDaten(x.heim).kurz} ${x.tore[0]}:${x.tore[1]} ${vereinsDaten(x.gast).kurz}${x.nv ? ' nV' : ''}`, zweiSpalten ? 24 : 26, FARBE.leise)));
    const live = this.stand.lauf && !this.pokal ? tabelleLive(this.stand) : null;
    const p = live ? live.findIndex(z => z.id === this.stand.eigen) + 1 : null;
    if (p) add(text(this, 1244, 210, `Live: Platz ${p}`, 26, FARBE.gelb, { fontStyle: 'bold' }).setOrigin(1, 0));
    add(zahl(this, 812, 330, 'STATISTIK', 26, T.leise, { letterSpacing: 1 }));
    const [a, bb] = sp.stat, besitz = Math.round(100 * a.besitz / Math.max(1, a.besitz + bb.besitz));
    const zeilen = [['Ballbesitz', `${besitz} %`, `${100 - besitz} %`], ['Schüsse', a.schuesse, bb.schuesse], ['Aufs Tor', a.aufsTor, bb.aufsTor], ['Ecken', a.ecken, bb.ecken], ['Gelb', a.gelb, bb.gelb], ['Rot', a.rot, bb.rot]];
    zeilen.forEach(([n, x, y], i) => {
      const yy = 368 + i * 38;
      add(text(this, 832, yy, String(x), 26, T.text), text(this, 1028, yy, n, 24, FARBE.grau).setOrigin(0.5, 0), text(this, 1224, yy, String(y), 26, T.text).setOrigin(1, 0));
    });
    if (besitz > 0) { add(this.add.rectangle(832, 608, 392 * besitz / 100, 10, F.akzent).setOrigin(0, 0.5), this.add.rectangle(832 + 392 * besitz / 100, 608, 392 * (100 - besitz) / 100, 10, F.blau).setOrigin(0, 0.5)); }
  }

  // ---------- Takt ----------
  minute() {
    if (this.fertig || this.pause || this.fenster || !this.stand.lauf) return;
    const ereignisse = naechsteMinute(this.stand), m = this.stand.lauf.minute, l = this.stand.lauf;
    let anhalten = '';
    for (const e of ereignisse) {
      if (e.spiel !== this.sp) {
        if (e.art === 'tor') this.schreibe(this.satz('konferenz', 0, { spiel: `${vereinsDaten(e.spiel.heim).kurz}–${vereinsDaten(e.spiel.gast).kurz}`, stand: `${e.spiel.tore[0]}:${e.spiel.tore[1]}` }), FARBE.grau);
        continue;
      }
      const meins = e.seite === this.ich;
      if (e.art === 'nachspielzeit') this.schreibe(`Nachspielzeit: ${e.nach} ${e.nach === 1 ? 'Minute' : 'Minuten'}`, FARBE.gelb);
      else if (e.art === 'verlaengerung') this.schreibe('Anpfiff zur Verlängerung! Zweimal 15 Minuten.', FARBE.gelb);
      else if (e.art === 'seitenwechsel') this.schreibe(`Seitenwechsel in der Verlängerung, ${this.sp.tore[0]} : ${this.sp.tore[1]}.`, FARBE.grau);
      else if (e.art === 'kiTaktik') this.schreibe(`${vereinsDaten(this.gegner.id).name} stellt um: ${e.text}.`, FARBE.gelb);
      else if (e.art === 'umstellung') this.schreibe(`${vereinsDaten(e.seite === 0 ? this.sp.heim : this.sp.gast).name} reagiert und spielt jetzt ${e.text}.`, FARBE.gelb);
      else if (e.art === 'tor') this.tor(e, meins);
      else if (e.art === 'verletzung') { this.schreibe(this.satz('verletzung', e.seite, e), meins ? FARBE.schlecht : FARBE.leise); if (meins) anhalten = `${e.spieler} ist verletzt. Wen bringst du?`; }
      else if (['gelb', 'gelbrot', 'rot'].includes(e.art)) this.schreibe(this.satz(e.art, e.seite, e), e.art === 'gelb' ? FARBE.gelb : FARBE.schlecht);
      else if (e.art === 'wechsel') this.schreibe(this.satz('wechsel', e.seite, e), FARBE.leise);
      else this.schreibe(this.satz(e.art, e.seite, e), FARBE.normal);
    }
    if (!l.plus && !ereignisse.some(e => e.spiel === this.sp) && m % 9 === 4) this.schreibe(this.satz('ruhe', this.r.ganz(0, 1)), FARBE.leise);
    if (m % 5 === 0) this.sichern();
    this.zeichneAlles();
    if (istHalbzeit(l)) { this.schreibe(this.satz('halbzeit', 0), FARBE.grau); this.sichern(); this.zeigeHalbzeit(); }
    else if (spielAus(l, this.sp)) this.abpfiff();
    else if (verlaengerungSteht(l)) { this.schreibe(`Nach 90 Minuten steht es ${this.sp.tore[0]} : ${this.sp.tore[1]}. Verlängerung!`, FARBE.gelb); this.sichern(); this.zeigeVerlaengerung(); }
    else if (anhalten) { this.sichern(); this.zeigeWechsel(anhalten); }
  }

  tor(e, meins) {
    this.schreibe(this.satz('tor', e.seite, e), meins ? FARBE.gut : FARBE.schlecht);
    if (meins && e.joker) this.schreibe('Der Joker sticht! Die Einwechslung zur Pause zahlt sich aus.', FARBE.gelb);
    if (meins && e.fokus) this.schreibe('Der Fokus-Spieler trifft. Die Mannschaft wächst über sich hinaus (Moral +3 %).', FARBE.gelb);
    if (meins) {
      ton(this, 'jubel', 0.8); this.cameras.main.shake(250, 0.006);
      const gross = zahl(this, BREITE / 2, 300, 'TOR!', 150, T.akzent, { stroke: T.grund, strokeThickness: 10, shadow: { offsetY: 8, color: '#000000', blur: 24, fill: true } }).setOrigin(0.5).setScale(0.3).setDepth(5);
      this.tweens.add({ targets: gross, scale: 1, duration: 260, ease: 'Back.easeOut', yoyo: true, hold: 500, onComplete: () => gross.destroy() });
    } else {
      ton(this, 'gegentor', 0.6);
      this.anzeige.setColor(FARBE.schlecht); this.time.delayedCall(700, () => this.anzeige.setColor(T.text));
    }
    this.tweens.add({ targets: this.anzeige, scale: 1.25, duration: 120, yoyo: true, repeat: 2 });
  }

  abpfiff() {
    if (this.fertig) return;
    this.fertig = true;
    this.schreibe(this.satz('abpfiff', 0), FARBE.gelb);
    this.endLauf = this.stand.lauf;
    if (this.pokal) { this.pokalEnde(); return; }
    this.ergebnis = beendeSpieltag(this.stand); // Tabelle, Geld, Karten, Bericht – sofort gespeichert
    this.sichern();
    ton(this, 'abpfiff', 0.9);
    const ich = this.sp.tore[this.ich], du = this.sp.tore[1 - this.ich];
    this.endText = ich > du ? 'Sieg! 3 Punkte' : ich === du ? 'Unentschieden' : 'Niederlage';
    if (this.ergebnis?.zuschauer) this.endLauf.ticker.push({ text: `90'  ${this.ergebnis.zuschauer.toLocaleString('de-DE')} Zuschauer waren heute da.`, farbe: FARBE.leise });
    this.zeigeWeiter();
  }
  zeigeWeiter() {
    [this.pauseKnopf, this.tempoKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.weiterKnopf.t.setText(saisonVorbei(this.stand) ? 'Zur Abschlusstabelle' : 'Zurück ins Büro');
    this.weiterKnopf.setVisible(true).setPosition(BREITE / 2, 680);
    this.takt.paused = true;
    this.zeichneAlles();
  }
  // Pokal: Auswertung, dann gegebenenfalls Elfmeterschießen Schuss für Schuss im Ticker.
  pokalEnde() {
    this.ergebnis = beendePokal(this.stand); // weiter oder raus, Prämie, Brief – sofort gespeichert
    this.sichern();
    ton(this, 'abpfiff', 0.9);
    [this.pauseKnopf, this.tempoKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.takt.paused = true;
    const e = this.ergebnis, weiter = !!e?.gewonnen, sieger = weiter && this.stand.pokal.sieger === this.stand.eigen;
    const elf = e?.meins?.elf ? `, ${e.meins.elf[this.ich]}:${e.meins.elf[1 - this.ich]} i. E.` : '';
    const schluss = () => { this.endText = (sieger ? 'Pokalsieg' : weiter ? 'Weiter' : 'Ausgeschieden') + (elf || '!'); if (weiter) ton(this, 'jubel', 0.8); this.zeigeWeiter(); };
    if (!e?.folge) { this.zeichneAlles(); schluss(); return; }
    this.endText = 'Elfmeterschießen'; this.zeichneAlles();
    this.schreibe('Elfmeterschießen!', FARBE.gelb);
    const stand = [0, 0];
    e.folge.forEach(([seite, drin], i) => this.time.delayedCall(900 * (i + 1), () => {
      if (drin) stand[seite]++;
      const v = vereinsDaten(seite === 0 ? this.sp.heim : this.sp.gast).name, meins = seite === this.ich;
      this.schreibe(`Elfmeter ${v}: ${drin ? 'drin' : 'vergeben'}! ${stand[0]} : ${stand[1]}`, drin === meins ? FARBE.gut : FARBE.schlecht);
      this.uhr.setText(`Elfmeter ${stand[0]} : ${stand[1]}`);
      if (i === e.folge.length - 1) this.time.delayedCall(700, schluss);
    }));
  }
  verlassen() { this.scene.start(!this.pokal && saisonVorbei(this.stand) ? 'Ende' : 'Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' }); }

  // ---------- Fenster ----------
  oeffneFenster() {
    this.schliesseFenster();
    const f = this.fenster = this.add.container(0, 0).setDepth(10);
    const sperre = this.add.rectangle(0, 0, BREITE, HOEHE, 0x000000, 0.6).setOrigin(0).setInteractive();
    f.add([sperre, tafel(this, 120, 70, 1040, 600, 0.97)]);
    this.taktGeben();
    return f;
  }
  schliesseFenster() { this.fenster?.destroy(); this.fenster = null; if (this.takt) this.taktGeben(); }

  zeigeHalbzeit() {
    const f = this.oeffneFenster(), b = BREITE, sp = this.sp;
    f.add(text(this, 160, 112, `Halbzeit · ${sp.tore[0]} : ${sp.tore[1]}`, 44, T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5));
    // Zwei Seiten: Kabine (Bild und Ansprache) und Spielplan (sechs Entscheidungen für die zweite Hälfte)
    const reiter = (x, id, name) => f.add(knopf(this, x, 112, 220, 56, name, () => { this.hzSeite = id; this.zeigeHalbzeit(); }, { farbe: (this.hzSeite ?? 'kabine') === id ? K.wahl : K.flaeche, groesse: 24 }));
    reiter(820, 'kabine', 'Kabine'); reiter(1050, 'plan', 'Spielplan');
    f.add(knopf(this, b / 2 - 340, 600, 300, 72, 'Aufstellung', () => this.zeigeWechsel('', () => this.zeigeHalbzeit()), { farbe: K.flaeche, groesse: 28 }));
    f.add(knopf(this, b / 2, 600, 300, 72, 'Taktik', () => this.zeigeTaktik(() => this.zeigeHalbzeit()), { farbe: K.flaeche, groesse: 28 }));
    f.add(knopf(this, b / 2 + 340, 600, 300, 72, '2. Halbzeit ▶', () => { this.schliesseFenster(); this.zeichneAlles(); }, { groesse: 28, glanz: true }));
    if (this.hzSeite === 'plan' && this.seite.hz) return this.zeigePlan(f);
    // Links das Kabinenbild (Liga und Halbzeitstand), rechts die Ansprache.
    const bild = kabinenBild(this.stand);
    if (bild && this.textures.exists(bild)) {
      // Bild ohne Rahmen: Ränder sind schon in der Kartenfarbe weich ausgeblendet (siehe stil/stilbibel.md).
      f.add(this.add.image(424, 312, bild).setDisplaySize(528, 297));
    }
    f.add(text(this, 940, 178, 'Was sagst du in der Kabine?', 26, FARBE.leise).setOrigin(0.5));
    const antwort = text(this, 940, 470, '', 24, FARBE.gelb, { align: 'center', wordWrap: { width: 360 } }).setOrigin(0.5, 0);
    f.add(antwort);
    const knoepfe = Object.entries(ANSPRACHE).map(([art, a], i) => knopf(this, 940, 240 + i * 80, 360, 64, a.name, () => {
      const e = halbzeitAnsprache(this.stand, art);
      if (!e) return;
      antwort.setText(e.text).setColor(e.faktor >= 1 ? FARBE.gut : FARBE.schlecht);
      this.schreibe(`Kabine: ${a.name}. ${e.text}`, e.faktor >= 1 ? FARBE.gut : FARBE.schlecht);
      festlegen(art); this.sichern();
    }, { farbe: K.flaeche, groesse: 28 }));
    const arten = Object.keys(ANSPRACHE);
    // Gewählte Ansprache bleibt markiert, die anderen werden gesperrt.
    const festlegen = gewaehlt => knoepfe.forEach((k, j) => (arten[j] === gewaehlt ? k.setFarbe(K.wahl).disableInteractive() : k.setAktiv(false)));
    if (this.stand.lauf.ansprache) festlegen(this.stand.lauf.ansprache);
    f.add(knoepfe);
  }

  // Spielplan für die zweite Hälfte: je Zeile Name links, Knöpfe rechts, darunter die Wirkung.
  zeigePlan(f) {
    const hz = this.seite.hz, H = HALBZEIT, neu = () => { this.sichern(); this.zeigeHalbzeit(); };
    const zeile = (i, name, info) => {
      const y = 186 + i * 66;
      f.add(this.add.rectangle(140, y - 28, 1000, 62, 0xffffff, i % 2 ? 0.03 : 0.06).setOrigin(0).setRounded(10));
      f.add(text(this, 160, y - 6, name, 24, T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5));
      const t = text(this, 160, y + 18, info, 20, FARBE.leise).setOrigin(0, 0.5);
      let inhalt = info; while (t.width > 580 && inhalt.length > 8) { inhalt = inhalt.slice(0, -2).trimEnd(); t.setText(inhalt + '…'); }
      f.add(t);
      return y;
    };
    const wahl = (x, y, b, name, aktiv, fn, an = true) => f.add(knopf(this, x, y, b, 48, name, fn, { farbe: aktiv ? K.wahl : K.flaeche, groesse: 22 }).setAktiv(an));
    // 1. Kräfte
    const k = H.kraefte.find(x => x.id === hz.kraefte);
    let y = zeile(0, 'Kräfte', k.info);
    H.kraefte.forEach((x, j) => wahl(820 + j * 128, y, 120, x.name, hz.kraefte === x.id, () => { planSetzen(this.stand, 'kraefte', x.id); neu(); }));
    // 2. Gegner-Schwäche
    const tipp = schwaecheTipp(this.stand), namen = tipp.map(id => H.schwaechen.find(x => x.id === id).name);
    const getroffen = hz.mittel ? H.schwaechen.find(x => x.id === hz.schwaeche).mittel === hz.mittel : null;
    const info2 = hz.mittel ? (getroffen ? `Volltreffer! Angriff +${Math.round((H.treffer - 1) * 100)} %` : `Daneben: Die Schwäche war ${H.schwaechen.find(x => x.id === hz.schwaeche).name}. Angriff −${Math.round((1 - H.daneben) * 100)} %`)
      : tipp.length === 1 ? `Der Scout weiß es: Schwäche ${namen[0]}. Treffer +${Math.round((H.treffer - 1) * 100)} %` : `Co-Trainer: „${namen.join(' oder ')}?“ Treffer +${Math.round((H.treffer - 1) * 100)} %, daneben −${Math.round((1 - H.daneben) * 100)} %`;
    y = zeile(1, 'Gegner-Schwäche', info2);
    H.schwaechen.forEach((x, j) => wahl(820 + j * 128, y, 120, x.mittel, hz.mittel === x.mittel, () => {
      const e = planSetzen(this.stand, 'mittel', x.mittel);
      if (e.ok) this.schreibe(e.treffer ? `Kabine: ${x.mittel} gegen die Schwäche. Volltreffer!` : `Kabine: ${x.mittel}. Leider die falsche Schwäche.`, e.treffer ? FARBE.gut : FARBE.schlecht);
      neu();
    }, !hz.mittel));
    // 3. Fokus-Spieler (Feldspieler auf dem Platz, durchblättern)
    const feld = spielerAufPlatz(this.stand, this.seite).filter(x => x.s && x.pos !== 'TW').sort((a, b) => ({ ST: 0, MF: 1, AB: 2 }[a.pos] - { ST: 0, MF: 1, AB: 2 }[b.pos]));
    const fi = feld.findIndex(x => x.s.id === hz.fokus), fs = fi >= 0 ? feld[fi].s : null;
    y = zeile(2, 'Fokus-Spieler', fs ? `Trifft ${H.fokus.gewicht}× so oft, sein Tor gibt Moral +${Math.round((H.fokus.tor - 1) * 100)} %` : 'Ein Spieler bekommt die Bälle und trifft öfter, die anderen seltener');
    const blaettern = d => { const n = feld[((fi + 1 + d + feld.length + 1) % (feld.length + 1)) - 1]; planSetzen(this.stand, 'fokus', n ? n.s.id : 0); neu(); };
    wahl(800, y, 64, '◀', false, () => blaettern(-1));
    f.add(text(this, 958, y, fs ? kuerze(`${fs.pos} ${fs.name}`, 14) : 'Kein Fokus', 22, fs ? FARBE.gelb : FARBE.leise, { fontStyle: 'bold' }).setOrigin(0.5));
    wahl(1104, y, 64, '▶', false, () => blaettern(1));
    // 4. Joker
    const joker = hz.joker ? this.stand.vereine[this.seite.id].kader.find(s => s.id === hz.joker) : null, aufBank = joker && bankVon(this.stand, this.seite).some(s => s.id === joker.id);
    y = zeile(3, 'Joker', hz.jokerAktiv ? `${joker.name} ist drin: Angriff +${Math.round((H.joker.angriff - 1) * 100)} %, trifft öfter` : joker ? `Heute heiß: ${joker.name} (${joker.pos}). Jetzt einwechseln: Angriff +${Math.round((H.joker.angriff - 1) * 100)} %` : 'Heute ist kein Joker auf der Bank');
    if (aufBank && !hz.jokerAktiv) wahl(1018, y, 236, 'Einwechseln', false, () => this.zeigeWechsel('', () => this.zeigeHalbzeit()));
    else if (hz.jokerAktiv) f.add(text(this, 1136, y, 'drin', 22, FARBE.gut, { fontStyle: 'bold' }).setOrigin(1, 0.5));
    // 5. Prämie
    const betrag = praemieBetrag(this.stand);
    y = zeile(4, 'Siegprämie', `Moral +${Math.round((H.praemie.moral - 1) * 100)} % sofort, kostet ${euro(betrag)} nur bei Sieg`);
    wahl(824, y, 120, 'Nein', !hz.praemie, () => { planSetzen(this.stand, 'praemie', false); neu(); });
    wahl(1018, y, 236, `${euro(betrag)} versprechen`, hz.praemie, () => { planSetzen(this.stand, 'praemie', true); neu(); });
    // 6. Schlussoffensive
    y = zeile(5, 'Schlussoffensive', `Ab Minute ${H.schluss.ab}: Angriff +${Math.round((H.schluss.angriff - 1) * 100)} %, Abwehr −${Math.round((1 - H.schluss.abwehr) * 100)} %`);
    wahl(824, y, 120, 'Nein', !hz.schluss, () => { planSetzen(this.stand, 'schluss', false); neu(); });
    wahl(1018, y, 236, 'Alles nach vorn', hz.schluss, () => { planSetzen(this.stand, 'schluss', true); neu(); });
  }

  // Pokal: Pause vor der Verlängerung, mit einem zusätzlichen Wechsel.
  zeigeVerlaengerung() {
    const f = this.oeffneFenster(), b = BREITE, sp = this.sp;
    f.add(text(this, b / 2, 120, `Verlängerung · ${sp.tore[0]} : ${sp.tore[1]}`, 44, T.text, { fontStyle: 'bold' }).setOrigin(0.5));
    f.add(text(this, b / 2, 200, 'Zweimal 15 Minuten. Steht es danach noch unentschieden, entscheidet das Elfmeterschießen.', 28, FARBE.leise, { align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5, 0));
    f.add(text(this, b / 2, 320, `In der Verlängerung hast du einen zusätzlichen Wechsel (${maxWechselJetzt({ verl: 1 })} statt ${WERTE.maxWechsel}).`, 28, FARBE.gelb, { align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5, 0));
    f.add(text(this, b / 2, 400, 'Achte auf die Kondition: Müde Spieler bringen deutlich weniger.', 26, FARBE.leise, { align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5, 0));
    f.add(knopf(this, b / 2 - 340, 600, 300, 72, 'Aufstellung', () => this.zeigeWechsel('', () => this.zeigeVerlaengerung()), { farbe: K.flaeche, groesse: 28 }));
    f.add(knopf(this, b / 2, 600, 300, 72, 'Taktik', () => this.zeigeTaktik(() => this.zeigeVerlaengerung()), { farbe: K.flaeche, groesse: 28 }));
    f.add(knopf(this, b / 2 + 340, 600, 300, 72, 'Anpfiff ▶', () => { this.schliesseFenster(); this.zeichneAlles(); }, { groesse: 28, glanz: true }));
  }

  // Taktik: Ausrichtung, Pressing und Zweikampfhärte. Jede Zeile drei Knöpfe, darunter, was die Wahl bewirkt.
  zeigeTaktik(zurueck = null) {
    if (this.fertig) return;
    const f = this.oeffneFenster(), se = this.seite, b = BREITE, g = this.gegner;
    f.add(text(this, 150, 88, 'Taktik', 32, T.text, { fontStyle: 'bold' }));
    const gegnerText = `${vereinsDaten(g.id).kurz}: ${TAKTIKEN.find(t => t.id === g.taktik)?.name ?? ''}, Pressing ${(PRESSING.find(t => t.id === (g.pressing ?? 'normal'))?.name ?? '').toLowerCase()}, ${g.formation}`;
    f.add(text(this, 1130, 96, kuerze(gegnerText, 44), 24, FARBE.leise).setOrigin(1, 0));
    const zeilen = [
      ['Ausrichtung', TAKTIKEN, se.taktik, id => setzeLaufTaktik(se, id), t => (t.angriff === 1 && t.abwehr === 1 ? 'Ausgewogen' : `Angriff ${t.angriff > 1 ? '+' : '−'}${Math.round(Math.abs(t.angriff - 1) * 100)} %, Abwehr ${t.abwehr > 1 ? '+' : '−'}${Math.round(Math.abs(t.abwehr - 1) * 100)} %`)],
      ['Pressing', PRESSING, se.pressing ?? 'normal', id => setzePressing(se, id), t => t.info],
      ['Härte', HAERTE, se.haerte ?? 'normal', id => setzeHaerte(se, id), t => t.info]
    ];
    zeilen.forEach(([name, liste, aktiv, setze, info], z) => {
      const y = 170 + z * 140, gewaehlt = liste.find(t => t.id === aktiv) ?? liste[1];
      f.add(text(this, 150, y + 4, name, 28, T.text, { fontStyle: 'bold' }));
      liste.forEach((t, i) => f.add(knopf(this, 520 + i * 230, y + 24, 210, 64, t.name, () => {
        if (t.id === aktiv) return;
        setze(t.id); this.schreibe(`${name}: ${t.name}.`, FARBE.gelb); this.sichern(); this.zeigeTaktik(zurueck);
      }, { farbe: t.id === aktiv ? K.wahl : K.flaeche, groesse: 26 })));
      f.add(text(this, 405, y + 70, info(gewaehlt), 24, FARBE.leise).setOrigin(0, 0));
    });
    f.add(knopf(this, 1040, 620, 220, 64, 'Fertig', () => { if (zurueck) zurueck(); else { this.schliesseFenster(); this.zeichneAlles(); } }, { groesse: 28 }));
  }

  // Aufstellung: links die Elf. Platz antippen, dann Ersatz rechts (= Wechsel) oder einen zweiten Platz (= Positionen tauschen).
  // Oben rechts die Formation: Umstellen verteilt die Spieler passend auf die neuen Plätze.
  zeigeWechsel(hinweis = '', zurueck = null) {
    if (this.fertig) return;
    this.wechselHinweis = hinweis; this.zurueck = zurueck;
    const f = this.oeffneFenster(), se = this.seite, grenze = maxWechselJetzt(this.stand.lauf);
    f.add(text(this, 150, 88, `Aufstellung · Wechsel ${se.wechsel}/${grenze}`, 32, T.text, { fontStyle: 'bold' }));
    const namen = Object.keys(FORMATIONEN);
    f.add(knopf(this, 1010, 106, 260, 60, `Formation ${se.formation}`, () => {
      const neu = namen[(namen.indexOf(se.formation) + 1) % namen.length];
      if (stelleUm(this.stand, se, neu)) { this.schreibe(`Umstellung auf ${neu}.`, FARBE.gelb); this.auswahlPlatz = -1; this.sichern(); }
      this.zeigeWechsel(hinweis, zurueck);
    }, { farbe: K.flaeche, groesse: 24 }));
    // Stärke = Wert auf der Position mit der aktuellen Kondition (so zählt er gerade im Spiel)
    const plaetze = spielerAufPlatz(this.stand, se), pos = this.auswahlPlatz >= 0 ? plaetze[this.auswahlPlatz].pos : null;
    f.add([text(this, 150, 134, 'Auf dem Platz', 24, FARBE.grau), text(this, 520, 136, 'Stärke', 20, FARBE.grau).setOrigin(1, 0),
      text(this, 690, 134, pos ? `Bank · Stärke als ${POSITIONEN[pos].name}` : 'Bank', 24, pos ? FARBE.gelb : FARBE.grau)]);
    plaetze.forEach((k, i) => {
      const y = 166 + i * 41, gesperrt = se.gesperrt.includes(i), gewaehlt = this.auswahlPlatz === i;
      f.add(tippflaeche(this, 150, y, 510, 38, () => this.platzAntippen(i), { farbe: gewaehlt ? F.gelb : 0xffffff, alpha: gewaehlt ? 0.35 : 0.05 }));
      f.add([this.add.circle(172, y + 19, 15, POSITIONEN[k.pos].farbe), text(this, 172, y + 19, k.pos, 16, T.grund, { fontStyle: 'bold' }).setOrigin(0.5)]);
      if (k.s) {
        const fremd = k.s.pos !== k.pos; // spielt nicht auf seiner Position
        const name = text(this, 198, y + 19, kuerze(`${k.s.vorname[0]}. ${k.s.name}`, 15), 24, T.text).setOrigin(0, 0.5);
        f.add(name);
        let nx = 198 + name.width + 8;
        if (fremd) { const t = text(this, nx, y + 19, `(${k.s.pos})`, 20, FARBE.leise).setOrigin(0, 0.5); f.add(t); nx += t.width + 8; }
        if (se.gelb.includes(k.s.id)) f.add(karte(this, nx + 6, y + 19, 'gelb'));
        f.add(text(this, 520, y + 19, runde1(wertAuf(k.s, k.pos, se.kond[k.s.id] ?? k.s.frische)), 24, T.text, { fontStyle: 'bold' }).setOrigin(1, 0.5));
        f.add(balken(this, 540, y + 19, 100, 12, (se.kond[k.s.id] ?? 0) / 100));
      } else if (gesperrt) f.add([...karte(this, 206, y + 19, 'rot'), text(this, 224, y + 19, 'Platzverweis', 24, FARBE.grau).setOrigin(0, 0.5)]);
      else f.add(text(this, 198, y + 19, '– leer, bitte besetzen –', 24, FARBE.schlecht).setOrigin(0, 0.5));
    });
    const wert = s => wertAuf(s, pos ?? s.pos, se.kond[s.id] ?? s.frische);
    const bank = bankVon(this.stand, se).sort((a, b) => wert(b) - wert(a));
    bank.slice(0, 10).forEach((s, i) => {
      const y = 166 + i * 41;
      f.add(tippflaeche(this, 690, y, 440, 38, () => this.einwechseln(s.id), { alpha: pos ? 0.1 : 0.04 }));
      f.add([this.add.circle(712, y + 19, 15, POSITIONEN[s.pos].farbe), text(this, 712, y + 19, s.pos, 16, T.grund, { fontStyle: 'bold' }).setOrigin(0.5)]);
      const joker = se.hz?.joker === s.id;
      f.add(text(this, 738, y + 19, kuerze(`${s.vorname[0]}. ${s.name}`, joker ? 12 : 15), 24, joker ? FARBE.gelb : T.text).setOrigin(0, 0.5));
      if (joker) f.add(text(this, 956, y + 19, 'JOKER', 16, FARBE.gelb, { fontStyle: 'bold' }).setOrigin(1, 0.5));
      f.add(text(this, 1006, y + 19, runde1(wert(s)), 24, i === 0 && pos ? T.gut : T.text, { fontStyle: 'bold' }).setOrigin(1, 0.5));
      f.add(balken(this, 1024, y + 19, 92, 12, (se.kond[s.id] ?? s.frische) / 100));
    });
    if (!bank.length) f.add(text(this, 690, 170, 'Keine Ersatzspieler mehr', 24, FARBE.grau));
    const tipp = hinweis || (this.auswahlPlatz >= 0 ? 'Ersatz antippen oder zweiten Platz zum Tauschen' : 'Erst einen Platz links antippen');
    this.wechselMeldung = text(this, 690, 596, tipp, 24, hinweis ? FARBE.schlecht : FARBE.gelb, { wordWrap: { width: 220 } }).setOrigin(0, 0.5);
    f.add(this.wechselMeldung);
    f.add(knopf(this, 1040, 620, 220, 64, 'Fertig', () => { this.auswahlPlatz = -1; if (zurueck) zurueck(); else { this.schliesseFenster(); this.zeichneAlles(); } }, { groesse: 28 }));
  }
  platzAntippen(i) {
    const a = this.auswahlPlatz;
    if (a < 0 || a === i) { this.auswahlPlatz = a === i ? -1 : i; this.zeigeWechsel(this.wechselHinweis, this.zurueck); return; }
    if (tauschePlaetze(this.stand, this.seite, a, i)) {
      const k = spielerAufPlatz(this.stand, this.seite);
      const name = x => (x.s ? x.s.name : 'die Lücke');
      this.schreibe(`Positionswechsel: ${name(k[i])} spielt jetzt ${POSITIONEN[k[i].pos].name}, ${name(k[a])} ${POSITIONEN[k[a].pos].name}.`, FARBE.gelb);
      this.sichern();
    }
    this.auswahlPlatz = -1; this.zeigeWechsel(this.wechselHinweis, this.zurueck);
  }
  einwechseln(id) {
    if (this.auswahlPlatz < 0) { this.wechselMeldung.setText('Erst einen Platz links antippen.'); return; }
    const e = wechsle(this.stand, this.seite, this.auswahlPlatz, id);
    if (!e.ok) { this.wechselMeldung.setText(e.grund + '.').setColor(FARBE.schlecht); return; }
    this.schreibe(this.satz('wechsel', this.ich, { spieler: e.rein.name, raus: e.raus?.name ?? 'den Verletzten' }), FARBE.gut);
    this.auswahlPlatz = -1; this.sichern();
    this.zeigeWechsel('', this.zurueck);
  }

  zustand() {
    const l = this.stand.lauf ?? this.endLauf;
    return { szene: 'Spiel', minute: l?.minute ?? 90, plus: l?.plus ?? 0, tore: [...this.sp.tore], fertig: this.fertig, pause: this.pause, fenster: !!this.fenster, wechsel: this.seite.wechsel };
  }
  // Selbsttest: Spielregeln plus Wechsel über die Oberfläche. Zustand wird gesichert und danach wiederhergestellt.
  async selbsttest() {
    const t = regelTests(), ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });
    ok('Ticker: Anzeige zeigt den echten Spielstand', this.anzeige.text === `${this.sp.tore[0]} : ${this.sp.tore[1]}`);
    ok('Halbzeit: alle 9 Kabinenbilder geladen', ['kreis', 'profi', 'bundes'].every(st => ['gut', 'mittel', 'schlecht'].every(g => this.textures.exists(`kabine_${st}_${g}`))));
    if (this.fertig || !this.stand.lauf) return t;
    const sicherung = JSON.stringify(this.stand.lauf), war = { pause: this.pause, auswahl: this.auswahlPlatz };
    try {
      this.zeigeWechsel();
      const platzIndex = this.seite.auf.findIndex((id, i) => id && !this.seite.gesperrt.includes(i)), bank = bankVon(this.stand, this.seite)[0];
      const vorher = this.seite.wechsel;
      this.auswahlPlatz = platzIndex; this.einwechseln(bank.id);
      ok('Oberfläche: Wechsel über das Fenster setzt den Ersatz ein', this.seite.auf[platzIndex] === bank.id && this.seite.wechsel === vorher + 1);
      ok('Oberfläche: Während das Fenster offen ist, steht die Uhr', this.takt.paused);
    } finally {
      const alt = JSON.parse(sicherung);
      Object.assign(this.stand.lauf, alt);
      this.sp = meinSpiel(this.stand); this.seite = meineSeite(this.stand);
      this.schliesseFenster(); this.pause = war.pause; this.auswahlPlatz = war.auswahl; this.taktGeben(); this.zeichneAlles(); this.sichern();
      if (istHalbzeit(this.stand.lauf) && !this.stand.lauf.ansprache) this.zeigeHalbzeit();
    }
    return t;
  }
}
