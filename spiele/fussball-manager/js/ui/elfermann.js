// Gemalte Figuren fürs Elfmeterschießen: Torwart von vorn, Schütze von hinten, dazu die Mitspieler für die Schützenwahl. Trikot und Stutzen liegen als graue Ebene darüber und werden in der Vereinsfarbe getönt.
// Haltungen sind nach rechts gemalt, nach links wird gespiegelt. nr: Bild, x, y: Bildpunkt, der am Ort der Figur liegt (Füße, im Flug die Mitte der Handschuhe)
import { POSEN, FIGURMASS } from '../daten/elfmeter.js';

const TORWART = { bereit: { nr: 0, ...POSEN.bereit }, neigt: { nr: 1, x: 129, y: 435 }, taeuscht: { nr: 2, x: 159, y: 431 }, flach: { nr: 3, ...POSEN.flach }, hoch: { nr: 4, ...POSEN.hoch }, streckt: { nr: 5, ...POSEN.streckt }, jubelt: { nr: 6, x: 144, y: 462 }, sitzt: { nr: 7, x: 120, y: 342 } };
const SCHUETZE = { steht: { nr: 0, x: 110, y: 457 }, schaut: { nr: 1, x: 84, y: 458 }, zittert: { nr: 2, x: 90, y: 438 }, laeuft1: { nr: 3, x: 113, y: 450 }, laeuft2: { nr: 4, x: 101, y: 449 }, schiesst: { nr: 5, x: 207, y: 428 }, jubelt: { nr: 6, x: 133, y: 460 }, kniet: { nr: 7, x: 121, y: 374 } };
export const ELFERBILDER = ['elfer_dorf', 'elfer_profi', 'elfer_gross'];
// Bilder erst laden, wenn ein Elfmeterschießen ansteht. fertig(true), wenn alles da ist
export function ladeElfer(sz, ort, fertig) {
  const da = () => [ort, 'elfer_figuren', 'elfer_teile'].every(n => sz.textures.exists(n)), pfad = 'assets/bilder/elfmeter/'; if (da()) { fertig(true); return; }
  if (!sz.textures.exists(ort)) sz.load.image(ort, `${pfad}${ort.replace('elfer_', 'tor_')}.webp`);
  for (const n of ['figuren', 'teile']) if (!sz.textures.exists('elfer_' + n)) sz.load.atlas('elfer_' + n, `${pfad}${n}.webp`, `${pfad}${n}.json`);
  sz.load.once(Phaser.Loader.Events.COMPLETE, () => fertig(da())); sz.load.start();
}
const paar = (sz, blatt, name, farbe) => [sz.add.image(0, 0, blatt, name), sz.add.image(0, 0, blatt, name + '_t').setTint(farbe)];
// art: 'torwart' oder 'schuetze'. Liefert einen Behälter mit haltung(name, seite, augen): seite -1 spiegelt, augen -1/0/1 aus Sicht des Betrachters.
export function elfermann(sz, art, trikot) {
  const c = sz.add.container(0, 0), vorn = art === 'torwart', k = vorn ? 'tw' : 'sz', bilder = paar(sz, 'elfer_figuren', k + 0, trikot), mass = vorn ? FIGURMASS : 0.55; c.add(bilder);
  c.haltung = (name, seite = 1, augen = 0) => {
    const h = (vorn ? TORWART : SCHUETZE)[name === 'neigt' && augen && augen !== seite ? 'taeuscht' : name], links = seite < 0;
    bilder.forEach((b, i) => { b.setFrame(k + h.nr + (i ? '_t' : '')); const { realWidth: w, realHeight: g } = b.frame; b.setScale(mass).setFlipX(links).setOrigin(links ? 1 - h.x / w : h.x / w, h.y / g); });
    c.name = name; return c;
  };
  return c.haltung(vorn ? 'bereit' : 'steht');
}
// Mitspieler in der Schützenwahl, Mitte unten bei x, y. bild: 0 meldet sich, 1 ruhig, 2 nervös, 3 schaut weg, 4 tut verletzt, 5 wütend, 6 eitel, 7 müde
export function mitspieler(sz, x, y, bild, trikot, hoehe) {
  const b = paar(sz, 'elfer_teile', 'wahl' + bild, trikot), m = hoehe / b[0].frame.realHeight; return b.map(o => o.setOrigin(0.5, 1).setPosition(x, y).setScale(m));
}
// Nur der Kopf, für die Liste: Mitte und Größe des Kopfs im Bild
const KOPF = [[205, 170, 74], [104, 82, 76], [102, 70, 80], [150, 66, 82], [166, 76, 78], [160, 78, 80], [208, 78, 82], [156, 78, 86]];
export function elferkopf(sz, x, y, bild, trikot) {
  const [kx, ky, r] = KOPF[bild], m = 27 / r; return paar(sz, 'elfer_teile', 'wahl' + bild, trikot).map((o, i) => { const { realWidth: w, realHeight: h } = o.frame; o.setOrigin(kx / w, ky / h).setPosition(x, y).setScale(m); return o.setCrop(kx - r, ky - r, 2 * r, 2 * r + 24); });
}
