// Zuschauer im Comic-Stadion: kleine Figuren mit Tuschestrich, gedeckten Farben und Schatten, passend zu den gemalten Bildern.
// Jede Figur entsteht aus ihrer Nummer. Gleiche Nummer = gleiche Figur, das Bild bleibt also bei jedem Zeichnen gleich.
export const zz = i => { const t = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return t - Math.floor(t); }; // fester Zufall
const rgb = n => [n >> 16, (n >> 8) & 255, n & 255];
export const css = (n, a = 1) => `rgba(${rgb(n).join(',')},${a})`;
export const misch = (a, b, t) => { const p = rgb(a), q = rgb(b); return p.reduce((s, w, i) => s * 256 + Math.round(w + (q[i] - w) * t), 0); };

const TUSCHE = '#1a1a20', DAEMMER = 0x2b3040, SCHATTEN = 'rgba(16,20,36,0.27)', LICHT = 'rgba(255,232,190,0.2)';
const JACKEN = [0x6b7b95, 0x96594a, 0x4c6485, 0xb5a98a, 0x4a505e, 0x7a8768, 0x94785a, 0xa39c8a, 0x6d5c78, 0x5f7f80, 0xa8884e];
const HOSEN = [0x3d4960, 0x33363f, 0x5b5042, 0x50617c], HAUT = [0xecc4a0, 0xe0b08a, 0xecc4a0, 0xc08a62, 0x8a5f45], HAARE = [0x2b221c, 0x55392a, 0x8a6a42, 0x7c7a78, 0x201e22, 0x6e3f27];
const aus = (liste, zufall) => liste[Math.floor(zufall * liste.length)];
// Farben der Vorlage angleichen: weniger grell, etwas Abendlicht
export const gedeckt = (farbe, t = 0.26) => { const g = Math.round(rgb(farbe).reduce((a, w, i) => a + w * [0.3, 0.59, 0.11][i], 0)); return misch(misch(farbe, g * 0x10101, 0.22), DAEMMER, t); };

function form(c, punkte) { // geschlossene, weiche Form: je Punkt [x, y] oder [Stützpunkt x, y, x, y]
  c.beginPath(); punkte.forEach((p, i) => (i === 0 ? c.moveTo(...p) : p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath();
}
function arm(c, punkte, farbe, hand, strich) {
  const zug = () => { c.beginPath(); c.moveTo(...punkte[0]); c.quadraticCurveTo(...punkte[1], ...punkte[2]); };
  c.lineCap = 'round'; zug(); c.lineWidth = 1.8 + 2 * strich; c.strokeStyle = TUSCHE; c.stroke(); zug(); c.lineWidth = 1.8; c.strokeStyle = farbe; c.stroke();
  c.fillStyle = hand; c.beginPath(); c.arc(...punkte[2], 1.05, 0, 7); c.fill();
}

// x/y: Füße oder Sitzfläche, s: Größe (1 = hinten am Spielfeld), f: Vereinsfarben. Gezeichnet wird in Einheiten der Figur, stehend rund 24 hoch.
export function mensch(c, x, y, s, nr, f, { sitzt = false, vonHinten = false } = {}) {
  const z = k => zz(nr * 1.13 + k * 17.7), gross = 0.9 + z(1) * 0.2, breit = 0.88 + z(2) * 0.3, fein = c.getTransform().a * s > 1.15, strich = fein ? 0.55 : 0.7;
  const w = z(3), jacke = gedeckt(w < 0.28 ? f[0] : w < 0.35 ? f[1] : aus(JACKEN, z(4)), (w < 0.35 ? 0.14 : 0.04) + z(5) * 0.2), haut = gedeckt(aus(HAUT, z(6)), 0.12), haar = gedeckt(aus(HAARE, z(7)), 0.12), pose = z(8);
  c.save(); c.translate(x + (z(9) - 0.5) * 1.6 * s, y + (z(10) - 0.5) * 0.9 * s); c.scale(s * gross, s * gross);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const huefte = sitzt ? 0 : -8.6, schulter = huefte - (sitzt ? 8.6 : 8.4), b = 3.5 * breit, tusche = () => { c.lineWidth = strich; c.strokeStyle = TUSCHE; c.stroke(); };
  if (!sitzt) {
    c.fillStyle = 'rgba(12,14,24,0.28)'; c.beginPath(); c.ellipse(1.6, 0, 4.6, 1.2, 0, 0, 7); c.fill(); // Schatten auf der Stufe
    c.fillStyle = css(aus(HOSEN, z(11)));
    for (const r of [-1, 1]) { form(c, [[r * 0.1, huefte - 1], [r * (0.6 + z(20)), -0.2], [r * (2.4 + z(20)), 0], [r * b * 0.84, huefte - 1]]); c.fill(); tusche(); }
  }
  c.rotate((z(12) - 0.5) * 0.13); // niemand steht ganz gerade
  const rumpf = () => form(c, [[-1.2, schulter - 0.5], [-b * 0.95, schulter - 0.1, -b, schulter + 2.4], [-b * 1.02, schulter + 5, -b * 0.88, huefte + 0.4], [0, huefte + 1.1, b * 0.88, huefte + 0.4], [b * 1.02, schulter + 5, b, schulter + 2.4], [b * 0.95, schulter - 0.1, 1.2, schulter - 0.5]]);
  c.fillStyle = css(jacke); rumpf(); c.fill();
  // Schattenseite rechts, Lichtkante links
  c.fillStyle = SCHATTEN; form(c, [[b * 0.25, schulter], [b * 0.05, schulter + 5, b * 0.45, huefte + 0.7], [b * 0.88, huefte + 0.4], [b * 1.02, schulter + 5, b, schulter + 2.4], [b * 0.95, schulter - 0.1, b * 0.25, schulter]]); c.fill();
  c.fillStyle = LICHT; form(c, [[-1.2, schulter - 0.4], [-b * 0.95, schulter, -b * 0.95, schulter + 2.6], [-b * 0.5, schulter + 1.2, -1.2, schulter - 0.4]]); c.fill();
  rumpf(); tusche();
  if (fein && !vonHinten && z(13) > 0.45) { c.beginPath(); c.moveTo(-0.2, schulter + 1); c.quadraticCurveTo(0.3, schulter + 4, 0, huefte + 0.4); c.lineWidth = 0.35; c.stroke(); } // Reißverschluss
  // Kopf: leicht oval, Haare oder Mütze
  const ky = schulter - 3.1, dreh = (z(14) - 0.5) * 1.1, rund = (rx, ry, von = 0, bis = 7, dy = 0) => { c.beginPath(); c.ellipse(dreh * 0.4, ky + dy, rx, ry, 0, von, bis); };
  const kopf = z(15), lang = kopf > 0.44 && kopf < 0.62;
  if (lang) { c.fillStyle = css(haar); form(c, [[-2.6, ky - 1], [-3.3, ky + 3, -2.5, ky + 4.4], [2.6, ky + 4.4], [3.4, ky + 3, 2.7, ky - 1]]); c.fill(); tusche(); }
  c.fillStyle = css(vonHinten && kopf < 0.62 ? haar : haut); rund(2.2, 2.75); c.fill(); tusche();
  if (!vonHinten) { c.fillStyle = 'rgba(40,20,24,0.25)'; c.beginPath(); c.ellipse(dreh * 0.4 + 0.9, ky + 0.5, 1.35, 2.2, 0, 0, 7); c.fill(); }
  if (kopf < 0.62) { // Haare: Ansatz etwas schief, je nach Blickrichtung
    c.fillStyle = css(haar); form(c, [[-2.6 + dreh * 0.4, ky + (lang ? 1.2 : 0.2)], [-3 + dreh * 0.4, ky - 3.4, dreh * 0.4, ky - 3.3], [3 + dreh * 0.4, ky - 3.4, 2.6 + dreh * 0.4, ky + (lang ? 1.2 : 0.1)], [1.7 + dreh, ky - 1.7, dreh * 1.4, ky - 1.3], [-1.9 + dreh, ky - 1.2, -2.6 + dreh * 0.4, ky + (lang ? 1.2 : 0.2)]]); c.fill();
  } else if (kopf < 0.94) { // Strickmütze oder Schirmmütze, oft in Vereinsfarbe
    const muetze = css(gedeckt(z(16) < 0.5 ? f[z(17) < 0.7 ? 0 : 1] : aus(JACKEN, z(17)), 0.25)), strick = kopf < 0.82; c.fillStyle = muetze;
    form(c, [[-2.7, ky - 0.7], [-2.8, ky - 4, 0, ky - (strick ? 4 : 3.5)], [2.8, ky - 4, 2.7, ky - 0.7], [0, ky - 1.3, -2.7, ky - 0.7]]); c.fill(); tusche();
    if (strick && z(18) > 0.5) { c.beginPath(); c.arc(0, ky - 4.2, 0.9, 0, 7); c.fill(); if (fein) tusche(); }
    if (!strick && !vonHinten) { c.beginPath(); c.moveTo(dreh > 0 ? 0.4 : -0.4, ky - 1.1); c.lineTo(dreh > 0 ? 3.9 : -3.9, ky - 0.6); c.lineWidth = 1.1; c.strokeStyle = TUSCHE; c.stroke(); }
  }
  if (z(19) > 0.62) { // Schal, vorn hängt ein Ende herunter
    const schal = css(gedeckt(f[0], 0.12)), streifen = css(gedeckt(f[1], 0.34));
    c.fillStyle = schal; form(c, [[-2.3, schulter - 0.9], [0, schulter + 0.4, 2.3, schulter - 0.9], [2.7, schulter + 0.9], [0, schulter + 2.2, -2.7, schulter + 0.9]]); c.fill(); tusche();
    if (!vonHinten) { c.fillRect(0.5, schulter + 1, 1.6, 4); c.fillStyle = streifen; c.fillRect(0.5, schulter + 2.2, 1.6, 0.9); c.fillRect(0.5, schulter + 4.1, 1.6, 0.9); }
  }
  // Arme: hängend, verschränkt, einer oder beide oben
  const aermel = css(misch(jacke, 0x10141f, 0.14)), hand = css(haut), l = [-b * 0.86, schulter + 1.7], r = [b * 0.86, schulter + 1.7];
  if (pose > 0.93) { arm(c, [l, [-b - 2, schulter - 1.5], [-b - 0.6, ky - 3]], aermel, hand, strich); arm(c, [r, [b + 2, schulter - 1.5], [b + 0.8, ky - 2.4]], aermel, hand, strich); }
  else if (pose > 0.87) arm(c, [r, [b + 2.2, schulter - 1], [b + 0.6, ky - 3.4]], aermel, hand, strich);
  else if (pose > 0.55 && !vonHinten) { arm(c, [r, [b + 0.5, schulter + 5.4], [-0.8, schulter + 4.9]], aermel, hand, strich); arm(c, [l, [-b - 0.5, schulter + 5.6], [0.9, schulter + 5.4]], aermel, hand, strich); }
  else if (fein || !sitzt) { arm(c, [l, [-b - 0.9, schulter + 4.4], [-b * 0.9, huefte + (sitzt ? -0.6 : 0.6)]], aermel, hand, strich); arm(c, [r, [b + 0.9, schulter + 4.4], [b * 0.9, huefte + (sitzt ? -0.6 : 0.6)]], aermel, hand, strich); }
  c.restore();
}
