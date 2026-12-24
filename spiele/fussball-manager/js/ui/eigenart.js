// Charakter eines Spielers als Zeichen: Symbol, Symbol mit Name, Kapitänsbinde.
import { fett, text, passend, spielsymbol, T, F } from '../ui.js';
import { charakter } from '../kern/charakter.js';

export const eigenartSymbol = (s, x, y, sp, g = 18) => spielsymbol(s, x, y, charakter(sp).symbol, g);
// Symbol und Name, x = linker Rand
export const eigenartName = (s, x, y, sp, breite, farbe = T.text2) => [eigenartSymbol(s, x + 9, y, sp), passend(text(s, x + 24, y, charakter(sp).name, 24, farbe).setOrigin(0, 0.5), breite - 24)];
// Kapitänsbinde: helles Band mit C, x = Mitte
export const binde = (s, x, y) => [s.add.rectangle(x, y, 20, 18, F.weiss).setRounded(4), fett(s, x, y, 'C', 24, T.akzentText).setOrigin(0.5)];
