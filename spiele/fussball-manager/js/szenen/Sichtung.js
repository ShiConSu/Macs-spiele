// Mini-Game „Sichtungstag“: Mehrere Kinder jonglieren gleichzeitig, eines ist ein echtes Talent. Bei ihm steigt der Ball immer gleich hoch.
// Regeln in kern/sichten.js, Kinder in ui/jongleur.js, Look in ui/lehrfilm.js. Start aus szenen/sichtungstag.js. Bedienung: anklicken oder Zifferntasten.
import { BREITE, HOEHE } from '../daten.js';
import { ton } from '../ui.js';
import { FT, FF, TAKT, ruhig, ladeKulisse, filmtitel, papier, sprechblase, altfilm, startkarte, abspann, filmfenster, filmanzeige, trefferwort } from '../ui/lehrfilm.js';
import { jongleur, BALL } from '../ui/jongleur.js';
import { SICHTEN, neueSichtung, schritt, waehle, wert, ballhoehe, anteil, ergebnis, bilanz } from '../kern/sichten.js';

const FUSS = 684, LEIBCHEN = [FF.senf, FF.mint, 0xe88f6c, FF.wasser, 0xe9c46a, 0xc9b6dd], TAFEL = { x: 640, y: 74 };
const TITEL = { held: 'Falkenauge!', glimpflich: 'Ganz gut beobachtet', abgebrannt: 'Da war die Sonne schuld' };
// Die Eltern am Rand loben jeden, auch das Talent: Daraus lässt sich nichts ablesen
const RUFE = ['Der wird Weltstar!', 'Das hat er von mir!', 'Unterschreiben! Sofort!', 'Schau mal, Oma!', 'Mein Junge! Mein Junge!', 'Zehn Millionen, mindestens!', 'Der kann das schon im Schlaf!', 'Hol schon mal den Vertrag!'];

export class Sichtung extends Phaser.Scene {
  constructor() { super('Sichtung'); }
  init(d) { this.daten = d ?? {}; }
  preload() { ladeKulisse(this, 'sichtung', ['schwalbe_plumps']); if (!this.textures.exists('ball')) this.load.image('ball', 'assets/bilder/ball.png'); }

  create() {
    if (this.ladefehler) { this.daten.zurueck(); return; } // Bilder fehlen (kein Netz): zurück, nichts ist bezahlt
    filmfenster(this);
    this.p = neueSichtung(this.daten.seed ?? 1, this.daten.frei ?? [...Array(32).keys()], this.daten.alle); this.uhr = 0; this.laeuft = false; this.karte = null; this.serie = 0; this.unter = -1; this.ruf = 2.5; this.rufNr = (this.daten.seed ?? 1) % RUFE.length; this.kinder = []; this.tafel = null;
    this.welt = this.add.container(0, 0);
    this.welt.add(this.add.image(-6, -4, `sichtung_${this.ort}_hintergrund`).setOrigin(0).setDisplaySize(BREITE + 12, HOEHE + 8));
    this.reihe = this.add.container(0, 0); this.vorn = this.add.container(0, 0); this.welt.add([this.reihe, this.vorn]);
    this.blase = sprechblase(this); this.welt.add(this.blase.c);
    this.anzeige = filmanzeige(this, 'Runde', 'Zeit', 'Punkte');
    this.film = altfilm(this, this.welt, 0.55);
    this.input.on('pointermove', p => { this.unter = this.laeuft ? this.wer(p) : -1; this.input.setDefaultCursor(this.unter >= 0 ? 'pointer' : 'default'); });
    this.input.on('pointerdown', p => { if (this.laeuft) this.nimm(this.wer(p)); });
    this.input.keyboard?.on('keydown', e => { const n = Number(e.key); if (this.laeuft && !e.repeat && n >= 1 && n <= 6) this.nimm(n - 1); });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.setDefaultCursor('default'));
    // Vormachen auf der Startseite: So sieht ein Talent aus
    this.muster = { k: jongleur(this, this.reihe, 1100, FUSS, this.p.gruppen[0].find(k => !k.talent).kopf, 7, FF.mint), u: 0 };
    this.linie = this.add.graphics(); this.vorn.add(this.linie);
    for (let i = 0; i < 9; i++) this.linie.lineStyle(9, FF.tinte, 1).lineBetween(1098 + i * 19, FUSS + BALL.y - 144, 1108 + i * 19, FUSS + BALL.y - 144).lineStyle(5, FF.mint, 1).lineBetween(1098 + i * 19, FUSS + BALL.y - 144, 1108 + i * 19, FUSS + BALL.y - 144);
    this.start = startkarte(this, { titel: 'Sichtungstag!', knopf: 'Augen auf!', zurueck: 'Zurück zur Jugend', los: () => this.los(), regeln: [
      ['Auf den Ball schauen, nicht aufs Kind', 'Beim echten Talent steigt er immer gleich hoch.'], ['Das Talent anklicken', 'Je schneller, desto mehr Punkte. Auch mit Taste 1 bis 6.'], ['Nicht auf die Eltern hören!', 'Die loben jeden. Ein Fehlgriff halbiert die Punkte.']] });
    this.blase.zeige('Gleich hoch!', 99); this.zeichne();
  }
  platz(i) { const n = this.p.kinder.length, w = Math.min(236, 1210 / n); return 624 + (i - (n - 1) / 2) * w; }
  wer(z) { const w = this.cameras.main.getWorldPoint(z.x, z.y), n = this.p.kinder.length; if (w.y < 330 || w.y > 712 || this.p.phase !== 'zeigen') return -1; for (let i = 0; i < n; i++) if (Math.abs(w.x - this.platz(i) - 14) < Math.min(236, 1210 / n) / 2 && !this.p.kinder[i].raus) return i; return -1; }
  los() { this.start.destroy(); this.start = null; this.muster.k.c.destroy(); this.muster = null; this.linie.destroy(); this.blase.bis = 0; this.laeuft = true; ton(this, 'anpfiff', 0.35); this.stelleAuf(); }
  stelleAuf() {
    this.reihe.removeAll(true); this.kinder = this.p.kinder.map((k, i) => jongleur(this, this.reihe, this.platz(i), FUSS - (i % 2) * 12, k.kopf, i + 1, LEIBCHEN[i])); this.unter = -1; this.ruf = this.uhr + 1.8;
    if (!ruhig()) this.kinder.forEach((k, i) => { k.c.y += 60; k.c.setAlpha(0); this.tweens.add({ targets: k.c, y: k.c.y - 60, alpha: 1, duration: 200, delay: i * 40, ease: 'Back.Out' }); });
    this.zeigeTafel('Wer hält ihn gleich hoch?', FF.papier);
  }
  zeigeTafel(satz, farbe) {
    this.tafel?.destroy(); const t = filmtitel(this, 0, -2, satz, 42).setOrigin(0.5), c = this.tafel = this.add.container(TAFEL.x, TAFEL.y, [papier(this, 0, 0, t.width + 70, 84, { schief: 5, farbe }), t]); this.vorn.add(c);
    if (!ruhig()) { c.setScale(0.85); this.tweens.add({ targets: c, scale: 1, duration: 140, ease: 'Back.Out' }); }
  }
  nimm(i) { if (i >= 0 && waehle(this.p, i)) this.input.setDefaultCursor('default'); }

  update(_, delta) {
    if (this.ladefehler) return;
    const dt = Math.min(delta, 50) / 1000; this.uhr += dt;
    if (this.laeuft) {
      schritt(this.p, dt); for (const m of this.p.meldungen.splice(0)) this.melde(m);
      if (this.p.phase === 'zeigen' && this.uhr > this.ruf) { const n = this.p.kinder.length, i = (this.rufNr * 5 + this.p.nr) % n; this.rufer = i; if (!this.p.kinder[i].raus) this.blase.zeige(RUFE[this.rufNr % RUFE.length], this.uhr + 1.7); this.rufNr++; this.ruf = this.uhr + 3.1; }
      if (this.p.fertig) this.ende();
    } else if (this.muster) { this.muster.u += dt / 0.876; if (this.muster.u >= 1) this.muster.u -= 1; }
    this.zeichne();
  }
  melde({ art, kind, punkte, letzter }) {
    const x = kind === undefined ? 0 : this.platz(kind);
    if (art === 'kontakt' && kind === this.unter && this.p.phase === 'zeigen') ton(this, 'schuss', 0.22, { rate: 1.5 }); // wer ein Kind anschaut, hört dessen Ball
    if (art === 'faellt' && this.p.phase === 'zeigen') ton(this, 'schwalbe_plumps', 0.12);
    if (art === 'talent') {
      this.serie = punkte === 10 ? this.serie + 1 : 0; trefferwort(this, this.vorn, Math.max(250, Math.min(1010, x)), 296, punkte === 10 && this.serie > 1 ? `${this.serie}× sofort erkannt!` : punkte === 10 ? 'Sofort erkannt!' : `Talent! +${punkte}`, punkte >= 9 ? FF.mint : FF.senf, punkte >= 9);
      ton(this, 'erfolg', 0.5, { rate: Math.min(1.5, 1 + Math.max(0, this.serie - 1) * 0.07) }); ton(this, 'applaus_klein', 0.35); this.aufloesen('Immer gleich hoch: ein Talent!', FF.mint);
    }
    if (art === 'daneben') {
      this.serie = 0; trefferwort(this, this.vorn, Math.max(150, x), 296, 'Daneben!', FF.rot); ton(this, 'fehler', 0.4); this.kinder[kind].striche(this.p.kinder[kind].gipfel, FF.rot);
      if (letzter) this.aufloesen('Schade, der hier war es!', FF.rot); else this.zeigeTafel('Noch ein Versuch, halbe Punkte!', FF.senf);
    }
    if (art === 'zeit') { this.serie = 0; ton(this, 'fehler', 0.35); this.aufloesen('Zu spät, der hier war es!', FF.rot); }
    if (art === 'neu') this.stelleAuf();
  }
  // Nach jeder Runde: Striche zeigen, wie hoch der Ball bei jedem zuletzt stieg
  aufloesen(satz, farbe) {
    this.zeigeTafel(satz, farbe); if (farbe === FF.rot) this.tafel.list[1].setColor(FT.creme); this.blase.bis = 0; this.unter = -1;
    this.p.kinder.forEach((k, i) => { this.kinder[i].striche(k.gipfel, k.talent ? FF.mint : FF.rot); if (!k.talent) this.kinder[i].bild.setTint(0xb4b4b4); });
  }
  ende() {
    const art = ergebnis(this.p), b = bilanz(this.p); this.daten.ergebnis(art, b); this.laeuft = false; this.tafel?.destroy(); this.tafel = null; this.blase.bis = 0; this.input.setDefaultCursor('default');
    ton(this, art === 'held' ? 'erfolg' : art === 'abgebrannt' ? 'fehler' : 'wechsel', 0.7); if (art === 'held') ton(this, 'jubel_klein', 0.5);
    // Schlussbild: die entdeckten Talente jubeln
    this.reihe.removeAll(true); this.finale = b.gefunden.map((k, i, a) => { const x = 640 + (i - (a.length - 1) / 2) * 196; return { k: jongleur(this, this.reihe, x, FUSS, k, i + 1, FF.mint), i }; }); this.kinder = [];
    this.zeigeTafel(b.gefunden.length ? `${b.gefunden.length} von ${SICHTEN.runden} Talenten entdeckt` : 'Kein Talent entdeckt', FF.papier);
    this.time.delayedCall(1500, () => { this.karte = abspann(this, art, TITEL[art]); });
  }

  zeichne() {
    const p = this.p, still = ruhig(), bild = Math.floor(this.uhr * TAKT); this.film(this.uhr);
    if (this.muster) { const m = this.muster; m.k.ball(still ? 144 : 4 * 144 * m.u * (1 - m.u), false, this.uhr * 90); m.k.zeichne(m.u < 0.18 || m.u > 0.9 ? 'kickt' : 'steht'); }
    this.kinder.forEach((k, i) => {
      const d = p.kinder[i]; if (!d) return; const jubelt = p.phase === 'aufloesung' && d.talent;
      if (d.raus) k.ball(0, true, 0); else k.ball(ballhoehe(d), d.unten > 0, d.unten > 0 ? 0 : this.uhr * 120 * (i % 2 ? 1 : -1));
      k.zeichne(d.raus || d.unten > 0 ? 'holt' : d.u < 0.18 || d.u > 0.9 ? 'kickt' : jubelt ? 'jubelt' : 'steht');
      if (d.raus) k.bild.setTint(0x9a9a9a); k.c.setScale(i === this.unter && p.phase === 'zeigen' ? 1.05 : jubelt ? 1.08 : 1);
    });
    for (const { k, i } of this.finale ?? []) { k.ball(0, true, 0); k.zeichne('jubelt'); k.c.y = FUSS - (still ? 0 : Math.abs(Math.sin(this.uhr * 7 + i)) * 34); }
    if (this.uhr > this.blase.bis) this.blase.c.setVisible(false);
    const bx = this.muster ? 1100 : this.platz(this.rufer ?? 0); this.blase.c.setPosition(Math.max((this.muster ? 966 : 34) + this.blase.b / 2, Math.min(bx, 1246 - this.blase.b / 2)), this.muster ? 300 : 312);
    const g = anteil(p); this.anzeige.links.setze(p.punkte.length / SICHTEN.runden, FF.petrol, `${Math.min(p.nr + 1, SICHTEN.runden)} von ${SICHTEN.runden}`);
    this.anzeige.rechts.setze(p.punkte.reduce((a, b) => a + b, 0) / (10 * SICHTEN.runden), g >= SICHTEN.stufen.held ? FF.petrol : g >= SICHTEN.stufen.glimpflich ? FF.senf : FF.rot, `${p.punkte.reduce((a, b) => a + b, 0)} von ${10 * SICHTEN.runden}`);
    this.anzeige.zeit(this.laeuft && p.phase === 'zeigen' ? Math.ceil(SICHTEN.zeit[p.nr] - p.t) + ' s' : '–');
  }
}
