// Vorstand und Buchhalter als Comicbild mit einem Satz dazu. Bilder: assets/bilder/vorstand (drei Karrierestufen, drei Launen).
import { text, passend, T, F } from '../ui.js';
import { SPRUECHE } from '../daten/inhalte.js';
import { anrede } from '../kern/trainer.js';
import { kabinenStufe } from '../kern/spieltag.js';

export const LAUNEN = ['gut', 'mittel', 'schlecht'];
export const LEUTE_BILDER = ['kreis', 'profi', 'bundes', 'buchhalter'].flatMap(w => LAUNEN.map(l => `${w}_${l}`));
export const vorstandsBild = (stand, laune) => `vorstand_${kabinenStufe(stand)}_${laune}`;
export const buchhalterBild = laune => `vorstand_buchhalter_${laune}`;
// Je Spieltag ein anderer Satz, beim Neuzeichnen bleibt er gleich
export const spruch = (stand, wer, laune) => { const l = SPRUECHE[wer][laune]; return anrede(stand, l[(stand.saison * 7 + stand.spieltag) % l.length]); };

// Bild in Breite b und Höhe h (oben und unten beschnitten, wenn es flacher ist als 16:9). Ohne Satz bleibt der Streifen weg.
export function leuteBild(sz, bild, x, y, b, h, satz = '') {
  if (!sz.textures.exists(bild)) return; // Bild nicht geladen: der Text allein reicht
  const i = sz.add.image(x, y, bild).setOrigin(0), s = b / i.width, zeige = h / s, oben = Math.max(0, (i.height - zeige) * 0.6);
  i.setScale(s).setCrop(0, oben, i.width, zeige).setY(y - oben * s); i.leute = bild; sz.rein(i);
  if (satz) sz.rein(sz.add.rectangle(x, y + h - 42, b, 42, F.nacht, 0.8).setOrigin(0), passend(text(sz, x + b / 2, y + h - 21, `„${satz}“`, 28, T.text).setOrigin(0.5), b - 24));
}
