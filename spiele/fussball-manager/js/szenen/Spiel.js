import { LEUTE_BILDER } from './leute.js';
import {
  text, fett, zahl, knopf, hauptknopf, auswahlKnopf, auswahlBlatt, umschalter, wappen, tafel, zeile, position, blaettern, passend, abdunkeln, fensterRahmen,
  ton, stummKnopf, frische, hintergrund, hd, vergleich, runde1, FENSTER, KNOPF_H, T, F, K
} from '../ui.js';
import { spielsymbol, SYMBOLE } from '../ui/symbole.js';
import { Stadion, stimmung } from '../ui/klang.js';
import { zeichneFeld } from '../ui/feld.js';
import { TAKTIKEN, PRESSING, HAERTE, POSITIONEN, FORMATIONEN } from '../daten/inhalte.js';
import { HALBZEIT } from '../daten/halbzeit.js';
import { zeigeHalbzeit } from './halbzeit.js';
import { bieteElferAn, bieteStrafstossAn } from './elfmeter.js';
import { elferAufbauen, strafstossAufbauen } from '../kern/pokal.js';
import { WERTE, BREITE, HOEHE } from '../daten.js';
import { vereinsDaten, stufeVon, saisonVorbei } from '../kern/liga.js';
import { istDerby } from '../kern/derby.js';
import { charakter, kapitaenVon } from '../kern/charakter.js';
import { eigenartSymbol } from '../ui/eigenart.js';
import {
  loeseStrafstoss, istHalbzeit, spielAus, minutenText, istPokal, maxWechselJetzt, verlaengerungSteht, beendePokal, tauschePlaetze, stelleUm, setzePressing, setzeHaerte, wertJetzt,
  setzeSchluss, naechsteMinute, beendeSpieltag, meinSpiel, meineSeite, bankVon, wechsle, setzeLaufTaktik,
  tabelleLive, laufVorbei, spielerAufPlatz
} from '../kern/spieltag.js';
import { merkeVerlauf, VERLAUF_SCHRITT } from '../kern/zentrale.js';
import { TICKER } from '../daten/ticker.js';
import { waehleSatz, fuelleSatz, lagen, torLagen } from '../kern/ticker.js';
import { rundenName } from '../kern/pokal.js';
import { sicher, momentNachSpiel, feierOffen, vollendet } from '../kern/feiern.js';
import { finaleLage, finaleStand, finaleSatz, worum } from '../kern/saisonfinale.js';
import { trainerBueste, sprechblase } from '../ui/trainerbild.js';
import { trainerLaune, trainerRuf } from '../kern/trainer.js';
import { ruhig } from '../ui/lehrfilm.js';
import { liveTabelle } from './livetabelle.js';
import { feierszene, festbild, festfarben, konfetti, schatten, wimpelkette, zielSzene } from '../ui/fest.js';
import { speichern } from '../kern/speicher.js';
import { regelTests } from '../kern/tests.js';
import { zufall } from '../kern/zufall.js';
import { meldeBereit } from '../test.js';

const TEMPO = [1, 4, 16];
const FARBE = { gut: T.gut, schlecht: T.schlecht, normal: T.text, leise: T.text2, grau: T.leise, gelb: T.gelb };
const GROSS = { x: 24, y: 16, b: 1232, h: 688, r: 1256, u: 704 }; // großes Fenster (Halbzeit)
const ort = id => vereinsDaten(id).name.split(' ').at(-1);
const { ab, angriff: sa, abwehr: sw } = HALBZEIT.schluss;
const SCHLUSS = [
  { id: 'nein', name: 'Normal', info: 'Bis zum Schluss wie eingestellt' },
  { id: 'ja', name: `Ab ${ab}.: alles nach vorn`, info: `Ab Minute ${ab}: Angriff +${Math.round((sa - 1) * 100)} %, Abwehr −${Math.round((1 - sw) * 100)} %` }
];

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
    this.pause = false; this.tempo = 0; this.fertig = false; this.fenster = null; this.trainerbild = null; this.auswahlPlatz = -1; this.bankSeite = 0; this.endText = '';
    this.pokal = istPokal(stand.lauf); this.derby = !this.pokal && istDerby(stand, this.sp.heim, this.sp.gast);
    this.vorher = this.pokal ? null : sicher(stand); // was vor dem Spiel schon feststand
    this.finale = finaleLage(stand); this.drin = this.finale && finaleStand(stand, this.finale).drin; this.zittert = !!this.finale && spielAus(stand.lauf, this.sp); // letzter Spieltag, und es geht noch um etwas
    this.stufe = stufeVon(stand, this.sp.heim); this.stadion = new Stadion(this, this.stufe, this.ich === 0);
    const b = BREITE, h = HOEHE;
    hintergrund(this);

    // Kopf: Wappen, Namen, Spielstand, Minute
    const heim = vereinsDaten(this.sp.heim), gast = vereinsDaten(this.sp.gast);
    wappen(this, 48, 44, heim, 56); wappen(this, b - 48, 44, gast, 56);
    passend(zahl(this, 88, 44, heim.name, 36).setOrigin(0, 0.5), 400);
    passend(zahl(this, b - 88, 44, gast.name, 36).setOrigin(1, 0.5), 400);
    this.anzeige = zahl(this, b / 2, 38, '0 : 0', 84).setOrigin(0.5);
    this.uhr = zahl(this, b / 2, 78, '', 28, T.text2).setOrigin(0.5);
    text(this, 24, 100, 'Torgefahr', 24, T.leise).setOrigin(0, 0.5);
    this.live = text(this, b - 24, 100, '', 24, T.text2).setOrigin(1, 0.5);
    this.verlauf = this.add.container(0, 0);

    // Links der Ticker, rechts Statistik und andere Plätze. Im Saisonfinale steht links groß die Live-Tabelle, der Ticker rückt nach rechts.
    this.tx = this.finale ? 664 : 24; this.tb = this.finale ? 592 : 776;
    if (this.finale) this.tabelle = liveTabelle(this, this.finale, 24, 196, 624, 448); else tafel(this, 816, 196, 440, 448);
    tafel(this, this.tx, 196, this.tb, 448);
    this.ticker = this.add.container(0, 0); this.rechts = this.add.container(0, 0);

    // Steuerleiste
    this.add.rectangle(0, 656, b, h - 656, F.nacht, 0.95).setOrigin(0);
    const ky = 688, kh = 48;
    this.pauseKnopf = knopf(this, 94, ky, 140, kh, 'Pause', () => this.umschaltenPause(), { farbe: K.flaeche });
    this.tempoKnopf = knopf(this, 246, ky, 140, kh, '', () => { this.tempo = (this.tempo + 1) % TEMPO.length; this.taktGeben(); }, { farbe: K.flaeche });
    this.tonKnopf = stummKnopf(this, 352, ky);
    this.wechselKnopf = knopf(this, 650, ky, 300, kh, '', () => this.zeigeWechsel());
    this.taktikKnopf = knopf(this, 1100, ky, 300, kh, '', () => this.zeigeTaktik(), { farbe: K.flaeche });
    this.weiterKnopf = hauptknopf(this, b / 2, ky, 400, kh, '', () => this.verlassen()).setVisible(false);

    if (!stand.lauf.ticker.length) { this.schreibe(this.satz('anpfiff', this.ich), FARBE.normal, 'pfiff'); ton(this, 'anpfiff', 0.8); this.stadion.menge(this.derby ? 'gesang_derby' : 'applaus', this.derby ? this.derbyLaut() : 0.5); if (this.finale) { this.schreibe(finaleSatz(stand, this.finale, 'anpfiff', this.r), FARBE.gelb, 'pfiff'); this.stadion.menge('gesang_1', this.ich ? 0.35 : 0.6); } }
    this.zeichneAlles();
    this.takt = this.time.addEvent({ delay: 1000, loop: true, callback: () => this.minute() });
    this.taktGeben();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.removeAllListeners());
    this.input.keyboard?.on('keydown-SPACE', () => this.umschaltenPause());
    meldeBereit(this);
    if (stand.lauf.elfer) this.strafstoss(() => this.danach(stand.lauf, stand.lauf.minute, ''));
    else if (this.schluss()) this.abpfiff();
    else if (istHalbzeit(stand.lauf)) this.zeigeHalbzeit();
    else if (verlaengerungSteht(stand.lauf)) this.zeigeVerlaengerung();
  }

  // Im Saisonfinale ist erst Schluss, wenn auf allen Plätzen abgepfiffen ist
  schluss() { return this.finale ? laufVorbei(this.stand) : spielAus(this.stand.lauf, this.sp); }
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
    let gruppe = art, l = lagen({ tore, seite, minute, stufe: this.stufe, pokal: this.pokal, derby: this.derby });
    if ((art === 'tor' && e.elfer) || art === 'elfmeter' || art === 'elferaus') { gruppe = (art === 'tor' ? 'elferTor' : art) + (meins ? 'Wir' : 'Sie'); l = []; }
    else if (art === 'tor') { gruppe = meins ? 'torWir' : 'torSie'; l = torLagen({ tore, seite, minute, eigene: this.sp.tore_liste.filter(t => t.seite === seite && t.name === e.spieler).length, derby: this.derby }); }
    else if (art === 'ruhe' && !this.seltenDa && this.r.zahl() < 0.08) { this.seltenDa = true; gruppe = 'selten'; }
    else if (art === 'gelb' && this.karten >= 3) l = ['hart'];
    else if (art === 'abpfiff') l = [tore[this.ich] > tore[1 - this.ich] ? 'sieg' : tore[this.ich] < tore[1 - this.ich] ? 'niederlage' : 'remis'];
    else if (art === 'chance' && e.alu) return this.fuelle(waehleSatz(this.stand, this.r, 'chance', ['alu'], true), ids, seite, minute, e);
    if (this.derby && art === 'anpfiff') return this.fuelle(waehleSatz(this.stand, this.r, 'anpfiff', ['derby'], true), ids, seite, minute, e);
    if (this.derby && art === 'abpfiff') return this.fuelle(waehleSatz(this.stand, this.r, 'abpfiff', [{ sieg: 'derbySieg', niederlage: 'derbyNiederlage', remis: 'derbyRemis' }[l[0]]], true), ids, seite, minute, e);
    if (e.typ && TICKER[gruppe][e.typ] && this.r.zahl() < 0.5) return this.fuelle(waehleSatz(this.stand, this.r, gruppe, [e.typ], true), ids, seite, minute, e); // sein Charakter zeigt sich
    return this.fuelle(waehleSatz(this.stand, this.r, gruppe, e.lagen ?? l), ids, seite, minute, e);
  }
  fuelle(vorlage, ids, seite, minute, e) {
    return fuelleSatz(vorlage, { ort: ort(ids[seite]), gegnerort: ort(ids[1 - seite]), tore: `${this.sp.tore[0]} : ${this.sp.tore[1]}`, min: minute, ...e });
  }
  // Tor auf einem anderen Platz: Nachbarn in der Tabelle, späte Tore und Ausgleiche immer, sonst nur ab und zu.
  konferenz(e, m) {
    const s = e.spiel, t = s.tore, d = t[e.seite] - t[1 - e.seite], tab = this.pokal ? [] : tabelleLive(this.stand).map(z => z.id), ich = tab.indexOf(this.stand.eigen);
    const nah = tab.length && [s.heim, s.gast].some(id => Math.abs(tab.indexOf(id) - ich) <= 2 || (this.finale && Math.abs(tab.indexOf(id) + 0.5 - this.finale.grenze) <= 2));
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
    const c = this.ticker, liste = [...(this.stand.lauf ?? this.endLauf).ticker].reverse(), unten = this.trainerbild ? 468 : 636; // nach dem Abpfiff steht unten der Trainer
    c.removeAll(true);
    let y = 206;
    for (const [i, z] of liste.entries()) {
      const [, alt, rest] = z.m === undefined ? z.text.match(/^\s*([\d+]+)'\s+(.*)$/s) ?? [] : []; // Spielstand von vor dem neuen Design
      const tor = z.art === 'tor' || z.art === 'gegentor', t = (tor ? fett : text)(this, this.tx + 108, 0, rest ?? z.text, 28, tor ? T.text : i ? T.text2 : z.farbe, { wordWrap: { width: this.tb - 126 }, maxLines: this.finale ? 3 : 2 });
      const h = t.height + (tor ? 20 : 12);
      if (y + h > unten) { t.destroy(); break; }
      if (tor) c.add(zeile(this, this.tx + 12, y, this.tb - 24, h - 4, { hell: true }));
      if (tor) c.add(this.add.rectangle(this.tx + 12, y + 6, 5, h - 16, z.art === 'tor' ? F.gut : F.schlecht).setOrigin(0).setRounded(2)); // grün = unser Tor, rot = Gegentor
      const m = y + h / 2 - 2;
      t.setOrigin(0, 0.5).setY(m);
      c.add([zahl(this, this.tx + 28, m, `${z.m ?? alt ?? ''}'`, 28, tor ? T.text : T.leise).setOrigin(0, 0.5), t]);
      this.zeichen(c, this.tx + 84, m, z);
      y += h;
    }
  }
  zeichen(c, x, y, z) {
    const art = { tor: 'ball', gegentor: 'ball' }[z.art] ?? z.art;
    if (SYMBOLE.includes(art)) c.add(spielsymbol(this, x, y, art, art === 'ball' ? 26 : 24));
    else c.add(this.add.circle(x, y, 4, Phaser.Display.Color.HexStringToColor(z.farbe).color));
  }

  // ---------- Torgefahr: oben unsere Angriffe, unten die des Gegners, je höher die Welle, desto gefährlicher. Fußbälle sind Tore, dazu die Karten. ----------
  zeichneVerlauf(l) {
    const c = this.verlauf, d = l.druck, teile = this.sp.nv ? 24 : 18, x0 = 96, w = (BREITE - 24 - x0) / teile, y0 = 140, H = 26, g = this.add.graphics(), ende = teile * VERLAUF_SCHRITT;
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
    c.add([fett(this, 24, y0 - 14, namen[this.ich], 24, T.blau).setOrigin(0, 0.5), fett(this, 24, y0 + 14, namen[1 - this.ich], 24, '#b9a3e0').setOrigin(0, 0.5)]);
    for (let m = 15; m < ende; m += 15) { const halb = m === 45 || m === 90 || m === 105; g.fillStyle(0xeef3ff, halb ? 0.6 : 0.2).fillRect(stelle(m) - 1, y0 - H - 2, 2, H * 2 + 4); c.add(text(this, stelle(m), 180, m === 45 ? 'Halbzeit' : `${m}'`, 24, halb ? T.text2 : T.leise).setOrigin(0.5)); }
    if (!this.fertig) g.fillStyle(F.weiss).fillRect(jetzt - 1.5, y0 - H - 6, 3, H * 2 + 12);
    // Tore (Ball) und Karten in der Leiste; liegen zwei zu dicht, rückt das spätere nach rechts
    const marken = [...this.sp.tore_liste.map(t => ({ ...t, art: 'ball' })), ...(this.sp.karten ?? [])].sort((a, z) => a.minute - z.minute), letzte = [-99, -99];
    for (const t of marken) {
      const x = Math.max(x0 + 16, Math.min(BREITE - 40, Math.max(stelle(t.minute - 0.5), letzte[t.seite] + 22))); letzte[t.seite] = x;
      c.add(spielsymbol(this, x, t.seite === this.ich ? y0 - 14 : y0 + 14, t.art, t.art === 'ball' ? 22 : 20));
    }
  }

  // ---------- Anzeige: Stand, Statistik, andere Plätze ----------
  zeichneAlles() {
    const l = this.stand.lauf ?? this.endLauf, sp = this.sp, noch = maxWechselJetzt(l) - this.seite.wechsel;
    this.anzeige.setText(`${sp.tore[0]} : ${sp.tore[1]}`);
    this.uhr.setText(this.fertig ? this.endText || 'Abpfiff' : istHalbzeit(l) ? 'Halbzeit' : verlaengerungSteht(l) ? 'Verlängerung' : `${this.derby ? 'Derby, ' : this.finale ? 'Saisonfinale, ' : ''}${minutenText(l)}. Minute`);
    this.wechselKnopf.beschrifte(noch > 0 ? `Wechseln, noch ${noch}` : 'Umstellen').setAktiv(!this.fertig && !this.zittert);
    this.taktikKnopf.beschrifte('Taktik: ' + (TAKTIKEN.find(t => t.id === this.seite.taktik)?.name ?? ''));
    this.zeichneTicker(); this.zeichneVerlauf(l);
    if (this.finale) { this.live.setText(`Letzter Spieltag, es geht um ${worum(this.stand, this.finale)}`); this.tabelle.zeige(l.spiele, this.fertig); return; }
    const live = this.stand.lauf && !this.pokal ? tabelleLive(this.stand) : null;
    this.live.setText(live ? `Live: Platz ${live.findIndex(z => z.id === this.stand.eigen) + 1}` : this.pokal ? `Pokal, ${rundenName((this.stand.lauf ?? this.endLauf).runde)}` : '');
    const c = this.rechts, x = 836, b = 400; c.removeAll(true);
    const [a, z] = sp.stat, besitz = a.besitz + z.besitz ? Math.round(100 * a.besitz / (a.besitz + z.besitz)) : 50, andere = l.spiele.filter(s => s !== sp);
    const farben = this.ich ? [F.gegner, F.blau] : [F.blau, F.gegner];
    [['Ballbesitz', `${besitz} %`, `${100 - besitz} %`, besitz, 100 - besitz], ['Schüsse', a.schuesse, z.schuesse], ['Aufs Tor', a.aufsTor, z.aufsTor], ['Ecken', a.ecken, z.ecken]]
      .forEach(([n, w1, w2, n1 = w1, n2 = w2], i) => c.add(vergleich(this, x, 212 + i * 46, b, n, w1, w2, n1, n2, farben)));
    const zeig = s => `${s.tore[0]} : ${s.tore[1]}`, zh = Math.min(30, Math.floor((628 - 418) / Math.max(1, andere.length))), y0 = 418 + zh / 2;
    if (andere.length) c.add(fett(this, x, 400, this.pokal ? 'Andere Pokalspiele' : 'Andere Plätze', 24, T.text2).setOrigin(0, 0.5));
    andere.forEach((s, i) => c.add([passend(text(this, x, y0 + i * zh, `${ort(s.heim)} : ${ort(s.gast)}`, 24, T.text2).setOrigin(0, 0.5), b - 70), fett(this, x + b, y0 + i * zh, zeig(s), 24).setOrigin(1, 0.5)]));
  }

  // ---------- Takt ----------
  minute() {
    if (this.fertig || this.pause || this.fenster || !this.stand.lauf) return;
    const zittert = this.finale && spielAus(this.stand.lauf, this.sp);
    const ereignisse = naechsteMinute(this.stand), m = this.stand.lauf.minute, l = this.stand.lauf;
    merkeVerlauf(l, this.sp, ereignisse);
    let anhalten = this.melde(ereignisse, m);
    if (this.finale) this.wende(ereignisse.filter(e => e.art === 'tor'), m);
    if (!l.plus && !ereignisse.some(e => e.spiel === this.sp) && m % 6 === 4) { this.schreibe(this.satz('ruhe', this.r.ganz(0, 1)), FARBE.leise); this.gesang(); }
    this.stadion.auf(stimmung({ tore: this.sp.tore, minute: m, pokal: this.pokal, derby: this.derby || !!this.finale }));
    if (m >= 87 && Math.abs(this.sp.tore[0] - this.sp.tore[1]) <= 1 && TEMPO[this.tempo] < 16) ton(this, 'herzschlag', 0.5);
    if (m % 5 === 0) this.sichern();
    this.zeichneAlles();
    if (l.elfer) { this.sichern(); this.strafstoss(() => this.danach(l, m, anhalten, zittert)); return; }
    this.danach(l, m, anhalten, zittert);
  }
  // Schreibt Ereignisse in den Ticker, mit Klang. Liefert den Grund, falls das Wechselfenster aufgehen soll
  melde(ereignisse, m) {
    let anhalten = '';
    for (const e of ereignisse) {
      if (e.spiel !== this.sp) {
        if (e.art === 'tor' && !this.finale) this.konferenz(e, m); // im Finale: wende()
        continue;
      }
      const meins = e.seite === this.ich;
      if (e.art === 'chance') e.alu = this.r.zahl() < 0.18; // Pfosten oder Latte: anderer Satz, anderer Ton
      if (['gelb', 'gelbrot', 'rot'].includes(e.art)) this.karten++;
      if (!e.selbst) this.klang(e); // selbst geschossene Elfmeter klingen schon in ihrer eigenen Szene
      if (e.art === 'nachspielzeit') this.schreibe(this.satz('nachspielzeit', 0, { nach: `${e.nach} ${e.nach === 1 ? 'Minute' : 'Minuten'}` }), FARBE.gelb, 'uhr');
      else if (e.art === 'verlaengerung') this.schreibe('Anpfiff zur Verlängerung! Zweimal 15 Minuten.', FARBE.gelb, 'pfiff');
      else if (e.art === 'seitenwechsel') this.schreibe(`Seitenwechsel in der Verlängerung, ${this.sp.tore[0]} : ${this.sp.tore[1]}.`, FARBE.grau);
      else if (e.art === 'kiTaktik') this.schreibe(this.satz('kiTaktik', 1 - this.ich, { text: e.text }), FARBE.gelb, 'taktik');
      else if (e.art === 'umstellung') this.schreibe(this.satz('umstellung', e.seite, { text: e.text }), FARBE.gelb, 'taktik');
      else if (e.art === 'tor') this.tor(e, meins);
      else if (e.art === 'elfmeter') this.schreibe(this.elferSatz = this.satz('elfmeter', e.seite, e), FARBE.gelb, 'pfiff');
      else if (e.art === 'elferaus') this.schreibe(this.satz('elferaus', e.seite, e), meins ? FARBE.schlecht : FARBE.gut, meins ? '' : 'parade');
      else if (e.art === 'verletzung') { this.schreibe(this.satz('verletzung', e.seite, e), meins ? FARBE.schlecht : FARBE.leise, 'verletzt'); if (meins) anhalten = `${e.spieler} ist verletzt. Wen bringst du?`; }
      else if (['gelb', 'gelbrot', 'rot'].includes(e.art)) this.schreibe(this.satz(e.art, e.seite, e), e.art === 'gelb' ? FARBE.gelb : FARBE.schlecht, e.art);
      else if (e.art === 'wechsel') this.schreibe(this.satz('wechsel', e.seite, e), FARBE.leise, 'wechsel');
      else this.schreibe(this.satz(e.art, e.seite, e), FARBE.normal, e.art);
    }
    return anhalten;
  }
  // Elfmeter im eigenen Ligaspiel: Das Spiel wartet, bis geschossen ist. Selbst schießen oder halten, oder der Co-Trainer macht es.
  strafstoss(weiter) {
    const p = strafstossAufbauen(this.stand), l = this.stand.lauf; let folge = null;
    const loese = e => { folge = loeseStrafstoss(this.stand, e); merkeVerlauf(l, this.sp, folge); this.sichern(); };
    bieteStrafstossAn(this, p, this.elferSatz || 'Der Schiri zeigt auf den Punkt.', loese, () => {
      if (!folge) loese(null);
      this.melde(folge, l.minute); if (this.finale) this.wende(folge.filter(e => e.art === 'tor'), l.minute);
      this.sichern(); this.zeichneAlles(); weiter();
    });
  }
  // Nach jeder Minute: Halbzeit, Abpfiff, Verlängerung oder Wechselfenster
  danach(l, m, anhalten, zittert = false) {
    if (istHalbzeit(l)) { ton(this, 'halbzeitpfiff', 0.8); this.stadion.menge('applaus', 0.4); this.stadion.auf(0.25); this.schreibe(this.satz('halbzeit', this.ich), FARBE.grau, 'pfiff'); this.sichern(); this.zeigeHalbzeit(); }
    else if (this.schluss()) this.abpfiff();
    else if (this.finale && !zittert && spielAus(l, this.sp)) this.zittern();
    else if (verlaengerungSteht(l)) { this.schreibe(`Nach 90 Minuten steht es ${this.sp.tore[0]} : ${this.sp.tore[1]}. Verlängerung!`, FARBE.gelb); this.sichern(); this.zeigeVerlaengerung(); }
    else if (anhalten) { this.sichern(); this.zeigeWechsel(anhalten); }
  }

  // ---------- Saisonfinale ----------
  // Tore auf allen Plätzen: Ändert sich dadurch, was am Ende herauskommt, sagt es der Ticker, und die Ränge hören mit.
  wende(tore, m) {
    const drin = finaleStand(this.stand, this.finale).drin, fremd = tore.filter(e => e.spiel !== this.sp), selbst = tore.length > fremd.length, kippt = drin !== this.drin && tore.length > 0;
    const ausloeser = kippt && !selbst ? fremd.at(-1) : null;
    for (const e of fremd) if (e !== ausloeser) this.konferenz(e, m);
    if (!kippt) return;
    this.drin = drin;
    const s = ausloeser?.spiel, ortTor = s ? ort(ausloeser.seite === 0 ? s.heim : s.gast) : '';
    this.schreibe(finaleSatz(this.stand, this.finale, (drin ? 'rein' : 'raus') + (selbst ? 'Selbst' : 'Fremd'), this.r, { drin, ort: ortTor }), drin ? FARBE.gut : FARBE.schlecht, 'konferenz');
    if (!selbst) this.time.delayedCall(250, () => this.stadion.menge(drin ? 'jubel' : 'stoehnen', this.ich === 0 ? 0.7 : 0.35, 0));
  }
  // Eigenes Spiel aus, andere laufen noch: Alle warten auf die letzten Ergebnisse
  zittern() {
    this.zittert = true; ton(this, 'abpfiff', 0.85); this.stadion.auf(0.6, 3000);
    this.schreibe(finaleSatz(this.stand, this.finale, 'zittern', this.r), FARBE.gelb, 'uhr'); this.zeichneAlles();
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
    if (e.art === 'elfmeter') { ton(this, 'foulpfiff', 0.8); st.menge(heim ? 'jubel' : 'pfiffe', heim ? 0.6 : 0.8); return; }
    if (e.art === 'elferaus') { ton(this, 'schuss', 0.6); st.menge(heim ? 'stoehnen' : 'jubel', 0.7, 0); return; }
    if (schnell) return; // im Schnelldurchlauf nur das Wichtigste
    if (e.art === 'chance') { ton(this, e.alu ? 'pfosten' : 'schuss', e.alu ? 0.8 : 0.5); this.time.delayedCall(e.alu ? 300 : 140, () => { st.menge('raunen', e.alu ? 0.9 : heim ? 0.6 : 0.35); st.welle(0.15); });
      if (heim && Math.random() < 0.6) this.time.delayedCall(1500, () => st.menge('applaus', 0.4, 4000)); } // aufmunternder Beifall nach eigener Chance
    else if (e.art === 'parade') { ton(this, 'schuss', 0.6); this.time.delayedCall(200, () => st.menge(heim ? 'raunen' : 'applaus', 0.6)); }
    else if (e.art === 'foul') { ton(this, 'foulpfiff', 0.45); if (heim) st.menge('pfiffe', 0.3, 8000); }
    else if (e.art === 'gelb') { ton(this, 'foulpfiff', 0.6); st.menge(heim ? 'pfiffe' : 'applaus', heim ? 0.6 : 0.3); }
    else if (e.art === 'ecke') { if (heim) st.menge('klatschen', 0.4, 9000); }
    else if (e.art === 'verletzung') { ton(this, 'foulpfiff', 0.45); st.menge('stoehnen', 0.4); this.time.delayedCall(3000, () => st.menge('applaus', 0.4)); } // Beifall, wenn der Verletzte vom Platz geht
    else if (e.art === 'wechsel') st.menge('applaus', heim ? 0.45 : 0.2);
  }
  derbyLaut() { return { klein: 0.4, mittel: 0.5, gross: 0.65 }[this.stadion.gr]; }
  // In ruhigen Minuten singt oder klatscht das Publikum, in der Kreisliga nur selten, in großen Stadien oft.
  gesang() {
    const gr = this.stadion.gr, laune = this.sp.tore[0] >= this.sp.tore[1] ? 1 : 0.4;
    if (TEMPO[this.tempo] >= 16) return;
    if (this.derby) { if (this.r.zahl() < 0.8) this.stadion.menge(gr !== 'klein' && this.r.zahl() < 0.3 ? 'gesang_1' : 'gesang_derby', this.derbyLaut(), 20000); return; } // im Derby singen immer beide Seiten
    if (this.r.zahl() > { klein: 0.25, mittel: 0.5, gross: 0.8 }[gr] * laune) return;
    if (gr === 'klein') this.stadion.menge('klatschen', 0.35, 20000);
    else this.stadion.menge(this.r.zahl() < 0.5 ? 'gesang_1' : 'gesang_2', gr === 'gross' ? 0.6 : 0.4, 20000);
  }

  tor(e, meins) {
    this.schreibe(this.satz('tor', e.seite, e), meins ? FARBE.gut : FARBE.schlecht, meins ? 'tor' : 'gegentor');
    if (meins && e.joker) this.schreibe('Der Joker sticht! Dein Kniff zur Pause zahlt sich aus.', FARBE.gelb);
    if (meins && e.fokus) this.schreibe('Der Fokus-Spieler trifft. Die Mannschaft wächst über sich hinaus (Moral +3 %).', FARBE.gelb);
    if (e.socken) this.schreibe(meins ? 'Die Glückssocken wirken! Moral +12 %.' : 'So viel zu den Glückssocken. Moral −3 %.', meins ? FARBE.gelb : FARBE.schlecht);
    if (e.selbst) { /* groß gefeiert wurde schon in der Elfmeterszene */ } else if (meins) {
      this.cameras.main.shake(250, 0.006);
      const gross = zahl(this, BREITE / 2, 400, 'TOR!', 84, T.akzent, { stroke: T.grund, strokeThickness: 10, shadow: { offsetY: 8, color: '#000000', blur: 24, fill: true } }).setOrigin(0.5).setScale(0.6).setDepth(5);
      this.tweens.add({ targets: gross, scale: 1.8, duration: 260, ease: 'Back.easeOut', yoyo: true, hold: 500, onComplete: () => gross.destroy() });
    } else {
      this.anzeige.setColor(FARBE.schlecht); this.time.delayedCall(700, () => this.anzeige.setColor(T.text));
    }
    this.tweens.add({ targets: this.anzeige, scale: 1.25, duration: 120, yoyo: true, repeat: 2 });
  }

  abpfiff() {
    if (this.fertig) return;
    this.fertig = true;
    this.schreibe(this.pokal && this.sp.tore[0] === this.sp.tore[1] ? `Nach 120 Minuten steht es ${this.sp.tore[0]} : ${this.sp.tore[1]}. Jetzt zählen nur noch elf Meter.` : this.satz('abpfiff', 0), FARBE.gelb, 'pfiff');
    this.endLauf = this.stand.lauf;
    if (this.pokal) { this.pokalEnde(); return; }
    if (this.finale) this.schreibe(finaleSatz(this.stand, this.finale, 'ende', this.r, { drin: finaleStand(this.stand, this.finale).drin }), finaleStand(this.stand, this.finale).drin ? FARBE.gut : FARBE.schlecht, 'pfiff');
    this.ergebnis = beendeSpieltag(this.stand); // Tabelle, Geld, Karten, Bericht – sofort gespeichert
    const moment = momentNachSpiel(this.stand, this.vorher, this.sp.tore_liste.filter(t => t.seite === this.ich).at(-1)?.name);
    this.sichern();
    const ich = this.sp.tore[this.ich], du = this.sp.tore[1 - this.ich];
    this.schlusspfiff(ich - du);
    this.endText = ich > du ? 'Sieg! 3 Punkte' : ich === du ? 'Unentschieden' : 'Niederlage';
    if (this.ergebnis?.zuschauer) this.endLauf.ticker.push({ text: `${this.ergebnis.zuschauer.toLocaleString('de-DE')} Zuschauer waren heute da.`, farbe: FARBE.leise, art: 'publikum', m: '90' });
    this.zeigeTrainer(this.finale ? (finaleStand(this.stand, this.finale).drin ? 1 : -1) : ich - du);
    this.zeigeWeiter();
    if (moment && !vollendet(this.stand)) this.time.delayedCall(1800, () => this.platzsturm(moment)); // nach dem Titel am letzten Spieltag übernimmt das Finale
  }
  // Pfiff, Reaktion der Ränge, dann ein kurzes Motiv je nach Ergebnis
  schlusspfiff(d) {
    const heim = this.sp.tore[0] - this.sp.tore[1];
    ton(this, 'abpfiff', 0.85); this.stadion.auf(0.3, 6000);
    this.time.delayedCall(900, () => this.stadion.menge(heim > 0 ? 'jubel' : heim < 0 ? 'stoehnen' : 'applaus', heim < 0 ? 0.6 : 0.8, 0));
    if (heim > 0 || heim === -1) this.time.delayedCall(heim > 0 ? 3600 : 2600, () => this.stadion.menge('applaus', heim > 0 ? 0.7 : 0.35, 0)); // Beifall nach Sieg, nach knapper Niederlage für den Einsatz
    if (d) this.time.delayedCall(2400, () => ton(this, d > 0 ? 'sieg' : 'niederlage', 0.7));
  }
  // Es steht fest: Die Fans stürmen den Platz. Liegt über dem Spielbericht, bis man weiterklickt.
  platzsturm({ art, ruf, wann, satz, tor: schuetze }) {
    if (!this.scene.isActive()) return;
    const c = this.sturm = this.add.container(0, 0).setDepth(20), farben = festfarben(this.stand), m = BREITE / 2, gross = art !== 'klasse';
    const titel = zahl(this, m, 498, ruf, 84, T.gelb, { stroke: T.grund, strokeThickness: 10 }).setOrigin(0.5).setScale(0.4);
    c.add([this.add.rectangle(0, 0, BREITE, HOEHE, F.nacht).setOrigin(0).setInteractive(), gross ? festbild(this, 'kantersieg', this.stufe, { zoom: true }) : feierszene(this, 'klasse', this.stufe, { y: 230, h: 460, hoch: 0.9, zoom: true }), schatten(this, 330, 390), titel,
      fett(this, m, 570, wann, 36).setOrigin(0.5), passend(text(this, m, 606, satz, 28, T.text2).setOrigin(0.5), 1200)]);
    if (schuetze && gross) c.add(text(this, m, 636, `Das entscheidende Tor: ${schuetze}`, 28, T.gelb).setOrigin(0.5));
    c.add(hauptknopf(this, m, 684, 300, 48, 'Weiter', () => { this.sturm = null; c.destroy(); }));
    if (gross) c.add([wimpelkette(this, 0, 4, BREITE, farben), ...konfetti(this, farben, { stoss: 200 }), ...konfetti(this, farben, { dauer: 9000 })]);
    this.tweens.add({ targets: titel, scale: 1.7, duration: 420, ease: 'Back.easeOut' });
    this.cameras.main.flash(220, 255, 240, 200);
    this.stadion.auf(0.9, 300); this.stadion.menge('jubel', gross ? 1 : 0.6, 0); if (gross) { ton(this, 'meister', 0.7); this.time.delayedCall(2600, () => this.sturm && this.stadion.menge('gesang_1', 0.6, 0)); }
  }
  // Nach dem Abpfiff steht der eigene Trainer unten im Tickerfeld und sagt einen Satz. d: Sieg (> 0), Unentschieden oder Niederlage (< 0)
  zeigeTrainer(d) {
    if (!this.stand.trainer) return;
    const x = this.tx + 104, c = this.trainerbild = this.add.container(0, 0), figur = trainerBueste(this, this.stand.trainer.typ, x, 644, 150, 168, trainerLaune(d));
    const t = fett(this, x + 126, 0, `„${trainerRuf(this.stand, d)}“`, 28, T.akzentText, { wordWrap: { width: this.tb - 280 } }), h = t.height + 28;
    t.setY(604 - h + 14);
    const blase = [sprechblase(this, x + 108, 604, t.width + 36, h, -1), t];
    c.add([...figur, ...blase]);
    if (ruhig()) return;
    blase.forEach(o => o.setAlpha(0)); this.tweens.add({ targets: blase, alpha: 1, delay: 500, duration: 200 });
    if (d > 0) this.tweens.add({ targets: figur, y: '-=14', duration: 170, yoyo: true, repeat: 3, ease: 'Sine.easeOut' });
  }
  zeigeWeiter() {
    [this.pauseKnopf, this.tempoKnopf, this.tonKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.weiterKnopf.beschrifte(vollendet(this.stand) ? 'Zum Finale' : feierOffen(this.stand) ? 'Zur Feier' : !this.pokal && saisonVorbei(this.stand) ? 'Zum Saisonabschluss' : 'Zurück ins Büro').setVisible(true);
    this.takt.paused = true;
    this.zeichneAlles();
  }
  // Pokal: Auswertung, dann gegebenenfalls Elfmeterschießen Schuss für Schuss im Ticker.
  // Beim eigenen Elfmeterschießen kommt vorher die Frage, ob man selbst schießen will (elfer: null = noch nicht gefragt).
  pokalEnde(elfer = null) {
    const p = elfer ? null : elferAufbauen(this.stand);
    if (p) { bieteElferAn(this, p, e => this.pokalEnde(e ?? {})); return; }
    this.ergebnis = beendePokal(this.stand, elfer?.folge ? elfer : null); // weiter oder raus, Prämie, Brief – sofort gespeichert
    this.sichern();
    this.schlusspfiff(0);
    [this.pauseKnopf, this.tempoKnopf, this.tonKnopf, this.wechselKnopf, this.taktikKnopf].forEach(k => k.setVisible(false));
    this.takt.paused = true;
    const e = this.ergebnis, weiter = !!e?.gewonnen, sieger = weiter && this.stand.pokal.sieger === this.stand.eigen;
    const elf = e?.meins?.elf ? `, ${e.meins.elf[this.ich]}:${e.meins.elf[1 - this.ich]} i. E.` : '';
    const schluss = () => { this.endText = (sieger ? 'Pokalsieg' : weiter ? 'Weiter' : 'Ausgeschieden') + (elf || '!'); ton(this, weiter ? 'sieg' : 'niederlage', 0.8); if (weiter) this.stadion.menge('jubel', 0.8, 0); this.zeigeTrainer(weiter ? 1 : -1); this.zeigeWeiter(); };
    if (!e?.folge || elfer?.folge) { this.zeichneAlles(); if (elf) this.schreibe(`Elfmeterschießen ${e.meins.elf[0]} : ${e.meins.elf[1]}. ${weiter ? 'Weiter!' : 'Aus!'}`, weiter ? FARBE.gut : FARBE.schlecht); schluss(); return; }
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
  verlassen() { this.scene.start(zielSzene(this.stand, !this.pokal && saisonVorbei(this.stand) ? 'Ende' : 'Buero'), { stand: this.stand, nr: this.nr, bereich: 'Post' }); }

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
    const W = GROSS, f = this.oeffneFenster([abdunkeln(this, null, 0.9), tafel(this, W.x, W.y, W.b, W.h).setInteractive(), zahl(this, W.x + 32, W.y + 40, titel, 36).setOrigin(0, 0.5)]);
    f.add(knopf(this, W.x + 32 + 110, W.u - 40, 220, 48, 'Wechseln', () => this.zeigeWechsel('', wieder), { farbe: K.flaeche }));
    f.add(knopf(this, W.x + 268 + 110, W.u - 40, 220, 48, 'Taktik', () => this.zeigeTaktik(wieder), { farbe: K.flaeche }));
    f.add(hauptknopf(this, W.r - 32 - 160, W.u - 40, 320, 48, weiter, () => { this.zu(); ton(this, 'anpfiff', 0.7); this.stadion.menge('applaus', 0.45); })); // Wiederanpfiff: Pfiff und Beifall, wenn die Mannschaften zurückkommen
    return f;
  }

  zeigeHalbzeit() { zeigeHalbzeit(this); }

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
    f.add(passend(text(this, W.r - 72, W.y + 32, `${ort(g.id)} spielt ${name(TAKTIKEN, g.taktik).toLowerCase()}, Pressing ${name(PRESSING, g.pressing).toLowerCase()}, ${g.formation}`, 24, T.text2).setOrigin(1, 0.5), 720));
    const pz = w => `${w > 1 ? '+' : '−'}${Math.round(Math.abs(w - 1) * 100)} %`;
    [['Ausrichtung', TAKTIKEN, se.taktik, id => setzeLaufTaktik(se, id), t => (t.angriff === 1 && t.abwehr === 1 ? 'Angriff und Abwehr gleich stark' : `Angriff ${pz(t.angriff)}, Abwehr ${pz(t.abwehr)}`)],
      ['Pressing', PRESSING, se.pressing ?? 'normal', id => setzePressing(se, id), t => t.info],
      ['Härte', HAERTE, se.haerte ?? 'normal', id => setzeHaerte(se, id), t => t.info],
      ['Schlussphase', SCHLUSS, se.schluss || se.hz?.schluss ? 'ja' : 'nein', id => setzeSchluss(se, id === 'ja'), t => t.info]].forEach(([titel, liste, aktiv, setze, info], i) => {
      const y = W.y + 84 + i * 104, gewaehlt = liste.find(t => t.id === aktiv) ?? liste[1];
      f.add(fett(this, W.x + 32, y + 24, titel, 28).setOrigin(0, 0.5));
      f.add(umschalter(this, W.x + 200, y, W.b - 232, 48, liste.map(t => [t.id, t.name]), gewaehlt.id, id => {
        if (id === aktiv) return;
        setze(id); this.schreibe(`${titel}: ${liste.find(t => t.id === id).name}.`, FARBE.gelb); this.sichern(); this.zeigeTaktik(zurueck);
      }));
      f.add(text(this, W.x + 212, y + 66, info(gewaehlt), 24, T.text2).setOrigin(0, 0.5));
    });
    f.add(hauptknopf(this, W.x + W.b / 2, W.u - 34, 300, 48, 'Fertig', fertig));
  }

  // Wechseln: links das Feld. Platz antippen, dann Ersatz rechts (= Wechsel) oder einen zweiten Platz (= Positionen tauschen).
  // Oben rechts die Formation: Umstellen verteilt die Spieler passend auf die neuen Plätze.
  zeigeWechsel(hinweis = '', zurueck = null) {
    if (this.fertig) return;
    this.wechselHinweis = hinweis; this.zurueck = zurueck;
    const f = this.oeffneFenster([abdunkeln(this, null, 1)]), se = this.seite, l = this.stand.lauf, noch = maxWechselJetzt(l) - se.wechsel, x = 656, b = 600, wieder = () => this.zeigeWechsel(hinweis, zurueck);
    f.add(zahl(this, 24, 40, noch > 0 ? `Noch ${noch} Wechsel` : 'Kein Wechsel mehr übrig', 36).setOrigin(0, 0.5));
    f.add(text(this, 24 + 616, 40, `${this.sp.tore[0]} : ${this.sp.tore[1]} in Minute ${minutenText(l)}`, 24, T.text2).setOrigin(1, 0.5));
    f.add(auswahlKnopf(this, x, 16, 220, 'Formation', se.formation, () => f.add(auswahlBlatt(this, 'Formation', Object.keys(FORMATIONEN).map(id => ({ id, name: id })), se.formation, neu => {
      if (neu !== se.formation && stelleUm(this.stand, se, neu)) { this.schreibe(`Umstellung auf ${neu}.`, FARBE.gelb); this.auswahlPlatz = -1; this.sichern(); }
      wieder();
    }, wieder))));
    f.add(hauptknopf(this, 1256 - 120, 40, 240, 48, 'Fertig', () => { this.auswahlPlatz = -1; this.bankSeite = 0; this.zu(zurueck); }));
    // Stärke = Wert auf der Position mit Kondition und Charakter in dieser Lage (so zählt er gerade im Spiel)
    const kond = s => se.kond[s.id] ?? s.frische, leute = spielerAufPlatz(this.stand, se), kap = kapitaenVon(this.stand.vereine[se.id], leute.map(k => k.s)), pos = this.auswahlPlatz >= 0 ? leute[this.auswahlPlatz].pos : null;
    f.add(zeichneFeld(this, 24, 80, 616, 616, leute.map((k, i) => ({
      x: FORMATIONEN[se.formation][i].x, y: FORMATIONEN[se.formation][i].y, pos: k.pos, gewaehlt: this.auswahlPlatz === i, rot: se.gesperrt.includes(i),
      name: k.s ? k.s.name : se.gesperrt.includes(i) ? 'Rot' : 'leer', ...(k.s ? { kapitaen: k.s === kap, wert: wertJetzt(this.sp, this.ich, k.s, k.pos), frische: kond(k.s), fremd: k.s.pos !== k.pos, gelb: se.gelb.includes(k.s.id) } : {})
    })), i => this.platzAntippen(i)));
    const wert = s => wertJetzt(this.sp, this.ich, s, pos ?? s.pos), bank = bankVon(this.stand, se).sort((a, z) => wert(z) - wert(a)), pro = 10, seiten = Math.max(1, Math.ceil(bank.length / pro));
    this.bankSeite = Math.min(this.bankSeite, seiten - 1);
    const breit = seiten > 1 ? b - 250 : b;
    f.add(passend(fett(this, x, 104, pos ? `Wer kommt für ${leute[this.auswahlPlatz].s?.name ?? 'den freien Platz'}?` : 'Bank', 28).setOrigin(0, 0.5), breit));
    this.wechselMeldung = text(this, x, 136, hinweis || (pos ? `Stärke als ${POSITIONEN[pos].name}.${leute[this.auswahlPlatz].s ? ` Er ist ${charakter(leute[this.auswahlPlatz].s).name}: ${charakter(leute[this.auswahlPlatz].s).wirkung}.` : ''}` : 'Erst links einen Platz antippen'), 24, hinweis ? T.gelb : T.text2, { wordWrap: { width: breit }, maxLines: 2 }).setOrigin(0, 0.5);
    f.add([this.wechselMeldung, ...blaettern(this, x + b, 120, this.bankSeite, seiten, n => { this.bankSeite = n; wieder(); })]);
    bank.slice(this.bankSeite * pro, (this.bankSeite + 1) * pro).forEach((s, i) => {
      const y = 168 + i * 52, m = y + 24;
      f.add([zeile(this, x, y, b, 48, { hell: !!pos, aktion: () => this.einwechseln(s.id) }), position(this, x + 18, m, s.pos), passend(text(this, x + 74, m + 12, charakter(s).wirkung, 24, T.text2).setOrigin(0, 0.5), 450)]);
      const n = passend(fett(this, x + 74, m - 10, s.name, 28).setOrigin(0, 0.5), 140);
      f.add([n, eigenartSymbol(this, x + 92 + n.width, m - 10, s, 16), passend(text(this, x + 106 + n.width, m - 10, charakter(s).name, 24, T.text2).setOrigin(0, 0.5), 252 - n.width)]);
      f.add([...frische(this, x + 366, m - 10, 100, kond(s)), zahl(this, x + b - 18, m, runde1(wert(s)), 28, i === 0 && !this.bankSeite && pos ? T.gut : T.text).setOrigin(1, 0.5)]);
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
    ok('Verein: alle 12 Bilder von Vorstand und Buchhalter geladen', LEUTE_BILDER.length === 12 && LEUTE_BILDER.every(n => this.textures.exists('vorstand_' + n)));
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
      if (istHalbzeit(this.stand.lauf)) this.zeigeHalbzeit();
    }
    return t;
  }
}
