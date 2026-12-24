// Stadion als räumliches Bild: Abendhimmel, Dorf, Ränge mit Zuschauern, Rasen, Flutlicht mit Lichtschein, Gebäude, Bäume.
// Eine Szene in Metern (x längs, y quer, z hoch; das Spielfeld liegt um 0/0), eine Kamera, einmal als Textur gezeichnet.
// Genutzt von der Zentrale (Blick vom Rand), der Stadionseite (Blick von oben) und der Zeitung (Foto).
import { SCHAERFE } from './thema.js';

const zz = i => { const t = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return t - Math.floor(t); }; // fester Zufall, Bild bleibt gleich
const rgb = n => [n >> 16, (n >> 8) & 255, n & 255];
const misch = (a, b, t) => { const p = rgb(a), q = rgb(b); return (Math.round(p[0] + (q[0] - p[0]) * t) << 16) | (Math.round(p[1] + (q[1] - p[1]) * t) << 8) | Math.round(p[2] + (q[2] - p[2]) * t); };
const css = (n, a = 1) => `rgba(${rgb(n).join(',')},${a})`;

export const KAMERAS = {
  held: { von: [0, -92, 15], nach: [0, 12, 6], brenn: 0.92 },
  luft: { von: [0, -150, 112], nach: [0, 7, 0], brenn: 1.16 },
  foto: { von: [-62, -58, 11], nach: [14, 14, 4], brenn: 1.0 }
};
// Große Stadien (ab 5.000 Plätzen) haben Ränge auf allen vier Seiten, ab 25.000 einen zweiten Rang: Kamera weiter weg oder im Innenraum
const KAMERAS_GROSS = {
  held: { von: [0, -78, 17], nach: [0, 12, 9], brenn: 0.72 },
  luft: { von: [0, -196, 150], nach: [0, 4, 0], brenn: 1.14 },
  foto: { von: [-46, -52, 12], nach: [16, 14, 7], brenn: 0.8 }
};

// o: { kamera, ausbau: {steh 0–3, tribuene 0–2, dach, flutlicht, heim, shop, internat, heizung}, bau: Liste der Baustellen, farbe1, farbe2, voll: {steh, sitz} 0–1, umrisse }
// Liefert projizierte Punkte für Beschriftungen: ort(x, y, z) → [px, py] in der Bildgröße.
export function maleArena(c, B, H, o) {
  const gross = o.ausbau.gross ?? 0, cam = (gross ? KAMERAS_GROSS : KAMERAS)[o.kamera], a = o.ausbau, nacht = !!a.flutlicht;
  // ---------- Kamera ----------
  const sub = (p, q) => p.map((w, i) => w - q[i]), kreuz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const norm = p => { const l = Math.hypot(...p); return p.map(w => w / l); }, punkt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const vor = norm(sub(cam.nach, cam.von)), rechts = norm(kreuz(vor, [0, 0, 1])), hoch = kreuz(rechts, vor), f = cam.brenn * B;
  const tiefe = (x, y, z = 0) => punkt(sub([x, y, z], cam.von), vor);
  const pr = (x, y, z = 0) => { const d = sub([x, y, z], cam.von), t = Math.max(0.5, punkt(d, vor)); return [B / 2 + f * punkt(d, rechts) / t, H / 2 - f * punkt(d, hoch) / t, f / t]; };
  const NAH = 2;
  // Flächen an der Kameraebene abschneiden, damit nichts hinter der Kamera umklappt
  const flaeche = (pkte, farbe) => {
    const aus = [];
    pkte.forEach((p, i) => {
      const q = pkte[(i + 1) % pkte.length], tp = tiefe(...p), tq = tiefe(...q);
      if (tp >= NAH) aus.push(p);
      if ((tp >= NAH) !== (tq >= NAH)) { const s = (NAH - tp) / (tq - tp); aus.push([0, 1, 2].map(k => (p[k] ?? 0) + ((q[k] ?? 0) - (p[k] ?? 0)) * s)); }
    });
    if (aus.length < 3) return;
    c.beginPath(); aus.forEach((p, i) => { const [x, y] = pr(...p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
    c.fillStyle = farbe; c.fill();
  };
  const linie = (pkte, farbe, meter, min = 0.7) => {
    for (let i = 1; i < pkte.length; i++) {
      const p = pkte[i - 1], q = pkte[i]; if (tiefe(...p) < NAH || tiefe(...q) < NAH) continue;
      const u = pr(...p), v = pr(...q);
      c.strokeStyle = farbe; c.lineWidth = Math.max(min, meter * (u[2] + v[2]) / 2); c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); c.stroke();
    }
  };
  const bogen = (x, y, r, von = 0, bis = Math.PI * 2, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(von + (bis - von) * i / n), y + r * Math.sin(von + (bis - von) * i / n), 0]);
  const schein = (x, y, r, farbe, st = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(farbe, st)); g.addColorStop(0.25, css(farbe, st * 0.35)); g.addColorStop(1, css(farbe, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const hell = nacht ? 1 : 0.86; // Licht auf Rängen und Rasen

  // ---------- Himmel, Hügel, Dorf ----------
  const horizont = pr(0, 4000, 0)[1];
  const himmel = c.createLinearGradient(0, 0, 0, Math.max(60, horizont));
  if (nacht) { himmel.addColorStop(0, '#0a1730'); himmel.addColorStop(0.6, '#18365c'); himmel.addColorStop(1, '#2f5a80'); }
  else { himmel.addColorStop(0, '#16294a'); himmel.addColorStop(0.5, '#3a4c74'); himmel.addColorStop(0.82, '#a26a68'); himmel.addColorStop(1, '#e0a066'); }
  c.fillStyle = himmel; c.fillRect(0, 0, B, H);
  if (horizont > 10) {
    if (nacht) for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.12 + zz(i) * 0.45})`; const r = 0.5 + zz(i + 300) * 0.8; c.beginPath(); c.arc(zz(i + 100) * B, zz(i + 200) * horizont * 0.75, r, 0, 7); c.fill(); }
    // Wolkenbänder
    for (let i = 0; i < 9; i++) { const y = horizont * (0.3 + zz(i + 400) * 0.6), w = B * (0.18 + zz(i + 410) * 0.3), x = zz(i + 420) * B; c.save(); c.translate(x, y); c.scale(1, 0.07); schein(0, 0, w, nacht ? 0x5f83ad : 0xf0b38a, 0.16); c.restore(); }
    const huegel = (hh, farbe, s) => { c.fillStyle = farbe; c.beginPath(); c.moveTo(0, horizont + 4); for (let x = 0; x <= B; x += 6) c.lineTo(x, horizont - hh * (0.5 + 0.28 * Math.sin(x / B * 7 + s) + 0.16 * Math.sin(x / B * 17 + s * 2) + 0.05 * zz(Math.floor(x / 6) + s * 77))); c.lineTo(B, horizont + 4); c.fill(); };
    huegel(H * 0.1, nacht ? '#1a3350' : '#4a4a68', 1); huegel(H * 0.055, nacht ? '#11253a' : '#2c3550', 4);
    // Dorf mit Kirchturm und warmen Fenstern
    c.fillStyle = nacht ? '#0c1b2c' : '#222a40';
    for (let i = 0; i < 26; i++) {
      const x = B * (0.02 + 0.96 * zz(i + 500)), w = B * (0.012 + 0.012 * zz(i + 510)), h = H * (0.014 + 0.014 * zz(i + 520));
      c.fillStyle = nacht ? '#0c1b2c' : '#222a40'; c.fillRect(x, horizont - h, w, h + 3); c.beginPath(); c.moveTo(x - 1, horizont - h); c.lineTo(x + w / 2, horizont - h * 1.7); c.lineTo(x + w + 1, horizont - h); c.fill();
      if (zz(i + 530) > 0.3) { c.fillStyle = 'rgba(255,205,120,0.85)'; c.fillRect(x + w * 0.3, horizont - h * 0.7, Math.max(1, w * 0.16), Math.max(1, h * 0.3)); }
    }
    const kx = B * 0.2, kh = H * 0.075; c.fillStyle = nacht ? '#0c1b2c' : '#222a40'; c.fillRect(kx, horizont - kh, B * 0.012, kh); c.beginPath(); c.moveTo(kx - 1, horizont - kh); c.lineTo(kx + B * 0.006, horizont - kh * 1.75); c.lineTo(kx + B * 0.012 + 1, horizont - kh); c.fill();
  }
  // ---------- Boden ----------
  const boden = c.createLinearGradient(0, Math.max(0, horizont), 0, H);
  if (nacht) { boden.addColorStop(0, '#12283a'); boden.addColorStop(1, '#0d2226'); } else { boden.addColorStop(0, '#33463f'); boden.addColorStop(1, '#1f3a30'); }
  c.fillStyle = boden; c.fillRect(0, Math.max(0, horizont), B, H);
  // Weg rund ums Feld, Zufahrt und Parkplatz
  const weg = nacht ? '#26364a' : '#57606a';
  flaeche([[-70, -52, 0], [70, -52, 0], [70, 52, 0], [-70, 52, 0]], nacht ? '#1c2e3c' : '#46554e');
  flaeche([[-70, 52, 0], [70, 52, 0], [70, 57, 0], [-70, 57, 0]], weg);
  flaeche([[-75, -57, 0], [-70, -57, 0], [-70, 57, 0], [-75, 57, 0]], weg); flaeche([[70, -57, 0], [75, -57, 0], [75, 57, 0], [70, 57, 0]], weg);
  // ---------- Spielfeld ----------
  const L = 52.5, Q = 34;
  flaeche([[-L - 5, -Q - 5, 0], [L + 5, -Q - 5, 0], [L + 5, Q + 5, 0], [-L - 5, Q + 5, 0]], css(misch(0x0d2a1e, 0x1f6a3c, hell * 0.8)));
  for (let i = 0; i < 14; i++) { const x = -L + i * 7.5; flaeche([[x, -Q, 0], [x + 7.5, -Q, 0], [x + 7.5, Q, 0], [x, Q, 0]], css(misch(0x0d2a1e, i % 2 ? 0x28804a : 0x216f3d, hell * 0.94))); }
  if (a.heizung) for (let i = 1; i < 12; i++) linie([[-L + 1, -Q + i * 5.6, 0], [L - 1, -Q + i * 5.6, 0]], 'rgba(255,170,90,0.10)', 0.7);
  const weiss = 'rgba(255,255,255,0.86)', st = 0.24;
  const rechteck = (x1, y1, x2, y2) => linie([[x1, y1, 0], [x2, y1, 0], [x2, y2, 0], [x1, y2, 0], [x1, y1, 0]], weiss, st);
  // lange Linien in Stücken, damit die Breite mit der Entfernung abnimmt
  const lang = (x1, y1, x2, y2) => linie(Array.from({ length: 13 }, (_, i) => [x1 + (x2 - x1) * i / 12, y1 + (y2 - y1) * i / 12, 0]), weiss, st);
  lang(-L, -Q, L, -Q); lang(-L, Q, L, Q); lang(-L, -Q, -L, Q); lang(L, -Q, L, Q); lang(0, -Q, 0, Q);
  linie(bogen(0, 0, 9.15), weiss, st); linie(bogen(0, 0, 0.25, 0, 7, 6), weiss, 0.4);
  for (const s of [-1, 1]) {
    rechteck(s * L, -20.16, s * (L - 16.5), 20.16); rechteck(s * L, -9.16, s * (L - 5.5), 9.16);
    linie(bogen(s * (L - 11), 0, 9.15, s < 0 ? -0.926 : Math.PI - 0.926, s < 0 ? 0.926 : Math.PI + 0.926, 14), weiss, st);
    linie(bogen(s * (L - 11), 0, 0.2, 0, 7, 6), weiss, 0.4);
    for (const q of [-1, 1]) linie(bogen(s * L, q * Q, 1, 0, 0, 1), weiss, st);
  }
  // Lichtflecken auf dem Rasen
  c.save(); c.globalCompositeOperation = 'lighter';
  const fleck = (x, y, r, farbe, s) => { const [px, py, m] = pr(x, y, 0), tief = Math.abs(pr(x, y + r, 0)[1] - pr(x, y - r, 0)[1]) / 2; c.save(); c.translate(px, py); c.scale(1, Math.max(0.05, tief / (r * m))); schein(0, 0, r * m, farbe, s); c.restore(); };
  if (nacht) { for (const x of [-34, 34]) for (const y of [-14, 14]) fleck(x, y, 40, 0xd8f0b0, 0.17); fleck(0, 0, 46, 0xe6f6d0, 0.16); } else fleck(20, 20, 70, 0xffb070, 0.2);
  c.restore();

  // ---------- Alles mit Höhe: von hinten nach vorn ----------
  const dinge = [], rein = (x, y, z, mal) => dinge.push([tiefe(x, y, z), mal]);
  const f1 = o.farbe1, f2 = o.farbe2, kleidung = [f1, f1, f2, 0xd9c6a5, 0x5b6b84, 0xb8443c, 0x37506f, 0xe8e8e8, 0x2b3140, 0x7a8b9c];
  const haut = [0xf0c8a4, 0xe2b48c, 0xc68e64, 0x8d5f42];
  const dunst = nacht ? 0x14304a : 0x6a5a68;
  let nr = 0;
  const mensch = (x, y, z, sitzt = false) => {
    nr++;
    if (tiefe(x, y, z) < NAH + 4) return;
    const h = sitzt ? 0.95 : 1.65, [px, py, m] = pr(x, y, z), licht = (nacht ? 0.8 : 0.72) + zz(nr + 5) * 0.2;
    const hemd = misch(0x0c1524, kleidung[Math.floor(zz(nr + 999) * kleidung.length)], licht), w = Math.max(1.1, 0.62 * m), hh = Math.max(1.6, h * m);
    c.fillStyle = css(hemd);
    if (m < 5) c.fillRect(px - w / 2, py - hh * 0.8, w, hh * 0.8); else { c.beginPath(); c.roundRect(px - w / 2, py - hh * 0.82, w, hh * 0.84, w * 0.35); c.fill(); }
    c.fillStyle = css(misch(0x0c1524, haut[Math.floor(zz(nr + 77) * haut.length)], licht)); c.beginPath(); c.arc(px, py - hh * 0.92, Math.max(0.65, 0.17 * m), 0, 7); c.fill();
    if (zz(nr + 41) > 0.955 && m > 1.6) { c.strokeStyle = css(misch(0x0c1524, f1, 0.95)); c.lineWidth = Math.max(1, 0.2 * m); c.beginPath(); c.moveTo(px - 0.7 * m, py - hh * 1.12); c.lineTo(px + 0.7 * m, py - hh * 1.12); c.stroke(); } // Schal
  };
  // Rang: seite N/S/O/W, von-bis längs, erste Reihe im Abstand d0, Reihen mit Tiefe und Stufenhöhe
  const rang = (seite, von, bis, d0, reihen, rt, rh, { sitz = null, voll = 0.5, z0 = 0, dach = 0, dicht = 0.62 } = {}) => {
    const P = (u, d, z) => (seite === 'N' ? [u, d, z] : seite === 'S' ? [u, -d, z] : seite === 'O' ? [d, u, z] : [-d, u, z]);
    const mitte = d0 + reihen * rt / 2, fern = tiefe(...P((von + bis) / 2, d0 + reihen * rt, 0)) > tiefe(...P((von + bis) / 2, d0, 0));
    const [mx, my] = P((von + bis) / 2, mitte, 0);
    rein(mx, my, 0, () => {
      const beton = nacht ? 0x51627a : 0x7d7a80, hinten = d0 + reihen * rt, oben = z0 + reihen * rh;
      if (z0 > 0) flaeche([P(von, d0, 0), P(bis, d0, 0), P(bis, d0, z0), P(von, d0, z0)], css(misch(0x0c1524, beton, 0.75)));
      // Seitenwangen
      const wange = u => { const p = [P(u, d0, 0), P(u, d0, z0 + rh)]; for (let r = 1; r <= reihen; r++) p.push(P(u, d0 + (r - 1) * rt, z0 + r * rh), P(u, d0 + r * rt, z0 + r * rh)); p.push(P(u, hinten, 0)); flaeche(p, css(misch(0x0c1524, beton, 0.42))); };
      wange(von); wange(bis);
      const reihe = r => {
        const d = d0 + r * rt, z = z0 + (r + 1) * rh, sf = sitz ? misch(0x0c1524, r % 2 ? misch(sitz, 0xffffff, 0.08) : sitz, 0.78) : misch(0x0c1524, beton, r % 2 ? 0.86 : 0.78);
        flaeche([P(von, d, z - rh), P(bis, d, z - rh), P(bis, d, z), P(von, d, z)], css(misch(sf, 0x000000, 0.28)));
        flaeche([P(von, d, z), P(bis, d, z), P(bis, d + rt, z), P(von, d + rt, z)], css(sf));
        const n = Math.floor((bis - von) / dicht);
        for (let i = 0; i < n; i++) {
          const u = von + (i + 0.5) * dicht; if (Math.abs(((u - von) % 14) - 7) < 0.8) continue; // Treppen
          nr += 3; if (zz(nr * 1.7) < voll) mensch(...P(u + (zz(nr) - 0.5) * 0.25, d + rt * 0.5, z), !!sitz);
        }
        for (let u = von + 7; u < bis; u += 14) flaeche([P(u - 0.7, d, z + 0.02), P(u + 0.7, d, z + 0.02), P(u + 0.7, d + rt, z + 0.02), P(u - 0.7, d + rt, z + 0.02)], css(misch(0x0c1524, 0xc8d2e0, 0.55)));
      };
      // Rückwand mit Banner
      const wand = () => { flaeche([P(von, hinten, 0), P(bis, hinten, 0), P(bis, hinten, oben + 1.1), P(von, hinten, oben + 1.1)], css(misch(0x0c1524, beton, fern ? 0.5 : 0.62)));
        if (!fern) { flaeche([P(von, hinten + 0.05, oben - 0.4), P(bis, hinten + 0.05, oben - 0.4), P(bis, hinten + 0.05, oben + 0.6), P(von, hinten + 0.05, oben + 0.6)], css(misch(0x0c1524, f1, 0.8))); } };
      if (fern) { wand(); for (let r = reihen - 1; r >= 0; r--) reihe(r); } else { for (let r = 0; r < reihen; r++) reihe(r); wand(); }
      // Geländer vorn
      linie([P(von, d0, z0 + rh + 1), P(bis, d0, z0 + rh + 1)], css(misch(0x0c1524, 0xdfe8f5, 0.75)), 0.09);
      for (let u = von; u <= bis + 0.01; u += (bis - von) / Math.max(2, Math.round((bis - von) / 5))) linie([P(u, d0, z0 + rh), P(u, d0, z0 + rh + 1)], css(misch(0x0c1524, 0xdfe8f5, 0.6)), 0.08);
      if (dach) {
        const zd = oben + dach, vorn = d0 - 1.5;
        for (let u = von + 1; u <= bis; u += (bis - von - 2) / 6) linie([P(u, hinten, 0), P(u, hinten, zd)], css(misch(0x0c1524, 0xaab8cc, 0.7)), 0.3);
        flaeche([P(von - 1, hinten + 1, zd), P(bis + 1, hinten + 1, zd), P(bis + 1, vorn, zd + 1.6), P(von - 1, vorn, zd + 1.6)], css(misch(0x0c1524, 0x8fa3bd, cam.von[2] > 40 ? 0.62 : 0.34), cam.von[2] > 40 ? 0.8 : 1));
        for (let u = von - 1; u <= bis + 1.01; u += (bis - von + 2) / 14) linie([P(u, hinten + 1, zd), P(u, vorn, zd + 1.6)], css(misch(0x0c1524, 0xc8d6ea, 0.6), 0.8), 0.16);
        flaeche([P(von - 1, vorn, zd + 0.7), P(bis + 1, vorn, zd + 0.7), P(bis + 1, vorn, zd + 1.7), P(von - 1, vorn, zd + 1.7)], css(misch(0x0c1524, f1, 0.95)));
        if (nacht) { c.save(); c.globalCompositeOperation = 'lighter'; for (let u = von + 4; u < bis; u += 8) { const [x, y, m] = pr(...P(u, vorn + 0.5, zd + 0.8)); schein(x, y, Math.max(3, 2.2 * m), 0xfff0c0, 0.5); } c.restore(); }
      }
    });
  };
  const umriss = (x1, y1, x2, y2, bau) => { if (!o.umrisse && !bau) return; rein((x1 + x2) / 2, (y1 + y2) / 2, 0, () => {
    const p = [[x1, y1, 0.05], [x2, y1, 0.05], [x2, y2, 0.05], [x1, y2, 0.05]];
    flaeche(p, bau ? 'rgba(255,207,74,0.22)' : 'rgba(200,220,255,0.05)');
    c.save(); c.setLineDash(bau ? [7, 5] : [4, 5]); const q = p.map(e => pr(...e)); c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.strokeStyle = bau ? 'rgba(255,207,74,0.95)' : 'rgba(200,220,255,0.28)'; c.lineWidth = bau ? 2.2 : 1.2; c.stroke(); c.restore();
    if (bau) { // Erdhaufen, Absperrung, Bagger
      const bx = (x1 + x2) / 2, by = (y1 + y2) / 2, [kx, ky, m] = pr(bx + 4, by, 0);
      c.fillStyle = '#6b5136'; c.beginPath(); c.ellipse(kx, ky, 3.4 * m, 1.5 * m, 0, Math.PI, 0); c.fill();
      const [gx, gy] = pr(bx - 4, by, 0); c.fillStyle = '#e8b32e'; c.beginPath(); c.roundRect(gx - 1.8 * m, gy - 2 * m, 3 * m, 1.4 * m, 2); c.fill(); c.fillRect(gx - 1.4 * m, gy - 3.2 * m, 1.4 * m, 1.4 * m);
      c.fillStyle = '#10151f'; c.beginPath(); c.roundRect(gx - 2 * m, gy - 0.8 * m, 3.4 * m, 0.8 * m, m * 0.4); c.fill();
      c.strokeStyle = '#e8b32e'; c.lineWidth = Math.max(1.5, 0.5 * m); c.beginPath(); c.moveTo(gx + m, gy - 1.8 * m); c.lineTo(gx + 3 * m, gy - 3.8 * m); c.lineTo(gx + 4.4 * m, gy - 1.2 * m); c.stroke();
    }
  }); };
  // Bande rund ums Feld und Zuschauer am Geländer
  const bande = (P, von, bis, x, y) => rein(x, y, 0, () => {
    const farben = [f1, 0xf2f2f2, 0x1f3f99, 0xf2c230, f1, 0x2f9e5b, 0xf2f2f2, 0xc8312f];
    for (let u = von, i = 0; u < bis - 0.1; u += 7, i++) { const fb = farben[i % farben.length], e = Math.min(bis, u + 6.8);
      flaeche([P(u, 0), P(e, 0), P(e, 0.95), P(u, 0.95)], css(misch(0x0c1524, fb, nacht ? 0.86 : 0.75)));
      flaeche([P(u + 1.4, 0.36), P(e - 1.4, 0.36), P(e - 1.4, 0.6), P(u + 1.4, 0.6)], css(fb === 0xf2f2f2 || fb === 0xf2c230 ? 0x1b2430 : 0xf4f7ff, 0.75)); }
  });
  bande((u, z) => [u, Q + 5, z], -L - 4, L + 4, 0, Q + 5); bande((u, z) => [-L - 5, u, z], -Q - 4, Q + 4, -L - 5, 0); bande((u, z) => [L + 5, u, z], -Q - 4, Q + 4, L + 5, 0);
  if (cam.von[2] > 40) bande((u, z) => [u, -Q - 5, z], -L - 4, L + 4, 0, -Q - 5);
  const voll = o.voll ?? { steh: 0.4, sitz: 0.4 };
  rein(0, Q + 6.4, 0, () => { for (let i = 0; i < 150; i++) if (zz(i + 7000) < voll.steh * 0.75 + 0.1) { const x = -L + i * 0.7; if (gross || (a.tribuene && Math.abs(x) < 34) || (!a.tribuene && Math.abs(x) < 15)) continue; mensch(x + zz(i + 7300) * 0.4, Q + 6 + zz(i + 7600) * 1.2, 0); } });
  // Großes Stadion: Stehplätze hinter den Toren, sonst Sitze. Die Seite vor der Kamera fehlt außer im Blick von oben.
  function grosseRaenge() {
    const sitz = misch(f1, 0x2a4a80, f1 > 0xd0d0d0 || f1 < 0x202020 ? 0.8 : 0.15), oben = cam.von[2] > 40;
    for (const [s, l, d0] of [['N', 54, 42], ['W', 40, 60.5], ['O', 40, 60.5], ...(oben ? [['S', 54, 42]] : [])]) {
      const kurve = s === 'W' || s === 'O', unten = 16, breit = gross > 1 ? l + 4 : l;
      rang(s, -l, l, d0, unten, 0.85, 0.46, { sitz: kurve ? null : sitz, voll: kurve ? voll.steh : voll.sitz, z0: 1, dicht: 0.95, dach: gross === 1 && a.dach && !(oben && s === 'S') ? 5 : 0 });
      if (gross > 1) rang(s, -breit, breit, d0 + unten * 0.85 - 2, 13, 0.9, 0.62, { sitz, voll: voll.sitz, z0: 10.5, dicht: 1.05, dach: oben ? 0 : 6 });
    }
    if (o.bau?.includes('tribuene')) umriss(-50, 72, 50, 80, true);
    if (o.bau?.includes('steh')) { umriss(-92, -36, -84, 36, true); umriss(84, -36, 92, 36, true); }
  }
  // Stehränge hinter den Toren (Stufe 1 und 2) und auf der Gegengeraden (Stufe 3)
  const steh = a.steh ?? 0, trib = a.tribuene ?? 0;
  if (gross) grosseRaenge();
  else for (const s of ['W', 'O']) {
    if (steh > 0) rang(s, -26, 26, 60.5, steh > 1 ? 14 : 7, 0.8, 0.42, { voll: voll.steh });
    else umriss(...(s === 'W' ? [-67, -26, -60, 26] : [60, -26, 67, 26]), o.bau?.includes('steh'));
    if (steh === 1) umriss(...(s === 'W' ? [-74, -26, -67, 26] : [67, -26, 74, 26]), o.bau?.includes('steh'));
  }
  if (gross) { /* siehe grosseRaenge */ } else if (steh > 2) rang('S', -40, 40, 41, 6, 0.8, 0.36, { voll: voll.steh }); else if (cam.von[2] > 40) umriss(-40, -47, 40, -41, steh === 2 && o.bau?.includes('steh'));
  // Sitztribüne auf der Nordseite; ohne Ausbau stehen dort ein paar Bankreihen
  const sitzfarbe = misch(f1, 0x2a4a80, f1 > 0xd0d0d0 || f1 < 0x202020 ? 0.8 : 0.15);
  if (gross) { /* siehe grosseRaenge */ } else if (trib) rang('N', trib > 1 ? -44 : -33, trib > 1 ? 44 : 33, 42, trib > 1 ? 17 : 10, 0.85, 0.5, { sitz: sitzfarbe, voll: voll.sitz, z0: 1, dach: a.dach ? 4.5 : 0 });
  else { rang('N', -14, 14, 42, 3, 0.9, 0.4, { sitz: sitzfarbe, voll: voll.sitz, dach: a.dach ? 3 : 0 }); if (o.bau?.includes('tribuene')) { umriss(-33, 46, -15, 51, true); umriss(15, 46, 33, 51, true); } }
  if (!gross && trib === 1 && o.bau?.includes('tribuene')) { umriss(-45, 42, -34, 53, true); umriss(34, 42, 45, 53, true); }
  if (o.bau?.includes('dach')) rein(0, 52, 0, () => { for (let u = -30; u <= 30; u += 10) linie([[u, 52, 0], [u, 52, 11]], 'rgba(255,207,74,0.9)', 0.3); linie([[-30, 52, 11], [30, 52, 11]], 'rgba(255,207,74,0.9)', 0.3); });
  // Tore mit Netz
  for (const s of [-1, 1]) rein(s * L, 0, 0, () => {
    const x = s * L, h = s * (L + 2);
    for (let i = 0; i <= 8; i++) { const y = -3.66 + i * 0.915; linie([[x, y, 2.44], [h, y, 1.6], [h, y, 0]], 'rgba(235,242,255,0.28)', 0.04, 0.5); }
    for (let i = 0; i <= 4; i++) linie([[h, -3.66, i * 0.4], [h, 3.66, i * 0.4]], 'rgba(235,242,255,0.28)', 0.04, 0.5);
    linie([[x, -3.66, 0], [x, -3.66, 2.44], [x, 3.66, 2.44], [x, 3.66, 0]], '#ffffff', 0.18, 1.2);
  });
  // Trainerbänke
  for (const s of [-1, 1]) rein(s * 12, Q + 3, 0, () => { const x1 = s * 12 - 3.5, x2 = s * 12 + 3.5; flaeche([[x1, Q + 3.8, 0], [x2, Q + 3.8, 0], [x2, Q + 3.8, 2], [x1, Q + 3.8, 2]], 'rgba(150,185,225,0.35)'); flaeche([[x1, Q + 3.8, 2], [x2, Q + 3.8, 2], [x2, Q + 2.4, 2.2], [x1, Q + 2.4, 2.2]], css(misch(0x0c1524, s < 0 ? f1 : 0xc8d6ea, 0.85))); for (let i = 0; i < 6; i++) mensch(x1 + 0.7 + i * 1.1, Q + 3.3, 0.1, true); });
  // Eckfahnen
  for (const x of [-L, L]) for (const y of [-Q, Q]) rein(x, y, 0, () => { linie([[x, y, 0], [x, y, 1.6]], '#e8eefc', 0.09); flaeche([[x, y, 1.6], [x + 0.9, y, 1.35], [x, y, 1.1]], css(misch(0x0c1524, f1 > 0xd0d0d0 ? 0xf2c230 : f1, 1))); });

  // Gebäude mit Satteldach und warmen Fenstern
  const haus = (id, x1, y1, x2, y2, h, wand, dachF, extra) => {
    if (!a[id]) return umriss(x1, y1, x2, y2, o.bau?.includes(id));
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    rein(mx, my, 0, () => {
      const L1 = misch(0x0c1524, wand, nacht ? 0.62 : 0.8), D1 = misch(0x0c1524, dachF, nacht ? 0.6 : 0.8);
      flaeche([[x1, y2, 0], [x2, y2, 0], [x2, y2, h], [x1, y2, h]], css(misch(L1, 0, 0.3)));
      flaeche([[x1, y1, 0], [x1, y2, 0], [x1, y2, h], [x1, my, h * 1.65], [x1, y1, h]], css(misch(L1, 0, 0.18)));
      flaeche([[x2, y1, 0], [x2, y2, 0], [x2, y2, h], [x2, my, h * 1.65], [x2, y1, h]], css(misch(L1, 0, 0.18)));
      flaeche([[x1, y1, 0], [x2, y1, 0], [x2, y1, h], [x1, y1, h]], css(L1));
      flaeche([[x1 - 0.8, y2 + 0.8, h - 0.3], [x2 + 0.8, y2 + 0.8, h - 0.3], [x2 + 0.8, my, h * 1.65], [x1 - 0.8, my, h * 1.65]], css(misch(D1, 0, 0.35)));
      flaeche([[x1 - 0.8, y1 - 0.8, h - 0.3], [x2 + 0.8, y1 - 0.8, h - 0.3], [x2 + 0.8, my, h * 1.65], [x1 - 0.8, my, h * 1.65]], css(D1));
      for (let k = 1; k < 5; k++) { const t = k / 5; linie([[x1 - 0.8, y1 - 0.8 + (my - y1 + 0.8) * t, h - 0.3 + (h * 0.65 + 0.3) * t], [x2 + 0.8, y1 - 0.8 + (my - y1 + 0.8) * t, h - 0.3 + (h * 0.65 + 0.3) * t]], 'rgba(0,0,0,0.18)', 0.12, 0.6); }
      const n = Math.max(3, Math.round((x2 - x1) / 4));
      for (let e = 0; e < (h > 5 ? 2 : 1); e++) for (let i = 0; i < n; i++) { const fx = x1 + (i + 0.5) * (x2 - x1) / n, z = 1.1 + e * 2.8; if (e === 0 && i === Math.floor(n / 2)) { flaeche([[fx - 0.8, y1 - 0.02, 0], [fx + 0.8, y1 - 0.02, 0], [fx + 0.8, y1 - 0.02, 2.4], [fx - 0.8, y1 - 0.02, 2.4]], '#3a2a1e'); continue; }
        flaeche([[fx - 0.9, y1 - 0.02, z], [fx + 0.9, y1 - 0.02, z], [fx + 0.9, y1 - 0.02, z + 1.4], [fx - 0.9, y1 - 0.02, z + 1.4]], zz(i + e * 9 + x1 * x1) > 0.2 ? '#ffd588' : '#31465f'); }
      extra?.();
      c.save(); c.globalCompositeOperation = 'lighter'; const [sx, sy, m] = pr(mx, y1 - 2, 0.8); schein(sx, sy, (x2 - x1) * 0.6 * m, 0xffb860, 0.16); c.restore();
    });
  };
  const xs = gross ? 12 : o.kamera === 'luft' ? 0 : 6;
  haus('heim', -76 - xs, 60, -52 - xs, 70, 4, 0xe8d8bc, 0x9a4632, () => { for (let i = 0; i < 4; i++) { const sx = -74 - xs + i * 6, [px, py, m] = pr(sx, 56.5, 2.4); c.fillStyle = css(misch(0x0c1524, i % 2 ? f1 : f2, 0.85)); c.beginPath(); c.moveTo(px - 1.7 * m, py); c.quadraticCurveTo(px, py - 1.8 * m, px + 1.7 * m, py); c.fill(); linie([[sx, 56.5, 0], [sx, 56.5, 2.5]], '#c8d2e0', 0.1); } });
  haus('shop', 52 + xs, 60, 74 + xs, 69, 3.6, 0xd9dfea, 0x3a4660, () => { const n = 11; for (let i = 0; i < n; i++) { const p = 52 + xs + i * 2, q = p + 2; flaeche([[p, 60, 3.3], [q, 60, 3.3], [q, 57.6, 2.5], [p, 57.6, 2.5]], css(misch(0x0c1524, i % 2 ? f1 : f2, 0.9))); } });
  haus('internat', ...(gross ? [-122, 58, -90, 68] : [-18, 66, 18, 76]), 6.6, 0xcfd9cf, 0x4b5a4a);
  // Bäume: Stamm, drei Kronenlagen, Licht von der Feldseite
  const baum = (x, y, g, i) => { if (tiefe(x, y) < 26) return; rein(x, y, 0, () => {
    const [px, py, m] = pr(x, y, 0), r = g * 0.42 * m, laub = nacht ? 0x1f4a3c : 0x3c6440, dunkel = nacht ? 0x0e2a28 : 0x24443a;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(px, py, r * 0.9, r * 0.25, 0, 0, 7); c.fill();
    c.fillStyle = '#2b2119'; c.fillRect(px - r * 0.1, py - g * 0.45 * m, r * 0.2, g * 0.45 * m);
    const lage = (dx, dy, s, fb) => { c.fillStyle = css(fb); c.beginPath(); for (let k = 0; k < 7; k++) { const w = k / 7 * Math.PI * 2 + zz(i * 9 + k), rr = r * s * (0.45 + zz(i * 13 + k) * 0.15), cx = px + dx * r + Math.cos(w) * r * s * 0.5, cy = py - g * 0.62 * m + dy * r + Math.sin(w) * r * s * 0.5; c.moveTo(cx + rr, cy); c.arc(cx, cy, rr, 0, 7); } c.fill(); };
    lage(0, 0, 1, dunkel); lage(x < 0 ? 0.12 : -0.12, -0.12, 0.78, misch(dunkel, laub, 0.6)); lage(x < 0 ? 0.24 : -0.24, -0.26, 0.48, laub);
  }); };
  for (let i = 0; i < 46; i++) { const x = -150 + i * 6.6 + zz(i + 800) * 4, y = 84 + zz(i + 830) * 22; baum(x, y, 8 + zz(i + 860) * 6, i); }
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) baum(s * (88 + zz(i + 900 + s) * 26), -46 + i * 11 + zz(i + 930) * 4, 7 + zz(i + 960 + s) * 5, i + 100 * (s + 2));
  // Parkplatz
  if (o.kamera === 'luft' && !gross) for (let i = 0; i < 9; i++) { const x = 79 + (i % 2) * 5.5, y = -34 + Math.floor(i / 2) * 5; if (zz(i + 60) > 0.75) continue; rein(x, y, 0, () => { const fb = [0xc8312f, 0xd8dde6, 0x2b5fb3, 0x2b3140, 0x8a8f99][Math.floor(zz(i + 70) * 5)]; flaeche([[x, y, 0.4], [x + 4.2, y, 0.4], [x + 4.2, y + 1.9, 0.4], [x, y + 1.9, 0.4]], css(misch(0x0c1524, fb, 0.75))); flaeche([[x, y, 0], [x + 4.2, y, 0], [x + 4.2, y, 0.9], [x, y, 0.9]], css(misch(0x0c1524, fb, 0.55))); flaeche([[x + 0.9, y + 0.1, 1.3], [x + 3.3, y + 0.1, 1.3], [x + 3.3, y + 1.8, 1.3], [x + 0.9, y + 1.8, 1.3]], css(misch(0x0c1524, 0x9fc2e8, 0.5))); }); }
  // Flutlichtmasten: Gittermast, geneigter Lampenträger, Schein
  const lampen = [];
  const mast = (x, y, h) => {
    if (tiefe(x, y) < 20) return;
    if (!nacht) { if (o.bau?.includes('flutlicht')) rein(x, y, 0, () => { linie([[x, y, 0], [x, y, h]], 'rgba(255,207,74,0.95)', 0.5, 1.5); }); return; }
    rein(x, y, 0, () => {
      const fuss = 1, kopf = 0.45, stahl = css(misch(0x0c1524, 0xb4c4da, 0.6));
      linie([[x - fuss, y, 0], [x - kopf, y, h]], stahl, 0.24, 1); linie([[x + fuss, y, 0], [x + kopf, y, h]], stahl, 0.24, 1);
      for (let k = 0; k < 9; k++) { const z1 = h * k / 9, z2 = h * (k + 1) / 9, w = z => fuss + (kopf - fuss) * z / h, s = k % 2 ? 1 : -1; linie([[x + s * w(z1), y, z1], [x - s * w(z2), y, z2]], stahl, 0.13, 0.7); }
      const neig = y > 0 ? -0.5 : 0.5;
      flaeche([[x - 3, y, h - 0.4], [x + 3, y, h - 0.4], [x + 3, y - neig, h + 3.4], [x - 3, y - neig, h + 3.4]], '#1a2536');
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const [px, py, m] = pr(x - 2.4 + k * 1.2, y - neig * r / 3, h + 0.3 + r * 1.2); if (y > 0 || cam.von[2] > 40) lampen.push([px, py, m]); c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(px, py, Math.max(1, 0.46 * m), 0, 7); c.fill(); }
    });
  };
  const mh = gross ? 34 + gross * 6 : o.kamera === 'held' ? 38 : 24, my = gross ? 60 : o.kamera === 'held' ? 44 : 58, mx = gross ? 70 : 62; // im Startbild höher und näher, damit die Lampen über den Wappen stehen
  for (const x of [-mx, mx]) for (const y of [gross ? -60 : -47, my]) mast(x, y, mh);
  dinge.sort((p, q) => q[0] - p[0]).forEach(([, mal]) => mal());

  // ---------- Licht über allem ----------
  if (nacht) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const x of [-mx, mx]) for (const y of cam.von[2] > 40 ? [gross ? -60 : -47, my] : [my]) {
      const [px, py, m] = pr(x, y, mh + 1.5), weit = cam.von[2] > 40;
      schein(px, py, (weit ? 17 : 34) * m, 0xcfe2ff, 0.34); schein(px, py, (weit ? 6 : 11) * m, 0xfff4cf, 0.7);
      // Lichtkegel zum Rasen, weich auslaufend
      for (let k = 0; k < 6; k++) {
        const zx = x * (0.1 + k * 0.13), zy = y > 0 ? 24 - k * 9 : -24 + k * 9, [qx, qy, qm] = pr(zx, zy, 0), w = 7 * qm, g = c.createLinearGradient(px, py, qx, qy);
        g.addColorStop(0, 'rgba(225,236,255,0.10)'); g.addColorStop(0.55, 'rgba(210,228,255,0.022)'); g.addColorStop(1, 'rgba(210,228,255,0)');
        const n = norm([qy - py, px - qx, 0]); c.fillStyle = g; c.beginPath(); c.moveTo(px - n[0] * m, py - n[1] * m); c.lineTo(px + n[0] * m, py + n[1] * m); c.lineTo(qx + n[0] * w, qy + n[1] * w); c.lineTo(qx - n[0] * w, qy - n[1] * w); c.fill();
      }
      // Linsenstern
      if (!weit) { for (const [dx, dy] of [[1, 0], [0, 1]]) { const l = 13 * m, g = c.createLinearGradient(px - dx * l, py - dy * l, px + dx * l, py + dy * l); g.addColorStop(0, 'rgba(255,250,225,0)'); g.addColorStop(0.5, 'rgba(255,250,225,0.5)'); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.fillRect(px - (dx ? l : 0.8), py - (dy ? l : 0.8), dx ? 2 * l : 1.6, dy ? 2 * l : 1.6); } }
    }
    c.restore();
  } else if (horizont > 10) { c.save(); c.globalCompositeOperation = 'lighter'; schein(B * 0.8, horizont - H * 0.02, B * 0.6, 0xff9a50, 0.32); c.restore(); }
  // Dunst am Horizont und dunkler Rand
  if (horizont > 10) { const g = c.createLinearGradient(0, horizont - H * 0.08, 0, horizont + H * 0.1); g.addColorStop(0, css(dunst, 0)); g.addColorStop(0.5, css(dunst, 0.22)); g.addColorStop(1, css(dunst, 0)); c.fillStyle = g; c.fillRect(0, horizont - H * 0.08, B, H * 0.18); }
  const rand = c.createRadialGradient(B / 2, H * 0.55, Math.min(B, H) * 0.5, B / 2, H * 0.55, Math.max(B, H) * 0.78); rand.addColorStop(0, 'rgba(5,10,20,0)'); rand.addColorStop(1, 'rgba(5,10,20,0.6)'); c.fillStyle = rand; c.fillRect(0, 0, B, H);
  return pr;
}

// Als Phaser-Textur, je Schlüssel nur neu gezeichnet, wenn sich am Stadion etwas ändert. Gibt die Projektion für Beschriftungen zurück.
export function arenaTextur(s, name, B, H, o, { radius = 0, danach = null } = {}) {
  const stand = JSON.stringify(o), alt = s.textures.exists(name) ? s.textures.get(name) : null;
  if (alt?.arenaStand === stand) return alt.arenaPr;
  if (alt) s.textures.remove(name);
  const q = SCHAERFE, t = s.textures.createCanvas(name, B * q, H * q), c = t.getContext();
  c.scale(q, q); c.beginPath(); c.roundRect(0, 0, B, H, radius); c.clip();
  t.arenaPr = maleArena(c, B, H, o); danach?.(c, B, H); t.arenaStand = stand;
  t.refresh();
  return t.arenaPr;
}
