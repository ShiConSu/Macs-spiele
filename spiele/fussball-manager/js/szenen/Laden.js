import { TRAINER_BILDER, TRAINERLAUNEN } from '../daten/trainer.js';
import { trainerTextur, buestenTextur } from '../ui/trainerbild.js';
import { LEUTE_BILDER } from './leute.js';
import { EREIGNISSE } from '../daten/medien.js';
import { AUSGAENGE } from '../kern/medien.js';
import { BREITE, HOEHE } from '../daten.js';
import { STADION_BILDER } from '../daten/stadionbild.js';
import { ORT_BILDER } from '../daten/stadionort.js';
import { bildName } from '../ui/dorfplatz.js';
import { ARENA_BILDER } from '../daten/arenaort.js';
import { arenaBild } from '../ui/arenaort.js';
import { ortBild } from '../ui/stadionort.js';
import { KRISENORTE } from '../ui/lehrfilm.js';
import { LADETEILE, BLITZE, BALL, FLUTLICHTER, TRIBUENEN } from '../daten/ladebild.js';
import { TONLISTE, istStumm } from '../ui/klang.js';
import { KOEPFE } from '../daten/nachwuchs.js';
import { ZEITUNGSBILDER } from '../daten/zeitungsbild.js';
import { FEST_BILDER } from '../ui/fest.js';
import { SYMBOLBOEGEN } from '../ui/bogen.js';
import { talentName } from '../ui/talentkopf.js';
import { erzeugeHintergrund, hintergrund, hd, schriftzug, F } from '../ui.js';

const MINDESTENS = 3500; // so lange ist das Bild mindestens zu sehen (ms), Antippen kürzt ab
const GROESSE = 0.86; // Szene etwas kleiner und unten verankert, damit oben Platz für den Schriftzug ist
const ruhig = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Ladebildschirm: erst kommt nur das Ladebild (klein), dann läuft es, während der Rest lädt.
export class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  preload() {
    hd(this);
    erzeugeHintergrund(this); hintergrund(this);
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, f => console.error('Datei fehlt: ' + f.src));
    this.load.image('ladebild', 'assets/bilder/laden/hintergrund.webp');
    this.load.image('schriftzug', 'assets/bilder/schriftzug.webp');
    this.load.atlas('ladeteile', 'assets/bilder/laden/teile.webp', 'assets/bilder/laden/teile.json');
  }

  create() {
    this.zeit = 0; this.beginn = performance.now(); this.anteil = 0; this.fertig = false; this.eilig = false; this.geht = false;
    if (this.textures.exists('ladebild') && this.textures.exists('ladeteile')) this.baueBild();
    else this.eilig = true; // ohne Bild gibt es nichts zu zeigen
    this.baueBalken();
    this.input.once('pointerdown', () => { this.eilig = true; });
    this.ladeRest();
  }

  baueBild() {
    const mx = BREITE / 2, my = HOEHE / 2;
    this.add.rectangle(mx, my, BREITE, HOEHE, F.grund); // die Bildränder laufen weich in diese Farbe aus
    this.bild = this.add.container(mx, HOEHE - my * GROESSE).setScale(GROESSE);
    this.bild.add(this.add.image(0, 0, 'ladebild').setDisplaySize(BREITE, HOEHE));
    this.erzeugeSchein();
    const leuchten = (x, y, groesse) => {
      const l = this.add.image(x - mx, y - my, 'schein').setDisplaySize(groesse, groesse).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      this.bild.add(l); return l;
    };
    this.lichter = FLUTLICHTER.map(([x, y]) => leuchten(x, y, 300));
    this.fotoblitz = leuchten(0, 0, 16); this.fotoZeit = 900;
    const mass = BREITE / this.textures.get('ladebild').getSourceImage().width; // Teile sind so fein wie das Bild
    const teil = (name, x, y) => { const t = this.add.image(x - mx, y - my, 'ladeteile', name).setScale(mass); this.bild.add(t); return t; };
    this.blitze = teil('blitze', ...BLITZE);
    this.teile = LADETEILE.map(([name, x, y, tiefe, weg, drehung], i) => {
      const weit = Math.hypot(x - BALL[0], y - BALL[1]);
      return { o: teil(name, x, y), x: x - mx, y: y - my, rx: (x - BALL[0]) / weit, ry: (y - BALL[1]) / weit, tiefe, weg, drehung, phase: i * 2.4 };
    });
    this.bewege(0);
    this.cameras.main.fadeIn(350, 10, 18, 32);
  }

  // Weicher runder Lichtfleck für Flutlicht und Fotoblitze
  erzeugeSchein() {
    if (this.textures.exists('schein')) return;
    const t = this.textures.createCanvas('schein', 128, 128), c = t.getContext(), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(235,244,255,1)'); g.addColorStop(0.25, 'rgba(215,232,255,0.45)'); g.addColorStop(1, 'rgba(200,225,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); t.refresh();
  }

  baueBalken() {
    const m = BREITE / 2, y = 684;
    this.balkenBreite = BREITE * 0.4;
    const titel = schriftzug(this, m, 108, 600);
    if (titel && this.bild && !ruhig()) { // springt einmal kurz auf, danach steht er still
      const ziel = titel.scale; titel.setScale(ziel * 0.8);
      this.tweens.add({ targets: titel, scale: ziel, duration: 520, delay: 120, ease: 'Back.easeOut' });
    }
    this.add.rectangle(m, y, this.balkenBreite + 8, 16, F.nacht, 0.75).setRounded(8);
    this.balken = this.add.rectangle(m - this.balkenBreite / 2, y, 8, 8, F.akzent).setOrigin(0, 0.5).setRounded(4);
  }

  ladeRest() {
    this.load.on(Phaser.Loader.Events.PROGRESS, p => { this.anteil = p; });
    this.load.once(Phaser.Loader.Events.COMPLETE, () => { this.anteil = 1; this.fertig = true; });
    this.load.image('spielfeld', 'assets/bilder/spielfeld.jpg');
    this.load.image('ball', 'assets/bilder/ball.png');
    for (const st of ['kreis', 'profi', 'bundes']) for (const g of ['gut', 'mittel', 'schlecht']) {
      this.load.image(`kabine_${st}_${g}`, `assets/bilder/kabine/${st}_${g}.jpg`);
    }
    for (const n of LEUTE_BILDER) this.load.image('vorstand_' + n, `assets/bilder/vorstand/${n}.webp`);
    for (let i = 0; i < KOEPFE; i++) this.load.image(talentName(i), `assets/bilder/talente/talent_${i}.webp`);
    for (const id of TRAINER_BILDER) { this.load.image(trainerTextur(id), `assets/bilder/trainer/${id}.webp`); for (const l of ['', ...TRAINERLAUNEN]) this.load.image(buestenTextur(id, l), `assets/bilder/trainer/${id}_frei${l && '_' + l}.webp`); }
    for (const n of ZEITUNGSBILDER) this.load.image('zeitung_' + n, `assets/bilder/zeitung/${n}.webp`);
    for (const [n, datei] of Object.entries(SYMBOLBOEGEN)) this.load.image(n, `assets/bilder/symbole/${datei}.webp`);
    for (const n of FEST_BILDER) this.load.image('feier_' + n, `assets/bilder/feiern/${n}.webp`);
    for (const n of ['papier', 'falten']) this.load.image('zeitung_' + n, `assets/bilder/zeitung/${n}.webp`);
    this.load.atlas('zeitungsteile', 'assets/bilder/zeitung/teile.webp', 'assets/bilder/zeitung/teile.json');
    for (const n of ARENA_BILDER) this.load.image(arenaBild(n), `assets/bilder/arena2/${n}.webp`);
    for (const n of ORT_BILDER) this.load.image(ortBild(n), `assets/bilder/stadion2/${n}.webp`);
    for (const n of STADION_BILDER) this.load.image(bildName(n), `assets/bilder/stadion/${n}.webp`);
    for (const k of EREIGNISSE.filter(e => e.wahl.some(w => w.spiel))) for (const ort of KRISENORTE) for (const n of ['plakat_' + k.id, ...AUSGAENGE.map(a => `ergebnis_${k.id}_${a}`)]) this.load.image(`${n}_${ort}`, `assets/bilder/krisen/${n}_${ort}.webp`); // Plakat und Ergebnisbilder der Briefe
    for (const t of TONLISTE) {
      this.load.audio(t, [`assets/ton/${t}.ogg`, `assets/ton/${t}.mp3`]);
    }
    this.load.start();
  }

  // Zeitlupe: Papier schwebt vom Einschlag weg, die Kamera fährt langsam heran, nahe Teile etwas stärker.
  bewege(ms) {
    const s = ms / 1000, fahrt = 0.5 - 0.5 * Math.cos(Math.min(s, 12) / 12 * Math.PI);
    const stoss = 1 - Math.pow(1 - Math.min(1, s / 1.6), 3); // Druckwelle am Anfang, läuft weich aus
    this.bild.setScale(GROESSE * (1 + 0.035 * fahrt));
    for (const t of this.teile) {
      const a = s * 1.15 + t.phase, raus = (stoss - 1) * 9 * t.tiefe + fahrt * 7 * t.tiefe;
      t.o.setPosition(t.x + t.rx * raus + Math.sin(a * 0.8) * t.weg * 0.5, t.y + t.ry * raus + Math.sin(a) * t.weg);
      t.o.setAngle(Math.sin(a * 0.9 + 1) * t.drehung);
    }
    this.lichter.forEach((l, i) => l.setAlpha(0.2 + 0.07 * Math.sin(s * 1.7 + i * 2) + 0.03 * Math.sin(s * 7.3 + i)));
    const takt = ms % 2400, klingelt = takt < 420 || (takt > 620 && takt < 1040); // ring-ring, Pause
    this.blitze.setAlpha(klingelt ? 1 : 0).setAngle(klingelt ? Math.sin(ms / 28) * 1.5 : 0);
    const f = ms - this.fotoZeit;
    if (f > 180) {
      const [x, y, b, h] = Phaser.Utils.Array.GetRandom(TRIBUENEN);
      this.fotoblitz.setPosition(x + Math.random() * b - BREITE / 2, y + Math.random() * h - HOEHE / 2);
      this.fotoZeit = ms + 250 + Math.random() * 900;
    }
    this.fotoblitz.setAlpha(f > 0 && f < 180 ? Math.sin(f / 180 * Math.PI) * 0.85 : 0);
  }

  update(_, delta) {
    if (!this.balken) return;
    this.zeit += Math.min(delta, 100); // Bewegung ohne Sprünge; der Balken zählt echte Zeit, damit langsame Geräte nicht länger warten
    if (this.bild && !ruhig()) this.bewege(this.zeit);
    const p = this.eilig ? this.anteil : Math.min(this.anteil, (performance.now() - this.beginn) / MINDESTENS);
    this.balken.width = Math.max(8, this.balkenBreite * p); this.balken.setRounded(4);
    if (this.fertig && p >= 1 && !this.geht) { this.geht = true; this.weiter(); }
  }

  weiter() {
    if (!this.textures.exists('ball')) { // Platzhalter, falls das Bild fehlt
      const g = this.add.graphics().fillStyle(0xffffff).fillCircle(32, 32, 30);
      g.generateTexture('ball', 64, 64); g.destroy();
    }
    this.sound.mute = istStumm();
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      // Bilder erst freigeben, wenn die Szene wirklich beendet ist und nichts mehr gezeichnet wird
      const texturen = this.textures;
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.once(Phaser.Core.Events.POST_STEP, () => {
        for (const t of ['ladebild', 'ladeteile']) if (texturen.exists(t)) texturen.remove(t);
      }));
      this.scene.start('Titel');
    });
    this.cameras.main.fadeOut(250, 10, 18, 32);
  }
}
