// Was gerade gebaut wird, steht blass und mit gelbem Umriss schon im Stadion. Den Fortschrittsbalken darüber zeichnet szenen/verein.js.
// teile: aus geplanteTeile() in daten/baustelle.js, male(c, teil) zeichnet ein Teil in den Maßen des Grundbilds (1440 × 810).
export function maleGeplantes(c, teile, male) {
  const pfad = p => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); };
  for (const t of teile) {
    c.save(); pfad(t.umriss); c.clip(); c.globalAlpha = 0.4; male(c, t); c.restore();
  }
  c.save(); c.lineJoin = 'round';
  for (const [breite, farbe] of [[6, 'rgba(18,22,29,0.7)'], [3, '#ffcf4a']]) for (const t of teile) { pfad(t.umriss); c.lineWidth = breite; c.strokeStyle = farbe; c.stroke(); }
  c.restore();
}
