// Das Stadion (nach dem Umzug, bis 25.000 Plätze) als Comic: Grundbild mit kleinen Rängen, darüber größere Ränge und neue Gebäude.
// Lage der Teile im Grundbild (1440 × 810): x, y, Breite, Höhe. Bilder: assets/bilder/stadion2/<name>.webp
export const ORT_TEILE = {
  haupt2: [604, 259, 236, 137], haupt3: [598, 164, 244, 232], tor2l: [169, 339, 275, 222], tor2r: [995, 339, 275, 222], vorn2: [212, 604, 1022, 109], vorn3: [212, 604, 1022, 109],
  tordachl: [154, 302, 265, 212], tordachr: [1022, 302, 265, 212], heim2: [410, 265, 193, 130], internat2: [832, 265, 76, 130], shop2: [908, 265, 124, 130], parkplatz: [154, 683, 1286, 127],
  sitze1: [630, 328, 180, 56], sitze2: [630, 302, 180, 82], sitze3: [630, 214, 180, 169], sitzetorl: [191, 360, 180, 127], sitzetorr: [1069, 360, 180, 127], sitzevorn: [236, 614, 969, 35]
};
export const ORT_BILDER = ['leer', ...Object.keys(ORT_TEILE)];

// Teile von hinten nach vorn. a: Stufen aus stadionBild() in kern/verein.js, a.rang = 1 (ab Umzug), 2 (ab 10.000), 3 (ab 18.000 Plätzen).
// leute: Wer danach gezeichnet wird. So liegen die Dächer hinter den Toren über den Zuschauern.
export function ortTeile(a) {
  const t = [], rein = (...n) => t.push(...n.map(name => (name.startsWith('sitze') ? { name, faerben: true } : { name })));
  for (const g of ['heim', 'internat', 'shop']) if (a[g] > 1) rein(g + '2');
  if (a.parkplatz) rein('parkplatz');
  if (a.rang > 1) rein('haupt2', 'tor2l', 'tor2r', a.rang > 2 ? 'vorn3' : 'vorn2');
  if (a.rang > 2) rein('haupt3');
  rein('sitze' + a.rang);
  if (a.rang > 1) rein('sitzetorl', 'sitzetorr');
  if (a.rang > 2) rein('sitzevorn');
  t.push({ leute: true });
  if (a.rang > 2) rein('tordachl', 'tordachr');
  return t;
}

// Ab hier in den Maßen der Vorlage (2720 × 1530). Sitzblöcke: y der ersten und letzten Reihe, Reihen, Plätze je Reihe,
// x links/rechts in der ersten und in der letzten Reihe. kante: Darunter verdeckt das Geländer die Leute. Die rechte Seite ist gespiegelt.
export const VORLAGE_B = 2720;
const H2 = { y: [598, 716], reihen: 9, plaetze: 8, oben: [1240, 1351], unten: [1206, 1349], kante: 711 };
export const SITZBLOECKE = {
  1: [{ y: [650, 714], reihen: 5, plaetze: 8, oben: [1226, 1350], unten: [1206, 1349], kante: 711 }],
  2: [H2],
  3: [H2, { y: [430, 546], reihen: 9, plaetze: 8, oben: [1246, 1351], unten: [1217, 1348], kante: 533 }]
};
// Schräge Ränge hinter dem linken Tor: hinterste und vorderste Reihe, jeweils von fern nach nah
export const TORSITZE = [
  { hinten: [[612, 707], [532, 762]], vorn: [[680, 744], [604, 804]], reihen: 4, plaetze: 9 },
  { hinten: [[477, 801], [383, 866]], vorn: [[562, 840], [471, 910]], reihen: 4, plaetze: 8 }
];
export const TORSTEHER = {
  1: { hinten: [[676, 738], [428, 925]], vorn: [[794, 806], [612, 1012]], reihen: 9 },
  2: { hinten: [[697, 757], [515, 928]], vorn: [[794, 806], [618, 998]], reihen: 5 }
};
// Vordere Tribüne von hinten gesehen: Blöcke mit x links/rechts in der fernsten und in der nächsten Reihe
export const VORN = {
  1: { y: [1188, 1219], reihen: 4, bloecke: [[[1004, 1298], [962, 1308]]] },
  2: { y: [1188, 1219], reihen: 4, bloecke: [[[566, 852], [478, 792]], [[925, 1155], [866, 1135]], [[1226, 1494], [1204, 1516]]] },
  3: { y: [1183, 1221], reihen: 5, plaetze: [12, 10, 11], bloecke: [[[558, 862], [467, 792]], [[921, 1163], [857, 1139]], [[1219, 1501], [1195, 1525]]] }
};
const spiegel = f => f.map(([x, y]) => [VORLAGE_B - x, y]);
const TOR = [[398, 895], [668, 700], [812, 770], [610, 1030]];
export const ORT_BAUPLATZ = {
  heim: [[[800, 690], [1130, 690], [1140, 730], [800, 730]]], internat: [[[1580, 680], [1700, 680], [1705, 722], [1580, 722]]], shop: [[[1730, 685], [1930, 685], [1935, 728], [1735, 728]]],
  tribuene: [[[1160, 640], [1560, 640], [1565, 740], [1155, 740]]], steh: [TOR, spiegel(TOR)], parkplatz: [[[930, 1350], [2560, 1350], [2700, 1515], [850, 1515]]],
  heizung: [[[1000, 850], [1720, 850], [1830, 1080], [890, 1080]]]
};
