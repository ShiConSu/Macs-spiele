// Baustellen im gezeichneten Stadion: Welche Teile kommen durch den laufenden Ausbau neu dazu, und wie sehen ihre Umrisse aus?
import { BILD_B, TEILE, teileFuer, bauplatz } from './stadionbild.js';
import { ORT_TEILE, ORT_BAUPLATZ, VORLAGE_B, ortTeile } from './stadionort.js';
import { ARENA_TOP, ARENA_PARKHAUS, ARENA_BAUPLATZ, BALKON, OBERKANTE, DACHKANTE } from './arenaort.js';

// Umrisse je Teil, gemessen von der linken oberen Ecke des Teils
const UMRISS = {
  heim: [[112, 112], [152, 38], [262, 40], [264, 18], [288, 18], [290, 30], [312, 27], [357, 100], [352, 108], [352, 165], [306, 172], [304, 186], [266, 188], [265, 176], [197, 192], [122, 178], [122, 120]],
  shop: [[48, 85], [62, 64], [96, 67], [98, 40], [104, 12], [112, 12], [120, 40], [130, 50], [128, 72], [215, 92], [207, 160], [165, 170], [64, 152], [62, 132], [52, 134]],
  internat: [[16, 78], [28, 70], [62, 22], [98, 28], [98, 14], [112, 14], [112, 40], [134, 88], [125, 95], [118, 182], [80, 190], [25, 182], [22, 90]],
  tribuene: [[13, 132], [13, 97], [25, 83], [53, 12], [325, 12], [358, 83], [364, 97], [364, 132]],
  tribuene2: [[21, 211], [21, 172], [28, 167], [77, 17], [305, 17], [358, 167], [362, 172], [362, 211]],
  dach2: [[12, 23], [50, 16], [314, 16], [349, 41], [343, 46], [343, 202], [337, 202], [337, 49], [24, 49], [24, 202], [18, 202], [18, 47], [12, 43]],
  steh1: [[1, 169], [191, 13], [205, 9], [260, 33], [78, 225], [84, 235], [1, 252]],
  steh2: [[13, 63], [126, 5], [279, 106], [279, 309], [200, 309], [83, 181], [9, 99]],
  steh3: [[16, 103], [10, 79], [44, 61], [44, 9], [577, 9], [577, 36], [608, 56], [608, 103]],
  haupt2: [[7, 25], [29, 10], [209, 10], [225, 25], [218, 33], [218, 127], [200, 121], [182, 98], [50, 98], [32, 127], [15, 127], [15, 31]],
  haupt3: [[11, 10], [232, 10], [225, 31], [229, 141], [17, 141], [21, 31]],
  tor2l: [[6, 109], [152, 8], [243, 61], [205, 121], [157, 181], [145, 214], [27, 153]],
  tordachl: [[6, 97], [155, 19], [247, 8], [233, 26], [125, 94], [55, 107], [9, 106]],
  vorn2: [[7, 38], [90, 4], [935, 4], [1009, 40], [1005, 46], [763, 46], [763, 90], [250, 90], [250, 46], [9, 46]],
  parkplatz: [[298, 21], [1230, 16], [1285, 61], [1285, 126], [230, 126]],
  heim2: [[9, 22], [84, 9], [157, 18], [157, 41], [191, 49], [190, 89], [151, 99], [147, 112], [114, 112], [65, 119], [27, 109], [13, 101]],
  internat2: [[2, 7], [32, 2], [70, 7], [68, 109], [21, 112], [2, 105]],
  shop2: [[4, 63], [25, 48], [114, 52], [112, 111], [73, 127], [10, 114]],
  heim3: [[22, 37], [36, 29], [104, 17], [100, 7], [136, 7], [132, 23], [142, 29], [186, 37], [184, 151], [136, 175], [72, 179], [26, 167]],
  internat3: [[5, 11], [42, 4], [102, 13], [103, 105], [75, 105], [57, 135], [61, 153], [45, 157], [4, 149]],
  shop3: [[17, 81], [45, 73], [37, 53], [49, 28], [57, 28], [69, 71], [132, 83], [129, 158], [81, 179], [17, 163], [17, 141], [4, 131], [17, 115]],
  parkhaus: [[15, 9], [133, 2], [172, 21], [172, 138], [145, 161], [127, 157], [85, 131], [85, 113], [16, 93]],
  dach: [[7, 30], [8, 36], [16, 41], [16, 114], [20, 117], [340, 117], [344, 114], [344, 42], [350, 38], [352, 31], [320, 8], [42, 8]],
  mast1: [[56, 6], [17, 7], [10, 40], [21, 42], [23, 45], [12, 231], [30, 238], [50, 232], [37, 45], [39, 42], [51, 40], [58, 12]]
};
const GLEICH = { mast2: 'mast1', vorn3: 'vorn2' }, SPIEGELBILD = { tor2r: 'tor2l', tordachr: 'tordachl' }; // Teile mit demselben Umriss, links und rechts vertauscht
const M = BILD_B / VORLAGE_B, spiegel = p => p.map(([x, y]) => [BILD_B - x, y]);

export function umriss(name, [x, y], gespiegelt = false) {
  const links = SPIEGELBILD[name], form = UMRISS[links ?? GLEICH[name] ?? name];
  if (!form) return null; // zum Beispiel die Sitze: Sie stehen schon im Umriss der Tribüne
  if (links) return spiegel(umriss(links, ORT_TEILE[links]));
  const p = form.map(([a, b]) => [a + x, b + y]); return gespiegelt ? spiegel(p) : p;
}
const neu = (vorher, nachher) => nachher.filter(t => t.name && !vorher.some(v => v.name === t.name && v.gespiegelt === t.gespiegelt));
// Neue Teile samt Umriss in den Maßen des Grundbilds (1440 × 810). vorher/nachher: Stufen aus stadionBild() und stadionNachher().
export function geplanteTeile(vorher, nachher) {
  if (!nachher) return [];
  const mit = (t, lage) => ({ ...t, umriss: umriss(t.name, lage, t.gespiegelt) });
  if (!vorher.umzug) return neu(teileFuer(vorher), teileFuer(nachher)).filter(t => !t.faerben).map(t => mit(t, TEILE[t.name]));
  if (vorher.umzug === 1) return neu(ortTeile(vorher), ortTeile(nachher)).filter(t => !t.faerben).map(t => mit(t, ORT_TEILE[t.name]));
  const teile = Object.keys(ARENA_TOP).filter(k => nachher[k] > 2 && !(vorher[k] > 2)).map(k => mit({ name: k + '3' }, ARENA_TOP[k]));
  if (nachher.parkplatz > 1 && !(vorher.parkplatz > 1)) teile.push(mit({ name: 'parkhaus' }, ARENA_PARKHAUS));
  if (nachher.arenaRang > vorher.arenaRang) { // Oberrang oder Dach: Fläche zwischen Außenkante und Innenkante, rundherum
    const innen = nachher.arenaRang > 2 ? DACHKANTE : BALKON, um = p => [...p, ...p.map(([x, y]) => [VORLAGE_B - x, y]).reverse()];
    teile.push({ name: 'rang', umriss: [...um(OBERKANTE), ...um(innen).reverse()].map(([x, y]) => [x * M, y * M]) });
  }
  return teile;
}
// Mitte und Oberkante für den Fortschrittsbalken: über dem neuen Teil, sonst am Bauplatz. null = nichts zu zeigen (Umzug)
export function balkenOrt(id, vorher, nachher) {
  const teil = geplanteTeile(vorher, nachher)[0], ort = vorher.umzug ?? 0;
  const p = teil?.umriss ?? (ort ? (ort > 1 ? ARENA_BAUPLATZ : ORT_BAUPLATZ)[id]?.[0].map(([x, y]) => [x * M, y * M]) : bauplatz(id, vorher)[0]);
  if (!p) return null;
  const x = p.map(q => q[0]), y = p.map(q => q[1]), mitte = l => (Math.min(...l) + Math.max(...l)) / 2;
  return [mitte(x), teil ? Math.min(...y) - 20 : mitte(y)];
}
