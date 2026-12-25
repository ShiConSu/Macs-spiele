// Elfmeterschießen im Pokal zum Selberspielen: Angebot, Blick vom Punkt aufs Tor, Ergebnis zurück ins Spiel. Regeln in kern/elfmeter.js. sz ist die Szene Spiel.
// Eigener Schuss in zwei Schritten: Ein Klick legt das Ziel fest, dann lädt gedrückt halten die Kraft und Loslassen schießt. Beim Gegner läuft der Schütze an, solange man drückt, und Loslassen ist der Sprung. Vor dem Drücken steht die Zeit.
import { text, fett, zahl, passend, knopf, hauptknopf, tafel, abdunkeln, ton, spielsymbol, T, F, K } from '../ui.js';
import { BREITE, HOEHE } from '../daten.js';
import { vereinsDaten } from '../kern/liga.js';
import { ELFER } from '../daten/elfmeter.js';
import { spalte, wirSchiessen, dran, runde, freie, entscheidend, ruhe, wackeln, fadenkreuz, gruen, flugziel, lage, reichweite, gegnerziel, schiesse, springe, gewonnen } from '../kern/elfmeter.js';
import { elfermann, elferkopf } from '../ui/elfermann.js';

const TOR = { x: 256, y: 144, b: 768, h: 288 }, PUNKT = { x: 640, y: 634 }, LINIE = TOR.y + TOR.h, HAAR = [0x3a2418, 0x1b1512, 0xb5803a, 0x6b3a1e, 0x8d8d8d];
const PIXEL = z => ({ x: BREITE / 2 + z.x * TOR.b / 2, y: LINIE - z.y * TOR.h }), PFEIL = { '-1': 'links', 0: 'bleibt', 1: 'rechts' }, klemme = (x, a, b) => Math.max(a, Math.min(b, x));

export function bieteElferAn(sz, p, fertig) {
  const b = 700, h = 372, x = (BREITE - b) / 2, y = 164, zu = e => { sz.schliesseFenster(); fertig(e); }, f = sz.oeffneFenster([abdunkeln(sz, null, 0.7), tafel(sz, x, y, b, h).setInteractive()]);
  f.add([zahl(sz, x + 32, y + 42, 'Elfmeterschießen!', 36, T.akzent).setOrigin(0, 0.5), text(sz, x + b - 32, y + 42, `${sz.sp.tore[0]} : ${sz.sp.tore[1]} nach Verlängerung`, 28, T.text2).setOrigin(1, 0.5),
    text(sz, x + 32, y + 84, 'Alle schauen zu dir. Wer schießt, wohin und wie fest? Und wohin soll dein Torwart springen?', 28, T.text, { wordWrap: { width: b - 64 }, lineSpacing: 4 }),
    fett(sz, x + 32, y + 154, 'Schau genau hin: Torwart und Schützen verraten sich.', 28, T.gelb),
    text(sz, x + 32, y + 194, 'Erst das Ziel, dann die Kraft. Bis du klickst, steht die Zeit.', 28, T.text2),
    hauptknopf(sz, x + 32 + 155, y + 284, 310, 48, 'Ich übernehme', () => { sz.schliesseFenster(); spiele(sz, p, fertig); }), knopf(sz, x + b - 32 - 155, y + 284, 310, 48, 'Co-Trainer macht das', () => zu(null), { farbe: K.flaeche }),
    text(sz, x + b / 2, y + 336, 'Der Co-Trainer lässt schießen wie bisher, Schuss für Schuss im Ticker.', 24, T.leise).setOrigin(0.5)]);
  ton(sz, 'herzschlag', 0.5);
}

const hell = f => (f >> 16 & 255) * 0.3 + (f >> 8 & 255) * 0.59 + (f & 255) * 0.11, abstand = (a, b) => [16, 8, 0].reduce((s, k) => s + Math.abs((a >> k & 255) - (b >> k & 255)), 0);
// Vier Trikots, die man auseinanderhält: wir, sie, unser Torwart, ihr Torwart
function trikots(wir, sie) {
  const u = wir.farbe1, ihr = [sie.farbe1, sie.farbe2].find(f => abstand(f, u) > 230 && Math.abs(hell(f) - hell(u)) > 60) ?? (hell(u) > 128 ? 0x2b303c : 0xf7f7f7), tw = [0xffd21f, 0xb05cff, 0xff7ab8, 0x3fd0ff].sort((a, b) => Math.min(abstand(b, u), abstand(b, ihr)) - Math.min(abstand(a, u), abstand(a, ihr)));
  return [u, ihr, tw[0], tw[1]];
}
// Platzhalter-Kulisse, bis die gemalten Bilder da sind. Maße wie in den Bildvorlagen: Pfosten bei 20 und 80 %, Latte 20 %, Linie 60 %, Punkt 88 % der Höhe
function kulisse(sz, stufe) {
  const g = sz.add.graphics(), gross = stufe > 5 ? 2 : stufe > 2 ? 1 : 0; g.fillGradientStyle(0x0b1526, 0x0b1526, 0x1f3b5c, 0x1f3b5c, 1).fillRect(0, 0, BREITE, LINIE);
  if (gross) for (let y = gross > 1 ? 60 : 180, i = 0; y < 350; y += 18, i++) for (let x = (i % 2) * 11; x < BREITE; x += 22) g.fillStyle([0x2b3f5c, 0x3a4d68, 0x24364f, 0x4a5a70][(x * 7 + i * 5) % 4], 1).fillCircle(x, y, 8);
  else { g.fillStyle(0x12263a, 1); for (let x = 20; x < BREITE; x += 90) g.fillCircle(x, 330 - (x * 7 % 40), 60); for (const x of [90, 1130]) g.fillStyle(0x1a3048, 1).fillRect(x, 270, 90, 70).fillTriangle(x - 10, 270, x + 45, 225, x + 100, 270); }
  g.fillStyle(gross ? 0x14323a : 0x4a3a2a, 1).fillRect(0, 350, BREITE, LINIE - 350).lineStyle(2, 0x0a1220, 0.5); for (let x = 0; x < BREITE; x += gross ? 256 : 40) g.lineBetween(x, 350, x, LINIE);
  for (let i = 0, y = LINIE - 6; y < HOEHE; i++) { const h = 26 + i * 16; g.fillStyle(i % 2 ? 0x2f8a52 : 0x2a7f4a, 1).fillRect(0, y, BREITE, h); y += h; }
  g.fillStyle(0xffffff, 0.8).fillRect(0, LINIE - 3, BREITE, 5).lineStyle(5, 0xffffff, 0.6).lineBetween(120, LINIE, 10, 520).lineBetween(1160, LINIE, 1270, 520).lineBetween(10, 520, 1270, 520).fillEllipse(PUNKT.x, PUNKT.y, 46, 14);
  g.fillStyle(0x0a1220, 0.35).fillRect(TOR.x, TOR.y, TOR.b, TOR.h).lineStyle(1.5, 0xffffff, 0.28); for (let x = TOR.x + 24; x < TOR.x + TOR.b; x += 24) g.lineBetween(x, TOR.y, x, LINIE); for (let y = TOR.y + 24; y < LINIE; y += 24) g.lineBetween(TOR.x, y, TOR.x + TOR.b, y);
  g.fillStyle(0x0a1220, 1).fillRect(TOR.x - 13, TOR.y - 13, TOR.b + 26, 15).fillRect(TOR.x - 13, TOR.y - 13, 15, TOR.h + 15).fillRect(TOR.x + TOR.b - 2, TOR.y - 13, 15, TOR.h + 15).fillStyle(0xffffff, 1).fillRect(TOR.x - 10, TOR.y - 10, TOR.b + 20, 9).fillRect(TOR.x - 10, TOR.y - 10, 9, TOR.h + 10).fillRect(TOR.x + TOR.b + 1, TOR.y - 10, 9, TOR.h + 10);
  return g;
}
const wort = s => (s > 0.68 ? ['Sehr sicher', T.gut] : s > 0.5 ? ['Sicher', T.gut] : s > 0.34 ? ['Wacklig', T.gelb] : ['Gefährlich', T.schlecht]);

function spiele(sz, p, fertig) {
  const f = sz.oeffneFenster([abdunkeln(sz, null, 1), kulisse(sz, sz.stufe ?? 0)]), [fw, fs, twWir, twSie] = trikots(vereinsDaten(sz.seite.id), vereinsDaten(sz.gegner.id)), namen = [sz.sp.heim, sz.sp.gast].map(id => vereinsDaten(id).name);
  const keeper = [elfermann(sz, 'torwart', twWir, HAAR[0]), elfermann(sz, 'torwart', twSie, HAAR[2])], schuetzen = [elfermann(sz, 'schuetze', fw, HAAR[0]), elfermann(sz, 'schuetze', fs, HAAR[1])]; schuetzen.forEach(o => o.setScale(1.25));
  const kreuz = sz.add.graphics(), kopf = sz.add.container(0, 0), seiten = sz.add.container(0, 0), ball = spielsymbol(sz, 0, 0, 'ball', 40), mass = ball.scale;
  const ansage = fett(sz, BREITE / 2, 112, '', 28, T.gelb, { stroke: T.grund, strokeThickness: 6 }).setOrigin(0.5), flaeche = sz.add.rectangle(244, 90, 792, 570, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true }), hilfe = fett(sz, 24, 612, '', 28, T.text, { stroke: T.grund, strokeThickness: 6, lineSpacing: 2, wordWrap: { width: 400 } });
  f.add([...keeper, ball, ...schuetzen, kreuz, kopf, ansage, hilfe, flaeche, seiten]);
  // Phasen: 'wahl' (Zeit steht), 'fest' (Ziel steht, Kraft fehlt noch), 'laden' (gedrückt), 'film' (Ball fliegt), 'ende'
  let phase = 'wahl', wahl = -1, zeiger = { x: 0, y: 0.45 }, uhr = 0, seit = 0, schritte = 0, geflogen = false, fest = null, zeigt = null;
  const spaeter = (ms, tu) => sz.time.delayedCall(ms, () => { if (f.active) tu(); });
  f.add(knopf(sz, BREITE - 16 - 65, 688, 130, 40, 'Regeln', () => regeln(), { farbe: K.flaeche }));

  // Oben: Spielstand mit einem Punkt je Schuss
  function maleKopf() {
    kopf.removeAll(true); const g = sz.add.graphics().fillStyle(F.grund, 0.92).fillRect(0, 0, BREITE, 84); kopf.add([g, zahl(sz, BREITE / 2, 42, `${p.tore[0]} : ${p.tore[1]}`, 84).setOrigin(0.5)]);
    [0, 1].forEach(q => {
      const m = q ? 1 : -1, x = BREITE / 2 + m * 110; kopf.add(passend(fett(sz, x, 26, namen[q], 28, q === p.ich ? T.text : T.text2).setOrigin(q ? 0 : 1, 0.5), 400));
      const eigene = p.folge.filter(e => e[0] === q), von = Math.max(0, eigene.length - 5, eigene.length >= 5 && !p.ende && dran(p) === q ? eigene.length - 4 : 0);
      for (let i = 0; i < 5; i++) { const e = eigene[von + i], cx = x + m * 14 + m * (q ? i : 4 - i) * 32; g.lineStyle(2, F.leise, 0.8).strokeCircle(cx, 58, 10); if (e) { g.fillStyle(e[1] ? F.gut : F.schlecht, 1).fillCircle(cx, 58, 10).lineStyle(3, F.grund, 1); if (e[1]) g.lineBetween(cx - 5, 58, cx - 1, 62).lineBetween(cx - 1, 62, cx + 6, 53); else g.lineBetween(cx - 5, 53, cx + 5, 63).lineBetween(cx + 5, 53, cx - 5, 63); } }
    });
  }
  const blatt = (x, y, b, h, titel) => { seiten.add([tafel(sz, x, y, b, h, 0.94).setInteractive(), fett(sz, x + 12, y + 20, titel, 28).setOrigin(0, 0.5)]); };
  // Links: Wer schießt? Fünf, die am sichersten sind und noch nicht dran waren
  function maleWahl() {
    const liste = freie(p).sort((a, b) => p.wir.schuetzen[b].sicher - p.wir.schuetzen[a].sicher).slice(0, 5); if (!liste.includes(wahl)) wahl = liste[0];
    blatt(12, 100, 226, 476, 'Wer schießt?');
    liste.forEach((i, n) => {
      const s = p.wir.schuetzen[i], y = 142 + n * 66, [w, farbe] = wort(ruhe(p, s)), r = sz.add.rectangle(20, y, 210, 60, i === wahl ? F.flaecheHoch : F.flaeche).setOrigin(0).setRounded(8).setInteractive({ useHandCursor: true }); if (i === wahl) r.setStrokeStyle(3, F.akzent);
      r.on('pointerup', () => { if (phase !== 'wahl') return; wahl = i; ton(sz, 'klick', 0.35); male(); });
      seiten.add([r, elferkopf(sz, 52, y + 27, s.bild, fw, HAAR[(s.id ?? i) % 5]), passend(fett(sz, 86, y + 18, s.name, 28).setOrigin(0, 0.5), 138), text(sz, 86, y + 42, w, 24, farbe).setOrigin(0, 0.5)]);
    });
    seiten.add([fett(sz, 24, 478, p.wir.schuetzen[wahl].art, 28), text(sz, 24, 504, `„${p.wir.schuetzen[wahl].spruch}“`, 28, T.gelb, { wordWrap: { width: 204 }, lineSpacing: 2 })]);
  }
  // Rechts: was der gegnerische Torwart bisher gemacht hat
  function maleVerlauf() {
    blatt(1042, 100, 226, 300, passendName(p.sie.torwart)); seiten.add([text(sz, 1054, 146, 'Körper', 24, T.leise).setOrigin(0, 0.5), text(sz, 1120, 146, 'Augen', 24, T.leise).setOrigin(0, 0.5), text(sz, 1186, 146, 'Sprung', 24, T.leise).setOrigin(0, 0.5)]);
    const v = p.verlauf.slice(-6); if (!v.length) seiten.add(text(sz, 1054, 170, 'Noch nichts gesehen. Ein Zeichen ist meist ehrlich, das andere nicht. Welches?', 28, T.text2, { wordWrap: { width: 204 }, lineSpacing: 2 }));
    v.forEach((e, i) => [[1054, e.koerper, 'koerper'], [1120, e.augen, 'augen'], [1186, e.sprung]].forEach(([x, r, k]) => seiten.add(fett(sz, x, 178 + i * 34, PFEIL[r], 28, !k ? T.text : e.sprung && r === e.sprung ? T.gut : T.leise).setOrigin(0, 0.5))));
  }
  const passendName = n => (n.length > 14 ? n.slice(0, 13) + '.' : n);
  // Links: der Spickzettel über den gegnerischen Schützen
  function maleZettel() {
    const s = p.sie.schuetzen[p.jetzt.i], x = 16, y = 112, b = 222, h = 330, g = sz.add.graphics().fillStyle(0x000000, 0.35).fillRect(x + 6, y + 7, b, h).fillStyle(0xf3e7c6, 1).fillPoints([{ x, y: y + 5 }, { x: x + b, y }, { x: x + b - 4, y: y + h }, { x: x + 3, y: y + h - 5 }], true).lineStyle(1, 0xb9a877, 0.7).lineBetween(x + 4, y + h / 2, x + b - 4, y + h / 2 - 3).lineStyle(3, 0xb98a55, 0.35).strokeCircle(x + b - 40, y + h - 34, 20), tinte = '#211c1d'; // Papier mit Knick und Kaffeerand
    seiten.add([g, passend(fett(sz, x + 14, y + 26, s.name, 36, tinte).setOrigin(0, 0.5), b - 28), text(sz, x + 14, y + 56, 'Letzte 5 Elfmeter', 24, '#5c4f43').setOrigin(0, 0.5)]);
    ['Links', 'Mitte', 'Rechts'].forEach((n, i) => { const yy = y + 90 + i * 32; seiten.add(text(sz, x + 14, yy, n, 28, tinte).setOrigin(0, 0.5)); for (let k = 0; k < s.zettel[i]; k++) g.lineStyle(4, 0xb93a25, 1).lineBetween(x + 88 + k * 14, yy + 10, x + 92 + k * 14, yy - 10); });
    seiten.add(fett(sz, x + 14, y + 196, s.notiz, 28, tinte, { wordWrap: { width: b - 28 }, lineSpacing: 3 }));
  }
  // Zeichnet alles, was man vor dem Schuss wissen und anklicken kann
  function male() {
    seiten.removeAll(true); const wir = wirSchiessen(p); if (phase !== 'wahl') { hilfe.setText(phase === 'fest' ? 'Das Ziel steht. Jetzt gedrückt halten und im grünen Bereich loslassen!' : ''); if (phase === 'fest') ansage.setText(`Wie fest soll ${p.wir.schuetzen[wahl].name} schießen?`); if (phase === 'film') ansage.setText(''); return; }
    if (wir) { maleWahl(); maleVerlauf(); schuetzen[0].haltung(entscheidend(p) && p.wir.schuetzen[wahl].druck > 1.2 ? 'zittert' : 'steht'); } else maleZettel();
    const druck = entscheidend(p) ? ' Dieser Schuss kann alles entscheiden!' : ''; ansage.setText(wir ? `Runde ${runde(p)}: Wohin soll ${p.wir.schuetzen[wahl].name} schießen?${druck}` : `Runde ${runde(p)}: ${p.sie.schuetzen[p.jetzt.i].name} schießt. Wohin springt ${p.wir.torwart}?${druck}`);
    hilfe.setText(wir ? 'Klick, wenn das Fadenkreuz richtig steht. Danach kommt die Kraft.' : 'Handschuhe setzen und gedrückt halten: Er läuft an. Loslassen, wenn der Ring am Ball ist!');
  }
  // Aufstellung vor dem Schuss: Torwart auf der Linie, Schütze hinter dem Ball
  function neu() {
    phase = 'wahl'; geflogen = false; fest = zeigt = null; const wir = wirSchiessen(p), j = p.jetzt; keeper.forEach((k, i) => k.setVisible((i === 1) === wir).setPosition(BREITE / 2, LINIE + 2).setScale(1.08).setRotation(0)); schuetzen.forEach((s, i) => s.setVisible((i === 0) === wir).setPosition(PUNKT.x - 86, 702).setScale(1.25));
    if (wir) keeper[1].haltung('neigt', j.koerper, j.augen); else { keeper[0].haltung('bereit'); schuetzen[1].haltung('schaut', j.augen); }
    sz.tweens.killTweensOf(ball); f.moveAbove(ball, keeper[1]); ball.setPosition(PUNKT.x, PUNKT.y - 14).setScale(mass).setAngle(0); maleKopf(); male();
  }
  const kraft = () => (phase === 'laden' ? Math.min(1, (uhr - seit) / ELFER.ladezeit) : 0), schuetze = () => p.wir.schuetzen[wahl];
  const kreis = (x, y, rad, farbe, dicke, a = 1) => kreuz.lineStyle(dicke + 4, F.grund, a * 0.7).strokeCircle(x, y, rad).lineStyle(dicke, farbe, a).strokeCircle(x, y, rad);
  // Fadenkreuz mit Kraftring, Handschuhe mit Reichweite und der Ring um den Ball, jedes Bild neu
  function maleKreuz() {
    kreuz.clear();
    // Auflösung: So weit reichten die Handschuhe, dort kam der Ball an
    if (zeigt) { const m = PIXEL(zeigt.hand), z = PIXEL(zeigt.ziel); kreuz.fillStyle(0xffffff, 0.1).fillCircle(m.x, m.y, zeigt.reich).lineStyle(2, 0xffffff, 0.6).strokeCircle(m.x, m.y, zeigt.reich); kreis(z.x, z.y, 17, zeigt.drin ? F.gelb : F.akzent, 3); return; }
    if (phase === 'film' || phase === 'ende') return;
    if (wirSchiessen(p)) {
      const k = kraft(), z = PIXEL(fest ?? fadenkreuz(p, schuetze(), zeiger, uhr)), [von, bis] = gruen(p, schuetze()), farbe = !k ? (fest ? F.akzent : 0xffffff) : k < von ? F.gelb : k <= bis ? F.akzent : F.schlecht, m = PIXEL(zeiger), bogen = (rad, a, b, dicke, f, al = 1) => { kreuz.lineStyle(dicke, f, al).beginPath(); kreuz.arc(z.x, z.y, rad, -Math.PI / 2 + a * 2 * Math.PI, -Math.PI / 2 + b * 2 * Math.PI); kreuz.strokePath(); };
      if (!fest) kreuz.fillStyle(0xffffff, 0.1).fillCircle(m.x, m.y, wackeln(p, schuetze())); // so weit wandert es
      if (k > bis) { const o = PIXEL(flugziel(p, schuetze(), fest, k)); kreuz.lineStyle(4, F.schlecht, 0.9).lineBetween(z.x, z.y, z.x, Math.max(96, o.y)).fillStyle(F.schlecht, 1).fillCircle(z.x, Math.max(96, o.y), 9); } // zu viel Kraft: Er steigt
      kreis(z.x, z.y, 14, farbe, 3); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) kreuz.lineStyle(7, F.grund, 0.7).lineBetween(z.x + a * 8, z.y + b * 8, z.x + a * 24, z.y + b * 24).lineStyle(3, farbe, 1).lineBetween(z.x + a * 8, z.y + b * 8, z.x + a * 24, z.y + b * 24);
      if (phase === 'laden') { bogen(38, 0, 0.999, 13, F.grund, 0.75); bogen(38, von, bis, 13, F.akzent, 0.4); bogen(38, 0, Math.max(0.01, k * 0.999), 8, farbe); }
      // Dieselbe Kraft groß neben dem Schützen
      const x = 760, y = 560, b = 240; kreuz.fillStyle(F.grund, 0.85).fillRoundedRect(x - 6, y - 6, b + 12, 32, 8).fillStyle(F.akzent, 0.35).fillRect(x + b * von, y, b * (bis - von), 20).fillStyle(F.schlecht, 0.35).fillRect(x + b * bis, y, b * (1 - bis), 20).fillStyle(farbe, 1).fillRect(x, y, b * k, 20);
    } else {
      const m = PIXEL(zeiger), w = reichweite(p); kreuz.fillStyle(F.akzent, 0.16).fillCircle(m.x, m.y, w).lineStyle(2, F.akzent, 0.5).strokeCircle(m.x, m.y, w);
      for (const s of [-1, 1]) kreuz.fillStyle(F.grund, 1).fillRoundedRect(m.x + s * 17 - 15, m.y - 18, 30, 36, 10).fillStyle(0xffffff, 1).fillRoundedRect(m.x + s * 17 - 12, m.y - 15, 24, 30, 8);
      if (phase === 'laden' && !geflogen) { const rest = p.jetzt.anlauf - (uhr - seit), nah = Math.abs(rest) < ELFER.genau; kreis(PUNKT.x, PUNKT.y - 14, 22 + Math.max(0, rest) * 110, nah ? F.akzent : F.gelb, 5); }
    }
  }
  // Stellt einen Torwart so hin, dass Handschuhe und Körper genau dort sind, wo die Regeln (lage) sie haben. griff: fängt er den Ball, gehen die Handschuhe ganz an den Ball
  function hechte(k, e, dauer = 300) {
    const l = lage(e.womit === 'hand' ? e.ziel : e.hand, e.sprung), m = e.sprung; let ziel;
    if (!m) { k.haltung(l.hoch ? 'streckt' : 'greift', 1, 0, l.hy / 1.08); ziel = { x: BREITE / 2 + l.hx, y: LINIE + 2 - l.fy, rotation: 0 }; } else {
      k.haltung('flach', m); const w = m * (0.0545 - Math.asin((l.hy - l.fy) / ELFER.figur.lang)), gx = m * 201, gy = -47.5; // Handschuhe in der Haltung „flach“, vom Fußpunkt aus
      ziel = { x: BREITE / 2 + l.hx - (gx * Math.cos(w) - gy * Math.sin(w)), y: LINIE - l.hy - (gx * Math.sin(w) + gy * Math.cos(w)), rotation: w };
    }
    sz.tweens.add({ targets: k, ...ziel, duration: dauer, ease: 'Quad.easeOut' });
  }
  const fliege = (ziel, ms, fertigMit) => { const z = PIXEL(ziel); sz.tweens.killTweensOf(ball); sz.tweens.add({ targets: ball, x: z.x, y: z.y, scale: mass * 0.6, angle: ball.angle + 540, duration: ms, onComplete: () => { if (f.active) fertigMit?.(); } }); };
  function druecke() {
    if (phase === 'wahl' && wirSchiessen(p)) { fest = fadenkreuz(p, schuetze(), zeiger, uhr); phase = 'fest'; ton(sz, 'klick', 0.5); male(); return; } // erster Klick: Ziel steht
    if (phase !== 'wahl' && phase !== 'fest') return; phase = 'laden'; seit = uhr; schritte = 0; ton(sz, 'klick', 0.35); male();
  }
  function lasseLos() {
    if (phase !== 'laden') return; const wir = wirSchiessen(p), s = schuetzen[wir ? 0 : 1], k = keeper[wir ? 1 : 0];
    if (wir && kraft() < 0.12) { phase = 'fest'; s.setPosition(PUNKT.x - 86, 702).setScale(1.25).haltung('steht'); male(); return; } // nur angetippt: noch kein Schuss
    if (wir) {
      const staerke = kraft(), e = schiesse(p, wahl, fest, staerke); if (!e) { neu(); return; }
      phase = 'film'; male(); sz.tweens.add({ targets: s, x: PUNKT.x - 34, y: 672, scale: 1.1, duration: 130, onComplete: () => { if (!f.active) return; s.haltung('schiesst'); ton(sz, 'schuss', 0.4 + 0.6 * staerke); const ms = 520 - 260 * staerke; hechte(k, e, ms * 0.95); fliege(e.ziel, ms, () => ergebnis(e, wir, s, k, `Schusskraft ${Math.round(staerke * 100)} %.`)); } }); return;
    }
    const zeit = uhr - seit - p.jetzt.anlauf, e = springe(p, zeiger, zeit); if (!e) { neu(); return; }
    phase = 'film'; male(); hechte(k, e, zeit < 0 ? 300 : 200); const wort = zeit < -ELFER.frueh ? 'Zu früh gesprungen!' : zeit > ELFER.genau + 0.08 ? 'Zu spät gesprungen.' : Math.abs(zeit) <= ELFER.genau ? 'Perfekt abgesprungen!' : '', schluss = () => ergebnis(e, wir, s, k, wort);
    if (geflogen) fliege(e.ziel, 200, schluss); else { const rest = Math.max(0, -zeit) * 1000; sz.tweens.add({ targets: s, x: PUNKT.x - 34, y: 672, scale: 1.1, duration: Math.max(60, rest), onComplete: () => { if (!f.active) return; s.haltung('schiesst'); ton(sz, 'schuss', 0.9); fliege(e.ziel, 340, schluss); } }); }
  }
  // Jedes Bild: Fadenkreuz, Anlauf, Schuss des Gegners, falls noch keiner gesprungen ist
  const takt = (_, ms) => {
    uhr += Math.min(0.05, ms / 1000);
    if (phase === 'laden') {
      const wir = wirSchiessen(p), s = schuetzen[wir ? 0 : 1], t = uhr - seit, ganz = wir ? ELFER.ladezeit : p.jetzt.anlauf, a = Math.min(1, t / ganz);
      if (!geflogen) { s.setPosition(PUNKT.x - 86 + 40 * a, 702 - 24 * a).setScale(1.25 - 0.12 * a); const n = Math.floor(t / 0.13); if (n !== schritte) { schritte = n; s.haltung(n % 2 ? 'laeuft1' : 'laeuft2'); } }
      if (!wir && t >= ganz && !geflogen) { geflogen = true; s.setPosition(PUNKT.x - 34, 672).haltung('schiesst'); ton(sz, 'schuss', 0.9); fliege(gegnerziel(p, zeiger, 0), 420); }
      if (!wir && t > ganz + 0.4) lasseLos();
    }
    maleKreuz();
  };
  function ergebnis(e, wir, s, k, zusatz = '') {
    const gut = e.drin === wir, heim = (e.seite === 0) === e.drin; const alu = e.art === 'pfosten' || e.art === 'latte'; ton(sz, e.drin ? 'netz' : alu ? 'pfosten' : 'schuss', e.drin || alu ? 0.8 : 0.35); sz.stadion.menge(heim ? 'jubel' : 'stoehnen', 0.7, 0); if (e.art === 'gehalten' || e.art === 'fuss' || alu) sz.tweens.add({ targets: ball, x: ball.x + (spalte(e.ziel.x) || 1) * (alu ? -110 : 90), y: LINIE + 50, scale: mass * 0.75, duration: 420, ease: 'Quad.easeOut' }); else if (e.drin) sz.tweens.add({ targets: ball, y: LINIE - 14, duration: 380, ease: 'Bounce.easeOut' });
    if (e.drin) f.moveBelow(ball, keeper[0]); zeigt = e; ansage.setText(`${e.text} ${zusatz}`.trim()); maleKopf(); const w = zahl(sz, BREITE / 2 - (e.sprung || spalte(e.ziel.x) || 1) * 200, 250, { tor: 'TOR!', gehalten: 'Gehalten!', fuss: 'Mit dem Fuß!', pfosten: 'Pfosten!', latte: 'Latte!', daneben: 'Daneben!' }[e.art], 84, gut ? T.akzent : T.schlecht, { stroke: T.grund, strokeThickness: 12 }).setOrigin(0.5).setScale(0.5);
    f.add(w); sz.tweens.add({ targets: w, scale: 1.2, duration: 220, ease: 'Back.easeOut' });
    spaeter(420, () => s.haltung(e.drin ? 'jubelt' : 'kniet')); spaeter(1500, () => { if (zeigt !== e) return; zeigt = null; k.setRotation(0).setPosition(klemme(k.x, TOR.x + 60, TOR.x + TOR.b - 60), LINIE + 2).haltung(e.drin ? 'sitzt' : 'jubelt'); });
    // Weiter mit einem Klick, sonst nach kurzer Zeit von selbst
    let weg = false; const weiter = () => { if (weg || !f.active) return; weg = true; w.destroy(); decke.destroy(); if (p.ende) schluss(); else neu(); }, decke = sz.add.rectangle(0, 0, BREITE, HOEHE, 0, 0.001).setOrigin(0).setInteractive(); f.add(decke); spaeter(500, () => decke.on('pointerup', weiter)); spaeter(p.ende ? 2000 : 2500, weiter);
  }
  function schluss() {
    phase = 'ende'; ansage.setText(''); const sieg = gewonnen(p), [a, b] = p.tore; zeigt = null; keeper[0].setVisible(true).setRotation(0).setPosition(BREITE / 2 + 280, LINIE + 30).haltung(sieg ? 'jubelt' : 'sitzt'); keeper[1].setVisible(false); schuetzen[1].setVisible(false); schuetzen[0].setVisible(true).setPosition(BREITE / 2 - 220, 700).haltung(sieg ? 'jubelt' : 'kniet'); ball.setPosition(PUNKT.x, PUNKT.y);
    const w = zahl(sz, BREITE / 2, 210, sieg ? 'Weiter!' : 'Aus!', 84, sieg ? T.akzent : T.schlecht, { stroke: T.grund, strokeThickness: 12 }).setOrigin(0.5).setScale(0.5); sz.tweens.add({ targets: w, scale: 1.7, duration: 300, ease: 'Back.easeOut' }); if (sieg) sz.cameras.main.shake(250, 0.005);
    f.add([w, fett(sz, BREITE / 2, 296, `${a} : ${b} im Elfmeterschießen. ${sieg ? 'Die Kabine tobt.' : 'Elf Meter können sehr lang sein.'}`, 28, T.text, { stroke: T.grund, strokeThickness: 8 }).setOrigin(0.5), hauptknopf(sz, BREITE / 2, 350, 300, 48, 'Weiter', () => { sz.schliesseFenster(); fertig({ tore: p.tore, folge: p.folge }); })]);
  }
  function regeln() {
    const b = 860, h = 470, x = (BREITE - b) / 2, y = 125, c = sz.add.container(0, 0), punkte = [
      ['Dein Schuss', 'Erst klicken, wenn das Fadenkreuz richtig steht. Dann gedrückt halten für die Kraft und loslassen. Zu weich, und der Torwart kommt weiter. Zu fest, und der Ball steigt.'],
      ['Ihr Torwart', 'Er verrät sich mit dem Körper oder mit den Augen. Eins davon stimmt meistens, das andere ist Theater. Rechts steht, was er bisher getan hat. Schießt du oft in die Mitte, bleibt er öfter stehen.'],
      ['Ihr Schütze', 'Der Zettel zeigt seine letzten Elfmeter und was sein Blick bedeutet. Handschuhe setzen, gedrückt halten, loslassen, wenn der Ring am Ball ist. Was im Kreis ankommt, ist gehalten. Zu früh: Er nimmt die andere Ecke.'],
      ['Schützen', 'Bei sicheren Schützen wandert das Ziel weniger, und der grüne Bereich ist breiter. Kann ein Schuss alles entscheiden, wird beides schwerer, für Nervenbündel am meisten. Jeder schießt nur einmal, bis alle dran waren.']];
    c.add([abdunkeln(sz, null, 0.7), tafel(sz, x, y, b, h).setInteractive(), zahl(sz, x + 32, y + 40, 'Regeln', 36).setOrigin(0, 0.5)]); punkte.forEach(([k, t], i) => c.add([fett(sz, x + 32, y + 72 + i * 82, k, 28, T.gelb), text(sz, x + 190, y + 72 + i * 82, t, 28, T.text, { wordWrap: { width: b - 222 }, lineSpacing: 2 })]));
    c.add(hauptknopf(sz, BREITE / 2, y + h - 40, 300, 48, 'Alles klar', () => c.destroy())); f.add(c);
  }
  // Mit dem Finger liegt das Ziel ein Stück über der Fingerspitze, sonst sieht man es nicht
  const setze = z => { zeiger = { x: klemme((z.worldX - BREITE / 2) / (TOR.b / 2), -1.08, 1.08), y: klemme((LINIE - z.worldY + (z.wasTouch ? 90 : 0)) / TOR.h, 0.04, 1.08) }; };
  const los = () => lasseLos();
  flaeche.on('pointermove', setze); flaeche.on('pointerdown', z => { setze(z); druecke(); }); sz.input.on('pointerup', los); sz.input.on('pointerupoutside', los); sz.events.on(Phaser.Scenes.Events.UPDATE, takt);
  f.once('destroy', () => { sz.input.off('pointerup', los); sz.input.off('pointerupoutside', los); sz.events.off(Phaser.Scenes.Events.UPDATE, takt); });
  sz.elfer = { p, fest: () => fest, keeper, phase: () => phase, kraft, rest: () => p.jetzt.anlauf - (uhr - seit) }; neu();
}
