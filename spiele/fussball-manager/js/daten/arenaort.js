// Die Arena (nach dem zweiten Umzug, ab 25.000 Plätzen) als Comic: je Bildstufe ein ganzes Bild, darüber gefärbte Sitze, Zuschauer und das Dach.
// Lage der Teile im Grundbild (1440 × 810): x, y, Breite, Höhe. Bilder: assets/bilder/arena2/<name>.webp
export const ARENA_TEILE = { sitze1: [175, 286, 1091, 310], sitze2: [175, 286, 1091, 310], sitze3: [175, 286, 1091, 310], dach: [159, 244, 1122, 183] };
// Top-Gebäude (dritte Stufe) und Parkhaus. Gebäude gibt es je Bildstufe einmal (heim3_1 bis heim3_3), weil Oberrang und Dach sie verdecken.
export const ARENA_TOP = { internat: [1065, 222, 106, 161], shop: [1115, 232, 136, 182], heim: [188, 220, 192, 183] }, ARENA_PARKHAUS = [1267, 375, 173, 210];
export const ARENA_BILDER = ['arena1', 'arena2', 'arena3', ...Object.keys(ARENA_TEILE), ...Object.keys(ARENA_TOP).flatMap(k => [1, 2, 3].map(n => `${k}3_${n}`)), 'parkhaus'];

// Sitzblöcke in den Maßen der Vorlage (2720 × 1530), nur die linke Hälfte, rechts gespiegelt.
// hinten/vorn: Linie der obersten und der untersten Reihe (Füße der Leute), plaetze: Sitze je Reihe hinten.
export const UNTERRANG = { reihen: 8, bloecke: [
  { hinten: [[440, 988], [428, 1012], [436, 1040], [462, 1068], [500, 1092]], vorn: [[584, 1062], [566, 1078], [558, 1092], [558, 1108]], plaetze: 9 },
  { hinten: [[470, 954], [558, 882]], vorn: [[602, 1036], [690, 946]], plaetze: 10 }, { hinten: [[578, 864], [660, 796]], vorn: [[694, 928], [770, 852]], plaetze: 10 },
  { hinten: [[676, 780], [746, 722]], vorn: [[774, 832], [840, 772]], plaetze: 9 }, { hinten: [[752, 712], [785, 690], [826, 674]], vorn: [[846, 764], [858, 752], [876, 744]], plaetze: 8 },
  { hinten: [[858, 672], [910, 661], [996, 656]], vorn: [[908, 738], [982, 733]], plaetze: 12 }, { hinten: [[1028, 656], [1172, 656]], vorn: [[1010, 733], [1162, 733]], plaetze: 13 }, { hinten: [[1203, 656], [1342, 656]], vorn: [[1194, 733], [1342, 733]], plaetze: 13 }
] };
export const OBERRANG = { reihen: 7, bloecke: [
  { hinten: [[368, 818], [452, 762]], vorn: [[470, 890], [550, 826]], plaetze: 8 }, { hinten: [[474, 748], [562, 690]], vorn: [[562, 820], [652, 748]], plaetze: 9 },
  { hinten: [[582, 680], [652, 636]], vorn: [[668, 738], [742, 690]], plaetze: 8 }, { hinten: [[668, 628], [725, 602], [788, 584]], vorn: [[760, 682], [796, 660], [842, 646]], plaetze: 11 },
  { hinten: [[816, 580], [900, 566], [1006, 561]], vorn: [[858, 640], [920, 632], [992, 628]], plaetze: 15 }, { hinten: [[1038, 561], [1178, 561]], vorn: [[1024, 627], [1168, 627]], plaetze: 13 }, { hinten: [[1208, 561], [1342, 561]], vorn: [[1199, 627], [1342, 627]], plaetze: 12 }
] };
// Zugänge im Oberrang: Mitte und Radius, dort sitzt niemand
export const LUKEN = [[513, 790, 32], [620, 714, 28], [703, 656, 24], [820, 612, 22], [1015, 598, 19], [1187, 598, 17]];
// Der Balkon des Oberrangs verdeckt die hinteren Reihen darunter. Linie seiner Unterkante, linke Hälfte
export const BALKON = [[300, 800], [400, 880], [474, 936], [560, 868], [700, 752], [790, 676], [850, 652], [920, 643], [1360, 641]];
// Außenkante des Oberrangs und Vorderkante des Dachs, linke Hälfte: Umriss, solange sie gebaut werden
export const OBERKANTE = [[300, 815], [380, 767], [447, 721], [493, 690], [580, 638], [627, 607], [667, 587], [700, 572], [747, 557], [800, 548], [900, 536], [1000, 531], [1362, 530]];
export const DACHKANTE = [[300, 800], [345, 793], [470, 782], [560, 776], [640, 712], [760, 620], [830, 574], [900, 556], [980, 549], [1362, 547]];
// Bauplätze: Darüber steht der Fortschrittsbalken, wenn der Ausbau kein eigenes Teil im Bild hat
export const ARENA_BAUPLATZ = {
  steh: [[[455, 948], [552, 866], [706, 938], [604, 1046]], [[2265, 948], [2168, 866], [2014, 938], [2116, 1046]]], tribuene: [[[1022, 643], [1698, 643], [1718, 734], [1002, 734]]],
  heizung: [[[1000, 830], [1720, 830], [1830, 1080], [890, 1080]]],
  heim: [[[400, 590], [640, 590], [640, 660], [400, 660]]], internat: [[[2015, 560], [2170, 560], [2170, 610], [2015, 610]]], shop: [[[2140, 640], [2340, 640], [2340, 700], [2140, 700]]], parkplatz: [[[2430, 860], [2690, 860], [2690, 980], [2430, 980]]]
};
