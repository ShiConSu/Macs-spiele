/*
  SARKH – SPIEL-TECHNIK
  =====================
  Die wichtigsten Ideen:
  1. ZUSTAND: Ein einziges Objekt "z" merkt sich alles (Raum, Inventar,
     Merker, Makel). Alles andere wird daraus abgeleitet und neu gezeichnet.
  2. SPIELSCHLEIFE: schleife() läuft ca. 60-mal pro Sekunde, bewegt Sard
     und malt die Bühne neu.
  3. KLICK → LAUFEN → HANDELN: Wer auf einen Hotspot klickt, schickt Sard
     zu dessen Standpunkt. Erst wenn er ankommt, wird die Aktion ausgeführt.
  4. MAKEL-REGEL: ERZWINGEN wird zentral in erzwingen() geprüft.
  5. BILDER MIT FALLBACK: Fehlt ein Bild, malt das Spiel einen Platzhalter.
*/

const BREITE = 960, HOEHE = 540;
const canvas = document.getElementById('buehne');
const ctx = canvas.getContext('2d');

// ------------------------------------------------------------------ Zustand
let z;
function neuerZustand() {
  return { raum: 'richtplatz', inventar: ['veyra'], merker: {}, makel: {}, ende: false };
}

const sard = { x: 0, y: 0, dir: 's', ziel: null, danach: null, weg: 0, laeuft: false };
let verb = null;        // gewähltes Verb (null = "Gehe zu")
let item = null;        // erster Gegenstand bei BENUTZEN/KOMBINIEREN/GEBEN
let hover = null;       // Name unter der Maus
let maus = { x: 0, y: 0 };
let debug = false;      // Hotspots anzeigen (Taste H)
let raumTitelBis = 0;

// ------------------------------------------------------------------ Bilder
// Versucht ein Bild zu laden. Gibt das Bild zurück oder null, wenn es fehlt.
function ladeBild(src) {
  return new Promise(ok => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

const BILDER = { hintergrund: {}, figuren: {}, items: {}, sard: { walk: {}, idle: {} } };
const RICHTUNGEN = ['o', 'so', 's', 'sw', 'w', 'nw', 'n', 'no'];
// Fehlt eine Richtung, nehmen wir die gespiegelte Gegenrichtung (W = gespiegeltes O).
const SPIEGEL = { o: 'w', w: 'o', so: 'sw', sw: 'so', no: 'nw', nw: 'no' };

// Lädt sard_<state>_<dir>_f01.png, f02 … bis eines fehlt (höchstens 8).
async function ladeFrames(state, dir) {
  const frames = [];
  for (let i = 1; i <= 8; i++) {
    const nr = String(i).padStart(2, '0');
    const img = await ladeBild(`assets/sard/sard_${state}_${dir}_f${nr}.png`);
    if (!img) break;
    frames.push(img);
  }
  return frames;
}

async function ladeAlleBilder() {
  const auftraege = [];
  for (const [id, raum] of Object.entries(RAEUME)) {
    auftraege.push(ladeBild(raum.bild).then(img => BILDER.hintergrund[id] = img));
    for (const f of raum.figuren) auftraege.push(ladeBild(f.bild).then(img => BILDER.figuren[f.id] = img));
  }
  for (const id of Object.keys(ITEMS)) auftraege.push(ladeBild(`assets/items/${id}.png`).then(img => BILDER.items[id] = img));
  for (const state of ['walk', 'idle'])
    for (const dir of RICHTUNGEN)
      auftraege.push(ladeFrames(state, dir).then(fr => BILDER.sard[state][dir] = fr));
  await Promise.all(auftraege);
  zeigeInventar();
  console.log('SARKH Bilder:', bildStatus());
}

// Sucht die passenden Frames: eigene Richtung → gespiegelt → nächstliegende Richtung
// → (bei idle) erster Geh-Frame. Nur wenn gar nichts da ist: Platzhalter.
function framesGenau(state, dir) {
  const eigene = BILDER.sard[state][dir];
  if (eigene && eigene.length) return { frames: eigene, spiegeln: false };
  const g = SPIEGEL[dir];
  if (g && BILDER.sard[state][g] && BILDER.sard[state][g].length) return { frames: BILDER.sard[state][g], spiegeln: true };
  return null;
}
function sardFrames(state, dir) {
  const i = RICHTUNGEN.indexOf(dir);
  for (const schritt of [0, 1, -1, 2, -2, 3, -3, 4]) {       // erst genau, dann immer weiter weg
    const f = framesGenau(state, RICHTUNGEN[(i + schritt + 8) % 8]);
    if (f) return f;
  }
  if (state === 'idle') {
    const w = sardFrames('walk', dir);
    if (w) return { frames: [w.frames[0]], spiegeln: w.spiegeln };
  }
  return null;
}

function bildStatus() {
  const hg = Object.entries(BILDER.hintergrund).map(([k, v]) => `${k} ${v ? '✓' : '–'}`).join(', ');
  const walk = RICHTUNGEN.filter(d => BILDER.sard.walk[d] && BILDER.sard.walk[d].length).map(d => `${d.toUpperCase()}(${BILDER.sard.walk[d].length})`).join(' ') || 'keine';
  const idle = RICHTUNGEN.filter(d => BILDER.sard.idle[d] && BILDER.sard.idle[d].length).map(d => d.toUpperCase()).join(' ') || 'keine';
  const fig = Object.entries(BILDER.figuren).map(([k, v]) => `${k} ${v ? '✓' : '–'}`).join(', ');
  return `Hintergründe: ${hg} | Sard gehen: ${walk} | Sard stehen: ${idle} | Figuren: ${fig}`;
}

// ------------------------------------------------- Werkzeug "s" für daten.js
let zeilen = [];
function werkzeug() {
  return {
    raumId: z.raum,
    sard: t => zeilen.push(['Sard', t]),
    veyra: t => zeilen.push(['Veyra', t]),
    npc: (n, t) => zeilen.push([n, t]),
    hat: id => z.inventar.includes(id),
    gib: id => { if (!z.inventar.includes(id)) z.inventar.push(id); },
    weg: id => { z.inventar = z.inventar.filter(i => i !== id); },
    ist: m => !!z.merker[m],
    setze: m => { z.merker[m] = true; },
    makel: id => { z.makel[id] = true; },
    hatMakel: id => !!z.makel[id],
    raum: (id, x, y) => betreteRaum(id, x, y),
    ende: () => { z.ende = true; setTimeout(zeigeEnde, 1800); }
  };
}

// ------------------------------------------------------------------- Räume
const raum = () => RAEUME[z.raum];

function betreteRaum(id, x, y) {
  z.raum = id;
  const r = raum();
  sard.x = x ?? r.start.x; sard.y = y ?? r.start.y;
  sard.ziel = null; sard.danach = null; sard.laeuft = false;
  raumTitelBis = performance.now() + 2500;
}

function sichtbareHotspots() {
  const s = werkzeug();
  return raum().hotspots.filter(h => !h.sichtbar || h.sichtbar(s));
}
function ausgangAktiv(h) {
  return h.ausgang && (!h.ausgang.wenn || z.merker[h.ausgang.wenn]);
}
function hotspotName(h) { return ausgangAktiv(h) ? h.ausgang.name : h.name; }

function findeHotspot(x, y) {
  return sichtbareHotspots().find(h =>
    x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h);
}

// --------------------------------------------------------- Aktionen ausführen
function regelFuer(v, a, b) {
  return REGELN.find(r => r.verb === v && ((r.a === a && r.b === b) || (r.a === b && r.b === a)));
}

function fuehreAus(v, ziel, mitItem) {
  zeilen = [];
  const s = werkzeug();
  const zielId = ziel.id;

  if (ziel.sperre && ['ÖFFNEN', 'BENUTZEN', 'ERZWINGEN', 'BEWEGEN'].includes(v) && ziel.sperre(s)) {
    // Ein NPC blockiert die Aktion – Text wurde schon ausgegeben.
  } else if (mitItem) {
    if (mitItem === 'veyra' && v === 'GEBEN') s.veyra('Versuch es. Ich bitte darum.');
    else {
      // BENUTZEN von zwei Gegenständen behandeln wir wie KOMBINIEREN.
      const regel = regelFuer(v, mitItem, zielId) || (v === 'BENUTZEN' && regelFuer('KOMBINIEREN', mitItem, zielId));
      if (regel) regel.dann(s); else absage(v, s);
    }
  } else if (ausgangAktiv(ziel) && ['ÖFFNEN', 'BENUTZEN', 'BEWEGEN'].includes(v)) {
    s.raum(ziel.ausgang.ziel, ziel.ausgang.x, ziel.ausgang.y);
  } else if (v === 'ERZWINGEN') {
    erzwingen(ziel, s);
  } else if (typeof ziel[v] === 'function') {
    ziel[v](s);
  } else {
    absage(v, s);
  }
  zeigeDialog(zeilen);
  zeigeInventar();
}

// DIE MAKEL-REGEL – an genau einer Stelle im Spiel.
function erzwingen(ziel, s) {
  const def = ziel.ERZWINGEN;
  if (typeof def === 'function') return def(s);          // eigene Sonderreaktion
  if (!def || !def.makel) return absage('ERZWINGEN', s);   // makelloses Ding → abgeblockt
  if (def.fertig && s.ist(def.fertig)) return s.sard('Das ist schon gebrochen.');
  if (s.hatMakel(def.makel)) def.erfolg(s);
  else def.ohneMakel(s);
}

let absageZaehler = 0;
function absage(v, s) {
  const liste = ABSAGEN[v] || ['Nein.'];
  s.sard(liste[Math.floor(Math.random() * liste.length)]);
  if (++absageZaehler % 3 === 0) s.veyra(VEYRA_SPOTT[Math.floor(Math.random() * VEYRA_SPOTT.length)]);
}

// ----------------------------------------------------------------- Klicks
function klickBuehne(x, y) {
  if (z.ende) return;
  const h = findeHotspot(x, y);
  if (!h) {                                    // Boden: einfach hinlaufen
    laufe(begrenze(x, y), null);
    setzeVerb(null);
    return;
  }
  if (!verb) {                                 // "Gehe zu" – bei Ausgängen Raum wechseln
    laufe(h.stand, ausgangAktiv(h)
      ? () => { betreteRaum(h.ausgang.ziel, h.ausgang.x, h.ausgang.y); zeigeDialog([]); }
      : null);
    return;
  }
  if (VERB_ZWEI[verb] && !item && verb !== 'BENUTZEN') {
    zeigeDialog([['', `Wähle zuerst einen Gegenstand im Inventar.`]]);
    return;
  }
  const v = verb, i = item;
  laufe(h.stand, () => fuehreAus(v, h, i), h);
  setzeVerb(null);
}

function klickItem(id) {
  if (z.ende) return;
  const obj = Object.assign({ id }, ITEMS[id]);
  if (VERB_ZWEI[verb]) {
    if (!item) { item = id; zeigeAktionszeile(); zeigeInventar(); return; }
    if (item === id) { item = null; zeigeAktionszeile(); zeigeInventar(); return; }
    fuehreAus(verb, obj, item);
  } else {
    fuehreAus(verb || 'BETRACHTEN', obj, null);
  }
  setzeVerb(null);
}

// ------------------------------------------------------------------ Laufen
function begrenze(x, y) {
  const b = raum().begehbar;
  return { x: Math.max(b.x, Math.min(b.x + b.w, x)), y: Math.max(b.y, Math.min(b.y + b.h, y)) };
}

function laufe(ziel, danach, blickAuf) {
  sard.ziel = begrenze(ziel.x, ziel.y);
  sard.danach = danach;
  sard.blickAuf = blickAuf || null;
}

// Winkel → eine von 8 Richtungen. Bildschirm-y zeigt nach unten, darum ist S = 90°.
function richtung(dx, dy) {
  const idx = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return RICHTUNGEN[(idx + 8) % 8];
}

// Perspektive: weiter hinten (kleineres y) = kleiner.
function skala(y) {
  const b = raum().begehbar;
  const t = Math.max(0, Math.min(1, (y - b.y) / b.h));
  return 0.82 + 0.28 * t;
}

function aktualisiere(dt) {
  if (!sard.ziel) return;
  const dx = sard.ziel.x - sard.x, dy = sard.ziel.y - sard.y;
  const dist = Math.hypot(dx, dy);
  const tempo = 170 * skala(sard.y);
  if (dist < 2) {
    sard.x = sard.ziel.x; sard.y = sard.ziel.y;
    sard.ziel = null; sard.laeuft = false; sard.weg = 0;
    if (sard.blickAuf) {                       // zum Objekt drehen
      const r = sard.blickAuf.rect;
      sard.dir = richtung(r.x + r.w / 2 - sard.x, (r.y + r.h) - sard.y);
    }
    const f = sard.danach; sard.danach = null;
    if (f) f();
    return;
  }
  const schritt = Math.min(dist, tempo * dt);
  sard.x += dx / dist * schritt;
  sard.y += dy / dist * schritt;
  sard.weg += schritt;                         // Frame hängt am gelaufenen Weg, nicht an der Zeit
  sard.dir = richtung(dx, dy);
  sard.laeuft = true;
}

// ------------------------------------------------------------------ Zeichnen
const platzhalterCache = {};

function zeichne(jetzt) {
  ctx.clearRect(0, 0, BREITE, HOEHE);
  const bg = BILDER.hintergrund[z.raum];
  if (bg) ctx.drawImage(bg, 0, 0, BREITE, HOEHE);
  else {
    if (!platzhalterCache[z.raum]) platzhalterCache[z.raum] = PLATZHALTER[z.raum]();
    ctx.drawImage(platzhalterCache[z.raum], 0, 0);
  }
  ZUSTANDS_DETAILS[z.raum](ctx, werkzeug(), !bg);

  // Figuren und Sard nach y sortiert zeichnen (wer weiter vorne steht, verdeckt).
  const s = werkzeug();
  const liste = raum().figuren.map(f => ({ y: f.y, mal: () => zeichneFigur(f, s) }));
  liste.push({ y: sard.y, mal: zeichneSard });
  liste.sort((a, b) => a.y - b.y).forEach(e => e.mal());

  // Vignette für Stimmung
  const v = ctx.createRadialGradient(BREITE / 2, HOEHE / 2, 200, BREITE / 2, HOEHE / 2, 620);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, BREITE, HOEHE);

  if (jetzt < raumTitelBis) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (raumTitelBis - jetzt) / 600);
    ctx.font = 'italic 28px Georgia, serif'; ctx.fillStyle = '#e8dcc4';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
    ctx.fillText(raum().name, 30, 50);
    ctx.restore();
  }
  if (debug) zeichneDebug();
}

function zeichneSard() {
  const sk = skala(sard.y);
  const hoehe = 200 * sk;
  const state = sard.laeuft ? 'walk' : 'idle';
  const fr = sardFrames(state, sard.dir);
  if (fr) {
    const n = fr.frames.length;
    const i = state === 'walk' ? Math.floor(sard.weg / 14) % n : 0;
    const img = fr.frames[i];
    const breite = img.width * (hoehe / img.height);
    ctx.save();
    ctx.translate(sard.x, sard.y);             // Fuß-Pivot: unten Mitte des Bildes
    if (fr.spiegeln) ctx.scale(-1, 1);
    ctx.drawImage(img, -breite / 2, -hoehe, breite, hoehe);
    ctx.restore();
  } else {
    malePlatzhalterSard(ctx, sard.x, sard.y, hoehe, sard.dir, sard.laeuft ? sard.weg / 14 : 0, sard.laeuft);
  }
  // Schatten
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(sard.x, sard.y, 26 * sk, 7 * sk, 0, 0, Math.PI * 2); ctx.fill();
}

function zeichneFigur(f, s) {
  const img = BILDER.figuren[f.id];
  if (!img && f.imBild && BILDER.hintergrund[z.raum]) return;   // Figur ist schon ins Hintergrundbild gemalt
  const kniet = f.id === 'wache' && s.ist('wacheVerwirrt');
  const h = kniet ? f.h * 0.62 : f.h;
  if (img) {
    const b = img.width * (h / img.height);
    ctx.drawImage(img, f.x - b / 2, f.y - h, b, h);
  } else {
    malePlatzhalterFigur(ctx, f, h);
  }
}

function zeichneDebug() {
  ctx.save();
  ctx.lineWidth = 2; ctx.font = '12px monospace';
  const b = raum().begehbar;
  ctx.strokeStyle = 'rgba(80,200,255,.8)'; ctx.setLineDash([6, 4]);
  ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.setLineDash([]);
  for (const h of sichtbareHotspots()) {
    ctx.strokeStyle = 'rgba(255,210,0,.9)'; ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
    ctx.fillStyle = 'rgba(255,210,0,.9)'; ctx.fillText(h.id, h.rect.x + 3, h.rect.y + 13);
    ctx.beginPath(); ctx.arc(h.stand.x, h.stand.y, 4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(BREITE - 150, 8, 142, 22);
  ctx.fillStyle = '#fff'; ctx.fillText(`x ${Math.round(maus.x)}  y ${Math.round(maus.y)}`, BREITE - 142, 23);
  ctx.restore();
}

// ------------------------------------------------------------- Spielschleife
let letzte = performance.now();
function schleife(jetzt) {
  const dt = Math.min(0.05, (jetzt - letzte) / 1000);
  letzte = jetzt;
  aktualisiere(dt);
  zeichne(jetzt);
  requestAnimationFrame(schleife);
}

// --------------------------------------------------------------- Oberfläche
const elVerben = document.getElementById('verben');
const elInventar = document.getElementById('inventar');
const elAktion = document.getElementById('aktion');
const elDialog = document.getElementById('dialog');

function baueVerben() {
  elVerben.innerHTML = '';
  for (const v of VERBEN) {
    const b = document.createElement('button');
    b.textContent = v; b.dataset.verb = v;
    b.addEventListener('click', () => setzeVerb(verb === v ? null : v));
    elVerben.appendChild(b);
  }
}

function setzeVerb(v) {
  verb = v; item = null;
  elVerben.querySelectorAll('button').forEach(b => b.classList.toggle('aktiv', b.dataset.verb === v));
  zeigeAktionszeile(); zeigeInventar();
}

function zeigeAktionszeile() {
  let t = verb ? VERB_TEXT[verb] : 'Gehe zu';
  if (item) t += ` ${ITEMS[item].name} ${VERB_ZWEI[verb]}`;
  if (hover) t += ` ${hover}`;
  elAktion.textContent = t;
}

function zeigeInventar() {
  elInventar.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const id = z.inventar[i];
    const slot = document.createElement('button');
    slot.className = 'slot';
    if (id) {
      const it = ITEMS[id];
      const img = BILDER.items[id];
      slot.innerHTML = img
        ? `<img src="${img.src}" alt=""><span>${it.name}</span>`
        : `<i style="background:${it.farbe}"></i><span>${it.name}</span>`;
      if (item === id) slot.classList.add('gewaehlt');
      slot.addEventListener('click', () => klickItem(id));
      slot.addEventListener('mouseenter', () => { hover = it.name; zeigeAktionszeile(); });
      slot.addEventListener('mouseleave', () => { hover = null; zeigeAktionszeile(); });
    } else slot.disabled = true;
    elInventar.appendChild(slot);
  }
}

function zeigeDialog(liste) {
  elDialog.innerHTML = '';
  for (const [wer, text] of liste) {
    const p = document.createElement('p');
    p.className = 'sprecher-' + (wer || 'hinweis').toLowerCase().replace(/[^a-zäöüß]/g, '');
    p.innerHTML = wer ? `<b>${wer}:</b> ` : '';
    p.append(text);
    elDialog.appendChild(p);
  }
}

function zeigeEnde() {
  document.getElementById('ende').hidden = false;
}

function mausPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * BREITE / r.width, y: (e.clientY - r.top) * HOEHE / r.height };
}

canvas.addEventListener('mousemove', e => {
  maus = mausPos(e);
  const h = findeHotspot(maus.x, maus.y);
  hover = h ? hotspotName(h) : null;
  canvas.style.cursor = h ? 'pointer' : 'crosshair';
  zeigeAktionszeile();
});
canvas.addEventListener('click', e => { const p = mausPos(e); klickBuehne(p.x, p.y); });

document.addEventListener('keydown', e => {
  if (e.key === 'h' || e.key === 'H') toggleDebug();
  if (e.key === 'Escape') setzeVerb(null);
});
function toggleDebug() {
  debug = !debug;
  document.getElementById('bildstatus').textContent = debug ? bildStatus() : '';
}
document.getElementById('hotspots-knopf').addEventListener('click', toggleDebug);
document.getElementById('neustart').addEventListener('click', starte);
document.getElementById('nochmal').addEventListener('click', starte);

function starte() {
  z = neuerZustand();
  document.getElementById('ende').hidden = true;
  betreteRaum('richtplatz');
  setzeVerb(null);
  zeigeDialog([['Veyra', 'Salzkrone. Der Wind riecht nach Gehenkten. Du fühlst dich sicher wie zu Hause, nicht wahr?'],
               ['', 'Tipp: Verb wählen, dann auf die Szene oder einen Gegenstand klicken. Veyra im Inventar ansprechen gibt Hinweise.']]);
}

baueVerben();
starte();
ladeAlleBilder();
requestAnimationFrame(schleife);
