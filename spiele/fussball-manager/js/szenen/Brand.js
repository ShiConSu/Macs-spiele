// Mini-Game „Brand am Grillstand“ im Lehrfilm-Stil: Schlauch halten, Tank im Blick behalten, beim Fettbrand den Deckel drauf.
// Regeln in kern/brand.js, Look in ui/lehrfilm.js. Start: scene.start('Brand', { ort, seed, folgen, fertig }) – ort 'dorf' (untere Ligen) oder 'arena' (obere), fertig(art, anteil) meldet das Ergebnis zurück.
import { BREITE, HOEHE } from '../daten.js';
import { hd, text, fett, zahl, ton } from '../ui.js';
import { istStumm, lautstaerke } from '../ui/klang.js';
import { FT, FF, TAKT, ruhig, ladeLehrfilm, filmtitel, papier, filmknopf, sprechblase, filmbalken, altfilm } from '../ui/lehrfilm.js';
import { BRAND, ORTE, neuerBrand, schritt, deckelDrauf, gerettet, ergebnis } from '../kern/brand.js';

export const BRAND_TOENE = ['brand_feuer', 'brand_wasser', 'brand_zisch', 'brand_deckel', 'brand_stich'];
export const brandOrt = stufe => (stufe >= 4 ? 'arena' : 'dorf');
const FEIN = 1.5; // die Bilder sind 1,5-mal so fein wie das Raster
const DUESE = { x: 640, y: 716 };
// Fuß der Flamme je Teil; die Lage der Teile steht im Bogen (brand_<ort>_teile.json)
const FUSS = { wurst: 160, markiseL: 292, markiseM: 292, markiseR: 292, thekeL: 530, thekeR: 530, kiste: 540, bank: 520, grill: 424 };
const TITEL = { held: 'Lektion bestanden!', glimpflich: 'Knapp bestanden', abgebrannt: 'Durchgefallen' };
const NOTE = { held: 'sehr gut', glimpflich: 'befriedigend', abgebrannt: 'ungenügend' };
const BERICHT = {
  held: 'Der Stand steht, die Riesenwurst glänzt. Heute grillt der Trainer.',
  glimpflich: 'Ein paar Teile sind schwarz, die Würste auch. Der Metzger nennt es „kräftig geröstet“.',
  abgebrannt: 'Die Feuerwehr findet nur noch Senf. Der Metzger weint leise.'
};
const mische = (a, b, t) => { const k = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (k(16) << 16) | (k(8) << 8) | k(0); };

export class Brand extends Phaser.Scene {
  constructor() { super('Brand'); }
  init(d) { this.daten = d ?? {}; }
  preload() {
    this.ort = this.daten.ort === 'arena' ? 'arena' : 'dorf'; this.bogen = `brand_${this.ort}_teile`; ladeLehrfilm(this);
    const pfad = `assets/bilder/krisen/brand_${this.ort}_`;
    this.load.image(`brand_${this.ort}_hintergrund`, pfad + 'hintergrund.webp'); this.load.atlas(this.bogen, pfad + 'teile.webp', pfad + 'teile.json');
    for (const n of BRAND_TOENE) if (!this.cache.audio.exists(n)) this.load.audio(n, [`assets/ton/${n}.ogg`, `assets/ton/${n}.mp3`]);
  }

  create() {
    hd(this);
    this.b = neuerBrand(this.daten.seed ?? 1); this.uhr = 0; this.laeuft = false; this.spritzt = false; this.jubel = false; this.karte = null; this.stich = 0; this.nassBis = 0; this.zeiger = { x: 640, y: 400 }; this.ziel = { x: 640, y: 400 };
    this.wolken = []; this.tropfen = []; this.deckelZeit = 0;
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `brand_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.bilder = {};
    for (const id of ['wurst', 'thekeL', 'thekeR', 'markiseL', 'markiseM', 'markiseR', 'kiste', 'bank', 'grill']) this.bilder[id] = this.teil(id, 0, 0);
    this.deckel = this.teil('deckel', 0, 0).setVisible(false);
    this.flammen = Object.fromEntries([...ORTE.map(o => o.id), 'stich'].map(id => [id, this.teil('feuer0', 0, 0).setOrigin(0.5, 0.94).setVisible(false)])); this.rauch = [...Array(46)].map(() => this.teil('wolke', 0, 0).setOrigin(0.5).setVisible(false)); this.wasser = this.add.graphics();
    this.held = this.teil('held_ansage', 1096, 706).setOrigin(0.51, 0.985).setScale(0.86 / FEIN); this.lauf = { x: 1096, richtung: -1 };
    this.duese = this.teil('duese', DUESE.x, DUESE.y).setOrigin(0.5, 0.84);
    this.spritzer = [...Array(40)].map(() => this.teil('tropfen', 0, 0).setOrigin(0.5).setVisible(false));
    this.blase = sprechblase(this); this.welt.add([this.held, this.wasser, ...this.spritzer, this.duese, this.blase.c]); this.baueAnzeige();
    this.film = altfilm(this, this.welt);
    this.input.on('pointerdown', p => this.druecken(p)); this.input.on('pointermove', p => this.merke(p));
    this.input.on('pointerup', () => { this.spritzt = false; }); this.input.on('gameout', () => { this.spritzt = false; });
    this.klaenge = Object.fromEntries(['brand_feuer', 'brand_wasser'].filter(n => this.cache.audio.exists(n)).map(n => [n, this.sound.add(n, { loop: true, volume: 0 })]));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { for (const k of Object.values(this.klaenge)) { k.stop(); k.destroy(); } });
    this.zeichne(0); this.zeigeStart();
  }
  teil(name, x, y) { const o = this.add.image(x, y, this.bogen, name).setOrigin(0).setScale(1 / FEIN); this.welt.add(o); return o; }

  // ---------- Anzeige ----------
  baueAnzeige() {
    this.aGerettet = filmbalken(this, 24, 20, 290, 'Gerettet'); this.aTank = filmbalken(this, 966, 20, 290, 'Wassertank');
    papier(this, 640, 45, 230, 50, { schief: 2 }); text(this, 540, 45, 'Feuerwehr in', 28, FT.tinte).setOrigin(0, 0.5); this.aZeit = zahl(this, 740, 45, '30', 36, FT.rot).setOrigin(1, 0.5);
  }
  sage(inhalt, dauer = 2.2) { this.blase.zeige(inhalt, this.uhr + dauer); }

  // ---------- Start und Ende ----------
  zeigeStart() {
    const o = this.start = this.add.container(0, 0), x = 270, y = 150, arena = this.ort === 'arena';
    o.add([papier(this, 580, y + 192, 640, 400, { schief: 8 }), filmtitel(this, 580, y + 38, arena ? 'Lektion 7 B' : 'Lektion 7', 22, FT.rot).setOrigin(0.5), filmtitel(this, 580, y + 82, arena ? 'Es brennt in Luxus!' : 'Es brennt!', 42).setOrigin(0.5)]);
    [['Maus gedrückt halten', 'Der Schlauch spritzt dorthin, wo du zielst.'], ['Tank im Blick behalten', 'Loslassen füllt nach. Ist er ganz leer, dauert es länger.'], ['Fettbrand am Grill: kein Wasser!', 'Grill anklicken, dann kommt der Deckel drauf.']].forEach(([a, b], i) => {
      const yy = y + 136 + i * 56;
      o.add([this.add.circle(x + 50, yy + 11, 17, i === 2 ? FF.senf : FF.petrol).setStrokeStyle(3, FF.tinte), filmtitel(this, x + 50, yy + 11, i === 2 ? '!' : String(i + 1), 18, i === 2 ? FT.tinte : FT.creme).setOrigin(0.5), fett(this, x + 84, yy, a, 28, FT.tinte).setOrigin(0, 0.5), text(this, x + 84, yy + 23, b, 28, FT.leise).setOrigin(0, 0.5)]);
    });
    o.add(filmknopf(this, 580, y + 342, 260, 52, 'Wasser marsch!', () => this.los()));
    if (this.daten.ortwahl) o.add(filmknopf(this, 1096, 640 - 510, 250, 42, arena ? 'Zum Dorfplatz' : 'Zur Arena', () => this.scene.restart({ ...this.daten, ort: arena ? 'dorf' : 'arena' }), { haupt: false }));
    this.sage('Heiter bleiben!', 99);
  }
  los() {
    this.start.destroy(); this.laeuft = true; this.spritzt = false; ton(this, 'papier', 0.3);
    for (const k of Object.values(this.klaenge)) k.play();
    this.sage('Kein Grund zur Sorge!');
  }
  ende() {
    this.laeuft = false; this.spritzt = false; const art = ergebnis(this.b), g = gerettet(this.b), folgen = this.daten.folgen?.[art] ?? '';
    for (const k of Object.values(this.klaenge)) this.tweens.add({ targets: k, volume: 0, duration: 500 });
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7);
    this.sage(art === 'held' ? 'Vorbildlich gelöscht!' : art === 'glimpflich' ? 'Alles nach Plan. Fast.' : 'Das war so nicht gedacht.', 99); this.jubel = art === 'held'; this.tweens.add({ targets: this.lauf, x: 1096, duration: 700, ease: 'Sine.InOut' }); this.held.setFrame(art === 'abgebrannt' ? 'held_pleite' : art === 'held' ? 'held_jubel' : 'held_ansage');
    this.time.delayedCall(1300, () => {
      const y = 170, farbe = art === 'held' ? FT.petrol : art === 'glimpflich' ? FT.leise : FT.rot, zwei = !!this.daten.nochmal;
      const o = this.add.container(0, 20).setAlpha(0);
      o.add([papier(this, 580, y + 180, 580, 370, { schief: 8 }), filmtitel(this, 580, y + 42, TITEL[art], 34).setOrigin(0.5), zahl(this, 580, y + 102, `${Math.round(g * 100)} % gerettet`, 84, farbe).setOrigin(0.5), filmtitel(this, 580, y + 154, `Note: ${NOTE[art]}`, 22, FT.rot).setOrigin(0.5),
        text(this, 580, y + 184, BERICHT[art], 28, FT.leise, { align: 'center', wordWrap: { width: 530 }, lineSpacing: 4 }).setOrigin(0.5, 0), fett(this, 580, y + 262, folgen, 28, farbe).setOrigin(0.5)]);
      if (zwei) o.add(filmknopf(this, this.daten.fertig ? 450 : 580, y + 316, 220, 48, 'Noch mal', () => this.scene.restart({ ...this.daten, seed: (this.daten.seed ?? 1) + 1 }), { haupt: !this.daten.fertig }));
      if (this.daten.fertig) o.add(filmknopf(this, zwei ? 710 : 580, y + 316, 220, 48, 'Weiter', () => this.daten.fertig(art, g)));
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
    if (art === 'feuer' && id === 'wurst') this.sage('Oh. Mein großer Bruder.');
  }
  wolke(x, y, farbe, leben) { if (this.wolken.length < 46) this.wolken.push({ x, y, farbe, leben, voll: leben, r: 12 + Math.random() * 14, vx: (Math.random() - 0.5) * 30, vy: -50 - Math.random() * 50 }); }

  // ---------- Zeichnen ----------
  zeichne(dt) {
    const bild = Math.floor(this.uhr * TAKT); this.film(this.uhr);
    for (const p of this.b.punkte) {
      if (!p.fett) this.bilder[p.id].setTint(mische(0xffffff, 0x4a3d36, Math.min(1, p.schaden * 1.7)));
      this.flammen[p.id].setVisible(p.glut > 0);
      if (p.glut > 0) {
        const nass = this.fliesst && !p.fett && Math.hypot(p.x - this.ziel.x, p.y - this.ziel.y) < BRAND.strahl;
        this.feuer(p.id, p.x, FUSS[p.id], p.glut, bild + p.x, nass);
        if (dt && Math.random() < dt * 5 * p.glut) this.wolke(p.x + (Math.random() - 0.5) * 80, FUSS[p.id] - 70 - 90 * p.glut, 0x9b978a, 1.4);
      }
    }
    this.flammen.stich.setVisible(this.stich > this.uhr);
    if (this.stich > this.uhr) this.feuer('stich', 237, 430, 2.1 * Math.min(1, (this.stich - this.uhr) * 3), bild, false);
    if (this.deckel.visible && this.uhr > this.deckelZeit) this.deckel.setVisible(false);
    for (const w of this.wolken) { w.leben -= dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += 16 * dt; w.a = Math.max(0, w.leben / w.voll); }
    this.wolken = this.wolken.filter(w => w.leben > 0);
    this.rauch.forEach((o, i) => { const w = this.wolken[i]; o.setVisible(!!w); if (w) o.setPosition(w.x, w.y).setScale(w.r / 48 / FEIN * 1.3).setTint(w.farbe).setAlpha(Math.min(1, w.a * 2.4)).setRotation(Math.round(w.vx * 0.2) * 0.1); });
    this.zeichneWasser(dt); this.zeichneHeld(dt, bild);
    const g = gerettet(this.b), rest = Math.max(0, Math.ceil(BRAND.dauer - this.b.t));
    this.aGerettet.setze(g, g >= BRAND.stufen.held ? FF.petrol : g >= BRAND.stufen.glimpflich ? FF.senf : FF.rot, Math.round(g * 100) + ' %');
    this.aTank.setze(this.b.tank, this.b.leer ? FF.rot : FF.petrol, this.b.leer ? 'füllt nach' : ''); if (this.aZeit.text !== rest + ' s') this.aZeit.setText(rest + ' s');
  }
  // Flammen mit Gesicht: vier gezeichnete Bilder im Wechsel, unter Wasser schauen sie erschrocken
  feuer(id, x, y, glut, bild, nass) {
    const s = 0.42 + 0.62 * glut; this.flammen[id].setFrame((nass ? 'nass' : 'feuer') + (ruhig() ? 0 : Math.floor(bild) % 4)).setPosition(x + (nass ? (Math.floor(bild) % 2) * 6 - 3 : 0), y).setScale(s / FEIN, s / FEIN * (nass ? 0.86 : 1));
  }
  zeichneWasser(dt) {
    const g = this.wasser.clear(), dx = this.ziel.x - DUESE.x, dy = this.ziel.y - DUESE.y, w = this.fliesst || !this.laeuft ? Math.atan2(dx, -dy) * 0.8 : Math.atan2(this.zeiger.x - DUESE.x, DUESE.y - this.zeiger.y) * 0.8;
    this.duese.setRotation(w).setX(DUESE.x + (this.fliesst ? Math.random() * 3 - 1.5 : 0));
    if (this.fliesst) {
      const a = { x: DUESE.x + Math.sin(w) * 126, y: DUESE.y - Math.cos(w) * 126 }, m = { x: a.x + Math.sin(w) * 130 + dx * 0.15, y: Math.min(a.y, this.ziel.y) - 40 }, pts = [];
      for (let i = 0; i <= 160; i++) { const t = i / 160, u = 1 - t, q = Math.sin(i * 0.126 - this.uhr * 26) * 2.5 * t; pts.push({ x: u * u * a.x + 2 * u * t * m.x + t * t * this.ziel.x + q, y: u * u * a.y + 2 * u * t * m.y + t * t * this.ziel.y + q, r: 7 + t * 8 }); }
      for (const [farbe, plus] of [[FF.tinte, 4], [FF.wasser, 0]]) { g.fillStyle(farbe, 1); for (const p of pts) g.fillCircle(p.x, p.y, p.r + plus); }
      g.fillStyle(FF.creme, 1); pts.forEach((p, i) => { if ((i - Math.floor(this.uhr * 130) % 27 + 27) % 27 < 15) g.fillCircle(p.x, p.y, 2.6); });
      if (this.tropfen.length < 40) for (let i = 0; i < 2; i++) this.tropfen.push({ x: this.ziel.x, y: this.ziel.y, vx: (Math.random() - 0.5) * 420, vy: -60 - Math.random() * 240, l: 0.5, r: 0.5 + Math.random() * 0.6 });
    }
    for (const t of this.tropfen) { t.l -= dt; t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; }
    this.tropfen = this.tropfen.filter(t => t.l > 0);
    this.spritzer.forEach((o, i) => { const t = this.tropfen[i]; o.setVisible(!!t); if (t) o.setPosition(t.x, t.y).setScale(t.r / FEIN).setRotation(Math.atan2(-t.vx, t.vy) + Math.PI); });
    if (this.laeuft && !this.fliesst) { g.lineStyle(7, FF.tinte, 1).strokeCircle(this.zeiger.x, this.zeiger.y, 17).lineStyle(3, FF.creme, 1).strokeCircle(this.zeiger.x, this.zeiger.y, 17); }
  }
  // Der Ansager lächelt, egal was passiert. Nur seine Beine wissen es besser.
  zeichneHeld(dt, bild) {
    const l = this.lauf, angst = Math.min(1, 0.3 + this.b.punkte.reduce((s, p) => s + p.glut, 0) / 2.5), still = ruhig(); let h = 0;
    if (this.laeuft) {
      if (!still) { l.x += l.richtung * (90 + 190 * angst) * dt; if (l.x < 830) l.richtung = 1; if (l.x > 1170) l.richtung = -1; }
      this.held.setFrame(still ? 'held_ansage' : 'held_lauf' + bild % 2).setFlipX(!still && l.richtung > 0); h = still ? 0 : (bild % 2) * 9;
    } else { if (this.jubel && !still) h = Math.abs(Math.sin(this.uhr * 7)) * 46; this.held.setFlipX(false); }
    this.held.setPosition(l.x, 700 - h); if (this.uhr > this.blase.bis) this.blase.c.setVisible(false);
    this.blase.c.setPosition(Math.min(l.x, 1246 - this.blase.b / 2), 396 - h * 0.4);
  }
}
