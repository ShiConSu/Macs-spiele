import {
  text, fett, zahl, knopf, hauptknopf, auswahlKnopf, auswahlBlatt, umschalter, wappen, tafel, zeile, position, blaettern, passend, abdunkeln, fensterRahmen,
  ton, stummKnopf, frische, hintergrund, hd, vergleich, runde1, FENSTER, T, F, K
} from '../ui.js';
import { spielsymbol, SYMBOLE } from '../ui/symbole.js';
import { Stadion, stimmung } from '../ui/klang.js';
import { zeichneFeld } from '../ui/feld.js';
import { TAKTIKEN, PRESSING, HAERTE, ANSPRACHE, POSITIONEN, FORMATIONEN, HALBZEIT } from '../daten/inhalte.js';
import { WERTE, BREITE, HOEHE } from '../daten.js';
import { vereinsDaten, stufeVon, saisonVorbei, wertAuf, euro } from '../kern/liga.js';
import {
  istHalbzeit, spielAus, minutenText, istPokal, maxWechselJetzt, verlaengerungSteht, beendePokal, tauschePlaetze, stelleUm, setzePressing, setzeHaerte,
  planSetzen, schwaecheTipp, praemieBetrag, naechsteMinute, beendeSpieltag, meinSpiel, meineSeite, bankVon, wechsle, setzeLaufTaktik, halbzeitAnsprache,
  tabelleLive, spielerAufPlatz, kabinenBild
} from '../kern/spieltag.js';
import { merkeVerlauf, VERLAUF_SCHRITT } from '../kern/zentrale.js';
import { waehleSatz, fuelleSatz, lagen, torLagen } from '../kern/ticker.js';
import { rundenName } from '../kern/pokal.js';
import { speichern } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { zufall } from '../kern/zufall.js';
import { meldeBereit } from '../test.js';

const TEMPO = [1, 4, 16];
const FARBE = { gut: T.gut, schlecht: T.schlecht, normal: T.text, leise: T.text2, grau: T.leise, gelb: T.gelb };
const GROSS = { x: 24, y: 16, b: 1232, h: 688, r: 1256, u: 704 }; // großes Fenster (Halbzeit)
const ort = id => vereinsDaten(id).name.split(' ').at(-1);

// Spieltag live: Ticker, Konferenz, Statistik. Aufstellung (Wechsel, Positionen, Formation), Taktik (Ausrichtung,
// Pressing, Härte) und Halbzeitansprache greifen sofort. Pokalabende laufen hier auch, mit Verlängerung und Elfmeterschießen.
export class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ stand, nr }) {
    hd(this);
    this.stand = stand; this.nr = nr;
    this.sp = meinSpiel(stand); this.seite = meineSeite(stand);
    this.ich = this.sp.heim === stand.eigen ? 0 : 1;
    this.r = zufall((stand.lauf.zufall ^ 0x5eed) >>> 0); this.seltenDa = false; this.karten = 0; // nur für die Textauswahl
    this.pause = false; this.tempo = 0; this.fertig = false; this.fenster = null; this.auswahlPlatz = -1; this.bankSeite = 0; this.endText = '';
    this.pokal = istPokal(stand.lauf);
    this.stufe = stufeVon(stand, this.sp.heim); this.stadion = new Stadion(this, this.stufe, this.ich === 0);
    const b = BREITE, h = HOEHE;
    hintergrund(this);

    // Kopf: Wappen, Namen, Spielstand, Minute
    const heim = vereinsDaten(this.sp.heim), gast = vereinsDaten(this.sp.gast);
    wappen(this, 62, 58, heim, 84); wappen(this, b - 62, 58, gast, 84);
    passend(zahl(this, 112, 56, heim.name, 36).setOrigin(0, 0.5), 400);
    passend(zahl(this, b - 112, 56, gast.name, 36).setOrigin(1, 0.5), 400);
    this.anzeige = zahl(this, b / 2, 58, '0 : 0', 84).setOrigin(0.5);
    this.uhr = zahl(this, b / 2, 124, '', 36).setOrigin(0.5);
    text(this, 24, 124, 'Torgefahr: je höher die Welle, desto mehr', 24, T.text2).setOrigin(0, 0.5);
    this.live = text(this, b - 24, 124, '', 24, T.text2).setOrigin(1, 0.5);
    this.verlauf = this.add.container(0, 0);

    tafel(this, 24, 248, 776, 360);
    tafel(this, 816, 248, 440, 360);
    this.ticker = this.add.container(0, 0); this.rechts = this.add.container(0, 0);

    // Steuerleiste
    this.add.rectangle(0, 616, b, h - 616, F.nacht, 0.95).setOrigin(0);
    this.pauseKnopf = knopf(this, 114, 666, 180, 80, 'Pause', () => this.umschaltenPause(), { farbe: K.flaeche });
    this.tempoKnopf = knopf(this, 306, 666, 180, 80, '', () => { this.tempo = (this.tempo + 1) % TEMPO.length; this.taktGeben(); }, { farbe: K.flaeche });
    this.tonKnopf = stummKnopf(this, 448, 666);
    this.wechselKnopf = knopf(this, 680, 666, 368, 80, '', () => this.zeigeWechsel());
    this.taktikKnopf = knopf(this, 1066, 666, 380, 80, '', () => this.zeigeTaktik(), { farbe: K.flaeche });
    this.weiterKnopf = hauptknopf(this, b / 2, 666, 560, 80, '', () => this.verlassen()).setVisible(false);

    if (!stand.lauf.ticker.length) { this.schreibe(this.satz('anpfiff', this.ich), FARBE.normal, 'pfiff'); ton(this, 'anpfiff', 0.8); this.stadion.menge('applaus', 0.5); }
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
    this.tempoKnopf.beschrifte(`Tempo ${TEMPO[this.tempo]}×`);
  }
  umschaltenPause() {
    if (this.fertig || this.fenster) return;
    this.pause = !this.pause; this.pauseKnopf.beschrifte(this.pause ? 'Weiter' : 'Pause'); this.taktGeben();
  }
  get gegner() { return this.sp.seiten[1 - this.ich]; }

  // ---------- Ticker ----------
  // Satz zur Lage aus js/daten/ticker.js. Der Spielstand merkt sich, was schon zu lesen war.
  satz(art, seite, e = {}) {
    const ids = [this.sp.heim, this.sp.gast], tore = this.sp.tore, minute = (this.stand.lauf ?? this.endLauf)?.minute ?? 90, meins = seite === this.ich;
    let gruppe = art, l = lagen({ tore, seite, minute, stufe: this.stufe, pokal: this.pokal });
    if (art === 'tor') { gruppe = meins ? 'torWir' : 'torSie'; l = torLagen({ tore, seite, minute, eigene: this.sp.tore_liste.filter(t => t.seite === seite && t.name === e.spieler).length }); }
    else if (art === 'ruhe' && !this.seltenDa && this.r.zahl() < 0.08) { this.seltenDa = true; gruppe = 'selten'; }
    else if (art === 'gelb' && this.karten >= 3) l = ['hart'];
    else if (art === 'abpfiff') l = [tore[this.ich] > tore[1 - this.ich] ? 'sieg' : tore[this.ich] < tore[1 - this.ich] ? 'niederlage' : 'remis'];
    else if (art === 'chance' && e.alu) return this.fuelle(waehleSatz(this.stand, this.r, 'chance', ['alu'], true), ids, seite, minute, e);
    return this.fuelle(waehleSatz(this.stand, this.r, gruppe, e.lagen ?? l), ids, seite, minute, e);
  }
  fuelle(vorlage, ids, seite, minute, e) {
    return fuelleSatz(vorlage, { ort: ort(ids[seite]), gegnerort: ort(ids[1 - seite]), tore: `${this.sp.tore[0]} : ${this.sp.tore[1]}`, min: minute, ...e });
  }
  // Tor auf einem anderen Platz: Nachbarn in der Tabelle, späte Tore und Ausgleiche immer, sonst nur ab und zu.
  konferenz(e, m) {
    const s = e.spiel, t = s.tore, d = t[e.seite] - t[1 - e.seite], tab = this.pokal ? [] : tabelleLive(this.stand).map(z => z.id), ich = tab.indexOf(this.stand.eigen);
    const nah = tab.length && [s.heim, s.gast].some(id => Math.abs(tab.indexOf(id) - ich) <= 2);
    if (!nah && this.r.zahl() > (m >= 85 ? 0.6 : 0.25)) return;
    const l = [...(nah && m >= 30 ? ['wichtig'] : []), ...(m >= 85 ? ['spaet'] : []), ...(d === 1 ? ['fuehrung'] : d === 0 ? ['ausgleich'] : d >= 3 ? ['klar'] : [])];
    this.schreibe(this.satz('konferenz', 0, { lagen: l, heimort: ort(s.heim), fuer: ort(e.seite === 0 ? s.heim : s.gast), gegenort: ort(e.seite === 0 ? s.gast : s.heim), spieler: e.spieler, stand: `${t[0]}:${t[1]}` }), FARBE.grau, 'konferenz');
  }
  // art wählt das Zeichen: tor, gegentor, gelb, rot, wechsel, pfiff oder nichts (Punkt)
  schreibe(inhalt, farbe, art = '') {
    const l = this.stand.lauf ?? this.endLauf; if (!l) return;
    l.ticker.push({ text: inhalt.slice(0, 300), farbe, m: minutenText(l), ...(art ? { art } : {}) });
    if (l.ticker.length > 40) l.ticker.splice(0, l.ticker.length - 40);
    this.zeichneTicker();
  }
  // Neueste Meldung oben, so viele wie in die Karte passen. Tore bekommen eine helle Zeile.
  zeichneTicker() {
    const c = this.ticker, liste = [...(this.stand.lauf ?? this.endLauf).ticker].reverse(), unten = 600;
    c.removeAll(true);
    let y = 258;
    for (const [i, z] of liste.entries()) {
      const [, alt, rest] = z.m === undefined ? z.text.match(/^\s*([\d+]+)'\s+(.*)$/s) ?? [] : []; // Spielstand von vor dem neuen Design
      const tor = z.art === 'tor' || z.art === 'gegentor', t = (tor ? fett : text)(this, 184, 0, rest ?? z.text, 28, tor ? T.text : i ? T.text2 : z.farbe, { wordWrap: { width: 590 }, maxLines: 2 });
      const h = t.height + (tor ? 28 : 20);
      if (y + h > unten) { t.destroy(); break; }
      if (tor) c.add(zeile(this, 36, y, 752, h - 4, { hell: true }));
      if (tor) c.add(this.add.rectangle(36, y + 8, 6, h - 20, z.art === 'tor' ? F.gut : F.schlecht).setOrigin(0).setRounded(3)); // grün = unser Tor, rot = Gegentor
      const m = y + h / 2 - 2;
      t.setOrigin(0, 0.5).setY(m);
      c.add([zahl(this, 52, m, `${z.m ?? alt ?? ''}'`, 28, tor ? T.text : T.leise).setOrigin(0, 0.5), t]);
      this.zeichen(c, 148, m, z);
      y += h;
    }
  }
  zeichen(c, x, y, z) {
    const art = { tor: 'ball', gegentor: 'ball' }[z.art] ?? z.art;
    if (SYMBOLE.includes(art)) c.add(spielsymbol(this, x, y, art, art === 'ball' ? 38 : 34));
    else c.add(this.add.circle(x, y, 6, Phaser.Display.Color.HexStringToColor(z.farbe).color));
  }

  // ---------- Torgefahr: oben unsere Angriffe, unten die des Gegners, je höher die Welle, desto gefährlicher. Fußbälle sind Tore. ----------
  zeichneVerlauf(l) {
    const c = this.verlauf, d = l.druck, teile = this.sp.nv ? 24 : 18, x0 = 96, w = (BREITE - 24 - x0) / teile, y0 = 186, H = 36, g = this.add.graphics(), ende = teile * VERLAUF_SCHRITT;
    c.removeAll(true); c.add(g);
    const stelle = m => x0 + Math.min(teile, m / VERLAUF_SCHRITT) * w, jetzt = this.fertig ? BREITE - 24 : stelle(l.minute);
    g.fillStyle(F.karte, 0.55).fillRoundedRect(x0, y0 - H - 2, BREITE - 24 - x0, H * 2 + 4, 8).fillStyle(F.flaecheHoch, 0.75).fillRect(x0, y0 - H - 2, jetzt - x0, H * 2 + 4);
    // Welle je Mannschaft: weiche Kurve durch die Werte der Fünf-Minuten-Abschnitte
    [[this.ich, F.blau, -1], [1 - this.ich, F.gegner, 1]].forEach(([seite, farbe, r]) => {
      const wert = i => (d && i >= 0 && i < teile ? Math.min(H - 4, d[seite][i] * 8) : 0), oben = [];
      for (let x = x0; x <= jetzt; x += 4) { const p = (x - x0) / w - 0.5, i = Math.floor(p), t = p - i, k = (1 - Math.cos(t * Math.PI)) / 2; oben.push({ x, y: y0 + r * (3 + wert(i) * (1 - k) + wert(i + 1) * k) }); }
      if (oben.length < 2) return;
      g.fillStyle(farbe, 0.8).fillPoints([{ x: x0, y: y0 }, ...oben, { x: oben.at(-1).x, y: y0 }], true).lineStyle(2, farbe, 1).strokePoints(oben);
    });
    g.fillStyle(0xeef3ff, 0.5).fillRect(x0, y0 - 1, BREITE - 24 - x0, 2);
    // Beschriftung: Mannschaften links, Minuten unten
    const namen = [this.sp.heim, this.sp.gast].map(id => vereinsDaten(id).kurz);
    c.add([fett(this, 24, y0 - 19, namen[this.ich], 24, T.blau).setOrigin(0, 0.5), fett(this, 24, y0 + 19, namen[1 - this.ich], 24, '#b9a3e0').setOrigin(0, 0.5)]);
    for (let m = 15; m < ende; m += 15) { const halb = m === 45 || m === 90 || m === 105; g.fillStyle(0xeef3ff, halb ? 0.6 : 0.2).fillRect(stelle(m) - 1, y0 - H - 2, 2, H * 2 + 4); c.add(text(this, stelle(m), 235, m === 45 ? 'Halbzeit' : `${m}'`, 24, halb ? T.text2 : T.leise).setOrigin(0.5)); }
    if (!this.fertig) g.fillStyle(F.weiss).fillRect(jetzt - 1.5, y0 - H - 6, 3, H * 2 + 12);
    for (const t of this.sp.tore_liste) c.add(spielsymbol(this, Math.max(x0 + 16, Math.min(BREITE - 40, stelle(t.minute - 0.5))), t.seite === this.ich ? y0 - 19 : y0 + 19, 'ball', 32));
  }

  // ---------- Anzeige: Stand, Statistik, andere Plätze ----------
  zeichneAlles() {
    const l = this.stand.lauf ?? this.endLauf, sp = this.sp, noch = maxWechselJetzt(l) - this.seite.wechsel;
    this.anzeige.setText(`${sp.tore[0]} : ${sp.tore[1]}`);
    this.uhr.setText(this.fertig ? this.endText || 'Abpfiff' : istHalbzeit(l) ? 'Halbzeit' : verlaengerungSteht(l) ? 'Verlängerung' : `${minutenText(l)}. Minute`);
    this.wechselKnopf.beschrifte(noch > 0 ? `Wechseln, noch ${noch}` : 'Umstellen').setAktiv(!this.fertig);
    this.taktikKnopf.beschrifte('Taktik: ' + (TAKTIKEN.find(t => t.id === this.seite.taktik)?.name ?? ''));
    this.zeichneTicker(); this.zeichneVerlauf(l);
    const live = this.stand.lauf && !this.pokal ? tabelleLive(this.stand) : null;
    this.live.setText(live ? `Live: Platz ${live.findIndex(z => z.id === this.stand.eigen) + 1}` : this.pokal ? `Pokal, ${rundenName((this.stand.lauf ?? this.endLauf).runde)}` : '');
    const c = this.rechts, x = 836, b = 400; c.removeAll(true);
    const [a, z] = sp.stat, besitz = a.besitz + z.besitz ? Math.round(100 * a.besitz / (a.besitz + z.besitz)) : 50, andere = l.spiele.filter(s => s !== sp), viele = andere.length > 3;
    const farben = this.ich ? [F.gegner, F.blau] : [F.blau, F.gegner];
    [['Ballbesitz', `${besitz} %`, `${100 - besitz} %`, besitz, 100 - besitz], ['Schüsse', a.schuesse, z.schuesse], ['Aufs Tor', a.aufsTor, z.aufsTor], ['Ecken', a.ecken, z.ecken]].slice(0, viele ? 3 : 4)
      .forEach(([n, w1, w2, n1 = w1, n2 = w2], i) => c.add(vergleich(this, x, 262 + i * 57, b, n, w1, w2, n1, n2, farben)));
    const y0 = viele ? 456 : 508, zeig = s => `${s.tore[0]} : ${s.tore[1]}`;
    andere.forEach((s, i) => {
      if (viele) c.add(text(this, x + (i % 2) * 206, y0 + Math.floor(i / 2) * 36, `${vereinsDaten(s.heim).kurz} ${s.tore[0]}:${s.tore[1]} ${vereinsDaten(s.gast).kurz}`, 24, T.text2).setOrigin(0, 0.5));
      else c.add([passend(text(this, x, y0 + i * 34, `${ort(s.heim)} : ${ort(s.gast)}`, 24, T.text2).setOrigin(0, 0.5), b - 70), fett(this, x + b, y0 + i * 34, zeig(s), 24).setOrigin(1, 0.5)]);
    });
  }

  // ---------- Takt ----------
  minute() {
    if (this.fertig || this.pause || this.fenster || !this.stand.lauf) return;
    const ereignisse = naechsteMinute(this.stand), m = this.stand.lauf.minute, l = this.stand.lauf;
    merkeVerlauf(l, this.sp, ereignisse);
    let anhalten = '';
    for (const e of ereignisse) {
      if (e.spiel !== this.sp) {
        if (e.art === 'tor') this.konferenz(e, m);
        continue;
      }
      const meins = e.seite === this.ich;
      if (e.art === 'chance') e.alu = this.r.zahl() < 0.18; // Pfosten oder Latte: anderer Satz, anderer Ton
      if (['gelb', 'gelbrot', 'rot'].includes(e.art)) this.karten++;
      this.klang(e);
      if (e.art === 'nachspielzeit') this.schreibe(this.satz('nachspielzeit', 0, { nach: `${e.nach} ${e.nach === 1 ? 'Minute' : 'Minuten'}` }), FARBE.gelb, 'uhr');
      else if (e.art === 'verlaengerung') this.schreibe('Anpfiff zur Verlängerung! Zweimal 15 Minuten.', FARBE.gelb, 'pfiff');
      else if (e.art === 'seitenwechsel') this.schreibe(`Seitenwechsel in der Verlängerung, ${this.sp.tore[0]} : ${this.sp.tore[1]}.`, FARBE.grau);
      else if (e.art === 'kiTaktik') this.schreibe(this.satz('kiTaktik', 1 - this.ich, { text: e.text }), FARBE.gelb, 'taktik');
      else if (e.art === 'umstellung') this.schreibe(this.satz('umstellung', e.seite, { text: e.text }), FARBE.gelb, 'taktik');
      else if (e.art === 'tor') this.tor(e, meins);
      else if (e.art === 'verletzung') { this.schreibe(this.satz('verletzung', e.seite, e), meins ? FARBE.schlecht : FARBE.leise, 'verletzt'); if (meins) anhalten = `${e.spieler} ist verletzt. Wen bringst du?`; }
      else if (['gelb', 'gelbrot', 'rot'].includes(e.art)) this.schreibe(this.satz(e.art, e.seite, e), e.art === 'gelb' ? FARBE.gelb : FARBE.schlecht, e.art);
      else if (e.art === 'wechsel') this.schreibe(this.satz('wechsel', e.seite, e), FARBE.leise, 'wechsel');
      else this.schreibe(this.satz(e.art, e.seite, e), FARBE.normal, e.art);
    }
    if (!l.plus && !ereignisse.some(e => e.spiel === this.sp) && m % 6 === 4) { this.schreibe(this.satz('ruhe', this.r.ganz(0, 1)), FARBE.leise); this.gesang(); }
    this.stadion.auf(stimmung({ tore: this.sp.tore, minute: m, pokal: this.pokal }));
    if (m >= 87 && Math.abs(this.sp.tore[0] - this.sp.tore[1]) <= 1 && TEMPO[this.tempo] < 16) ton(this, 'herzschlag', 0.5);
    if (m % 5 === 0) this.sichern();
    this.zeichneAlles();
    if (istHalbzeit(l)) { ton(this, 'halbzeitpfiff', 0.8); this.stadion.menge('applaus', 0.4); this.stadion.auf(0.25); this.schreibe(this.satz('halbzeit', this.ich), FARBE.grau, 'pfiff'); this.sichern(); this.zeigeHalbzeit(); }
    else if (spielAus(l, this.sp)) this.abpfiff();
    else if (verlaengerungSteht(l)) { this.schreibe(`Nach 90 Minuten steht es ${this.sp.tore[0]} : ${this.sp.tore[1]}. Verlängerung!`, FARBE.gelb); this.sichern(); this.zeigeVerlaengerung(); }
    else if (anhalten) { this.sichern(); this.zeigeWechsel(anhalten); }
  }

  // ---------- Klang ----------
  // Die Menge ist auf der Seite des Heimvereins; daheim jubelt sie mit uns, auswärts nur der mitgereiste Block.
  klang(e) {
    const st = this.stadion, heim = e.seite === 0, schnell = TEMPO[this.tempo] >= 16;
    if (e.art === 'tor') {
      ton(this, 'netz', 0.8);
      const jubel = heim ? 1 : 0.45;
      this.time.delayedCall(160, () => { st.menge('jubel', jubel, 0); if (!heim) st.menge('stoehnen', 0.8, 0); st.welle(heim ? 0.4 : 0.1, 5000); if (heim && this.ich === 0 && st.gr === 'gross') ton(this, 'horn', 0.55); });
      return;
    }
    if (e.art === 'rot' || e.art === 'gelbrot') { ton(this, 'foulpfiff', 0.8); st.menge(heim ? 'pfiffe' : 'jubel', heim ? 0.9 : 0.45); return; }
    if (schnell) return; // im Schnelldurchlauf nur das Wichtigste
    if (e.art === 'chance') { ton(this, e.alu ? 'pfosten' : 'schuss', e.alu ? 0.8 : 0.5); this.time.delayedCall(e.alu ? 300 : 140, () => { st.menge('raunen', e.alu ? 0.9 : heim ? 0.6 : 0.35); st.welle(0.15); }); }
    else if (e.art === 'parade') { ton(this, 'schuss', 0.6); this.time.delayedCall(200, () => st.menge(heim ? 'raunen' : 'applaus', 0.6)); }
    else if (e.art === 'foul') { ton(this, 'foulpfiff', 0.45); if (heim) st.menge('pfiffe', 0.3, 8000); }
    else if (e.art === 'gelb') { ton(this, 'foulpfiff', 0.6); st.menge(heim ? 'pfiffe' : 'applaus', heim ? 0.6 : 0.3); }
    else if (e.art === 'ecke') { if (heim) st.menge('klatschen', 0.4, 9000); }
    else if (e.art === 'verletzung') { ton(this, 'foulpfiff', 0.45); st.menge('stoehnen', 0.4); }
    else if (e.art === 'wechsel') st.menge('applaus', heim ? 0.45 : 0.2);
  }
  // In ruhigen Minuten singt oder klatscht das Publikum, in der Kreisliga nur selten, in großen Stadien oft.
  gesang() {
    const gr = this.stadion.gr, laune = this.sp.tore[0] >= this.sp.tore[1] ? 1 : 0.4;
    if (TEMPO[this.tempo] >= 16 || this.r.zahl() > { klein: 0.25, mittel: 0.5, gross: 0.8 }[gr] * laune) return;
    if (gr === 'klein') this.stadion.menge('klatschen', 0.35, 20000);
    else this.stadion.menge(this.r.zahl() < 0.5 ? 'gesang_1' : 'gesang_2', gr === 'gross' ? 0.6 : 0.4, 20000);
  }

  tor(e, meins) {
    this.schreibe(this.satz('tor', e.seite, e), meins ? FARBE.gut : FARBE.schlecht, meins ? 'tor' : 'gegentor');
    if (meins && e.joker) this.schreibe('Der Joker sticht! Die Einwechslung zur Pause zahlt sich aus.', FARBE.gelb);
    if (meins && e.fokus) this.schreibe('Der Fokus-Spieler trifft. Die Mannschaft wächst über sich hinaus (Moral +3 %).', FARBE.gelb);
    if (meins) {
      this.cameras.main.shake(250, 0.006);
      const gross = zahl(this, BREITE / 2, 360, 'TOR!', 84, T.akzent, { stroke: T.grund, strokeThickness: 10, shadow: { offsetY: 8, color: '#000000', blur: 24, fill: true } }).setOrigin(0.5).setScale(0.6).setDepth(5);
      this.tweens.add({ targets: gross, scale: 1.8, duration: 260, ease: 'Back.easeOut', yoyo: true, hold: 500, onComplete: () => gross.destroy() });
    } else {
      this.anzeige.setColor(FARBE.schlecht); this.time.delayedCall(700, () => this.anzeige.setColor(T.text));
    }
    this.tweens.add({ targets: this.anzeige, scale: 1.25, duration: 120, yoyo: true, repeat: 2 });
  }

  abpfiff() {
    if (this.fertig) return;
    this.fertig = true;
    this.schreibe(this.satz('abpfiff', 0), FARBE.gelb, 'pfiff');
    this.endLauf = this.stand.lauf;
    if (this.pokal) { this.pokalEnde(); return; }
    this.ergebnis = beendeSpieltag(this.stand); // Tabelle, Geld, Karten, Bericht – sofort gespeichert
    this.sichern();
    const ich = this.sp.tore[this.ich], du = this.sp.tore[1 - this.ich];
    this.schlusspfiff(ich - du);
    this.endText = ich > du ? 'Sieg! 3 Punkte' : ich === du ? 'Unentschieden' : 'Niederlage';
    if (this.ergebnis?.zuschauer) this.endLauf.ticker.push({ text: `${this.ergebnis.zuschauer.toLocaleString('de-DE')} Zuschauer waren heute da.`, farbe: FARBE.leise, art: 'publikum', m: '90' });
    this.zeigeWeiter();
  }
  // Pfiff, Reaktion der Ränge, dann ein kurzes Motiv je nach Ergebnis
  schlusspfiff(d) {
    const heim = this.sp.tore[0] - this.sp.tore[1];
    ton(this, 'abpfiff', 0.85); this.stadion.auf(0.3, 6000);
    this.time.delayedCall(900, () => this.stadion.menge(heim > 0 ? 'jubel' : heim < 0 ? 'stoehnen' : 'applaus', heim < 0 ? 0.6 : 0.8, 0));
    if (d) this.time.delayedCall(2400, () => ton(this, d > 0 ? 'sieg' : 'niederlage', 0.7));
  }
  zeigeWeiter() {
    [this.pauseKnopf, this.tempoKnopf, this.tonKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.weiterKnopf.beschrifte(saisonVorbei(this.stand) ? 'Zum Saisonabschluss' : 'Zurück ins Büro').setVisible(true);
    this.takt.paused = true;
    this.zeichneAlles();
  }
  // Pokal: Auswertung, dann gegebenenfalls Elfmeterschießen Schuss für Schuss im Ticker.
  pokalEnde() {
    this.ergebnis = beendePokal(this.stand); // weiter oder raus, Prämie, Brief – sofort gespeichert
    this.sichern();
    this.schlusspfiff(0);
    [this.pauseKnopf, this.tempoKnopf, this.tonKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.takt.paused = true;
    const e = this.ergebnis, weiter = !!e?.gewonnen, sieger = weiter && this.stand.pokal.sieger === this.stand.eigen;
    const elf = e?.meins?.elf ? `, ${e.meins.elf[this.ich]}:${e.meins.elf[1 - this.ich]} i. E.` : '';
    const schluss = () => { this.endText = (sieger ? 'Pokalsieg' : weiter ? 'Weiter' : 'Ausgeschieden') + (elf || '!'); ton(this, weiter ? 'sieg' : 'niederlage', 0.8); if (weiter) this.stadion.menge('jubel', 0.8, 0); this.zeigeWeiter(); };
    if (!e?.folge) { this.zeichneAlles(); schluss(); return; }
    this.endText = 'Elfmeterschießen'; this.zeichneAlles();
    this.schreibe('Elfmeterschießen!', FARBE.gelb);
    const stand = [0, 0];
    e.folge.forEach(([seite, drin], i) => this.time.delayedCall(900 * (i + 1), () => {
      if (drin) stand[seite]++;
      ton(this, drin ? 'netz' : 'schuss', 0.8); this.stadion.menge((seite === 0) === drin ? 'jubel' : 'stoehnen', 0.5, 0);
      const v = vereinsDaten(seite === 0 ? this.sp.heim : this.sp.gast).name, meins = seite === this.ich;
      this.schreibe(`Elfmeter ${v}: ${drin ? 'drin' : 'vergeben'}! ${stand[0]} : ${stand[1]}`, drin === meins ? FARBE.gut : FARBE.schlecht);
      this.uhr.setText(`Elfmeter ${stand[0]} : ${stand[1]}`);
      if (i === e.folge.length - 1) this.time.delayedCall(700, schluss);
    }));
  }
  verlassen() { this.scene.start(!this.pokal && saisonVorbei(this.stand) ? 'Ende' : 'Buero', { stand: this.stand, nr: this.nr, bereich: 'Post' }); }

  // ---------- Fenster ----------
  oeffneFenster(objekte) {
    this.schliesseFenster();
    const f = this.fenster = this.add.container(0, 0, objekte).setDepth(10);
    this.taktGeben();
    return f;
  }
  schliesseFenster() { this.fenster?.destroy(); this.fenster = null; if (this.takt) this.taktGeben(); }
  zu(zurueck) { if (zurueck) zurueck(); else { this.schliesseFenster(); this.zeichneAlles(); } }
  // Fenster ohne Schließen-Kreuz, unten drei Knöpfe: Wechseln, Taktik, weiter
  pausenFenster(titel, weiter, wieder) {
    const W = GROSS, f = this.oeffneFenster([abdunkeln(this, null, 0.9), tafel(this, W.x, W.y, W.b, W.h).setInteractive(), zahl(this, W.x + 32, W.y + 48, titel, 36).setOrigin(0, 0.5)]);
    f.add(knopf(this, W.x + 32 + 160, W.u - 56, 320, 80, 'Wechseln', () => this.zeigeWechsel('', wieder), { farbe: K.flaeche }));
    f.add(knopf(this, W.x + 368 + 160, W.u - 56, 320, 80, 'Taktik', () => this.zeigeTaktik(wieder), { farbe: K.flaeche }));
    f.add(hauptknopf(this, W.r - 32 - 240, W.u - 56, 480, 80, weiter, () => this.zu()));
    return f;
  }

  zeigeHalbzeit() {
    const W = GROSS, sp = this.sp, wieder = () => this.zeigeHalbzeit(), seite = this.hzSeite === 'plan' && this.seite.hz ? 'plan' : 'kabine';
    const f = this.pausenFenster(`Halbzeit, ${sp.tore[0]} : ${sp.tore[1]}`, 'Zweite Halbzeit', wieder);
    // Zwei Seiten: Kabine (Bild und Ansprache) und Spielplan (sechs Entscheidungen für die zweite Hälfte)
    if (this.seite.hz) f.add(umschalter(this, W.r - 432, W.y + 12, 400, 72, [['kabine', 'Kabine'], ['plan', 'Spielplan']], seite, id => { this.hzSeite = id; wieder(); }));
    if (seite === 'plan') return this.zeigePlan(f);
    // Links das Kabinenbild (Liga und Halbzeitstand, Ränder schon in Kartenfarbe ausgeblendet), rechts die Ansprache.
    const bild = kabinenBild(this.stand), x = 748, b = W.r - 32 - x;
    if (bild && this.textures.exists(bild)) f.add(this.add.image(W.x + 24, W.y + 124, bild).setOrigin(0).setDisplaySize(672, 378));
    f.add(fett(this, x, W.y + 134, 'Was sagst du in der Kabine?', 28).setOrigin(0, 0.5));
    const antwort = text(this, x, W.y + 446, '', 28, T.text2, { wordWrap: { width: b } }), arten = Object.keys(ANSPRACHE);
    f.add(antwort);
    const knoepfe = arten.map((art, i) => knopf(this, x + b / 2, W.y + 212 + i * 88, b, 76, ANSPRACHE[art].name, () => {
      const e = halbzeitAnsprache(this.stand, art);
      if (!e) return;
      const farbe = e.faktor >= 1 ? FARBE.gut : FARBE.schlecht;
      antwort.setText(e.text).setColor(farbe);
      this.schreibe(`Kabine: ${ANSPRACHE[art].name}. ${e.text}`, farbe, 'kabine');
      festlegen(art); this.sichern();
    }, { farbe: K.flaeche }));
    // Gewählte Ansprache bleibt markiert, die anderen werden gesperrt.
    const festlegen = gewaehlt => knoepfe.forEach((k, j) => (arten[j] === gewaehlt ? k.setFarbe(K.wahl).disableInteractive() : k.setAktiv(false)));
    if (this.stand.lauf.ansprache) festlegen(this.stand.lauf.ansprache);
    f.add(knoepfe);
  }

  // Spielplan für die zweite Hälfte: je Zeile links Name und Wirkung, rechts die Wahl.
  zeigePlan(f) {
    const hz = this.seite.hz, H = HALBZEIT, W = GROSS, rx = 800, rb = W.r - 28 - rx, neu = () => { this.sichern(); this.zeigeHalbzeit(); }, setze = was => id => { planSetzen(this.stand, was, id); neu(); };
    const reihe = (i, name, info, farbe = T.text2) => {
      const y = W.y + 96 + i * 82;
      f.add([zeile(this, W.x + 16, y, W.b - 32, 78, { blank: true }), fett(this, W.x + 36, y + 23, name, 28).setOrigin(0, 0.5), passend(text(this, W.x + 36, y + 55, info, 24, farbe).setOrigin(0, 0.5), rx - W.x - 48)]);
      return y + 39;
    };
    const wahl = (y, liste, aktiv, fn) => f.add(umschalter(this, rx, y - 36, rb, 72, liste, aktiv, fn));
    const pz = w => Math.round(Math.abs(w - 1) * 100);
    // 1. Kräfte
    wahl(reihe(0, 'Kräfte', H.kraefte.find(x => x.id === hz.kraefte).info), H.kraefte.map(x => [x.id, x.name]), hz.kraefte, setze('kraefte'));
    // 2. Schwäche des Gegners raten (nur einmal)
    const tipp = schwaecheTipp(this.stand), namen = tipp.map(id => H.schwaechen.find(x => x.id === id).name), die = H.schwaechen.find(x => x.id === hz.schwaeche);
    const getroffen = hz.mittel ? die.mittel === hz.mittel : null;
    const info = hz.mittel ? (getroffen ? `Volltreffer! Angriff +${pz(H.treffer)} %` : `Daneben, es war ${die.name}. Angriff −${pz(H.daneben)} %`)
      : tipp.length === 1 ? `Der Scout weiß es: ${namen[0]}. Treffer: Angriff +${pz(H.treffer)} %` : `${namen.join(' oder ')}? Richtig +${pz(H.treffer)} %, falsch −${pz(H.daneben)} %`;
    wahl(reihe(1, 'Schwäche des Gegners', info, hz.mittel ? (getroffen ? T.gut : T.schlecht) : T.text2), H.schwaechen.map(x => [x.mittel, x.mittel]), hz.mittel, id => {
      if (hz.mittel) return;
      const e = planSetzen(this.stand, 'mittel', id);
      if (e.ok) this.schreibe(e.treffer ? `Kabine: ${id} gegen die Schwäche. Volltreffer!` : `Kabine: ${id}. Leider die falsche Schwäche.`, e.treffer ? FARBE.gut : FARBE.schlecht);
      neu();
    });
    // 3. Fokus-Spieler (Feldspieler auf dem Platz, durchblättern)
    const rang = { ST: 0, MF: 1, AB: 2 }, feld = spielerAufPlatz(this.stand, this.seite).filter(x => x.s && x.pos !== 'TW').sort((a, b) => rang[a.pos] - rang[b.pos]);
    const fi = feld.findIndex(x => x.s.id === hz.fokus), fs = fi >= 0 ? feld[fi].s : null;
    let y = reihe(2, 'Fokus-Spieler', fs ? `Trifft ${H.fokus.gewicht}-mal so oft, sein Tor bringt Moral +${pz(H.fokus.tor)} %` : 'Einer bekommt die Bälle und trifft öfter, die anderen seltener');
    const weiter = d => { const n = feld[((fi + 1 + d + feld.length + 1) % (feld.length + 1)) - 1]; planSetzen(this.stand, 'fokus', n ? n.s.id : 0); neu(); };
    const pfeil = (x, d) => { const k = knopf(this, x, y, 72, 72, '', () => weiter(d), { farbe: K.flaeche }); k.add(this.add.graphics().fillStyle(0xeef3ff, 1).fillTriangle(d * -7, -11, d * -7, 11, d * 10, 0)); return k; };
    f.add([pfeil(rx + 36, -1), passend(fett(this, rx + rb / 2, y, fs ? `${fs.name} (${fs.pos})` : 'Keiner', 28, fs ? T.text : T.leise).setOrigin(0.5), rb - 160), pfeil(rx + rb - 36, 1)]);
    // 4. Joker
    const joker = hz.joker ? this.stand.vereine[this.seite.id].kader.find(s => s.id === hz.joker) : null, aufBank = joker && bankVon(this.stand, this.seite).some(s => s.id === joker.id);
    y = reihe(3, 'Joker', hz.jokerAktiv ? `${joker.name} ist drin: Angriff +${pz(H.joker.angriff)} %, trifft öfter` : joker ? `${joker.name} (${joker.pos}) ist heute heiß: eingewechselt Angriff +${pz(H.joker.angriff)} %` : 'Heute ist kein Joker auf der Bank');
    if (aufBank && !hz.jokerAktiv) f.add(knopf(this, rx + rb / 2, y, rb, 72, 'Einwechseln', () => this.zeigeWechsel('', () => this.zeigeHalbzeit()), { farbe: K.flaeche }));
    else if (hz.jokerAktiv) f.add(fett(this, rx + rb / 2, y, 'Eingewechselt', 28, T.gut).setOrigin(0.5));
    // 5. Prämie, 6. Schlussoffensive
    const betrag = praemieBetrag(this.stand);
    wahl(reihe(4, 'Siegprämie', `Moral +${pz(H.praemie.moral)} % sofort, bezahlt wird nur bei Sieg`), [[false, 'Keine'], [true, euro(betrag)]], !!hz.praemie, setze('praemie'));
    wahl(reihe(5, 'Schlussoffensive', `Ab Minute ${H.schluss.ab}: Angriff +${pz(H.schluss.angriff)} %, Abwehr −${pz(H.schluss.abwehr)} %`), [[false, 'Nein'], [true, 'Alles nach vorn']], !!hz.schluss, setze('schluss'));
  }

  // Pokal: Pause vor der Verlängerung, mit einem zusätzlichen Wechsel.
  zeigeVerlaengerung() {
    const f = this.pausenFenster(`Verlängerung, ${this.sp.tore[0]} : ${this.sp.tore[1]}`, 'Weiter geht es', () => this.zeigeVerlaengerung()), m = BREITE / 2;
    f.add(fett(this, m, 230, 'Zweimal 15 Minuten', 36).setOrigin(0.5));
    f.add(text(this, m, 290, 'Steht es danach noch unentschieden, entscheidet das Elfmeterschießen.', 28, T.text2, { align: 'center', wordWrap: { width: 900 } }).setOrigin(0.5));
    f.add(fett(this, m, 372, `Du darfst jetzt einmal mehr wechseln (${maxWechselJetzt({ verl: 1 })} statt ${WERTE.maxWechsel}).`, 28, T.gut).setOrigin(0.5));
    f.add(text(this, m, 422, 'Müde Spieler bringen deutlich weniger. Ein frischer Mann hilft.', 28, T.text2).setOrigin(0.5));
  }

  // Taktik: Ausrichtung, Pressing und Zweikampfhärte. Unter jedem Umschalter steht, was die Wahl bewirkt.
  zeigeTaktik(zurueck = null) {
    if (this.fertig) return;
    const W = FENSTER, fertig = () => this.zu(zurueck), f = this.oeffneFenster(fensterRahmen(this, 'Taktik', fertig)), se = this.seite, g = this.gegner;
    const name = (liste, id) => liste.find(t => t.id === (id ?? 'normal'))?.name ?? '';
    f.add(passend(text(this, W.r - 112, W.y + 52, `${ort(g.id)} spielt ${name(TAKTIKEN, g.taktik).toLowerCase()}, Pressing ${name(PRESSING, g.pressing).toLowerCase()}, ${g.formation}`, 24, T.text2).setOrigin(1, 0.5), 720));
    const pz = w => `${w > 1 ? '+' : '−'}${Math.round(Math.abs(w - 1) * 100)} %`;
    [['Ausrichtung', TAKTIKEN, se.taktik, id => setzeLaufTaktik(se, id), t => (t.angriff === 1 && t.abwehr === 1 ? 'Angriff und Abwehr gleich stark' : `Angriff ${pz(t.angriff)}, Abwehr ${pz(t.abwehr)}`)],
      ['Pressing', PRESSING, se.pressing ?? 'normal', id => setzePressing(se, id), t => t.info],
      ['Härte', HAERTE, se.haerte ?? 'normal', id => setzeHaerte(se, id), t => t.info]].forEach(([titel, liste, aktiv, setze, info], i) => {
      const y = W.y + 112 + i * 130, gewaehlt = liste.find(t => t.id === aktiv) ?? liste[1];
      f.add(fett(this, W.x + 32, y + 36, titel, 28).setOrigin(0, 0.5));
      f.add(umschalter(this, W.x + 240, y, W.b - 272, 72, liste.map(t => [t.id, t.name]), gewaehlt.id, id => {
        if (id === aktiv) return;
        setze(id); this.schreibe(`${titel}: ${liste.find(t => t.id === id).name}.`, FARBE.gelb); this.sichern(); this.zeigeTaktik(zurueck);
      }));
      f.add(text(this, W.x + 252, y + 94, info(gewaehlt), 24, T.text2).setOrigin(0, 0.5));
    });
    f.add(hauptknopf(this, W.x + W.b / 2, W.u - 56, 420, 80, 'Fertig', fertig));
  }

  // Wechseln: links das Feld. Platz antippen, dann Ersatz rechts (= Wechsel) oder einen zweiten Platz (= Positionen tauschen).
  // Oben rechts die Formation: Umstellen verteilt die Spieler passend auf die neuen Plätze.
  zeigeWechsel(hinweis = '', zurueck = null) {
    if (this.fertig) return;
    this.wechselHinweis = hinweis; this.zurueck = zurueck;
    const f = this.oeffneFenster([abdunkeln(this, null, 1)]), se = this.seite, l = this.stand.lauf, noch = maxWechselJetzt(l) - se.wechsel, x = 656, b = 600, wieder = () => this.zeigeWechsel(hinweis, zurueck);
    f.add(zahl(this, 24, 52, noch > 0 ? `Noch ${noch} Wechsel` : 'Kein Wechsel mehr übrig', 36).setOrigin(0, 0.5));
    f.add(text(this, 24 + 616, 52, `${this.sp.tore[0]} : ${this.sp.tore[1]} in Minute ${minutenText(l)}`, 24, T.text2).setOrigin(1, 0.5));
    f.add(auswahlKnopf(this, x, 16, 220, 'Formation', se.formation, () => f.add(auswahlBlatt(this, 'Formation', Object.keys(FORMATIONEN).map(id => ({ id, name: id })), se.formation, neu => {
      if (neu !== se.formation && stelleUm(this.stand, se, neu)) { this.schreibe(`Umstellung auf ${neu}.`, FARBE.gelb); this.auswahlPlatz = -1; this.sichern(); }
      wieder();
    }, wieder))));
    f.add(hauptknopf(this, 1256 - 164, 52, 328, 72, 'Fertig', () => { this.auswahlPlatz = -1; this.bankSeite = 0; this.zu(zurueck); }));
    // Stärke = Wert auf der Position mit der aktuellen Kondition (so zählt er gerade im Spiel)
    const kond = s => se.kond[s.id] ?? s.frische, leute = spielerAufPlatz(this.stand, se), pos = this.auswahlPlatz >= 0 ? leute[this.auswahlPlatz].pos : null;
    f.add(zeichneFeld(this, 24, 104, 616, 592, leute.map((k, i) => ({
      x: FORMATIONEN[se.formation][i].x, y: FORMATIONEN[se.formation][i].y, pos: k.pos, gewaehlt: this.auswahlPlatz === i, rot: se.gesperrt.includes(i),
      name: k.s ? k.s.name : se.gesperrt.includes(i) ? 'Rot' : 'leer', ...(k.s ? { wert: wertAuf(k.s, k.pos, kond(k.s)), frische: kond(k.s), fremd: k.s.pos !== k.pos, gelb: se.gelb.includes(k.s.id) } : {})
    })), i => this.platzAntippen(i)));
    const wert = s => wertAuf(s, pos ?? s.pos, kond(s)), bank = bankVon(this.stand, se).sort((a, z) => wert(z) - wert(a)), pro = 7, seiten = Math.max(1, Math.ceil(bank.length / pro));
    this.bankSeite = Math.min(this.bankSeite, seiten - 1);
    const breit = seiten > 1 ? b - 250 : b;
    f.add(passend(fett(this, x, 128, pos ? `Wer kommt für ${leute[this.auswahlPlatz].s?.name ?? 'den freien Platz'}?` : 'Bank', 28).setOrigin(0, 0.5), breit));
    this.wechselMeldung = text(this, x, 164, hinweis || (pos ? `Stärke als ${POSITIONEN[pos].name}` : 'Erst links einen Platz antippen'), 24, hinweis ? T.gelb : T.text2, { wordWrap: { width: breit }, maxLines: 2 }).setOrigin(0, 0.5);
    f.add([this.wechselMeldung, ...blaettern(this, x + b, 146, this.bankSeite, seiten, n => { this.bankSeite = n; wieder(); })]);
    bank.slice(this.bankSeite * pro, (this.bankSeite + 1) * pro).forEach((s, i) => {
      const y = 196 + i * 72, m = y + 33, joker = se.hz?.joker === s.id;
      f.add([zeile(this, x, y, b, 66, { hell: !!pos, aktion: () => this.einwechseln(s.id) }), position(this, x + 18, m, s.pos), passend(fett(this, x + 74, m, s.name, 28).setOrigin(0, 0.5), joker ? 180 : 270)]);
      if (joker) f.add(fett(this, x + 340, m, 'Joker', 24, T.gelb).setOrigin(1, 0.5));
      f.add([...frische(this, x + 366, m, 100, kond(s)), zahl(this, x + b - 18, m, runde1(wert(s)), 36, i === 0 && !this.bankSeite && pos ? T.gut : T.text).setOrigin(1, 0.5)]);
    });
    if (!bank.length) f.add(text(this, x + b / 2, 360, 'Keine Ersatzspieler mehr.', 28, T.text2).setOrigin(0.5));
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
    if (this.auswahlPlatz < 0) { this.wechselMeldung.setText('Erst links einen Platz antippen.').setColor(T.gelb); return; }
    const e = wechsle(this.stand, this.seite, this.auswahlPlatz, id);
    if (!e.ok) { this.wechselMeldung.setText(e.grund + '.').setColor(FARBE.schlecht); ton(this, 'fehler', 0.5); return; }
    ton(this, 'wechsel', 0.7);
    this.schreibe(this.satz('wechsel', this.ich, { spieler: e.rein.name, raus: e.raus?.name ?? 'den Verletzten' }), FARBE.gut, 'wechsel');
    this.bankSeite = 0;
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
