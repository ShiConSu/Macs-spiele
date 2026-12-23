// Der Dorfplatz (bis 5.000 Plätze) als Comic: leeres Grundbild, darüber je Ausbau ein ausgeschnittenes Teil.
// Lage der Teile im Grundbild (1440 × 810): x, y, Breite, Höhe. Bilder: assets/bilder/stadion/<name>.webp
export const BILD_B = 1440, BILD_H = 810;
export const TEILE = {
  heim: [154, 74, 424, 228],
  shop: [974, 95, 275, 191],
  internat: [879, 71, 146, 204],
  tribuene: [529, 167, 394, 140],
  tribuene2: [529, 85, 394, 222],
  dach: [540, 130, 360, 130],
  dach2: [540, 42, 360, 212],
  mast1: [204, 77, 69, 246],
  mast2: [1181, 77, 69, 246],
  steh1: [0, 307, 275, 259],
  steh2: [1159, 244, 281, 334],
  steh3: [48, 707, 609, 103]
};
export const STADION_BILDER = ['leer', 'sitze', 'sitze2', ...Object.keys(TEILE)];

// Welche Teile zu sehen sind, von hinten nach vorn. a: Stufen aus stadionBild() in kern/verein.js.
// gespiegelt: Die Ränge sind nur auf einer Seite gezeichnet, die andere Seite ist ihr Spiegelbild.
export function teileFuer(a) {
  const t = [], rein = (name, extra) => t.push({ name, ...extra }), steh = a.steh ?? 0;
  const trib = a.tribuene || (a.dach ? 1 : 0); // ein Dach braucht eine Tribüne
  if (a.heim) rein('heim');
  if (a.internat) rein('internat');
  if (a.shop) rein('shop');
  if (trib) rein(trib > 1 ? 'tribuene2' : 'tribuene');
  if (a.dach) rein(trib > 1 ? 'dach2' : 'dach');
  if (trib) rein(trib > 1 ? 'sitze2' : 'sitze', { faerben: true }); // nach dem Dach, damit sein Schatten die Farbe nicht verdeckt
  if (a.flutlicht) { rein('mast1'); rein('mast2'); }
  if (steh > 0) for (const gespiegelt of [false, true]) rein(steh > 1 ? 'steh2' : 'steh1', { gespiegelt });
  if (steh > 2) for (const gespiegelt of [false, true]) rein('steh3', { gespiegelt });
  return t;
}
export const lage = (name, gespiegelt = false) => { const [x, y, b, h] = TEILE[{ sitze: 'tribuene', sitze2: 'tribuene2' }[name] ?? name]; return [gespiegelt ? BILD_B - x - b : x, y, b, h]; };

// Bauplätze als Flächen im Grundbild. Eine Baustelle erscheint dort, wo der Ausbau hinkommt.
const spiegel = f => f.map(([x, y]) => [BILD_B - x, y]);
const RANG = [[205, 330], [265, 335], [80, 535], [-20, 500]], VORN = [[85, 745], [640, 745], [640, 800], [70, 800]];
export const BAUPLATZ = {
  heim: [[[325, 220], [535, 220], [505, 265], [280, 265]]],
  shop: [[[990, 220], [1180, 220], [1228, 270], [1012, 270]]],
  internat: [[[905, 230], [1000, 230], [1008, 262], [900, 262]]],
  tribuene: [[[582, 215], [860, 215], [888, 280], [552, 280]]],
  dach: [[[582, 215], [860, 215], [888, 280], [552, 280]]],
  flutlicht: [[[205, 295], [265, 295], [272, 322], [198, 322]], [[1175, 295], [1235, 295], [1242, 322], [1168, 322]]],
  heizung: [[[480, 395], [960, 395], [1030, 560], [410, 560]]]
};
export const bauplatz = (id, a) => (id === 'steh' ? (a.steh >= 2 ? [VORN, spiegel(VORN)] : [RANG, spiegel(RANG)]) : BAUPLATZ[id] ?? []);
