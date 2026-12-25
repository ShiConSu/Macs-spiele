// Platzhalter-Figuren fürs Elfmeterschießen, bis die gemalten Bilder da sind: Torwart von vorn und Schütze von hinten, je acht Haltungen, dazu Köpfe für die Schützenwahl.
// Haltungen nach rechts gezeichnet, nach links wird gespiegelt. Punkte relativ zu den Füßen, y nach oben negativ, Körpergröße rund 200.
// k Kopf, s Schulter, h Hüfte; al, ar, bl, br: je [Gelenk, Ende] für Arme und Beine
const STAND = { bl: [[-17, -42], [-24, 0]], br: [[17, -42], [24, 0]] };
export const TORWART = {
  bereit: { k: [0, -172], s: [0, -138], h: [0, -80], al: [[-42, -112], [-72, -136]], ar: [[42, -112], [72, -136]], bl: [[-32, -44], [-36, 0]], br: [[32, -44], [36, 0]] },
  neigt: { k: [40, -162], s: [30, -130], h: [10, -78], al: [[-14, -104], [-42, -128]], ar: [[74, -108], [104, -128]], bl: [[-26, -44], [-40, 0]], br: [[42, -46], [36, 0]] },
  flach: { k: [128, -44], s: [96, -40], h: [36, -36], al: [[134, -66], [184, -58]], ar: [[138, -22], [188, -30]], bl: [[-8, -44], [-54, -52]], br: [[-6, -20], [-50, -10]] },
  hoch: { k: [98, -176], s: [74, -148], h: [30, -98], al: [[92, -198], [132, -232]], ar: [[116, -176], [158, -206]], bl: [[-4, -76], [-46, -80]], br: [[8, -52], [-24, -20]] },
  streckt: { k: [0, -174], s: [0, -140], h: [0, -80], al: [[-30, -180], [-22, -232]], ar: [[30, -180], [22, -232]], ...STAND },
  jubelt: { k: [0, -186], s: [0, -152], h: [0, -94], al: [[-46, -170], [-52, -220]], ar: [[46, -170], [52, -220]], bl: [[-30, -60], [-22, -18]], br: [[30, -60], [22, -18]] },
  sitzt: { k: [0, -98], s: [0, -66], h: [0, -16], al: [[-46, -76], [-20, -116]], ar: [[46, -76], [20, -116]], bl: [[-40, -44], [-56, 0]], br: [[40, -44], [56, 0]] }
};
export const SCHUETZE = {
  steht: { k: [0, -174], s: [0, -138], h: [0, -80], al: [[-50, -106], [-20, -82]], ar: [[50, -106], [20, -82]], ...STAND },
  schaut: { k: [0, -174], s: [0, -138], h: [0, -80], al: [[-34, -106], [-30, -72]], ar: [[34, -106], [30, -72]], ...STAND, blick: 1 },
  zittert: { k: [0, -164], s: [0, -136], h: [0, -78], al: [[-36, -110], [-14, -128]], ar: [[36, -110], [14, -128]], bl: [[-5, -40], [-26, 0]], br: [[5, -40], [26, 0]] },
  laeuft1: { k: [4, -174], s: [2, -138], h: [0, -80], al: [[-40, -116], [-34, -150]], ar: [[38, -108], [44, -74]], bl: [[-18, -52], [-14, -24]], br: [[15, -42], [16, 0]] },
  laeuft2: { k: [-4, -174], s: [-2, -138], h: [0, -80], al: [[-38, -108], [-44, -74]], ar: [[40, -116], [34, -150]], bl: [[-15, -42], [-16, 0]], br: [[18, -52], [14, -24]] },
  schiesst: { k: [-14, -170], s: [-10, -136], h: [0, -80], al: [[-54, -138], [-92, -126]], ar: [[38, -122], [70, -104]], bl: [[-14, -42], [-20, 0]], br: [[28, -56], [48, -30]] },
  jubelt: { k: [0, -190], s: [0, -154], h: [0, -96], al: [[-44, -176], [-54, -228]], ar: [[44, -176], [54, -228]], bl: [[-24, -60], [-20, -16]], br: [[24, -60], [20, -16]] },
  kniet: { k: [0, -112], s: [0, -82], h: [0, -30], al: [[-48, -100], [-14, -124]], ar: [[48, -100], [14, -124]], bl: [[-22, -6], [-30, 0]], br: [[22, -6], [30, 0]] }
};
// Bleibt stehen und bringt die Handschuhe auf diese Höhe, tiefe Bälle in der Hocke
const greift = hoehe => { const tief = hoehe < 75, s = tief ? -104 : -138, e = (s - hoehe) / 2; return { k: [0, s - 34], s: [0, s], h: [0, tief ? -52 : -80], al: [[-42, e], [-13, -hoehe]], ar: [[42, e], [13, -hoehe]], bl: [[-34, -40], [-36, 0]], br: [[34, -40], [36, 0]] }; };
const TINTE = 0x10151f, HAUT = 0xe8b48c;
const strecke = (g, punkte, dicke, farbe) => { g.lineStyle(dicke, farbe, 1); for (let i = 1; i < punkte.length; i++) g.lineBetween(...punkte[i - 1], ...punkte[i]); g.fillStyle(farbe, 1); for (const q of punkte) g.fillCircle(...q, dicke / 2); };
// art: 'torwart' oder 'schuetze'. Liefert einen Behälter mit haltung(name, seite, augen): seite -1 spiegelt, augen -1/0/1 aus Sicht des Betrachters.
export function elfermann(sz, art, trikot, haar = 0x4a2f1d) {
  const c = sz.add.container(0, 0), g = sz.add.graphics(); c.add(g); const vorn = art === 'torwart';
  c.haltung = (name, seite = 1, augen = 0, griff = 0) => {
    const p = name === 'greift' ? greift(griff) : (vorn ? TORWART : SCHUETZE)[name], m = seite < 0 ? -1 : 1, q = v => [v[0] * m, v[1]], hose = vorn ? 0x20242e : 0xf4f4f4;
    const arme = ['al', 'ar'].map(k => [[p.s[0] + (k === 'al' ? -20 : 20) * (name === 'flach' ? 0.2 : 1), p.s[1] + 4], ...p[k]].map(q)), beine = ['bl', 'br'].map(k => [[p.h[0] + (k === 'bl' ? -9 : 9), p.h[1]], ...p[k]].map(q));
    const [k, s, h] = [p.k, p.s, p.h].map(q); g.clear();
    const lagen = rand => { const d = rand ? 7 : 0, f = x => (rand ? TINTE : x);
      for (const b of beine) { strecke(g, b, 17 + d, f(HAUT)); strecke(g, [[(b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2], b[2]], 17 + d, f(trikot)); strecke(g, [b[2], [b[2][0] + (vorn ? 0 : 0), b[2][1] - 3]], 21 + d, f(TINTE)); strecke(g, [b[0], [b[0][0] * 0.4 + b[1][0] * 0.6, b[0][1] * 0.4 + b[1][1] * 0.6]], 26 + d, f(hose)); }
      strecke(g, [h, s], 50 + d, f(trikot)); strecke(g, [h, [h[0], h[1] + 2]], 46 + d, f(hose)); strecke(g, [[h[0] * 0.8 + s[0] * 0.2, h[1] * 0.8 + s[1] * 0.2], s], 50 + (rand ? 7 : 0), f(trikot));
      for (const a of arme) { strecke(g, a, 15 + d, f(vorn ? trikot : HAUT)); if (!vorn) strecke(g, [a[0], [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2]], 18 + d, f(trikot)); g.fillStyle(f(vorn ? 0xffffff : HAUT), 1).fillCircle(...a[2], (vorn ? 16 : 9) + d / 2); }
      g.fillStyle(f(HAUT), 1).fillCircle(...k, 25 + d / 2); };
    lagen(true); lagen(false);
    g.fillStyle(haar, 1);
    if (vorn) { // Haare, Brauen, große Augen, Schnauzbart
      g.slice(k[0], k[1] - 2, 26, Math.PI + 0.25, -0.25).fillPath(); const a = augen * 5;
      for (const x of [-9, 9]) { g.fillStyle(0xffffff, 1).fillCircle(k[0] + x, k[1] - 2, 8).lineStyle(1.5, TINTE, 1).strokeCircle(k[0] + x, k[1] - 2, 8).fillStyle(TINTE, 1).fillCircle(k[0] + x + a, k[1] - 2, 3.6); }
      g.lineStyle(5, haar, 1).lineBetween(k[0] - 17, k[1] - 14, k[0] - 3, k[1] - 12).lineBetween(k[0] + 3, k[1] - 12, k[0] + 17, k[1] - 14).fillStyle(haar, 1).fillEllipse(k[0] - 8, k[1] + 11, 20, 9).fillEllipse(k[0] + 8, k[1] + 11, 20, 9);
    } else if (p.blick) { // Kopf zur Seite gedreht: Gesicht im Profil
      g.slice(k[0], k[1], 26, m > 0 ? Math.PI * 0.45 : -Math.PI * 0.4, m > 0 ? -Math.PI * 0.4 : Math.PI * 0.55, m > 0 ? false : true).fillPath(); g.fillStyle(HAUT, 1).fillTriangle(k[0] + m * 22, k[1] - 6, k[0] + m * 35, k[1] + 3, k[0] + m * 22, k[1] + 6).fillStyle(0xffffff, 1).fillCircle(k[0] + m * 14, k[1] - 5, 6).fillStyle(TINTE, 1).fillCircle(k[0] + m * 17, k[1] - 5, 3);
    } else g.fillCircle(k[0], k[1] - 3, 26);
    if (name === 'zittert') g.fillStyle(0x8fd8ff, 1).fillCircle(k[0] + 36, k[1] - 8, 5).fillCircle(k[0] - 38, k[1] + 4, 4).fillCircle(k[0] + 42, k[1] + 12, 4);
    c.name = name; return c;
  };
  return c.haltung(vorn ? 'bereit' : 'steht');
}
// Kopf in der Schützenwahl. bild: 0 meldet sich, 1 ruhig, 2 nervös, 3 schaut weg, 4 tut verletzt, 5 wütend, 6 eitel, 7 müde
export function elferkopf(sz, x, y, bild, trikot, haar) {
  const g = sz.add.graphics({ x, y }), l = (a, b, c, d, w = 3) => g.lineStyle(w, TINTE, 1).lineBetween(a, b, c, d), auge = (ax, ay, r = 3) => g.fillStyle(TINTE, 1).fillCircle(ax, ay, r), gross = [2].includes(bild), zu = [1, 6, 7].includes(bild);
  g.fillStyle(TINTE, 1).fillRoundedRect(-27, 14, 54, 20, 9).fillStyle(trikot, 1).fillRoundedRect(-24, 17, 48, 17, 7).fillStyle(TINTE, 1).fillCircle(0, 0, 23).fillStyle(HAUT, 1).fillCircle(0, 0, 20.5).fillStyle(haar, 1).slice(0, -1, 21.5, Math.PI + (bild === 6 ? 0.1 : 0.35), bild === 6 ? -0.1 : -0.35).fillPath();
  for (const s of [-1, 1]) if (zu) l(s * 11, 0, s * 4, 0); else { g.fillStyle(0xffffff, 1).fillCircle(s * 7.5, -1, gross ? 6.5 : 5); auge(s * 7.5 + (bild === 3 ? 3 : 0), bild === 3 ? -3 : -1, gross ? 2 : 2.6); }
  if (bild === 5) { l(-13, -10, -3, -5, 4); l(13, -10, 3, -5, 4); } if (bild === 4) { l(-13, -6, -3, -10); l(13, -6, 3, -10); }
  g.lineStyle(3, TINTE, 1); g.beginPath(); if ([0, 6].includes(bild)) g.arc(0, 6, 7, 0.2, Math.PI - 0.2); else if ([2, 4, 5].includes(bild)) g.arc(0, 15, 6, Math.PI + 0.3, -0.3); else if (bild === 3) g.arc(3, 10, 3, 0, Math.PI * 2); else { g.moveTo(-5, 10); g.lineTo(5, 10); } g.strokePath();
  if (bild === 2 || bild === 7) g.fillStyle(0x8fd8ff, 1).fillCircle(21, -12, 4).fillCircle(-22, -6, 3); if (bild === 7) g.fillStyle(0xe06a6a, 1).fillEllipse(2, 14, 7, 9);
  return g;
}
