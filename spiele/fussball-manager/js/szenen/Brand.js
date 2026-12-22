// Mini-Game „Brand am Grillstand“: Schlauch halten, Tank im Blick behalten, beim Fettbrand den Deckel drauf.
// Regeln in kern/brand.js. Start: scene.start('Brand', { seed, folgen, fertig }) – fertig(art, anteil) meldet das Ergebnis zurück.
import { BREITE, HOEHE } from '../daten.js';
import { hd, text, fett, zahl, tafel, hauptknopf, knopf, ton, T, F, K } from '../ui.js';
import { istStumm, lautstaerke } from '../ui/klang.js';
import { BRAND, ORTE, neuerBrand, schritt, deckelDrauf, gerettet, ergebnis } from '../kern/brand.js';

export const BRAND_TOENE = ['brand_feuer', 'brand_wasser', 'brand_zisch', 'brand_deckel', 'brand_stich'];
const FEIN = 1.5; // die Bilder sind 1,5-mal so fein wie das Raster
const DUESE = { x: 640, y: 716 };
// Teil: linke obere Ecke im Bild, dazu Breite und Fuß des Feuers
const TEILE = {
  wurst: { x: 447, y: 62, b: 270, fuss: 160 }, markiseL: { x: 332, y: 200, b: 180, fuss: 268 }, markiseM: { x: 534, y: 200, b: 180, fuss: 268 }, markiseR: { x: 736, y: 200, b: 180, fuss: 268 },
  thekeL: { x: 330, y: 414, b: 230, fuss: 490 }, thekeR: { x: 602, y: 414, b: 230, fuss: 490 }, kiste: { x: 846, y: 452, b: 110, fuss: 520 }, bank: { x: 972, y: 474, b: 180, fuss: 522 }, grill: { x: 134, y: 370, b: 140, fuss: 436 }
};
const TITEL = { held: 'Wurst gerettet!', glimpflich: 'Glimpflich ausgegangen', abgebrannt: 'Alles Kohle' };
const BERICHT = {
  held: 'Der Stand steht, die Riesenwurst glänzt. Heute grillt der Trainer.',
  glimpflich: 'Ein paar Bretter sind schwarz, die Würste auch. Der Metzger nennt es „kräftig geröstet“.',
  abgebrannt: 'Die Feuerwehr findet nur noch Senf. Der Metzger weint leise.'
};
const ruhig = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const mische = (a, b, t) => { const k = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (k(16) << 16) | (k(8) << 8) | k(0); };

export class Brand extends Phaser.Scene {
  constructor() { super('Brand'); }
  init(d) { this.daten = d ?? {}; }
  preload() {
    this.load.image('brand_hintergrund', 'assets/bilder/krisen/brand_hintergrund.webp');
    this.load.atlas('brand_teile', 'assets/bilder/krisen/brand_teile.webp', 'assets/bilder/krisen/brand_teile.json');
    for (const n of BRAND_TOENE) if (!this.cache.audio.exists(n)) this.load.audio(n, [`assets/ton/${n}.ogg`, `assets/ton/${n}.mp3`]);
  }

  create() {
    hd(this);
    this.b = neuerBrand(this.daten.seed ?? 1); this.uhr = 0; this.laeuft = false; this.spritzt = false; this.zeiger = { x: 640, y: 400 }; this.ziel = { x: 640, y: 400 };
    this.wolken = []; this.tropfen = []; this.deckelZeit = 0;
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(0, 0, 'brand_hintergrund').setOrigin(0).setDisplaySize(BREITE, HOEHE));
    this.schein = this.erzeugeSchein();
    this.bilder = {};
    for (const id of ['wurst', 'thekeL', 'thekeR', 'markiseL', 'markiseM', 'markiseR', 'kiste', 'bank', 'grill']) this.bilder[id] = this.teil(id, TEILE[id].x, TEILE[id].y);
    this.deckel = this.teil('deckel', 134, 340).setVisible(false);
    this.lichter = {};
    for (const o of ORTE) { const t = TEILE[o.id], l = this.add.image(o.x, t.fuss - 20, 'glut').setDisplaySize(t.b * 2.4, 330).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0); this.lichter[o.id] = l; this.welt.add(l); }
    this.flammen = Object.fromEntries([...ORTE.map(o => o.id), 'stich'].map(id => [id, this.teil('feuer0', 0, 0).setOrigin(0.5, 0.94).setVisible(false)])); this.rauch = [...Array(46)].map(() => this.teil('wolke', 0, 0).setOrigin(0.5).setVisible(false)); this.wasser = this.add.graphics();
    this.wursti = this.add.image(1010, 706, 'brand_teile', 'wurst_angst').setOrigin(0.5, 0.97).setScale(0.92 / FEIN); this.lauf = { x: 1010, richtung: -1 };
    this.duese = this.add.image(DUESE.x, DUESE.y, 'brand_teile', 'duese').setOrigin(0.5, 0.92).setScale(0.9 / FEIN);
    this.welt.add([this.wursti, this.wasser, this.duese]);
    this.blase = this.baueBlase(); this.baueAnzeige();
    this.input.on('pointerdown', p => this.druecken(p)); this.input.on('pointermove', p => this.merke(p));
    this.input.on('pointerup', () => { this.spritzt = false; }); this.input.on('gameout', () => { this.spritzt = false; });
    this.klaenge = Object.fromEntries(['brand_feuer', 'brand_wasser'].filter(n => this.cache.audio.exists(n)).map(n => [n, this.sound.add(n, { loop: true, volume: 0 })]));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { for (const k of Object.values(this.klaenge)) { k.stop(); k.destroy(); } });
    this.zeichne(0); this.zeigeStart();
  }
  teil(name, x, y) { const o = this.add.image(x, y, 'brand_teile', name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }
  erzeugeSchein() {
    if (this.textures.exists('glut')) return;
    const t = this.textures.createCanvas('glut', 128, 128), c = t.getContext(), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,150,40,0.75)'); g.addColorStop(0.5, 'rgba(255,90,20,0.25)'); g.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); t.refresh();
  }

  // ---------- Anzeige ----------
  baueAnzeige() {
    const leiste = (x, name, farbe) => { this.add.rectangle(x, 14, 300, 54, F.nacht, 0.82).setOrigin(0).setRounded(10); const t = fett(this, x + 14, 30, name, 28).setOrigin(0, 0.5), w = fett(this, x + 286, 30, '', 28).setOrigin(1, 0.5);
      this.add.rectangle(x + 14, 48, 272, 10, F.spur).setOrigin(0).setRounded(5); const b = this.add.rectangle(x + 14, 48, 272, 10, farbe).setOrigin(0); return { t, w, b }; };
    this.aGerettet = leiste(16, 'Gerettet', F.gut); this.aTank = leiste(964, 'Wassertank', F.blau);
    this.add.rectangle(640, 41, 250, 54, F.nacht, 0.82).setRounded(10);
    text(this, 540, 41, 'Feuerwehr in', 28, T.text2).setOrigin(0, 0.5); this.aZeit = zahl(this, 738, 41, '30', 36).setOrigin(1, 0.5);
  }
  baueBlase() {
    const c = this.add.container(0, 0).setVisible(false), g = this.add.graphics(), t = fett(this, 0, 0, '', 28, '#0b0f18').setOrigin(0.5);
    c.add([g, t]); this.welt.add(c); return { c, g, t, bis: 0 };
  }
  sage(inhalt, dauer = 2.2) {
    const { c, g, t } = this.blase; t.setText(inhalt); const b = t.width + 36, h = 44;
    g.clear().fillStyle(0xffffff, 1).lineStyle(4, 0x0b0f18, 1).fillRoundedRect(-b / 2, -h / 2, b, h, 18).strokeRoundedRect(-b / 2, -h / 2, b, h, 18);
    g.fillTriangle(-10, h / 2 - 3, 12, h / 2 - 3, 4, h / 2 + 14); g.beginPath(); g.moveTo(-10, h / 2); g.lineTo(4, h / 2 + 14); g.lineTo(12, h / 2); g.strokePath();
    c.setVisible(true).setScale(0.6); this.tweens.add({ targets: c, scale: 1, duration: 160, ease: 'Back.Out' }); this.blase.bis = this.uhr + dauer; this.blase.b = b;
  }

  // ---------- Start und Ende ----------
  zeigeStart() {
    const o = this.start = this.add.container(0, 0), w = 620, x = 330, y = 168;
    o.add([this.add.rectangle(640, 360, BREITE, HOEHE, F.nacht, 0.62), tafel(this, x, y, w, 372), zahl(this, x + 32, y + 42, 'Es brennt am Grillstand!', 36).setOrigin(0, 0.5)]);
    [['Maus gedrückt halten', 'Der Schlauch spritzt dorthin, wo du zielst.'], ['Tank im Blick behalten', 'Loslassen füllt nach. Ist er ganz leer, dauert es länger.'], ['Fettbrand am Grill: kein Wasser!', 'Grill anklicken, dann kommt der Deckel drauf.']].forEach(([a, b], i) => {
      const yy = y + 100 + i * 62;
      o.add([this.add.circle(x + 46, yy + 10, 15, i === 2 ? F.gelb : F.flaecheHoch), fett(this, x + 46, yy + 10, i === 2 ? '!' : String(i + 1), 28, i === 2 ? T.akzentText : T.text).setOrigin(0.5), fett(this, x + 78, yy, a, 28).setOrigin(0, 0.5), text(this, x + 78, yy + 24, b, 28, T.text2).setOrigin(0, 0.5)]);
    });
    o.add(hauptknopf(this, 640, y + 324, 260, 52, 'Wasser marsch!', () => this.los()));
  }
  los() {
    this.start.destroy(); this.laeuft = true; this.spritzt = false; ton(this, 'papier', 0.3);
    for (const k of Object.values(this.klaenge)) k.play();
    this.sage('Rettet die Wurst!');
  }
  ende() {
    this.laeuft = false; this.spritzt = false; const art = ergebnis(this.b), g = gerettet(this.b), folgen = this.daten.folgen?.[art] ?? '';
    for (const k of Object.values(this.klaenge)) this.tweens.add({ targets: k, volume: 0, duration: 500 });
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7);
    this.sage(art === 'held' ? 'Du bist mein Held!' : art === 'glimpflich' ? 'Knusprig, aber lebendig.' : 'Meine Familie!', 99); this.jubel = art === 'held'; this.wursti.setFrame(art === 'abgebrannt' ? 'wurst_pleite' : 'wurst_jubel');
    this.time.delayedCall(1300, () => {
      const x = 370, y = 190, w = 540, farbe = art === 'held' ? T.gut : art === 'glimpflich' ? T.gelb : T.schlecht;
      const o = this.add.container(0, 20).setAlpha(0), bericht = text(this, 640, y + 132, BERICHT[art], 28, T.text2, { align: 'center', wordWrap: { width: w - 70 }, lineSpacing: 5 }).setOrigin(0.5, 0);
      o.add([tafel(this, x, y, w, 330, 0.97).setInteractive(), zahl(this, 640, y + 40, TITEL[art], 36).setOrigin(0.5), zahl(this, 640, y + 92, `${Math.round(g * 100)} % gerettet`, 84, farbe).setOrigin(0.5), bericht, fett(this, 640, y + 222, folgen, 28, farbe).setOrigin(0.5)]);
      const zwei = !!this.daten.nochmal;
      if (zwei) o.add(knopf(this, this.daten.fertig ? 510 : 640, y + 286, 220, 48, 'Noch mal', () => this.scene.restart({ ...this.daten, seed: (this.daten.seed ?? 1) + 1 }), { farbe: K.flaeche }));
      if (this.daten.fertig) o.add(hauptknopf(this, zwei ? 770 : 640, y + 286, 220, 48, 'Weiter', () => this.daten.fertig(art, g)));
      this.tweens.add({ targets: o, alpha: 1, y: 0, duration: 220, ease: 'Cubic.Out' }); this.karte = o;
    });
  }

  // ---------- Steuerung ----------
  merke(p) { const w = this.cameras.main.getWorldPoint(p.x, p.y); this.zeiger = { x: w.x, y: Math.min(w.y, 610) }; }
  druecken(p) {
    this.merke(p); if (!this.laeuft) return;
    const g = this.b.punkte.find(x => x.fett);
    if (g.glut > 0 && Math.hypot(this.zeiger.x - g.x, this.zeiger.y - g.y) < 105) { deckelDrauf(this.b); return; }
    this.spritzt = true; if (!this.fliesst) this.ziel = { ...this.zeiger };
  }

  // ---------- Ablauf ----------
  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt;
    if (this.laeuft) {
      const k = 1 - Math.exp(-dt * 14); this.ziel.x += (this.zeiger.x - this.ziel.x) * k; this.ziel.y += (this.zeiger.y - this.ziel.y) * k;
      this.fliesst = schritt(this.b, dt, this.spritzt ? this.ziel : null);
      if (this.fliesst && this.uhr > (this.nassBis ?? 0) && Math.abs(this.ziel.x - this.lauf.x) < 50 && this.ziel.y > 500) { this.nassBis = this.uhr + 5; this.sage(['Ich brenne nicht!', 'Kalt! KALT!', 'Nicht auf die Hose!'][this.nassNr = ((this.nassNr ?? -1) + 1) % 3], 1.5); }
      for (const m of this.b.meldungen.splice(0)) this.melde(m);
      if (this.b.fertig) this.ende();
    } else this.fliesst = false;
    const wild = Math.min(1, this.b.punkte.reduce((s, p) => s + p.glut, 0) / 3), laut = istStumm() ? 0 : lautstaerke('effekte');
    if (this.laeuft) { this.klaenge.brand_feuer?.setVolume((0.12 + 0.5 * wild) * laut); this.klaenge.brand_wasser?.setVolume(this.fliesst ? 0.4 * laut : 0); }
    this.zeichne(dt);
  }
  melde({ art, id }) {
    const p = ORTE.find(o => o.id === id);
    if (art === 'aus') { ton(this, 'brand_zisch', 0.55); for (let i = 0; i < 7; i++) this.wolke(p.x + (Math.random() - 0.5) * 120, p.y, 0xdfe9f5, 1.1); }
    if (art === 'deckel') { ton(this, 'brand_deckel', 0.7); this.deckelZeit = this.uhr + 2.5; this.deckel.setVisible(true).setY(200); this.tweens.add({ targets: this.deckel, y: 340, duration: 180, ease: 'Bounce.Out' }); this.sage('Deckel drauf, sauber!'); }
    if (art === 'stich') { ton(this, 'brand_stich', 0.9); this.stich = this.uhr + 0.7; if (!ruhig()) this.cameras.main.shake(260, 0.006); this.sage('Kein Wasser ins Fett!'); }
    if (art === 'feuer' && id === 'grill') { ton(this, 'brand_stich', 0.35); this.sage('Fettbrand! Deckel drauf!', 2.6); }
    if (art === 'feuer' && id === 'wurst') this.sage('Nicht die Riesenwurst!');
  }
  wolke(x, y, farbe, leben) { if (this.wolken.length < 46) this.wolken.push({ x, y, farbe, leben, voll: leben, r: 12 + Math.random() * 14, vx: (Math.random() - 0.5) * 30, vy: -50 - Math.random() * 50 }); }

  // ---------- Zeichnen ----------
  zeichne(dt) {
    for (const p of this.b.punkte) {
      const t = TEILE[p.id], z = this.uhr * 9;
      if (!p.fett) { const v = Math.min(1, p.schaden * 1.7); this.bilder[p.id].setTint(mische(0xffffff, 0x3a312d, v)); }
      this.lichter[p.id].setAlpha(p.glut * (0.75 + 0.15 * Math.sin(z * 1.3 + p.x)));
      this.flammen[p.id].setVisible(p.glut > 0);
      if (p.glut > 0) {
        this.feuer(p.id, p.fett ? p.x : t.x + (t.b + 28) / 2 + (p.id === 'wurst' ? 44 : 0), t.fuss, t.b, p.glut, z + p.x);
        if (dt && Math.random() < dt * 7 * p.glut) this.wolke(p.x + (Math.random() - 0.5) * t.b * 0.6, t.fuss - 60 - 80 * p.glut, 0x565a62, 1.4);
      }
    }
    this.flammen.stich.setVisible(this.stich > this.uhr);
    if (this.stich > this.uhr) this.feuer('stich', 235, 440, 230, 1.9 * Math.min(1, (this.stich - this.uhr) * 3), this.uhr * 14);
    if (this.deckel.visible && this.uhr > this.deckelZeit) this.deckel.setVisible(false);
    for (const w of this.wolken) { w.leben -= dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += 16 * dt; const a = Math.max(0, w.leben / w.voll); w.a = a; }
    this.wolken = this.wolken.filter(w => w.leben > 0);
    this.rauch.forEach((o, i) => { const w = this.wolken[i]; o.setVisible(!!w); if (w) o.setPosition(w.x, w.y).setScale(w.r / 48 / FEIN * 1.5).setTint(w.farbe).setAlpha(Math.min(0.85, w.a * 1.6)).setRotation(w.vx * 0.02); });
    this.zeichneWasser(dt); this.zeichneWursti(dt);
    const g = gerettet(this.b), rest = Math.max(0, Math.ceil(BRAND.dauer - this.b.t));
    this.aGerettet.w.setText(Math.round(g * 100) + ' %'); this.aGerettet.b.setScale(Math.max(0.001, g), 1).setFillStyle(g >= BRAND.stufen.held ? F.gut : g >= BRAND.stufen.glimpflich ? F.gelb : F.schlecht);
    this.aTank.w.setText(this.b.leer ? 'füllt nach' : ''); this.aTank.b.setScale(Math.max(0.001, this.b.tank), 1).setFillStyle(this.b.leer ? F.schlecht : F.blau);
    this.aZeit.setText(rest + ' s');
  }
  // Gemalte Flammen: sechs Bilder im Wechsel, Größe nach Glut
  feuer(id, x, y, breite, glut, z) {
    const o = this.flammen[id], takt = ruhig() ? 0.15 : 1, weit = breite * (0.5 + 0.6 * Math.min(1, glut * 1.5)) / 230, hoch = (44 + 130 * glut) / 200;
    o.setFrame('feuer' + Math.floor(z * takt) % 6).setPosition(x, y + 12).setScale(weit / FEIN, hoch / FEIN * (1 + 0.05 * Math.sin(z * 1.7))).setFlipX(Math.floor(x) % 2 === 1);
  }
  zeichneWasser(dt) {
    const g = this.wasser.clear(), dx = this.ziel.x - DUESE.x, dy = this.ziel.y - DUESE.y, w = this.fliesst || !this.laeuft ? Math.atan2(dx, -dy) * 0.8 : Math.atan2(this.zeiger.x - DUESE.x, DUESE.y - this.zeiger.y) * 0.8;
    this.duese.setRotation(w).setX(DUESE.x + (this.fliesst ? Math.random() * 3 - 1.5 : 0));
    if (this.fliesst) {
      const a = { x: DUESE.x + Math.sin(w) * 148, y: DUESE.y - Math.cos(w) * 148 }, m = { x: a.x + Math.sin(w) * 130 + dx * 0.15, y: Math.min(a.y, this.ziel.y) - 40 }, pts = [];
      for (let i = 0; i <= 18; i++) { const t = i / 18, u = 1 - t, q = Math.sin(i * 1.1 - this.uhr * 26) * 2.5 * t; pts.push({ x: u * u * a.x + 2 * u * t * m.x + t * t * this.ziel.x + q, y: u * u * a.y + 2 * u * t * m.y + t * t * this.ziel.y + q, r: 7 + t * 9 }); }
      for (const [farbe, plus] of [[0x14110f, 3], [0x5c9fbd, 0], [0xcfe6ee, -6]]) { g.fillStyle(farbe, 1); for (let i = 0; i < 18; i++) for (let k = 0; k < 4; k++) { const p = pts[i], n = pts[i + 1], t = k / 4; g.fillCircle(p.x + (n.x - p.x) * t - (plus < 0 ? 2 : 0), p.y + (n.y - p.y) * t, Math.max(1.5, p.r + plus - (plus < 0 ? 2 : 0))); } }
      if (this.tropfen.length < 60) for (let i = 0; i < 2; i++) this.tropfen.push({ x: this.ziel.x, y: this.ziel.y, vx: (Math.random() - 0.5) * 420, vy: -60 - Math.random() * 240, l: 0.5, r: 3 + Math.random() * 5 });
    }
    for (const t of this.tropfen) { t.l -= dt; t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; g.fillStyle(0x0b0f18, 1).fillCircle(t.x, t.y, t.r + 2).fillStyle(0x9cc8da, 1).fillCircle(t.x, t.y, t.r); }
    this.tropfen = this.tropfen.filter(t => t.l > 0);
    if (this.laeuft && !this.fliesst) { g.lineStyle(3, 0xffffff, 0.75).strokeCircle(this.zeiger.x, this.zeiger.y, 16); }
  }
  zeichneWursti(dt) {
    const l = this.lauf, angst = Math.min(1, 0.3 + this.b.punkte.reduce((s, p) => s + p.glut, 0) / 2.5);
    if (this.laeuft && !ruhig()) { l.x += l.richtung * (90 + 190 * angst) * dt; if (l.x < 830) l.richtung = 1; if (l.x > 1200) l.richtung = -1; }
    const h = ruhig() ? 0 : Math.abs(Math.sin(this.uhr * (this.jubel ? 7 : this.laeuft ? 11 : 3))) * (this.jubel ? 46 : this.laeuft ? 16 : 5);
    this.wursti.setPosition(l.x, 706 - h).setFlipX(l.richtung > 0).setRotation(this.laeuft && !ruhig() ? Math.sin(this.uhr * 11) * 0.09 : 0);
    if (this.uhr > this.blase.bis) this.blase.c.setVisible(false);
    this.blase.c.setPosition(Math.min(l.x, 1264 - (this.blase.b ?? 0) / 2), 452 - h * 0.4);
  }
}
