import { T, F, K } from '../ui/thema.js';
import { text, zahl, knopf, wappen, tafel, ton, stummKnopf, tippflaeche, balken, kuerze, hintergrund } from '../ui.js';
import { TICKER, TAKTIKEN, ANSPRACHE, POSITIONEN } from '../daten/inhalte.js';
import { WERTE } from '../daten.js';
import { vereinsDaten, saisonVorbei } from '../kern/liga.js';
import { istHalbzeit, spielAus, minutenText } from '../kern/spieltag.js';
import { naechsteMinute, beendeSpieltag, meinSpiel, meineSeite, bankVon, wechsle, setzeLaufTaktik, halbzeitAnsprache, tabelleLive, spielerAufPlatz } from '../kern/spieltag.js';
import { speichern } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { zufall } from '../kern/zufall.js';
import { meldeBereit } from '../test.js';

const TEMPO = [1, 4, 16];
const FARBE = { gut: T.gut, schlecht: T.schlecht, normal: T.text, leise: T.text2, grau: T.leise, gelb: T.gelb };

// Spieltag live: Ticker, Konferenz, Statistik. Wechsel, Taktik und Halbzeitansprache greifen sofort.
export class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ stand, nr }) {
    this.stand = stand; this.nr = nr;
    this.sp = meinSpiel(stand); this.seite = meineSeite(stand);
    this.ich = this.sp.heim === stand.eigen ? 0 : 1;
    this.r = zufall((stand.lauf.zufall ^ 0x5eed) >>> 0); // nur für die Textauswahl
    this.pause = false; this.tempo = 0; this.fertig = false; this.fenster = null; this.auswahlPlatz = -1;
    const { width: b, height: h } = this.scale;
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

    tafel(this, 16, 160, 760, 476);
    tafel(this, 792, 160, 472, 476);
    this.tickerZeilen = []; this.rechts = this.add.container(0, 0);

    // Steuerleiste
    this.pauseKnopf = knopf(this, 116, 680, 200, 64, 'Pause', () => this.umschaltenPause(), { farbe: K.flaeche, groesse: 26 });
    this.tempoKnopf = knopf(this, 316, 680, 184, 64, '', () => { this.tempo = (this.tempo + 1) % TEMPO.length; this.taktGeben(); }, { farbe: K.flaeche, groesse: 26 });
    this.wechselKnopf = knopf(this, 530, 680, 228, 64, '', () => this.zeigeWechsel(), { farbe: K.zweit, groesse: 26 });
    this.taktikKnopf = knopf(this, 800, 680, 296, 64, '', () => this.naechsteTaktik(), { farbe: K.flaeche, groesse: 26 });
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
  naechsteTaktik() {
    if (this.fertig) return;
    const i = TAKTIKEN.findIndex(t => t.id === this.seite.taktik), neu = TAKTIKEN[(i + 1) % TAKTIKEN.length];
    setzeLaufTaktik(this.seite, neu.id);
    this.schreibe(`Taktik geändert: ${neu.name}.`, FARBE.gelb); this.sichern(); this.zeichneAlles();
  }

  // ---------- Ticker ----------
  satz(art, seite, e = {}) {
    const v = vereinsDaten(seite === 0 ? this.sp.heim : this.sp.gast), g = vereinsDaten(seite === 0 ? this.sp.gast : this.sp.heim);
    return this.r.wahl(TICKER[art]).replaceAll('{verein}', v.name).replaceAll('{gegner}', g.name).replaceAll('{spieler}', e.spieler ?? 'jemand')
      .replaceAll('{raus}', e.raus ?? 'jemand').replaceAll('{tore}', `${this.sp.tore[0]} : ${this.sp.tore[1]}`)
      .replaceAll('{spiel}', e.spiel ?? '').replaceAll('{stand}', e.stand ?? '');
  }
  schreibe(inhalt, farbe) {
    const l = this.stand.lauf; if (!l) return;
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
    this.uhr.setText(this.fertig ? 'Abpfiff' : istHalbzeit(l) ? 'Halbzeit' : minutenText(l) + "'");
    this.wechselKnopf.t.setText(`Wechsel ${this.seite.wechsel}/${WERTE.maxWechsel}`);
    this.wechselKnopf.setAktiv(!this.fertig && this.seite.wechsel < WERTE.maxWechsel);
    this.taktikKnopf.t.setText('Taktik: ' + (TAKTIKEN.find(t => t.id === this.seite.taktik)?.name ?? ''));
    this.zeichneTicker();
    const c = this.rechts; c.removeAll(true);
    const add = (...o) => c.add(o);
    add(zahl(this, 812, 172, 'KONFERENZ', 26, T.leise, { letterSpacing: 1 }));
    l.spiele.filter(x => x !== sp).forEach((x, i) => add(text(this, 812, 210 + i * 34, `${vereinsDaten(x.heim).kurz} ${x.tore[0]}:${x.tore[1]} ${vereinsDaten(x.gast).kurz}`, 26, FARBE.leise)));
    const live = this.stand.lauf ? tabelleLive(this.stand) : null;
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
    else if (anhalten) { this.sichern(); this.zeigeWechsel(anhalten); }
  }

  tor(e, meins) {
    this.schreibe(this.satz('tor', e.seite, e), meins ? FARBE.gut : FARBE.schlecht);
    if (meins) {
      ton(this, 'jubel', 0.8); this.cameras.main.shake(250, 0.006);
      const gross = zahl(this, this.scale.width / 2, 300, 'TOR!', 150, T.akzent, { stroke: T.grund, strokeThickness: 10, shadow: { offsetY: 8, color: '#000000', blur: 24, fill: true } }).setOrigin(0.5).setScale(0.3).setDepth(5);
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
    this.ergebnis = beendeSpieltag(this.stand); // Tabelle, Geld, Karten, Bericht – sofort gespeichert
    this.sichern();
    ton(this, 'abpfiff', 0.9);
    const ich = this.sp.tore[this.ich], du = this.sp.tore[1 - this.ich];
    this.uhr.setText(ich > du ? 'Sieg! 3 Punkte' : ich === du ? 'Unentschieden' : 'Niederlage');
    if (this.ergebnis?.zuschauer) this.endLauf.ticker.push({ text: `90'  ${this.ergebnis.zuschauer.toLocaleString('de-DE')} Zuschauer waren heute da.`, farbe: FARBE.leise });
    [this.pauseKnopf, this.tempoKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.weiterKnopf.t.setText(saisonVorbei(this.stand) ? 'Zur Abschlusstabelle' : 'Zurück ins Büro');
    this.weiterKnopf.setVisible(true).setPosition(this.scale.width / 2, 680);
    this.takt.paused = true;
    this.zeichneAlles();
  }
  verlassen() { this.scene.start(saisonVorbei(this.stand) ? 'Ende' : 'Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' }); }

  // ---------- Fenster ----------
  oeffneFenster() {
    this.schliesseFenster();
    const f = this.fenster = this.add.container(0, 0).setDepth(10);
    const sperre = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.6).setOrigin(0).setInteractive();
    f.add([sperre, tafel(this, 120, 70, 1040, 600, 0.97)]);
    this.taktGeben();
    return f;
  }
  schliesseFenster() { this.fenster?.destroy(); this.fenster = null; if (this.takt) this.taktGeben(); }

  zeigeHalbzeit() {
    const f = this.oeffneFenster(), b = this.scale.width, sp = this.sp;
    f.add(text(this, b / 2, 110, `Halbzeit · ${sp.tore[0]} : ${sp.tore[1]}`, 44, T.text, { fontStyle: 'bold' }).setOrigin(0.5));
    f.add(text(this, b / 2, 170, 'Was sagst du in der Kabine?', 28, FARBE.leise).setOrigin(0.5));
    const antwort = text(this, b / 2, 340, '', 28, FARBE.gelb, { align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5, 0);
    f.add(antwort);
    const knoepfe = Object.entries(ANSPRACHE).map(([art, a], i) => knopf(this, b / 2 - 330 + i * 330, 260, 300, 72, a.name, () => {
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
    f.add(knopf(this, b / 2 - 220, 600, 380, 72, 'Wechseln', () => this.zeigeWechsel('', true), { farbe: K.flaeche, groesse: 28 }));
    f.add(knopf(this, b / 2 + 220, 600, 380, 72, '2. Halbzeit ▶', () => { this.schliesseFenster(); this.zeichneAlles(); }, { groesse: 28, glanz: true }));
  }

  // Wechselfenster: links die Elf (Platz antippen), rechts die Bank (Spieler antippen = einwechseln).
  zeigeWechsel(hinweis = '', ausHalbzeit = false) {
    if (this.fertig) return;
    this.wechselHinweis = hinweis; this.ausHalbzeit = ausHalbzeit;
    const f = this.oeffneFenster(), se = this.seite;
    f.add(text(this, 150, 88, `Wechsel ${se.wechsel}/${WERTE.maxWechsel}`, 32, T.text, { fontStyle: 'bold' }));
    f.add(text(this, 1130, 96, hinweis || 'Erst Spieler auf dem Platz, dann Ersatz antippen', 24, hinweis ? FARBE.schlecht : FARBE.leise).setOrigin(1, 0));
    f.add([text(this, 150, 134, 'Auf dem Platz', 24, FARBE.grau), text(this, 690, 134, 'Bank', 24, FARBE.grau)]);
    spielerAufPlatz(this.stand, se).forEach((k, i) => {
      const y = 166 + i * 41, gesperrt = se.gesperrt.includes(i), gewaehlt = this.auswahlPlatz === i;
      f.add(tippflaeche(this, 150, y, 510, 38, () => { if (gesperrt) return; this.auswahlPlatz = gewaehlt ? -1 : i; this.zeigeWechsel(hinweis, ausHalbzeit); }, { farbe: gewaehlt ? F.gelb : 0xffffff, alpha: gewaehlt ? 0.35 : 0.05 }));
      f.add([this.add.circle(172, y + 19, 15, POSITIONEN[k.pos].farbe), text(this, 172, y + 19, k.pos, 16, T.grund, { fontStyle: 'bold' }).setOrigin(0.5)]);
      if (k.s) {
        f.add(text(this, 198, y + 19, kuerze(`${k.s.vorname[0]}. ${k.s.name}`, 18) + (se.gelb.includes(k.s.id) ? '  ▮' : ''), 24, se.gelb.includes(k.s.id) ? FARBE.gelb : T.text).setOrigin(0, 0.5));
        f.add(balken(this, 560, y + 19, 86, 12, (se.kond[k.s.id] ?? 0) / 100));
      } else f.add(text(this, 198, y + 19, gesperrt ? '– Platzverweis –' : '– leer, bitte besetzen –', 24, gesperrt ? FARBE.grau : FARBE.schlecht).setOrigin(0, 0.5));
    });
    const bank = bankVon(this.stand, se), pos = this.auswahlPlatz >= 0 ? spielerAufPlatz(this.stand, se)[this.auswahlPlatz].pos : null;
    bank.slice(0, 10).forEach((s, i) => {
      const y = 166 + i * 41;
      f.add(tippflaeche(this, 690, y, 440, 38, () => this.einwechseln(s.id), { alpha: pos ? 0.1 : 0.04 }));
      f.add([this.add.circle(712, y + 19, 15, POSITIONEN[s.pos].farbe), text(this, 712, y + 19, s.pos, 16, T.grund, { fontStyle: 'bold' }).setOrigin(0.5)]);
      f.add(text(this, 738, y + 19, kuerze(`${s.vorname[0]}. ${s.name}`, 18), 24).setOrigin(0, 0.5));
      f.add(balken(this, 1030, y + 19, 86, 12, (se.kond[s.id] ?? s.frische) / 100));
    });
    if (!bank.length) f.add(text(this, 690, 170, 'Keine Ersatzspieler mehr', 24, FARBE.grau));
    this.wechselMeldung = text(this, 690, 600, '', 24, FARBE.gelb, { wordWrap: { width: 260 } }).setOrigin(0, 0.5);
    f.add(this.wechselMeldung);
    f.add(knopf(this, 1040, 620, 220, 64, 'Fertig', () => { this.auswahlPlatz = -1; if (ausHalbzeit) this.zeigeHalbzeit(); else { this.schliesseFenster(); this.zeichneAlles(); } }, { groesse: 28 }));
  }
  einwechseln(id) {
    if (this.auswahlPlatz < 0) { this.wechselMeldung.setText('Erst einen Platz links antippen.'); return; }
    const e = wechsle(this.stand, this.seite, this.auswahlPlatz, id);
    if (!e.ok) { this.wechselMeldung.setText(e.grund + '.'); return; }
    this.schreibe(this.satz('wechsel', this.ich, { spieler: e.rein.name, raus: e.raus?.name ?? 'den Verletzten' }), FARBE.gut);
    this.auswahlPlatz = -1; this.sichern();
    this.zeigeWechsel('', this.ausHalbzeit);
  }

  zustand() {
    const l = this.stand.lauf ?? this.endLauf;
    return { szene: 'Spiel', minute: l?.minute ?? 90, plus: l?.plus ?? 0, tore: [...this.sp.tore], fertig: this.fertig, pause: this.pause, fenster: !!this.fenster, wechsel: this.seite.wechsel };
  }
  // Selbsttest: Spielregeln plus Wechsel über die Oberfläche. Zustand wird gesichert und danach wiederhergestellt.
  async selbsttest() {
    const t = regelTests(), ok = (name, b, info) => t.push({ name, ok: !!b, ...(info !== undefined ? { info } : {}) });
    ok('Ticker: Anzeige zeigt den echten Spielstand', this.anzeige.text === `${this.sp.tore[0]} : ${this.sp.tore[1]}`);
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
