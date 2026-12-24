// Gemalte Porträts der Talente (Texturen talent_0, talent_1 …, geladen in szenen/Laden.js)
export const talentName = kopf => 'talent_' + kopf;
// Porträt in Breite b und Höhe h, oben und unten beschnitten, wenn es flacher ist als das Bild. Ohne Kopf bleibt die Fläche leer.
export function talentBild(sz, kopf, x, y, b, h) {
  if (kopf === undefined) return [];
  const i = sz.add.image(x, y, talentName(kopf)).setOrigin(0), s = Math.max(b / i.width, h / i.height), ob = Math.max(0, (i.height - h / s) * 0.35), li = Math.max(0, (i.width - b / s) / 2);
  i.setScale(s).setCrop(li, ob, b / s, h / s).setPosition(x - li * s, y - ob * s); i.kopf = kopf;
  return [i];
}
