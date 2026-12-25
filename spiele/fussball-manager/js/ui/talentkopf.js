// Gemalte Porträts der Talente (Texturen talent_0, talent_1 …, geladen in szenen/Laden.js)
export const talentName = kopf => 'talent_' + kopf;
// Bild in Breite b und Höhe h, überstehende Ränder abgeschnitten. oben = Anteil des Schnitts, der oben wegfällt.
export function ausschnitt(sz, textur, x, y, b, h, oben = 0.35) {
  const i = sz.add.image(x, y, textur).setOrigin(0), s = Math.max(b / i.width, h / i.height), ob = Math.max(0, (i.height - h / s) * oben), li = Math.max(0, (i.width - b / s) / 2);
  return i.setScale(s).setCrop(li, ob, b / s, h / s).setPosition(x - li * s, y - ob * s);
}
// Porträt eines Talents. Ohne Kopf bleibt die Fläche leer.
export function talentBild(sz, kopf, x, y, b, h) {
  if (kopf === undefined) return [];
  const i = ausschnitt(sz, talentName(kopf), x, y, b, h); i.kopf = kopf;
  return [i];
}
