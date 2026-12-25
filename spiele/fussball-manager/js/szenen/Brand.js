// Mini-Game „Brand am Grillstand“: gemalte Bude (drei Orte je nach Liga) mit gemalten Figuren. Schlauch halten, Tank im Blick behalten, beim Fettbrand den Deckel drauf.
// Regeln in kern/brand.js, Look in ui/lehrfilm.js. Start: scene.start('Brand', { fenster, ort, seed, ergebnis, fertig, zurueck }) aus szenen/post.js – fenster = Lage in der Mail, ort = kreisliga, profi oder bundesliga, ergebnis(art, bilanz) bucht den Ausgang.
import { BREITE, HOEHE } from '../daten.js';
import { ton } from '../ui.js';
import { istStumm, lautstaerke } from '../ui/klang.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, sprechblase, altfilm, startkarte, abspann, filmfenster, filmanzeige } from '../ui/lehrfilm.js';
import { BRAND, ORTE, neuerBrand, schritt, deckelDrauf, gerettet, ergebnis, bilanz } from '../kern/brand.js';

export const BRAND_TOENE = ['brand_feuer', 'brand_wasser', 'brand_zisch', 'brand_deckel', 'brand_stich'];
const FEIN = 1.5; // die Bilder sind 1,5-mal so fein wie das Raster
const DUESE = { x: 640, y: 716 };
// Fuß der Flamme je Teil; die Lage der Rußflecken steht im Bogen (brand_<ort>_russ.json)
const FUSS = { schild: 184, dach: 142, klappeL: 236, klappeR: 222, regal: 412, tuer: 420, frontL: 575, frontR: 590, grill: 482 };
const HELD = 225, DUESENLAENGE = 150; // Höhe der Wurst, Abstand vom Drehpunkt des Schlauchs bis zur Spitze
const WASSER = { rand: 0x2b4a66, dunkel: 0x86b4d8, hell: 0xc4e0f2, glanz: 0xffffff };
const TITEL = { held: 'Brand gelöscht!', glimpflich: 'Halb gerettet', abgebrannt: 'Alles verkohlt' };

// Startkarte je Variante: Titel und die Regel, auf die es diesmal ankommt
const LAGEN = {
  sturm: { titel: 'Feuer und Sturm!', regel: ['Der Wind kommt von links', 'Feuer springt nach rechts. Lösche links zuerst.'], platz: 1, ruf: 'Haltet die Hüte fest!' },
  haxe: { titel: 'Haxenfest!', regel: ['Fettbrand alle paar Sekunden', 'Kein Wasser! Grill anklicken für den Deckel.'], platz: 2, ruf: 'Wer will noch Kruste?' }
};

export class Brand extends Phaser.Scene {
  constructor() { super('Brand'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'brand', BRAND_TOENE, 'russ'); }

  create() {
    if (this.ladefehler) { this.daten.zurueck(); return; } // Bilder fehlen (kein Netz): zurück zur Post, nichts ist entschieden
    filmfenster(this);
    this.b = neuerBrand(this.daten.seed ?? 1, this.daten.variante); this.lage = LAGEN[this.daten.variante]; this.uhr = 0; this.laeuft = false; this.spritzt = false; this.jubel = false; this.karte = null; this.stich = 0; this.nassBis = 0; this.zeiger = { x: 640, y: 400 }; this.ziel = { x: 640, y: 400 };
    this.wolken = []; this.tropfen = []; this.deckelZeit = 0;
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `brand_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.bilder = {};
    for (const o of ORTE) if (!o.fett) this.bilder[o.id] = this.russ(o.id).setAlpha(0);
    this.deckel = this.russ('deckel').setVisible(false);
    this.flammen = Object.fromEntries([...ORTE.map(o => o.id), 'stich'].map(id => [id, this.teil('feuer0', 0, 0).setOrigin(0.5, 0.97).setVisible(false)])); this.rauch = [...Array(46)].map(() => this.teil('wolke', 0, 0).setOrigin(0.5).setVisible(false)); this.wasser = this.add.graphics();
    this.held = this.teil('held_ansage', 1096, 706).setOrigin(0.5, 1); this.lauf = { x: 1096, richtung: -1 };
    this.duese = this.teil('duese', DUESE.x, DUESE.y).setOrigin(0.5, 0.54);
    this.platsch = this.teil('platsch', 0, 0).setOrigin(0.5).setVisible(false);
    this.spritzer = [...Array(40)].map(() => this.teil('tropfen', 0, 0).setOrigin(0.5).setVisible(false));
    this.wind = this.add.graphics(); this.blase = sprechblase(this); this.welt.add([this.wind, this.held, this.wasser, this.platsch, ...this.spritzer, this.duese, this.blase.c]); this.baueAnzeige();
    this.film = altfilm(this, this.welt, 0.45);
    this.input.on('pointerdown', p => this.druecken(p)); this.input.on('pointermove', p => this.merke(p));
    this.input.on('pointerup', () => { this.spritzt = false; }); this.input.on('gameout', () => { this.spritzt = false; });
    this.klaenge = Object.fromEntries(['brand_feuer', 'brand_wasser'].filter(n => this.cache.audio.exists(n)).map(n => [n, this.sound.add(n, { loop: true, volume: 0 })]));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { for (const k of Object.values(this.klaenge)) { k.stop(); k.destroy(); } });
    this.zeichne(0); this.zeigeStart();
  }
  teil(name, x, y) { const o = this.add.image(x, y, this.bogen, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }

  russ(name) { const o = this.add.image(0, 0, `brand_${this.ort}_russ`, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }

  // ---------- Anzeige ----------
  baueAnzeige() {
    this.anzeige = filmanzeige(this, 'Gerettet', 'Feuerwehr in', 'Wassertank');
  }
  sage(inhalt, dauer = 2.2) { this.blase.zeige(inhalt, this.uhr + dauer); }

  // ---------- Start und Ende ----------
  zeigeStart() {
    const regeln = [
      ['Maus gedrückt halten', 'Der Schlauch spritzt dorthin, wo du zielst.'], ['Tank im Blick behalten', 'Loslassen füllt nach. Ist er ganz leer, dauert es länger.'], ['Fettbrand am Grill: kein Wasser!', 'Grill anklicken, dann kommt der Deckel drauf.']];
    if (this.lage) regeln[this.lage.platz] = this.lage.regel;
    this.start = startkarte(this, { titel: this.lage?.titel ?? (this.ort === 'bundesliga' ? 'Es brennt in Luxus!' : 'Es brennt!'), knopf: 'Wasser marsch!', los: () => this.los(), regeln });
    this.sage(this.lage?.ruf ?? 'Heiter bleiben!', 99);
  }
  los() {
    this.start.destroy(); this.laeuft = true; this.spritzt = false; ton(this, 'papier', 0.3);
    for (const k of Object.values(this.klaenge)) k.play();
    this.sage('Kein Grund zur Sorge!');
  }
  ende() {
    this.laeuft = false; this.spritzt = false; const art = ergebnis(this.b); this.daten.ergebnis(art, bilanz(this.b));
    for (const k of Object.values(this.klaenge)) this.tweens.add({ targets: k, volume: 0, duration: 500 });
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7);
    this.sage(art === 'held' ? 'Vorbildlich gelöscht!' : art === 'glimpflich' ? 'Alles nach Plan. Fast.' : 'Das war so nicht gedacht.', 99); this.jubel = art === 'held'; this.tweens.add({ targets: this.lauf, x: 1096, duration: 700, ease: 'Sine.InOut' }); this.held.setFrame(art === 'abgebrannt' ? 'held_pleite' : art === 'held' ? 'held_jubel' : 'held_ansage');
    this.time.delayedCall(1300, () => { this.karte = abspann(this, art, TITEL[art]); });
  }

  // ---------- Steuerung ----------
  merke(p) { const w = this.cameras.main.getWorldPoint(p.x, p.y); this.zeiger = { x: w.x, y: Math.min(w.y, 610) }; }
  druecken(p) {
    this.merke(p); if (!this.laeuft || this.zeiger.x < 0 || this.zeiger.x > BREITE || this.zeiger.y < 0) return;
    const g = this.b.punkte.find(x => x.fett);
    if (g.glut > 0 && Math.hypot(this.zeiger.x - g.x, this.zeiger.y - g.y) < 105) { deckelDrauf(this.b); return; }
    this.spritzt = true; if (!this.fliesst) this.ziel = { ...this.zeiger };
  }

  // ---------- Ablauf ----------
  update(_, delta) {
    if (this.ladefehler) return;
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt;
    if (this.laeuft) {
      const k = 1 - Math.exp(-dt * 14); this.ziel.x += (this.zeiger.x - this.ziel.x) * k; this.ziel.y += (this.zeiger.y - this.ziel.y) * k;
      this.fliesst = schritt(this.b, dt, this.spritzt ? this.ziel : null);
      if (this.fliesst && this.uhr > this.nassBis && Math.abs(this.ziel.x - this.lauf.x) < 50 && this.ziel.y > 500) { this.nassBis = this.uhr + 5; this.sage(['Ich brenne gar nicht!', 'Erfrischend. Danke.', 'Bitte aufs Feuer zielen!'][this.nassNr = ((this.nassNr ?? -1) + 1) % 3], 1.5); }
      for (const m of this.b.meldungen.splice(0)) this.melde(m);
      if (this.b.fertig) this.ende();
    } else this.fliesst = false;
    const wild = Math.min(1, this.b.punkte.reduce((s, p) => s + p.glut, 0) / 3), laut = istStumm() ? 0 : lautstaerke('effekte');
    if (this.laeuft) { this.klaenge.brand_feuer?.setVolume((0.12 + 0.5 * wild) * laut); this.klaenge.brand_wasser?.setVolume(this.fliesst ? 0.4 * laut : 0); }
    this.zeichne(dt);
  }
  melde({ art, id }) {
    const p = ORTE.find(o => o.id === id);
    if (art === 'aus') { ton(this, 'brand_zisch', 0.55); for (let i = 0; i < 7; i++) this.wolke(p.x + (Math.random() - 0.5) * 120, p.y, 0xffffff, 1.1); }
    if (art === 'deckel') { ton(this, 'brand_deckel', 0.7); this.deckelZeit = this.uhr + 2.5; this.deckel.setVisible(true).setY(-150); this.tweens.add({ targets: this.deckel, y: 0, duration: 180, ease: 'Bounce.Out' }); this.sage('Deckel drauf. Mustergültig!'); }
    if (art === 'stich') { ton(this, 'brand_stich', 0.9); this.stich = this.uhr + 0.7; if (!ruhig()) this.cameras.main.shake(260, 0.006); this.sage('Merke: Fett hasst Wasser!'); }
    if (art === 'feuer' && id === 'grill') { ton(this, 'brand_stich', 0.35); this.sage('Fettbrand! Deckel drauf!', 2.6); }
    if (art === 'feuer' && id === 'schild') this.sage('Oh. Mein großer Bruder.');
  }
  wolke(x, y, farbe, leben) { if (this.wolken.length < 46) this.wolken.push({ x, y, farbe, leben, voll: leben, r: 12 + Math.random() * 14, vx: (Math.random() - 0.5) * 30 + (this.b.w.wind ? 210 : 0), vy: (-50 - Math.random() * 50) * (this.b.w.wind ? 0.5 : 1) }); }

  // ---------- Zeichnen ----------
  zeichne(dt) {
    const bild = Math.floor(this.uhr * TAKT); this.film(this.uhr);
    for (const p of this.b.punkte) {
      if (!p.fett) this.bilder[p.id].setAlpha(Math.min(1, p.schaden * 1.9));
      this.flammen[p.id].setVisible(p.glut > 0);
      if (p.glut > 0) {
        const nass = this.fliesst && !p.fett && Math.hypot(p.x - this.ziel.x, p.y - this.ziel.y) < BRAND.strahl;
        this.feuer(p.id, p.x, FUSS[p.id], p.glut, bild + p.x, nass);
        if (dt && Math.random() < dt * 5 * p.glut) this.wolke(p.x + (Math.random() - 0.5) * 80, FUSS[p.id] - 70 - 90 * p.glut, 0xbdb8b0, 1.4);
      }
    }
    this.flammen.stich.setVisible(this.stich > this.uhr);
    if (this.stich > this.uhr) this.feuer('stich', 340, FUSS.grill, 2.1 * Math.min(1, (this.stich - this.uhr) * 3), bild, false);
    if (this.deckel.visible && this.uhr > this.deckelZeit) this.deckel.setVisible(false);
    for (const w of this.wolken) { w.leben -= dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += 16 * dt; w.a = Math.max(0, w.leben / w.voll); }
    this.wolken = this.wolken.filter(w => w.leben > 0);
    this.rauch.forEach((o, i) => { const w = this.wolken[i]; o.setVisible(!!w); if (w) o.setPosition(w.x, w.y).setScale(w.r / 48 / FEIN * 1.3).setTint(w.farbe).setAlpha(Math.min(0.72, w.a * 1.6)).setRotation(Math.round(w.vx * 0.2) * 0.1); });
    if (this.b.w.wind) this.zeichneWind();
    this.zeichneWasser(dt); this.zeichneHeld(dt, bild);
    const g = gerettet(this.b), rest = Math.max(0, Math.ceil(BRAND.dauer - this.b.t));
    this.anzeige.links.setze(g, g >= BRAND.stufen.held ? FF.petrol : g >= BRAND.stufen.glimpflich ? FF.senf : FF.rot, Math.round(g * 100) + ' %');
    this.anzeige.rechts.setze(this.b.tank, this.b.leer ? FF.rot : FF.petrol, this.b.leer ? 'füllt nach' : ''); this.anzeige.zeit(rest + ' s');
  }
  // Flammen mit Gesicht: vier gezeichnete Bilder im Wechsel, unter Wasser schauen sie erschrocken
  feuer(id, x, y, glut, bild, nass) {
    const s = 0.42 + 0.62 * glut; this.flammen[id].setFrame((nass ? 'nass' : 'feuer') + (ruhig() ? 0 : Math.floor(bild) % 4)).setPosition(x + (nass ? (Math.floor(bild) % 2) * 6 - 3 : 0), y).setScale(s / FEIN, s / FEIN * (nass ? 0.86 : 1)).setAngle(this.b.w.wind ? 16 + (ruhig() ? 0 : (Math.floor(bild) % 2) * 5) : 0);
  }
  // Sturm: lange Striche und Blätter ziehen von links nach rechts
  zeichneWind() {
    const g = this.wind.clear(), t = ruhig() ? 0 : this.uhr;
    for (let i = 0; i < 9; i++) {
      const x = (i * 311 + t * (620 + i * 37)) % 1700 - 300, y = 90 + (i * 173) % 520, l = 130 + (i * 53) % 110;
      g.lineStyle(7, FF.tinte, 0.35).lineBetween(x, y, x + l, y + 5).lineStyle(4, FF.creme, 0.9).lineBetween(x + 3, y, x + l - 3, y + 5);
      if (i % 3 === 0) { const bx = x + l + 60, by = y + Math.sin(t * 9 + i) * 26; g.fillStyle(FF.tinte, 1).fillEllipse(bx, by, 30, 17).fillStyle(FF.senf, 1).fillEllipse(bx, by, 24, 11); }
    }
  }
  zeichneWasser(dt) {
    const g = this.wasser.clear(), dx = this.ziel.x - DUESE.x, dy = this.ziel.y - DUESE.y, w = this.fliesst || !this.laeuft ? Math.atan2(dx, -dy) * 0.8 : Math.atan2(this.zeiger.x - DUESE.x, DUESE.y - this.zeiger.y) * 0.8;
    this.duese.setRotation(w).setX(DUESE.x + (this.fliesst ? Math.random() * 3 - 1.5 : 0));
    if (this.fliesst) {
      const a = { x: DUESE.x + Math.sin(w) * DUESENLAENGE, y: DUESE.y - Math.cos(w) * DUESENLAENGE }, m = { x: a.x + Math.sin(w) * 130 + dx * 0.15, y: Math.min(a.y, this.ziel.y) - 40 }, pts = [];
      for (let i = 0; i <= 160; i++) { const t = i / 160, u = 1 - t, q = Math.sin(i * 0.126 - this.uhr * 26) * 2.5 * t; pts.push({ x: u * u * a.x + 2 * u * t * m.x + t * t * this.ziel.x + q, y: u * u * a.y + 2 * u * t * m.y + t * t * this.ziel.y + q, r: 7 + t * 8 }); }
      // Aquarell: dünner dunkler Rand, blaue Schattenseite, heller Kern, wandernde Glanzstriche
      for (const [farbe, mehr, dx, dy] of [[WASSER.rand, 2.4, 0, 0], [WASSER.dunkel, 0, 0, 0], [WASSER.hell, -2.6, -1.6, -1.6]]) { g.fillStyle(farbe, 1); for (const p of pts) g.fillCircle(p.x + dx, p.y + dy, p.r + mehr); }
      const lauf = Math.floor(this.uhr * 130); g.fillStyle(WASSER.glanz, 0.95); pts.forEach((p, i) => { if ((i - lauf % 31 + 31) % 31 < 13) g.fillCircle(p.x - p.r * 0.35, p.y - p.r * 0.35, 1.9); });
      g.fillStyle(WASSER.rand, 0.55); pts.forEach((p, i) => { if ((i + 9 - lauf % 43 + 43) % 43 < 9) g.fillCircle(p.x + p.r * 0.45, p.y + p.r * 0.45, 0.9); });
      if (this.tropfen.length < 40) for (let i = 0; i < 2; i++) this.tropfen.push({ x: this.ziel.x, y: this.ziel.y, vx: (Math.random() - 0.5) * 420, vy: -60 - Math.random() * 240, l: 0.5, r: 0.5 + Math.random() * 0.6 });
    }
    const takt = Math.floor(this.uhr * TAKT); this.platsch.setVisible(this.fliesst).setPosition(this.ziel.x, this.ziel.y).setRotation(takt * 1.9).setScale((takt % 2 ? 0.62 : 0.74) / FEIN);
    for (const t of this.tropfen) { t.l -= dt; t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; }
    this.tropfen = this.tropfen.filter(t => t.l > 0);
    this.spritzer.forEach((o, i) => { const t = this.tropfen[i]; o.setVisible(!!t); if (t) o.setPosition(t.x, t.y).setScale(t.r / FEIN).setRotation(Math.atan2(-t.vx, t.vy) + Math.PI); });
    if (this.laeuft && !this.fliesst) { g.lineStyle(7, FF.tinte, 1).strokeCircle(this.zeiger.x, this.zeiger.y, 17).lineStyle(3, FF.creme, 1).strokeCircle(this.zeiger.x, this.zeiger.y, 17); }
  }
  // Der Ansager lächelt, egal was passiert. Nur seine Beine wissen es besser.
  zeichneHeld(dt, bild) {
    const l = this.lauf, angst = Math.min(1, 0.3 + this.b.punkte.reduce((s, p) => s + p.glut, 0) / 2.5), still = ruhig(); let h = 0;
    if (this.laeuft) {
      if (!still) { l.x += l.richtung * (90 + 190 * angst) * dt; if (l.x < 960) l.richtung = 1; if (l.x > 1200) l.richtung = -1; }
      this.held.setFrame(still ? 'held_ansage' : 'held_lauf' + bild % 2).setFlipX(!still && l.richtung > 0); h = still ? 0 : (bild % 2) * 9;
    } else { if (this.jubel && !still) h = Math.abs(Math.sin(this.uhr * 7)) * 46; this.held.setFlipX(false); }
    this.held.setPosition(l.x, 708 - h); if (this.uhr > this.blase.bis) this.blase.c.setVisible(false);
    this.blase.c.setPosition(Math.min(l.x, 1246 - this.blase.b / 2), 708 - HELD - 46 - h * 0.4);
  }
}
