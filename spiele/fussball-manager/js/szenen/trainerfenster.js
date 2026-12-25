// Fenster „Trainersteckbrief“ im Büro: Porträt, Stärke, Schwäche, Ruf und Stationen.
import { text, fett, zahl, passend, balken, fensterRahmen, FENSTER, T } from '../ui.js';
import { trainer } from '../kern/trainer.js';
import { karriere } from '../kern/karriere.js';
import { trainerBilanz } from '../kern/rekorde.js';
import { vereinsDaten } from '../kern/liga.js';
import { trainerKarte } from '../ui/trainerbild.js';

export function zeichneTrainerfenster(sz) {
  const s = sz.stand, t = trainer(s), k = karriere(s), z = trainerBilanz(s), { x: X, y: Y, b: B } = FENSTER, x = X + 284, b = B - 308;
  sz.rein(fensterRahmen(sz, '', () => { sz.fenster = null; sz.neu(); }));
  sz.rein(trainerKarte(sz, t.id, X + 24, Y + 24, 236, 364, { verlauf: false }));
  sz.rein(passend(zahl(sz, x, Y + 58, t.name, 60).setOrigin(0, 0.5), b - 60), fett(sz, x, Y + 108, t.art, 36, T.text2).setOrigin(0, 0.5), text(sz, x, Y + 130, t.text, 28, T.text2, { wordWrap: { width: b } }));
  const punkt = (y, kopf, satz, farbe) => sz.rein(fett(sz, x, y, kopf, 28, farbe).setOrigin(0, 0.5), text(sz, x, y + 16, satz, 28, T.text, { wordWrap: { width: b } }));
  punkt(Y + 216, 'Stärke', t.plus, T.gut); punkt(Y + 310, 'Schwäche', t.minus, T.schlecht);
  sz.rein(sz.add.rectangle(X + 24, Y + 406, B - 48, 1, 0xffffff, 0.12).setOrigin(0));
  sz.rein(fett(sz, X + 24, Y + 436, 'Ruf', 28).setOrigin(0, 0.5), zahl(sz, X + 260, Y + 436, String(k.ruf), 36).setOrigin(1, 0.5), balken(sz, X + 24, Y + 464, 236, 8, k.ruf / 100));
  sz.rein(text(sz, X + 24, Y + 498, `${z.s} Siege in ${z.sp} Spielen`, 24, T.text2).setOrigin(0, 0.5), text(sz, X + 24, Y + 526, `${z.meister} Meistertitel, ${z.pokale} ${z.pokale === 1 ? 'Pokal' : 'Pokale'}`, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(fett(sz, x, Y + 436, 'Stationen', 28).setOrigin(0, 0.5));
  k.stationen.slice(-3).reverse().forEach((o, i) => sz.rein(passend(text(sz, x, Y + 468 + i * 29, `${o.von}${o.bis ? (o.bis > o.von ? ' bis ' + o.bis : '') : ' bis heute'}: ${vereinsDaten(o.verein).name}`, 28, T.text2).setOrigin(0, 0.5), b)));
}
