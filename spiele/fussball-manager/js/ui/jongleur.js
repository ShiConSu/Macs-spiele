// Kind am Ball für das Mini-Game „Sichtungstag“: gemalter Körper, gemalter Kopf, Leibchen zum Einfärben und Ball. Fußpunkt ist x, y.
// Den Bogen baut figuren.py: Körper gibt es in heller und dunkler Haut, die helle Fassung liegt je Kopf unterschiedlich deckend darüber.
import { zahl } from '../ui.js';
import { FF, FT } from './lehrfilm.js';
const HELL = [0, 1, 0.43, 0.8, 1, 0.07, 0.67, 1, 1, 0.66, 1, 1, 0.42, 0.86, 1, 0.95, 0.99, 0.74, 0, 1, 0.67, 1, 0.43, 0, 0.69, 0.1, 1, 0.44, 1, 1, 0.07, 0.57]; // Anteil heller Haut je Porträt, gemessen von figuren.py
const KINN = [165.1, 161.6, 158.7, 175.6, 171.5, 137.1, 155.2, 170.3, 156.3, 160.4, 159.2, 179.6, 164.5, 143.5, 148.8, 159.8, 160.4, 158.7, 156.9, 170.3, 167.4, 138.8, 154.6, 170.9, 156.9, 159.8, 154, 166.2, 169.8, 138.2, 156.9, 166.2]; // Kinnspitze je Porträt in 224 Punkten, gemessen von figuren.py
const SITZ = { schmal: { steht: [-1, 502], kickt: [17, 493], holt: [0, 478], jubelt: [0, 502] }, kraeftig: { steht: [-2, 507], kickt: [20, 498], holt: [2, 492], jubelt: [1, 504] } }; // hier sitzt das Kinn über dem gemalten Hals: rechts der Mitte, über der Sohle (Maße des Originals)
const MASS = 0.37, BOGEN = 0.6, KOPF = 176;
export const BALL = { x: 82, y: -90, r: 18 }; // Ballsäule rechts vom Kind, Ballmitte bei der Berührung mit dem Fuß

export function jongleur(s, welt, ballwelt, x, y, kopf, nummer, farbe) {
  const bau = kopf % 8 === 6 ? 'kraeftig' : 'schmal', c = s.add.container(x, y), f = s.add.container(0, 0), b = s.add.container(x, y), teil = n => s.add.image(0, 1, s.bogen, `${n}_${bau}_steht`).setOrigin(0.5, 1).setScale(MASS / BOGEN);
  const schatten = s.add.ellipse(0, 0, 130, 18, FF.tinte, 0.25), dunkel = teil('dunkel'), hell = teil('hell').setAlpha(HELL[kopf] ?? 1), leib = teil('leib').setTint(farbe), nr = zahl(s, 0, 0, String(nummer), 36, FT.tinte).setFontSize(36).setOrigin(0.5);
  const bild = s.add.image(0, 0, s.bogen, `kopf${kopf}`).setOrigin(0.5, (KINN[kopf] ?? 160) / 224).setDisplaySize(KOPF, KOPF);
  const spur = s.add.graphics(), ballSchatten = s.add.ellipse(BALL.x, 0, 36, 9, FF.tinte, 0.28), ball = s.add.image(BALL.x, 0, s.bogen, `ball_${s.ort}`), gross = BALL.r * 2 / ball.width; ball.setScale(gross);
  f.add([dunkel, hell, leib, nr, bild]); c.add([schatten, f]); // der Schatten bleibt am Boden, nur die Figur springt
  b.add([spur, ballSchatten, ball]); welt.add(c); ballwelt.add(b); let alt = '';
  // haltung: steht, kickt, holt (Ball weg), jubelt
  const zeichne = haltung => {
    if (haltung === alt) return; alt = haltung;
    dunkel.setFrame(`dunkel_${bau}_${haltung}`); hell.setFrame(`hell_${bau}_${haltung}`); leib.setFrame(`leib_${bau}_${haltung}`);
    const kickt = haltung === 'kickt', tief = haltung === 'holt' ? 6 : 0, [kx, ky] = SITZ[bau][haltung]; bild.setPosition(kx * MASS, -(ky + 1) * MASS).setAngle(kickt ? 3 : haltung === 'holt' ? -2 : 0); nr.setPosition(kickt ? -1 : 0, -134 + tief).setAngle(kickt ? -4 : 0);
  };
  zeichne('steht');
  return { c, b, f, zeichne, spur,
    springt(h) { f.y = -h; schatten.setScale(Math.max(0.6, 1 - h / 110)).setAlpha(Math.max(0.75, 1 - h / 120)); },
    weg() { c.destroy(); b.destroy(); },
    grau(t) { bild.setTint(t); dunkel.setTint(t); hell.setTint(t); },
    // unten: Sekunden, seit der Ball heruntergefallen ist, −1 = er ist im Spiel. Er fällt, platscht auf, hüpft einmal kurz und bleibt liegen.
    ball(hoehe, unten, dreh) {
      const liegt = unten >= 0, r = BALL.r, boden = -r, e = unten, platt = liegt && e >= 0.2 && e < 0.3, yy = !liegt ? BALL.y - hoehe : e < 0.2 ? BALL.y + (boden - BALL.y) * (e / 0.2) ** 2 : e < 0.3 ? boden + 4 : e < 0.6 ? boden - 22 * Math.sin((e - 0.3) / 0.3 * Math.PI) : boden;
      ball.setFrame(`ball_${s.ort}${platt ? '_flach' : ''}`).setScale(gross).setPosition(BALL.x + (liegt ? Math.min(14, e * 30) : 0), yy).setAngle(platt ? 0 : dreh);
      const h = -yy - r; ballSchatten.setX(ball.x).setScale(Math.max(0.45, 1 - h / 380), 1);
    },
    // Letzte Gipfelhöhen als Striche hinter dem Ball
    striche(gipfel, f) { spur.clear(); for (const h of gipfel) spur.lineStyle(10, FF.tinte, 1).lineBetween(BALL.x - 28, BALL.y - h, BALL.x + 28, BALL.y - h); for (const h of gipfel) spur.lineStyle(5, f, 1).lineBetween(BALL.x - 26, BALL.y - h, BALL.x + 26, BALL.y - h); }
  };
}
