// Kind am Ball für das Mini-Game „Sichtungstag“: gemalter Kopf auf gezeichnetem Körper, mit Leibchen und Ball. Fußpunkt ist x, y.
import { zahl } from '../ui.js';
import { FF, FT } from './lehrfilm.js';
// Hautfarbe je Porträt (gemessen an den Bildern), für Arme und Beine
const HAUT = [0x98664b, 0xf4c5a9, 0xca9569, 0xe3b188, 0xf2bf9f, 0xae7553, 0xe2a479, 0xf1c2a1, 0xf1c09d, 0xdda678, 0xf3cbad, 0xf2cbb0, 0xcb916b, 0xe4b88d, 0xf4c5a7, 0xeac096, 0xefc693, 0xe7a97e, 0x9b694f, 0xf3c1a9, 0xe0a778, 0xf1d0b7, 0xcd9267, 0x916147, 0xdfa97a, 0xaf7757, 0xf6d2bd, 0xca956b, 0xf5cfb5, 0xefcca0, 0xad7453, 0xd89f71];
const HEMD = 0xadb0ae, HOSE = 0x34507a, STUTZEN = 0xf0ead8, SCHUH = 0x3a2f2b, KOPF = 184, BRUST = -128;
export const BALL = { x: 82, y: -46, r: 17 }; // Ballsäule rechts vom Kind, Höhe des Fußes bei der Berührung

export function jongleur(s, welt, x, y, kopf, nummer, farbe) {
  const c = s.add.container(x, y), schatten = s.add.ellipse(8, 2, 150, 18, FF.tinte, 0.2), g = s.add.graphics(), bild = s.add.image(0, BRUST + 2, s.bogen, `kopf${kopf}`).setOrigin(0.5, 1).setDisplaySize(KOPF, KOPF), v = s.add.graphics();
  const nr = zahl(s, 0, BRUST + 6, String(nummer), 36, FT.tinte).setFontSize(34).setOrigin(0.5), spur = s.add.graphics(), ballSchatten = s.add.ellipse(BALL.x, 0, 34, 9, FF.tinte, 0.25), ball = s.add.image(BALL.x, 0, 'ball').setDisplaySize(BALL.r * 2, BALL.r * 2);
  c.add([schatten, g, bild, v, nr, spur, ballSchatten, ball]); welt.add(c);
  // Leibchen über Trikot und Brust
  const o = BRUST - 26, u = BRUST + 44;
  v.fillStyle(farbe, 1).fillPoints([{ x: -43, y: o }, { x: 43, y: o + 2 }, { x: 47, y: u }, { x: -46, y: u + 1 }], true).lineStyle(4, FF.tinte, 1).strokePoints([{ x: -43, y: o }, { x: 43, y: o + 2 }, { x: 47, y: u }, { x: -46, y: u + 1 }], true, true);
  v.fillStyle(FF.tinte, 0.12).fillPoints([{ x: 26, y: o + 4 }, { x: 41, y: o + 4 }, { x: 45, y: u - 2 }, { x: 24, y: u - 2 }], true);
  const haut = HAUT[kopf] ?? HAUT[1]; let alt = '';
  const strich = (p, dick, f) => { for (const [d, fa] of [[dick + 8, FF.tinte], [dick, f]]) { g.lineStyle(d, fa, 1).beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.strokePath(); for (const q of p) g.fillStyle(fa, 1).fillCircle(q[0], q[1], d / 2); } };
  const bein = (huefte, knie, fuss, spitze) => {
    strich([huefte, knie, fuss], 19, haut);
    const m = [(knie[0] + fuss[0]) / 2, (knie[1] + fuss[1]) / 2]; strich([m, fuss], 21, STUTZEN); strich([[fuss[0] - 2, fuss[1] + 6], spitze], 15, SCHUH);
  };
  // haltung: steht, kickt, holt (Ball weg), jubelt
  const zeichne = haltung => {
    if (haltung === alt) return; alt = haltung; g.clear();
    const arm = { steht: [[-84, -86], [84, -88]], kickt: [[-98, -118], [92, -104]], holt: [[-72, -76], [72, -76]], jubelt: [[-104, -214], [104, -214]] }[haltung], ell = haltung === 'jubelt' ? -146 : -112;
    strich([[-60, BRUST - 8], [-82, ell], arm[0]], 17, haut); strich([[60, BRUST - 8], [82, ell], arm[1]], 17, haut);
    strich([[-58, BRUST - 8], [-73, (BRUST + ell) / 2]], 25, HEMD); strich([[58, BRUST - 8], [73, (BRUST + ell) / 2]], 25, HEMD);
    bein([-22, -66], [-25, -40], [-27, -12], [-44, -6]);
    if (haltung === 'kickt') bein([22, -66], [50, -62], [66, -36], [88, -38]); else bein([22, -66], [26, -40], [28, -12], [45, -6]);
    g.fillStyle(HEMD, 1).lineStyle(4, FF.tinte, 1); const t = [{ x: -68, y: BRUST - 4 }, { x: 68, y: BRUST - 4 }, { x: 47, y: -76 }, { x: -47, y: -76 }]; g.fillPoints(t, true).strokePoints(t, true, true);
    const h = [{ x: -48, y: -86 }, { x: 48, y: -86 }, { x: haltung === 'kickt' ? 58 : 50, y: -52 }, { x: 5, y: -50 }, { x: 0, y: -62 }, { x: -5, y: -50 }, { x: -50, y: -52 }]; g.fillStyle(HOSE, 1).fillPoints(h, true).lineStyle(4, FF.tinte, 1).strokePoints(h, true, true);
  };
  zeichne('steht');
  return { c, zeichne, spur, bild,
    ball(hoehe, unten, dreh) { ball.setPosition(BALL.x + (unten ? 20 : 0), unten ? -BALL.r : BALL.y - hoehe).setAngle(dreh); ballSchatten.setX(ball.x).setScale(unten ? 1 : Math.max(0.5, 1 - hoehe / 400), 1); },
    // Letzte Gipfelhöhen als Striche neben dem Ball
    striche(gipfel, f) { spur.clear(); for (const h of gipfel) spur.lineStyle(9, FF.tinte, 1).lineBetween(BALL.x - 26, BALL.y - h, BALL.x + 26, BALL.y - h); for (const h of gipfel) spur.lineStyle(4, f, 1).lineBetween(BALL.x - 24, BALL.y - h, BALL.x + 24, BALL.y - h); }
  };
}
