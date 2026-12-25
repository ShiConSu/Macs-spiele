// Porträt des eigenen Trainers (Textur trainer_ID, geladen in szenen/Laden.js). Solange ein Bild fehlt: farbige Tafel mit Symbol.
import { spielsymbol } from './symbole.js';
import { ausschnitt } from './talentkopf.js';
import { trainerTyp } from '../kern/trainer.js';

export const trainerTextur = id => 'trainer_' + id;
// x/y = links oben. Liefert die Objekte als Liste.
export function trainerBild(s, id, x, y, b, h) {
  const t = trainerTyp(id);
  if (!t) return [];
  if (s.textures.exists(trainerTextur(id))) return [ausschnitt(s, trainerTextur(id), x, y, b, h, 0)];
  return [s.add.rectangle(x, y, b, h, t.farbe).setOrigin(0).setRounded(Math.min(10, b * 0.12)), spielsymbol(s, x + b / 2, y + h / 2, t.symbol, Math.min(b, h) * 0.52)];
}
