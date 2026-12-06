/*
  SARKH – PLATZHALTER-GRAFIK
  ==========================
  Solange keine echten Bilder in assets/ liegen, malt dieser Code
  stimmungsvolle Ersatz-Szenen mit "Pinselstrichen" aus Zufallslinien.
  Sobald z. B. assets/hintergruende/richtplatz.jpg existiert, wird
  stattdessen das echte Bild gezeigt.
*/

// Zufall mit festem Startwert: jedes Mal dieselben "Pinselstriche".
function zufall(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

function leinwand() {
  const c = document.createElement('canvas');
  c.width = 960; c.height = 540;
  return c;
}

// Viele kurze, schräge Striche in einem Bereich – grobe Ölfarben-Textur.
function pinsel(g, rnd, x, y, w, h, farben, anzahl, laenge = 18, dicke = 4) {
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < anzahl; i++) {
    const px = x + rnd() * w, py = y + rnd() * h;
    const a = -0.6 + rnd() * 1.2 + (rnd() < 0.3 ? Math.PI / 2 : 0);
    const l = laenge * (0.5 + rnd());
    g.strokeStyle = farben[Math.floor(rnd() * farben.length)];
    g.globalAlpha = 0.12 + rnd() * 0.3;
    g.lineWidth = dicke * (0.5 + rnd());
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke();
  }
  g.restore();
}

function verlauf(g, y0, y1, stops) {
  const v = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([p, f]) => v.addColorStop(p, f));
  return v;
}

const PLATZHALTER = {
  richtplatz() {
    const c = leinwand(), g = c.getContext('2d'), rnd = zufall(7);
    // Himmel: Dämmerung in Rußschwarz und Karmesin
    g.fillStyle = verlauf(g, 0, 300, [[0, '#120d0c'], [0.55, '#3b1a14'], [1, '#7a3a22']]);
    g.fillRect(0, 0, 960, 300);
    pinsel(g, rnd, 0, 0, 960, 290, ['#2a1410', '#5a2418', '#8a4a2a', '#1a1010'], 900, 40, 7);
    // Meer in der Tiefe
    g.fillStyle = '#20262a'; g.fillRect(0, 255, 960, 60);
    pinsel(g, rnd, 0, 255, 960, 60, ['#3a4448', '#151a1d', '#5a5048'], 300, 30, 3);
    // Klippe / Kalksteinplateau
    g.fillStyle = verlauf(g, 280, 540, [[0, '#4a3a2c'], [1, '#231a14']]);
    g.beginPath(); g.moveTo(0, 300); g.lineTo(220, 285); g.lineTo(520, 300); g.lineTo(960, 290); g.lineTo(960, 540); g.lineTo(0, 540); g.fill();
    pinsel(g, rnd, 0, 290, 960, 250, ['#5a4634', '#2c2119', '#6e5a44', '#3a2c22', '#1a1410'], 1600, 22, 5);
    // Galgen
    g.fillStyle = '#1b1310';
    g.fillRect(140, 120, 16, 290); g.fillRect(140, 120, 120, 14); g.save();
    g.translate(156, 134); g.rotate(0.8); g.fillRect(0, 0, 50, 8); g.restore();
    // Altar
    g.fillStyle = '#7c6a52'; g.fillRect(400, 330, 140, 70);
    g.fillStyle = '#9a8668'; g.fillRect(392, 320, 156, 14);
    pinsel(g, rnd, 395, 320, 150, 80, ['#5a2a20', '#b5a080', '#4a3a2c'], 120, 10, 3);
    // Schacht im Boden
    g.fillStyle = '#0c0a09'; g.beginPath(); g.ellipse(315, 478, 56, 26, 0, 0, Math.PI * 2); g.fill();
    // Fackel beim Alchemisten
    const l = g.createRadialGradient(800, 280, 5, 800, 280, 220);
    l.addColorStop(0, 'rgba(255,170,80,.45)'); l.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = l; g.fillRect(560, 60, 400, 440);
    g.fillStyle = '#2a1a10'; g.fillRect(810, 260, 6, 160);
    g.fillStyle = '#ffb050'; g.beginPath(); g.arc(813, 256, 7, 0, 7); g.fill();
    return c;
  },

  zisterne() {
    const c = leinwand(), g = c.getContext('2d'), rnd = zufall(13);
    // Basaltgewölbe
    g.fillStyle = verlauf(g, 0, 400, [[0, '#07090a'], [1, '#1c2224']]);
    g.fillRect(0, 0, 960, 400);
    for (let x = 160; x < 720; x += 46) {
      g.fillStyle = rnd() < 0.5 ? '#151a1c' : '#1e2528';
      g.fillRect(x, 40 + rnd() * 30, 42, 300);
    }
    pinsel(g, rnd, 0, 0, 960, 400, ['#2a3236', '#0e1214', '#3a4448', '#141a1a'], 1400, 26, 5);
    // Lichtschacht von oben links
    const l = g.createLinearGradient(60, 0, 160, 420);
    l.addColorStop(0, 'rgba(170,190,200,.28)'); l.addColorStop(1, 'rgba(170,190,200,0)');
    g.fillStyle = l; g.beginPath(); g.moveTo(50, 0); g.lineTo(170, 0); g.lineTo(220, 420); g.lineTo(40, 420); g.fill();
    // Leiter
    g.strokeStyle = '#4a3020'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(80, 130); g.lineTo(80, 420); g.moveTo(130, 130); g.lineTo(130, 420); g.stroke();
    for (let y = 150; y < 420; y += 28) { g.beginPath(); g.moveTo(80, y); g.lineTo(130, y); g.stroke(); }
    // Wasser
    g.fillStyle = '#0b1416'; g.fillRect(0, 340, 960, 70);
    pinsel(g, rnd, 0, 340, 960, 70, ['#284046', '#0a1012', '#3a5a5a', '#152224'], 500, 40, 2);
    // Steinsims (begehbar)
    g.fillStyle = verlauf(g, 400, 540, [[0, '#262c2e'], [1, '#0c0f10']]);
    g.fillRect(0, 400, 960, 140);
    pinsel(g, rnd, 0, 400, 960, 140, ['#343c3e', '#101415', '#40484a'], 900, 22, 4);
    // Bronzetür
    g.fillStyle = verlauf(g, 110, 410, [[0, '#7a5530'], [1, '#3a2814']]);
    g.fillRect(750, 120, 130, 285);
    pinsel(g, rnd, 750, 120, 130, 285, ['#8a6a3a', '#3f6a5a', '#2a1a0c', '#a07a40'], 350, 14, 4);
    g.strokeStyle = '#2a1a0c'; g.lineWidth = 3; g.strokeRect(756, 126, 118, 273);
    // Sporen
    for (let i = 0; i < 40; i++) {
      g.fillStyle = ['#c8c8a0', '#9aa07a', '#e0dcc0'][i % 3];
      g.globalAlpha = 0.7;
      g.beginPath(); g.arc(420 + rnd() * 100, 310 + rnd() * 75, 3 + rnd() * 6, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }
};

// Zustands-Details: zeigen Rätsel-Fortschritt (werden auch über echte Bilder gelegt,
// solange es keine eigenen Zustandsbilder gibt).
const ZUSTANDS_DETAILS = {
  richtplatz(g, s, platzhalter) {
    if (platzhalter && !s.ist('strickGenommen')) {        // Gehenkter am Galgen
      g.strokeStyle = '#a08860'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(240, 134); g.lineTo(240, 190); g.stroke();
      g.fillStyle = '#2a201a'; g.fillRect(230, 200, 20, 80);
      g.beginPath(); g.arc(240, 195, 10, 0, 7); g.fill();
    }
    if (platzhalter && !s.ist('schaleGenommen')) {         // Knochenschale
      g.fillStyle = '#d8cfb8'; g.beginPath(); g.ellipse(470, 318, 22, 9, 0, 0, Math.PI); g.fill();
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(462, 318); g.lineTo(470, 326); g.lineTo(466, 330); g.stroke();
    }
    // Gitter über dem Schacht (Loch auch auf echtem Bild)
    if (!platzhalter) { g.fillStyle = 'rgba(5,4,4,.85)'; g.beginPath(); g.ellipse(315, 478, 56, 26, 0, 0, Math.PI * 2); g.fill(); }
    if (!s.ist('riegelOffen')) {
      g.strokeStyle = s.hatMakel('riegel') ? '#7a6a50' : '#6a7078'; g.lineWidth = 4;
      for (let x = 273; x <= 357; x += 14) { g.beginPath(); g.moveTo(x, 458); g.lineTo(x, 499); g.stroke(); }
      g.fillStyle = s.hatMakel('riegel') ? '#8a5a2a' : '#8a9098';
      g.fillRect(295, 471, 40, 10);
    } else {
      g.fillStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.ellipse(315, 478, 50, 22, 0, 0, Math.PI * 2); g.fill();
    }
  },
  zisterne(g, s, platzhalter) {
    if (s.ist('risseEntdeckt') || s.hatMakel('tuer')) {   // Haarrisse
      g.strokeStyle = s.hatMakel('tuer') ? '#9ad0a0' : 'rgba(20,10,5,.9)'; g.lineWidth = s.hatMakel('tuer') ? 2.5 : 1.2;
      g.beginPath(); g.moveTo(800, 180); g.lineTo(812, 230); g.lineTo(804, 270); g.lineTo(820, 320);
      g.moveTo(812, 230); g.lineTo(840, 250); g.stroke();
    }
    if (s.ist('tuerOffen')) {                               // Tür aufgebrochen, Astrolabium glimmt
      g.fillStyle = '#050505'; g.beginPath();
      g.moveTo(775, 150); g.lineTo(850, 140); g.lineTo(860, 400); g.lineTo(770, 400); g.fill();
      const t = performance.now() / 600;
      const l = g.createRadialGradient(805, 265, 2, 805, 265, 60);
      l.addColorStop(0, `rgba(200,190,170,${0.6 + 0.2 * Math.sin(t)})`); l.addColorStop(1, 'rgba(120,110,100,0)');
      g.fillStyle = l; g.fillRect(740, 200, 130, 130);
      g.strokeStyle = '#8a7a5a'; g.lineWidth = 2;
      g.beginPath(); g.arc(805, 265, 22, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(805, 265, 30, 10, t * 0.3, 0, 7); g.stroke();
    }
  }
};

// Sard als einfache Figur: Umhang, Kopf, Beine im Gehzyklus, Veyra an der Seite.
function malePlatzhalterSard(g, x, y, h, dir, phase, laeuft) {
  const sch = laeuft ? Math.sin(phase / 8 * Math.PI * 2) : 0;   // 8 Frames = 1 Zyklus
  const seitlich = { o: 1, so: 0.7, no: 0.7, w: -1, sw: -0.7, nw: -0.7, n: 0, s: 0 }[dir];
  const vonHinten = dir === 'n' || dir === 'no' || dir === 'nw';
  const k = h / 200;
  g.save(); g.translate(x, y); g.scale(k, k);
  // Beine
  g.strokeStyle = '#1a1512'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-8, -95); g.lineTo(-8 + sch * 16 * (seitlich || 0.4), -4);
  g.moveTo(8, -95); g.lineTo(8 - sch * 16 * (seitlich || 0.4), -4); g.stroke();
  // Veyra (hinter dem Körper, wenn er nach vorne schaut)
  const veyra = () => { g.strokeStyle = '#c9ccd1'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(22 * (seitlich >= 0 ? -1 : 1), -150); g.lineTo(30 * (seitlich >= 0 ? -1 : 1), -40); g.stroke(); };
  if (!vonHinten) veyra();
  // Umhang mit Fransen, schwingt verzögert
  const wehen = -seitlich * (laeuft ? 10 : 2) + sch * 3;
  g.fillStyle = '#211c19';
  g.beginPath(); g.moveTo(-20, -165); g.lineTo(20, -165);
  g.lineTo(30 + wehen, -60);
  for (let i = 0; i <= 6; i++) g.lineTo(30 + wehen - i * 10, -60 + (i % 2 ? 10 : 0));
  g.lineTo(-30 + wehen, -60); g.closePath(); g.fill();
  if (vonHinten) veyra();
  // Kopf, eisengraues Haar, stahlblaue Augen
  g.fillStyle = '#b79a80'; g.beginPath(); g.arc(seitlich * 3, -178, 13, 0, 7); g.fill();
  g.fillStyle = '#7d8084'; g.beginPath(); g.arc(seitlich * 3 - seitlich * 2, -183, 13, Math.PI, 0); g.fill();
  if (vonHinten) { g.beginPath(); g.arc(seitlich * 3, -178, 13, 0, 7); g.fill(); }
  else {
    g.fillStyle = '#7fc4ff';
    const ax = seitlich * 6;
    if (Math.abs(seitlich) < 1) { g.fillRect(ax - 6, -180, 3, 2); }
    g.fillRect(ax + 3, -180, 3, 2);
  }
  g.restore();
}

// NPC-Platzhalter: Kutten-Silhouette mit Kopf.
function malePlatzhalterFigur(g, f, h) {
  const k = h / 200;
  g.save(); g.translate(f.x, f.y); g.scale(k, k);
  g.fillStyle = f.farbe;
  g.beginPath(); g.moveTo(-18, -165); g.lineTo(18, -165); g.lineTo(32, 0); g.lineTo(-32, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-32, -40, 64, 40);
  g.fillStyle = f.id === 'malakor' ? '#e8e2d8' : '#a08670';
  g.beginPath(); g.arc(0, -178, 14, 0, 7); g.fill();
  if (f.id === 'wache') { g.strokeStyle = '#6a6058'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 0); g.lineTo(38, -230); g.stroke(); }
  if (f.id === 'soeldner') { g.fillStyle = '#6a7078'; g.fillRect(-20, -160, 40, 50); }
  g.restore();
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(f.x, f.y, 26 * k, 7 * k, 0, 0, Math.PI * 2); g.fill();
}
