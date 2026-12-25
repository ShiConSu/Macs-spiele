import { BREITE, HOEHE } from '../daten.js';
import { text, fett, zahl, knopf, hauptknopf, tafel, passend, hd, hintergrund, ton, wappen, blaettern, T, F, K } from '../ui.js';
import { Stadion } from '../ui/klang.js';
import { SCHAERFE } from '../ui/thema.js';
import { festbild, festfarben, konfetti, pokalHeben, schatten, wimpelkette } from '../ui/fest.js';
import { comicOrt } from '../ui/comicstadion.js';
import { comicTextur } from '../ui/dorfplatz.js';
import { arenaTextur } from '../ui/arena.js';
import { zeichneRekorde, zeichneErfolge, zeichneFotos } from './ruhmeshalle.js';
import { FINALE } from '../daten/feiern.js';
import { LIGEN } from '../daten/inhalte.js';
import { feiern, feierOffen, feierWerte, filmSzenen, helden, urkunde } from '../kern/feiern.js';
import { trainerBild } from '../ui/trainerbild.js';
import { trainer, anrede } from '../kern/trainer.js';
import { karriere } from '../kern/karriere.js';
import { stufeVon, vereinsDaten } from '../kern/liga.js';
import { stadionBild, anfangsStadion } from '../kern/verein.js';
import { speichern } from '../kern/speicher.js';
import { meldeBereit } from '../test.js';

const TINTE = '#1d1a14', BRAUN = '#5b5142', ROT = '#a8321f';
const SCHRITTE = ['stille', 'pokal', 'bus', 'film', 'heimat', 'urkunde'];
const LEISTE = [['urkunde', 'Urkunde'], ['film', 'Karrierefilm'], ['rekorde', 'Rekorde'], ['erfolge', 'Erfolge'], ['fotos', 'Fotos']];

// Das Ende des Spiels: Meister der 1. Liga. Beim ersten Mal läuft das ganze Finale, danach öffnet der Spielstand gleich die Urkunde.
export class Finale extends Phaser.Scene {
  constructor() { super('Finale'); }
  create({ stand, nr }) {
    hd(this);
    this.stand = stand; this.nr = nr; this.stufe = stufeVon(stand); this.seiten = {};
    this.stadion = new Stadion(this, this.stufe, true); this.stadion.auf(0, 1);
    hintergrund(this);
    this.seite = this.add.container(0, 0);
    this.zeige(feierOffen(stand) === 'titel' ? 'stille' : 'urkunde');
    meldeBereit(this);
  }
  rein(...o) { this.seite.add(o.flat()); return o.flat()[0]; }
  neu() { this.zeige(this.schritt); }
  // Blättern in der Ruhmeshalle, wie im Büro
  blaettern(schluessel, liste, pro, x, y) {
    const n = Math.ceil(liste.length / pro), i = Math.min(this.seiten[schluessel] ?? 0, Math.max(0, n - 1));
    this.rein(blaettern(this, x, y, i, n, k => { this.seiten[schluessel] = k; this.neu(); }));
    return liste.slice(i * pro, (i + 1) * pro);
  }

  zeige(schritt) {
    this.heben?.stopp(); this.heben = null; this.uhren?.forEach(u => u.remove()); this.uhren = [];
    this.seite.each(o => this.tweens.killTweensOf(o)); this.seite.removeAll(true);
    this.schritt = schritt;
    ({ stille: () => this.stille(), pokal: () => this.pokal(), bus: () => this.bus(), film: () => this.film(), heimat: () => this.heimat(), urkunde: () => this.urkunde(),
      rekorde: () => this.halle(zeichneRekorde), erfolge: () => this.halle(zeichneErfolge), fotos: () => this.halle(zeichneFotos) })[schritt]();
    if (['stille', 'pokal', 'bus', 'film', 'heimat'].includes(schritt)) this.steuerung();
  }
  spaeter(ms, tu) { this.uhren.push(this.time.delayedCall(ms, tu)); }
  weiter() { this.zeige(SCHRITTE[SCHRITTE.indexOf(this.schritt) + 1]); }
  steuerung() {
    const k = this.rein(knopf(this, BREITE - 110, 684, 172, 44, 'Weiter', () => this.weiter(), { farbe: K.flaeche })); k.zweck = 'weiter';
    this.rein(knopf(this, 110, 684, 172, 44, 'Zur Urkunde', () => this.zeige('urkunde'), { farbe: K.flaeche }));
  }
  einblenden(o, warte = 0, dauer = 700) { [o].flat().forEach(x => { const a = x.alpha; x.setAlpha(0); this.tweens.add({ targets: x, alpha: a, delay: warte, duration: dauer }); }); return o; }

  // 1. Stille, dann Jubel
  stille() {
    this.rein(this.add.rectangle(0, 0, BREITE, HOEHE, F.nacht).setOrigin(0));
    [0, 1100, 2200].forEach(t => this.spaeter(t, () => ton(this, 'herzschlag', 0.7)));
    FINALE.stille.forEach((s, i) => this.rein(this.einblenden(zahl(this, BREITE / 2, 270 + i * 76, s, 36, i === 2 ? T.gelb : T.text2).setOrigin(0.5), 300 + i * 1500)));
    this.spaeter(5000, () => {
      this.rein(this.einblenden(festbild(this, 'kantersieg', this.stufe, { zoom: true }), 0, 250), schatten(this, 400, 320), zahl(this, BREITE / 2, 560, 'MEISTER!', 84, T.gelb).setOrigin(0.5).setScale(1.7), text(this, BREITE / 2, 624, `${feierWerte(this.stand).verein} gewinnt die 1. Liga`, 28).setOrigin(0.5));
      this.stadion.menge('jubel', 1, 0); this.stadion.auf(1, 200); ton(this, 'horn', 0.7); this.cameras.main.flash(300, 255, 240, 200);
      this.rein(konfetti(this, festfarben(this.stand), { stoss: 260 }), konfetti(this, festfarben(this.stand), {})); this.steuerung();
    });
    this.spaeter(10500, () => this.weiter());
  }
  // 2. Der große Pokal
  pokal() {
    this.rein(festbild(this, 'kantersieg', this.stufe), this.add.rectangle(0, 0, BREITE, HOEHE, F.nacht, 0.68).setOrigin(0));
    this.heben = pokalHeben(this, { stand: this.stand, bild: 'grillplatte', titel: FINALE.pokalName, unter: 'Für den Meister der 1. Liga', rein: o => this.rein(o), fertig: () => this.schritt === 'pokal' && this.spaeter(1500, () => this.weiter()) });
  }
  // 3. Offener Bus: die Meisterelf
  bus() {
    const h = helden(this.stand), w = feierWerte(this.stand), farben = festfarben(this.stand);
    ton(this, 'gesang_2', 0.6); this.stadion.auf(0.6);
    this.rein(festbild(this, 'kantersieg', this.stufe, { zoom: true }), this.add.rectangle(0, 0, BREITE, HOEHE, F.nacht, 0.5).setOrigin(0), wimpelkette(this, 0, 4, BREITE, farben), konfetti(this, farben));
    this.rein(zahl(this, BREITE / 2, 84, FINALE.bus.replace('{ort}', w.ort), 84, T.gelb).setOrigin(0.5), text(this, BREITE / 2, 136, FINALE.busText, 28).setOrigin(0.5));
    this.rein(this.add.rectangle(140, 180, 1000, 450, F.nacht, 0.72).setOrigin(0).setRounded(12), fett(this, BREITE / 2, 214, 'Deine Meisterelf', 36).setOrigin(0.5));
    h.elf.forEach((n, i) => { const sp = i % 3, y = 268 + Math.floor(i / 3) * 52, eigen = h.eigen.includes(n); this.rein(this.einblenden(passend(fett(this, 310 + sp * 330, y, n, 36, eigen ? T.gelb : T.text).setOrigin(0.5), 310), 500 + i * 350, 400)); });
    const zeilen = [h.torschuetze && `Bester Torschütze: ${h.torschuetze.name} mit ${h.torschuetze.tore} Toren`, `Kapitän: ${h.kapitaen}`, h.eigen.length && 'Gelb: aus der eigenen Jugend'].filter(Boolean);
    zeilen.forEach((z, i) => this.rein(this.einblenden(text(this, BREITE / 2, 512 + i * 36, z, 28, T.text2).setOrigin(0.5), 4600 + i * 400)));
    this.spaeter(11000, () => this.weiter());
  }
  // 4. Karrierefilm: oben die Saison, unten der Weg durch die Ligen
  film() {
    const szenen = filmSzenen(this.stand), n = szenen.length, takt = Math.max(600, Math.min(1700, 26000 / n)), x0 = 176, x1 = 1216, y0 = 632, y1 = 366;
    const px = i => (n > 1 ? x0 + (x1 - x0) * i / (n - 1) : (x0 + x1) / 2), py = l => y0 - (y0 - y1) * l / (LIGEN.length - 1);
    if (!feierOffen(this.stand)) this.stadion.auf(0.25);
    ton(this, 'titel', 0.5);
    this.rein(tafel(this, 24, 338, 1232, 316));
    LIGEN.forEach((l, i) => this.rein(this.add.rectangle(x0, py(i), x1 - x0, 1, 0xffffff, 0.1).setOrigin(0, 0.5), text(this, x0 - 16, py(i), l.kurz, 24, i === LIGEN.length - 1 ? T.gelb : T.leise).setOrigin(1, 0.5)));
    const linie = this.rein(this.add.graphics()), karte = this.rein(this.add.container(0, 0));
    const zeig = i => {
      const s = szenen[i], vd = vereinsDaten(s.verein), letzte = i === n - 1, weg = letzte ? 'Meister der 1. Liga!' : [s.platz === 1 ? 'Meister' : '', s.bewegung === 'auf' ? 'Aufstieg' : s.bewegung === 'ab' ? 'Abstieg' : '', s.pokal ? 'Pokalsieg' : ''].filter(Boolean).join(', ');
      karte.removeAll(true);
      const bild = festbild(this, s.bild, s.liga, { x: 24 + 256, y: 24 + 146, b: 512, h: 292 });
      karte.add([bild, wappen(this, 612, 84, vd, 88), zahl(this, 676, 62, String(s.saison), 84, T.gelb).setOrigin(0, 0.5), passend(fett(this, 676, 112, vd.name, 36).setOrigin(0, 0.5), 560),
        text(this, 568, 176, `${LIGEN[s.liga].name}, Platz ${s.platz}, ${s.pkt} Punkte`, 28, T.text2).setOrigin(0, 0.5), fett(this, 568, 222, weg || (s.neu ? 'Neuer Verein, neues Glück' : ' '), 36, s.bewegung === 'ab' ? T.schlecht : T.gut).setOrigin(0, 0.5),
        text(this, 568, 268, i === 0 ? FINALE.film : `${i + 1}. Saison`, 28, T.leise).setOrigin(0, 0.5)]);
      if (i) linie.lineStyle(5, s.liga < szenen[i - 1].liga ? F.schlecht : s.liga > szenen[i - 1].liga ? F.gut : F.blau, 1).lineBetween(px(i - 1), py(szenen[i - 1].liga), px(i), py(s.liga));
      linie.fillStyle(letzte || s.platz === 1 ? F.gelb : F.weiss, 1).fillCircle(px(i), py(s.liga), letzte ? 11 : s.platz === 1 ? 8 : 5);
      if (s.bewegung === 'auf' || letzte) ton(this, letzte ? 'erfolg' : 'wechsel', 0.4);
      if (letzte) { this.rein(konfetti(this, festfarben(this.stand), { stoss: 120, x: px(i), y: py(s.liga) + 40 })); this.spaeter(5000, () => this.weiter()); }
      else this.spaeter(takt, () => zeig(i + 1));
    };
    zeig(0);
  }
  // 5. Vom ersten Platz bis zum heutigen Stadion
  heimat() {
    const s = this.stand, erster = karriere(s).stationen[0].verein, bilder = [[erster, anfangsStadion(erster), 0.35], [s.eigen, stadionBild(s), 1]];
    bilder.forEach(([id, ausbau, voll], i) => {
      const vd = vereinsDaten(id), o = { ausbau, farbe1: vd.farbe1, farbe2: vd.farbe2, voll: { steh: voll, sitz: voll }, firmen: null }, name = 'finale_stadion' + i, male = comicOrt(this, ausbau);
      if (male) comicTextur(this, name, BREITE, HOEHE, o, { male }); else arenaTextur(this, name, BREITE, HOEHE, { kamera: 'held', ...o });
      const teile = [this.add.image(0, 0, name).setOrigin(0).setDisplaySize(BREITE, HOEHE), schatten(this, 470, 250), zahl(this, BREITE / 2, 588, FINALE.heimat[i], 36, i ? T.gelb : T.text).setOrigin(0.5), text(this, BREITE / 2, 628, `${vd.name}, ${i ? s.saison : karriere(s).stationen[0].von}`, 28).setOrigin(0.5)];
      this.rein(i ? this.einblenden(teile, 3800, 1800) : teile);
    });
    this.spaeter(3800, () => { this.stadion.auf(0.7, 2000); this.stadion.menge('jubel', 0.6, 0); });
    this.spaeter(10500, () => this.weiter());
  }

  // 6. Urkunde: bleibt für immer im Spielstand
  urkunde() {
    if (feierOffen(this.stand)) { feiern(this.stand).offen = ''; speichern(this.stand, this.nr); }
    this.stadion.auf(0.12);
    const u = urkunde(this.stand), b = u.bilanz, vd = vereinsDaten(u.verein), m = BREITE / 2;
    const satz = (x, y, inhalt, px, farbe = TINTE, familie = 'Zeitungstext, Georgia, serif', extra = {}) => this.rein(this.add.text(x, y, inhalt, { fontFamily: familie, fontSize: px + 'px', color: farbe, resolution: SCHAERFE, ...extra }).setOrigin(0.5));
    this.rein(this.add.image(m, 324, 'zeitung_papier').setDisplaySize(1200, 632), this.add.rectangle(m, 324, 1140, 572, 0xffffff, 0).setStrokeStyle(3, 0xb98a2f), this.add.rectangle(m, 324, 1126, 558, 0xffffff, 0).setStrokeStyle(1, 0xb98a2f));
    satz(m, 84, 'Urkunde', 58, TINTE, 'Zeitungskopf, Georgia, serif');
    satz(m, 134, `Karriere vollendet: Meister der 1. Liga ${u.saison}`, 24, ROT, 'Schlagzeile, Georgia, serif');
    this.rein(wappen(this, 160, 128, vd, 96), this.add.image(1120, 130, 'feier_grillplatte').setDisplaySize(103, 120));
    const t = trainer(this.stand);
    if (t) this.rein(this.add.rectangle(222, 76, 84, 110, 0xb98a2f).setOrigin(0), ...trainerBild(this, t.id, 225, 79, 78, 104));
    if (t) satz(m, 210, `${anrede(this.stand, 'Trainer')} ${t.name}`, 24, TINTE, undefined, { fontStyle: 'bold' });
    passend(satz(m, t ? 174 : 184, vd.name, 40, TINTE, 'Schlagzeile, Georgia, serif'), 800);
    satz(m, t ? 238 : 222, `Von der ${LIGEN[u.start].kurz} nach ganz oben in ${u.saisons === 1 ? 'einer Saison' : `${u.saisons} Saisons`}. Der Verein ist jetzt eine ${u.stufe}.`, 20, BRAUN);
    const werte = [[b.sp, 'Spiele'], [b.s, 'Siege'], [b.meister, 'Meistertitel'], [b.aufstiege, b.aufstiege === 1 ? 'Aufstieg' : 'Aufstiege'], [b.pokale, b.pokale === 1 ? 'Pokalsieg' : 'Pokalsiege'], [u.prestige, 'Prestige']];
    werte.forEach(([w, n], i) => { const x = 190 + i * 180; satz(x, 276, String(w), 38, TINTE, 'Schlagzeile, Georgia, serif'); satz(x, 310, n, 18, BRAUN); });
    this.rein(this.add.rectangle(m, 338, 1020, 1, 0xb98a2f));
    satz(m, 362, 'Ehrentitel', 20, BRAUN);
    const n = u.titel.length, br = Math.min(330, 1060 / n);
    u.titel.forEach((t, i) => { const x = m + (i - (n - 1) / 2) * br; passend(satz(x, 398, t.name, n > 3 ? 22 : 27, ROT, 'Schlagzeile, Georgia, serif'), br - 12); satz(x, 424, t.text, n > 3 ? 15 : 17, BRAUN, undefined, { align: 'center', wordWrap: { width: br - 16 } }).setOrigin(0.5, 0.2); });
    const rest = [u.torjaeger && `Bester Torjäger: ${u.torjaeger.name} mit ${u.torjaeger.tore} Toren in ${u.torjaeger.spiele} Spielen`, u.sieg && `Höchster Sieg: ${u.sieg}`].filter(Boolean);
    rest.forEach((z, i) => passend(satz(m, 488 + i * 28, z, 19), 1040));
    satz(m, 562, FINALE.schluss[this.stand.seed % FINALE.schluss.length], 19, BRAUN, undefined, { fontStyle: 'italic' }); satz(m, 586, 'Der Vorstand', 16, BRAUN);
    this.leiste('urkunde');
  }
  halle(zeichne) { this.stadion.auf(0.12); zeichne(this); this.seite.y = -60; this.leiste(this.schritt); }
  leiste(aktiv) {
    if (aktiv === 'urkunde') this.seite.y = 0;
    const y = 684 - this.seite.y;
    LEISTE.forEach(([id, name], i) => this.rein(knopf(this, 108 + i * 170, y, 160, 44, name, () => { this.seite.y = 0; this.zeige(id); }, { farbe: id === aktiv ? K.wahl : K.flaeche })));
    this.rein(hauptknopf(this, 1096, y, 320, 48, 'Neue Karriere', () => this.scene.start('Titel')));
  }

  zustand() { return { szene: 'Finale', schritt: this.schritt, saison: this.stand.saison }; }
}
