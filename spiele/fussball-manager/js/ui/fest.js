// Bausteine zum Feiern: Konfetti, Lichtstrahlen, Festbild, Wimpelkette, Polaroidfoto und „Pokal heben“.
// Genutzt vom Platzsturm im Spiel, von der Feier, vom Finale, der Zentrale und der Ruhmeshalle.
import { trainerBueste } from './trainerbild.js';
import { text, fett, zahl, ton, passend, T, F } from '../ui.js';
import { BREITE, HOEHE } from '../daten.js';
import { krisenOrt, ruhig } from './lehrfilm.js';
import { vereinsDaten } from '../kern/liga.js';
import { jubelBei, pokalGehoben, feierOffen, vollendet } from '../kern/feiern.js';
import { HEBEN } from '../daten/feiern.js';
import { LIGEN } from '../daten/inhalte.js';

export const FEST_BILDER = ['meisterpokal', 'pokal', 'schale', 'szene_dorf', 'szene_balkon', 'szene_klasse', 'szene_bus', 'szene_finale'];
export const festfarben = stand => { const v = vereinsDaten(stand.eigen); return [v.farbe1, v.farbe2, F.gelb]; };
// Wohin nach dem Laden oder nach dem Spiel? Eine offene Feier geht vor, eine vollendete Karriere zeigt immer das Finale.
export const zielSzene = (stand, sonst) => (vollendet(stand) ? 'Finale' : feierOffen(stand) ? 'Feier' : sonst);

function schnipsel(s) {
  if (s.textures.exists('schnipsel')) return;
  const t = s.textures.createCanvas('schnipsel', 14, 22), c = t.getContext();
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(1, 1, 12, 20, 2); c.fill(); t.refresh();
}
// Konfetti: ein Stoß von unten (stoss: Anzahl) oder Regen von oben. Liefert die Objekte, z. B. für einen Container.
export function konfetti(s, farben, { stoss = 0, x = BREITE / 2, y = HOEHE, tiefe = 30, dauer = 0 } = {}) {
  schnipsel(s);
  const wenig = ruhig();
  return farben.map(f => {
    const e = s.add.particles(0, 0, 'schnipsel', stoss
      ? { x, y, tint: f, speed: { min: 320, max: 980 }, angle: { min: 235, max: 305 }, gravityY: 620, lifespan: { min: 2200, max: 3800 }, scaleX: { min: 0.4, max: 1 }, scaleY: { min: 0.4, max: 0.9 }, rotate: { start: 0, end: 720 }, alpha: { start: 1, end: 0, ease: 'Expo.easeIn' }, emitting: false }
      : { x: { min: 0, max: BREITE }, y: -30, tint: f, speedY: { min: 90, max: 210 }, speedX: { min: -50, max: 50 }, lifespan: 7500, scaleX: { min: 0.35, max: 0.8 }, scaleY: { min: 0.35, max: 0.8 }, rotate: { start: 0, end: 540 }, frequency: wenig ? 900 : 90, ...(dauer ? { duration: dauer } : {}) });
    e.setDepth(tiefe);
    if (stoss) e.explode(Math.ceil((wenig ? stoss / 5 : stoss) / farben.length));
    return e;
  });
}

// Lichtstrahlen hinter dem Pokal, drehen sich langsam
export function strahlen(s, x, y, farbe = F.gelb, radius = 900) {
  const g = s.add.graphics({ x, y }), n = 14;
  g.fillStyle(farbe, 0.13);
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; g.fillTriangle(0, 0, Math.cos(a) * radius, Math.sin(a) * radius, Math.cos(b) * radius, Math.sin(b) * radius); }
  if (!ruhig()) s.tweens.add({ targets: g, angle: 360, duration: 60000, repeat: -1 });
  return g;
}

// Gemalte Szene (Zeitungsbild) der passenden Ligastufe
export const festbildName = (art, stufe) => `zeitung_${art}_${krisenOrt(stufe)}`;
export const festbild = (s, art, stufe, o) => einpassen(s, festbildName(art, stufe), { rand: 1.12, ...o }); // die gemalten Ränder laufen aus und fallen weg
// Gemalte Feier: unten Umzug im Dorf, oben Rathausbalkon, dazu Klassenerhalt und die Meisterschaft der 1. Liga
export const feierszeneName = (art, stufe) => 'feier_szene_' + (art === 'klasse' || art === 'bus' ? art : art === 'titel' ? 'finale' : stufe <= 2 ? 'dorf' : 'balkon');
export const feierszene = (s, art, stufe, o) => einpassen(s, feierszeneName(art, stufe), { rand: 1.02, ...o });
// Bild füllt die Fläche b × h um (x, y). hoch: welcher Teil sichtbar bleibt, 0 = oben, 0.5 = Mitte, 1 = unten
function einpassen(s, name, { x = BREITE / 2, y = HOEHE / 2, b = BREITE, h = HOEHE, rand = 1, hoch = 0.5, zoom = false } = {}) {
  const bild = s.add.image(x, y, name), m = Math.max(b / bild.width, h / bild.height) * rand, oben = (bild.height - h / m) * hoch;
  bild.setScale(m).setOrigin(0.5, (oben + h / m / 2) / bild.height).setCrop((bild.width - b / m) / 2, oben, b / m, h / m);
  if (zoom && !ruhig()) s.tweens.add({ targets: bild, scale: m * 1.07, duration: 14000, ease: 'Sine.easeOut' });
  return bild;
}
// Verlauf von durchsichtig nach dunkel, damit Text lesbar bleibt
export function schatten(s, y, h, stark = 0.88) { const v = h * 0.4; return s.add.graphics().fillGradientStyle(F.nacht, F.nacht, F.nacht, F.nacht, 0, 0, stark, stark).fillRect(0, y, BREITE, v).fillStyle(F.nacht, stark).fillRect(0, y + v, BREITE, h - v); }

export function wimpelkette(s, x, y, b, farben, m = 1) {
  const g = s.add.graphics(), n = Math.round(b / (32 * m)), w = b / n, tief = t => y + m * (5 + 10 * Math.sin(Math.PI * ((t * 3) % 1)));
  for (let i = 0; i < n; i++) { const l = x + i * w, a = tief(i / n), z = tief((i + 1) / n - 1e-6); g.fillStyle(farben[i % 2], 1).fillTriangle(l + 2, a, l + w - 2, z, l + w / 2, (a + z) / 2 + 20 * m).lineStyle(2, 0xeef3ff, 0.8).lineBetween(l, a, l + w, z); }
  return g;
}

const ANLASS = { meister: 'Meister', aufstieg: 'Aufstieg', doppel: 'Meister und Aufstieg', pokal: 'Pokalsieg', klasse: 'Klassenerhalt', titel: 'Meister der 1. Liga' };
// Foto aus dem Album: x/y = links oben, b = Breite
export function polaroid(s, x, y, b, h, foto) {
  const rand = 8, bh = h - 60, o = [s.add.rectangle(x, y, b, h, 0xf4efe2).setOrigin(0).setRounded(4)];
  o.push(feierszene(s, foto.art, foto.liga, { x: x + b / 2, y: y + rand + bh / 2, b: b - 2 * rand, h: bh }));
  if (s.stand?.trainer) o.push(...trainerBueste(s, s.stand.trainer.typ, x + b - rand - 48, y + rand + bh, 96, Infinity, 'jubel')); // der Trainer drängelt sich ins Bild
  o.push(passend(fett(s, x + rand + 4, y + h - 38, ANLASS[foto.art], 28, '#211c1d').setOrigin(0, 0.5), b - 90), fett(s, x + b - rand - 4, y + h - 38, String(foto.saison), 24, '#5c4f43').setOrigin(1, 0.5));
  o.push(passend(text(s, x + rand + 4, y + h - 16, `${LIGEN[foto.liga].kurz}, ${foto.held}`, 24, '#5c4f43').setOrigin(0, 0.5), b - 24));
  return o;
}

// Pokal heben: Halten lässt den Jubel steigen, auf dem Höhepunkt loslassen. fertig(stufe) kommt nach dem Jubel.
// Bedienung: irgendwo auf dem Bild oder die Leertaste gedrückt halten; ein kurzes Tippen zählt noch nicht. s.stadion regelt die Lautstärke der Ränge.
export function pokalHeben(s, { stand, bild, titel, unter, rein, fertig }) {
  const x = BREITE / 2, unten = 486, oben = 392, my = 150, mh = 400, mx = 1010, farben = festfarben(stand);
  const strahl = rein(strahlen(s, x, unten, F.gelb)).setAlpha(0.25), pokal = rein(s.add.image(x, unten, 'feier_' + bild)), mass = 380 / pokal.height; pokal.setScale(mass);
  rein(zahl(s, x, 60, titel, 84, T.gelb, { shadow: { offsetY: 4, color: '#000000', blur: 16, fill: true } }).setOrigin(0.5)); rein(text(s, x, 108, unter, 28, T.text2).setOrigin(0.5));
  const flaeche = rein(s.add.rectangle(x, 684, 400, 52, F.akzent).setRounded(10)), hinweis = rein(fett(s, x, 684, 'Hier gedrückt halten', 28, T.akzentText).setOrigin(0.5));
  const zeig = (t, farbe = F.akzent) => { if (hinweis.text !== t) { hinweis.setText(t); flaeche.setFillStyle(farbe); } };
  // Jubelanzeige: oben das goldene Feld, dort klingt es am lautesten
  rein(s.add.rectangle(mx, my, 44, mh, F.nacht, 0.75).setOrigin(0.5, 0).setRounded(22)); rein(s.add.rectangle(mx, my, 44, mh * 0.14, F.gelb, 0.45).setOrigin(0.5, 0).setRounded(22));
  const ziel = rein(s.add.container(mx + 32, my + mh * 0.07, [s.add.triangle(0, 0, 0, 12, 18, 0, 18, 24, F.gelb).setOrigin(0, 0.5), fett(s, 28, 0, 'Hier loslassen', 28, T.gelb).setOrigin(0, 0.5)]));
  // Bis zum ersten Halten macht ein blasser Balken vor, was passiert
  const vor = rein(s.add.rectangle(mx, my + mh, 32, 32, F.weiss, 0.3).setOrigin(0.5, 1).setRounded(16)), probe = { h: 0 };
  const vormachen = ruhig() ? null : s.tweens.add({ targets: probe, h: 1, duration: 1900, hold: 500, repeatDelay: 500, repeat: -1, ease: 'Sine.easeIn', onUpdate: () => { vor.setSize(32, Math.max(32, mh * probe.h)).setOrigin(0.5, 1).setRounded(16); ziel.setScale(probe.h > 0.88 ? 1.08 : 1); } });
  if (!vormachen) vor.setVisible(false);
  const saeule = rein(s.add.rectangle(mx, my + mh, 32, 32, F.akzent).setOrigin(0.5, 1).setRounded(16)); rein(fett(s, mx, my - 20, 'Jubel', 28, T.text).setOrigin(0.5));
  let seit = null, vorbei = false;
  const lage = laut => { pokal.setY(unten + (oben - unten) * laut).setScale(mass * (0.86 + 0.2 * laut)); strahl.setY(pokal.y).setAlpha(0.25 + 0.75 * laut); saeule.setSize(32, Math.max(32, mh * laut)).setOrigin(0.5, 1).setRounded(16).setFillStyle(laut > 0.86 ? F.gelb : F.akzent); };
  lage(0);
  const start = () => { if (seit === null && !vorbei) { seit = s.time.now; vormachen?.pause(); vor.setVisible(false); ziel.setScale(1); zeig('Weiter halten …'); } };
  const los = () => {
    if (seit === null || vorbei) return;
    const ms = s.time.now - seit;
    if (ms >= HEBEN.tippen * 1000) return ende(ms);
    seit = null; lage(0); pokal.setX(x); zeig('Nicht tippen, gedrückt halten'); if (vormachen) { vor.setVisible(true); vormachen.restart(); }
  };
  const takt = s.time.addEvent({ delay: 16, loop: true, callback: () => {
    if (seit === null || vorbei) return;
    const ms = s.time.now - seit, laut = jubelBei(ms);
    lage(laut); if (laut >= HEBEN.stufen[0].ab) { zeig('Jetzt loslassen!', F.gelb); ziel.setScale(1.15); }
    s.stadion?.auf(0.35 + 0.6 * laut, 100);
    if (!ruhig()) pokal.setX(x + Math.sin(ms / 38) * 3 * laut);
    if (ms >= 3600) ende(ms);
  } });
  const E = Phaser.Input.Events, taste = s.input.keyboard;
  s.input.on(E.POINTER_DOWN, start); s.input.on(E.POINTER_UP, los); taste?.on('keydown-SPACE', start); taste?.on('keyup-SPACE', los);
  const auf = () => { takt.remove(); vormachen?.stop(); s.input.off(E.POINTER_DOWN, start); s.input.off(E.POINTER_UP, los); taste?.off('keydown-SPACE', start); taste?.off('keyup-SPACE', los); };
  function ende(ms) {
    vorbei = true; auf(); flaeche.setVisible(false); ziel.setVisible(false);
    const stufe = pokalGehoben(stand, ms), gut = stufe.fans;
    hinweis.setText(`${stufe.text} Fans +${gut}`).setColor(T.gelb);
    s.tweens.add({ targets: pokal, y: oben, x, scale: mass * (1.02 + 0.05 * gut), duration: 420, ease: 'Back.easeOut' }); strahl.setAlpha(1).setY(oben);
    s.cameras.main.flash(260, 255, 226, 140); if (!ruhig()) s.cameras.main.shake(300, 0.002 * gut);
    ton(s, 'meister', 0.8); s.stadion?.menge('jubel', 0.6 + 0.13 * gut, 0); s.stadion?.auf(0.9, 200); if (gut > 1) s.time.delayedCall(500, () => ton(s, 'horn', 0.5));
    for (let i = 0; i < gut; i++) s.time.delayedCall(i * 420, () => konfetti(s, farben, { stoss: 150, x: [640, 250, 1030][i] }).forEach(rein));
    s.time.delayedCall(2600, () => fertig(stufe));
  }
  return { start, los, stopp: auf };
}
