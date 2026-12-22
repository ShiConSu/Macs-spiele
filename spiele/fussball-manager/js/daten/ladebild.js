// Bewegliche Teile des Ladebilds: Mittelpunkt im Bild (1280 × 720), Tiefe (1 = ganz nah), Weg in Pixeln, Drehung in Grad.
export const LADETEILE = [
  ['vertrag_gross', 271.8, 498.1, 1.0, 5, 1.6],
  ['vertrag_links', 179.8, 409.4, 1.0, 6, 2],
  ['vertrag_mitte', 298.4, 361.2, 0.8, 5, 1.6],
  ['blatt_oben', 400.9, 140.5, 0.7, 6, 2.2],
  ['karte_oben', 577.9, 122.8, 0.6, 6, 3],
  ['schein_links', 228.2, 247.5, 0.5, 5, 2.4],
  ['zettel_klein', 361.9, 197.2, 0.5, 5, 3.5],
  ['zettel_tor', 176.7, 326.8, 0.4, 4, 2],
  ['karte_links', 165.2, 483.3, 0.9, 6, 3],
  ['schein_unten', 317.4, 568.2, 1.0, 3, 1.4],
  ['fetzen_grau', 195.8, 563.8, 0.8, 5, 3],
  ['fetzen_a', 633.9, 148.0, 0.5, 6, 6],
  ['fetzen_b', 635.3, 208.5, 0.5, 6, 6],
  ['schein_rechts', 1023.8, 486.4, 0.8, 6, 2.6],
  ['schein_tisch', 963.1, 543.5, 0.9, 3, 1.6],
  ['tasse', 334.8, 253.4, 0.6, 4, 2.4]
];
export const BLITZE = [655.5, 253.6]; // klingelndes Telefon
export const BALL = [484, 338]; // hier schlägt der Ball ein, von hier fliegt alles weg
export const FLUTLICHTER = [[301, 150], [947, 150]];
// Tribünen, in denen ab und zu ein Fotoblitz aufleuchtet: x, y, Breite, Höhe
export const TRIBUENEN = [[105, 262, 95, 45], [1000, 262, 130, 24]];
