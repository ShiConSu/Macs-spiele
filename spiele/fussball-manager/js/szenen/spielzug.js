// Minispiel „Der letzte Pass“ im Spieltag: Angebot, Szene von oben, Ergebnis zurück in den Ticker. Regeln in kern/spielzug.js. sz ist die Szene Spiel.
import { text, fett, zahl, knopf, hauptknopf, tafel, abdunkeln, ton, spielsymbol, T, F, K } from '../ui.js';
import { BREITE } from '../daten.js';
import { ZUG, ZUGTEXTE, STAERKEN, ROLLEN } from '../daten/spielzuege.js';
import { fuelleSatz } from '../kern/ticker.js';
import { vereinsDaten } from '../kern/liga.js';
import { minutenText, szeneAufbauen, szeneBeginnen, loeseSzene } from '../kern/spieltag.js';
import { laufe, laufZurueck, laufFelder, dribbelFelder, passe, dribble, schiesse, torchance, kannPassen, imAbseits, passWert, dribbelWert, wirdErreicht, danach as nachher, besterPlan } from '../kern/spielzug.js';

export const zugText = (r, art, werte) => fuelleSatz(r.wahl(ZUGTEXTE[art]), werte);
const [FB, FH] = ZUG.feld, LAENGE = ZUG.spalten * FB, BREIT = ZUG.reihen * FH, MASS = 18.75, PX = 40, PY = 76, PB = LAENGE * MASS, PH = BREIT * MASS, X = x => PX + x * MASS, Y = y => PY + y * MASS;
const ZB = FB * MASS, ZH = FH * MASS, FX = c => PX + (c + 0.5) * ZB, FY = r => PY + (r + 0.5) * ZH, ROT = 0xff5a4d, TOR = [BREIT / 2 - 3, BREIT / 2 + 3];

// Die Uhr steht. Das Fenster sagt, warum gerade jetzt: Der Kapitän will die Ansage des Trainers für einen einstudierten Spielzug.
// Selbst spielen oder den Co-Trainer machen lassen (dann wird die Chance ausgewürfelt wie jede andere).
export function bieteSzeneAn(sz, danach = () => sz.nachMinute()) {
  const p = szeneAufbauen(sz.stand), l = sz.stand.lauf, b = 700, h = 412, x = (BREITE - b) / 2, y = 146, umbruch = { wordWrap: { width: b - 64 }, lineSpacing: 4 };
  const zurueck = ergebnis => { const e = loeseSzene(sz.stand, ergebnis); sz.schliesseFenster(); const halt = sz.verarbeite(e); sz.sichern(); sz.zeichneAlles(); danach(halt); };
  const f = sz.oeffneFenster([abdunkeln(sz, null, 0.6), tafel(sz, x, y, b, h).setInteractive()]);
  const grund = text(sz, x + 32, y + 76, p.grund, 28, T.text, umbruch), wunsch = fett(sz, x + 32, grund.y + grund.height + 18, `${p.kapitaen || 'Dein Kapitän'} schaut zur Bank. Einstudiert ist: „${p.name}“.`, 28, T.gelb, umbruch);
  f.add([zahl(sz, x + 32, y + 42, p.moment, 36, T.akzent).setOrigin(0, 0.5), text(sz, x + b - 32, y + 42, `${minutenText(l)}. Minute, ${sz.sp.tore[0]} : ${sz.sp.tore[1]}`, 28, T.text2).setOrigin(1, 0.5), grund, wunsch,
    text(sz, x + 32, wunsch.y + wunsch.height + 18, 'Du planst Zug um Zug, die Zeit steht. Rote Pfeile zeigen dir vorher, wohin die Gegner laufen. Was wer kann, steht unter „Regeln“.', 28, T.text2, umbruch),
    hauptknopf(sz, x + 32 + 155, y + 336, 310, 48, 'Ansage machen', () => { szeneBeginnen(sz.stand); sz.sichern(); spiele(sz, p, zurueck); }),
    knopf(sz, x + b - 32 - 155, y + 336, 310, 48, 'Co-Trainer macht das', () => zurueck(null), { farbe: K.flaeche }),
    text(sz, x + b / 2, y + 384, 'Abschalten kannst du das unten mit „Szenen an“.', 24, T.leise).setOrigin(0.5)]);
  ton(sz, 'klatschen', 0.35);
}

// Spieler von oben: Schatten, zwei Beine, einfarbiges Trikot, kleiner Kopf. Unsere stehen auf einer Scheibe in Vereinsfarbe mit weißem Rand, Gegner haben keine. Der Boden (c.boden) liegt unter allen Figuren.
function figur(sz, farbe, haar, unser = false) {
  const c = sz.add.container(0, 0), g = () => sz.add.graphics(), rand = hell(farbe) > 128 ? 0x0a1220 : 0xffffff;
  const boden = unser ? g().fillStyle(farbe, 0.65).fillCircle(0, 0, 32).lineStyle(3, 0xffffff, 1).strokeCircle(0, 0, 32) : g().fillStyle(0x000000, 0.28).fillEllipse(5, 9, 54, 44);
  const beine = [-1, 1].map(s => g().fillStyle(0x10151f, 1).fillRoundedRect(-11, s * 9 - 6, 22, 12, 6).fillStyle(0xffffff, 1).fillRoundedRect(4, s * 9 - 5, 7, 10, 4));
  const rumpf = g().fillStyle(rand, 1).fillEllipse(0, 0, 35, 55).fillStyle(farbe, 1).fillEllipse(0, 0, 30, 50);
  const kopf = g().fillStyle(0x0a1220, 1).fillCircle(2, 0, 10.5).fillStyle(0xe8b48c, 1).fillCircle(2, 0, 8.8).fillStyle(haar, 1).slice(1, 0, 8.6, 0.9, Math.PI * 2 - 0.9).fillPath();
  const dreh = sz.add.container(0, 0, [...beine, rumpf, kopf]); c.add(dreh); c.boden = boden; c.schritt = Math.random() * 6;
  // Beine und Blickrichtung folgen aus der Bewegung seit dem letzten Bild
  c.zeige = dt => {
    const vx = c.x - (c.ax ?? c.x), vy = c.y - (c.ay ?? c.y), v = Math.hypot(vx, vy); c.ax = c.x; c.ay = c.y; boden.setPosition(c.x, c.y); c.schritt += dt * 16; const s = v > 0.3 ? Math.sin(c.schritt) * 11 : 0; beine[0].x = s; beine[1].x = -s;
    dreh.rotation = Phaser.Math.Angle.RotateTo(dreh.rotation, v > 0.3 ? Math.atan2(vy, vx) : c.blick ?? 0, dt * 9);
  };
  return c;
}
const hell = f => (f >> 16 & 255) * 0.3 + (f >> 8 & 255) * 0.59 + (f & 255) * 0.11, RASEN = 0x2d8450;
const abstand = (a, b) => [16, 8, 0].reduce((s, k) => s + Math.abs((a >> k & 255) - (b >> k & 255)), 0);
const dunkler = f => [16, 8, 0].reduce((s, k) => s + (Math.round((f >> k & 255) * 0.4) << k), 0);
// Trikots ohne Muster: wir in der Vereinsfarbe (Rasengrün wird dunkelgrün). Der Gegner darf seine nur tragen, wenn sie sich in Farbe und Helligkeit deutlich von unserer und vom Rasen abhebt, sonst spielt er in Weiß oder Schwarz.
export function trikots(wir, sie) {
  const u = abstand(wir.farbe1, RASEN) < 130 ? dunkler(wir.farbe1) : wir.farbe1, gut = f => abstand(f, u) > 230 && Math.abs(hell(f) - hell(u)) > 70 && abstand(f, RASEN) > 170, ihr = [sie.farbe1, sie.farbe2].find(gut) ?? (hell(u) > 128 ? 0x16181d : 0xf7f7f7);
  const tw = [0xffd21f, 0xb05cff, 0xff7ab8, 0x3fd0ff].sort((a, b) => Math.min(abstand(b, u), abstand(b, ihr)) - Math.min(abstand(a, u), abstand(a, ihr)))[0];
  return [u, ihr, tw];
}
function platz(sz) {
  const g = sz.add.graphics(), streifen = 8; g.fillStyle(0x23663f).fillRoundedRect(PX - 16, PY - 12, PB + 32, PH + 24, 12);
  for (let i = 0; i < streifen; i++) g.fillStyle(i % 2 ? 0x2f8a52 : 0x2a7f4a).fillRect(PX + i * PB / streifen, PY, PB / streifen, PH);
  const w = 0.75; g.lineStyle(3, 0xffffff, w).lineBetween(X(0), Y(0), X(64), Y(0)).lineBetween(X(0), Y(30), X(64), Y(30)).lineBetween(X(64), Y(0), X(64), Y(30));
  g.strokeRect(X(LAENGE - 14), Y(4), 14 * MASS, 22 * MASS).strokeRect(X(59), Y(9), 5 * MASS, 12 * MASS).fillStyle(0xffffff, w).fillCircle(X(54.5), Y(15), 4); g.beginPath(); g.arc(X(54.5), Y(15), 6 * MASS, Math.PI - 0.72, Math.PI + 0.72); g.strokePath();
  g.beginPath(); g.arc(X(0), Y(15), 8 * MASS, -Math.PI / 2, Math.PI / 2); g.strokePath();
  // Tor mit Netz, ragt rechts über die Linie
  const [a, b] = TOR, t = 28; g.fillStyle(0x0a1220, 0.45).fillRect(X(64), Y(a), t, (b - a) * MASS).lineStyle(1, 0xffffff, 0.45);
  for (let y = Y(a); y <= Y(b); y += 9) g.lineBetween(X(64), y, X(64) + t, y); for (let x = X(64); x <= X(64) + t; x += 9) g.lineBetween(x, Y(a), x, Y(b));
  g.lineStyle(5, 0xffffff, 1).strokeRect(X(64), Y(a), t, (b - a) * MASS);
  return g;
}

function spiele(sz, p, zurueck) {
  const plan = besterPlan(p).wert, f = sz.oeffneFenster([abdunkeln(sz, null, 1)]), [fw, fs, ft] = trikots(vereinsDaten(sz.seite.id), vereinsDaten(sz.gegner.id)), HAAR = [0x3a2418, 0x1b1512, 0xb5803a, 0x6b3a1e, 0x8d8d8d];
  const strich = { stroke: '#0f3a22', strokeThickness: 5 }, raster = sz.add.graphics(); for (let c = 0; c < ZUG.spalten; c++) for (let r = 0; r < ZUG.reihen; r++) if (c < ZUG.spalten - 1 || r !== (ZUG.reihen - 1) / 2) raster.lineStyle(1, 0xffffff, 0.14).strokeRect(PX + c * ZB, PY + r * ZH, ZB, ZH);
  f.add([zahl(sz, PX, 34, p.name, 36).setOrigin(0, 0.5), platz(sz), raster]);
  const ansage = fett(sz, BREITE / 2, 34, '', 28, T.gelb).setOrigin(0.5), runde = text(sz, BREITE - PX, 34, '', 28, T.text2).setOrigin(1, 0.5), felder = sz.add.graphics(), linien = sz.add.graphics(); f.add([ansage, runde, felder, linien]);
  const setze = (o, q) => { o.setPosition(FX(q.c), FY(q.r)); return o; }, sie = p.sie.map((q, i) => setze(figur(sz, fs, HAAR[(i * 3 + 1) % 5]), q)), keeper = figur(sz, ft, HAAR[1]).setPosition(X(LAENGE - 1.2), Y(BREIT / 2)), wir = p.wir.map((q, i) => setze(figur(sz, fw, HAAR[i % 5], true), q));
  sie.forEach(o => { o.blick = Math.PI; }); keeper.blick = Math.PI;
  const namen = p.wir.map(s => fett(sz, 0, 0, s.name, 24, T.text, strich).setOrigin(0.5, 0)), koennen = p.wir.map(w => fett(sz, 0, 0, STAERKEN.find(x => x.id === w.staerke)?.name ?? '', 24, T.gelb, strich).setOrigin(0.5, 0)), rollen = p.sie.map((g, i) => fett(sz, 0, 0, i === p.neu ? `Neu: ${g.name}` : ROLLEN[g.rolle].name, 24, i === p.neu ? T.gelb : '#ffb3ab', strich).setOrigin(0.5, 0));
  const ballSchatten = sz.add.ellipse(0, 0, 16, 10, 0x000000, 0.35), ball = spielsymbol(sz, 0, 0, 'ball', 24), mass = ball.scale, pfeile = sz.add.graphics(), schilder = sz.add.container(0, 0);
  const flaeche = sz.add.rectangle(PX, PY, PB + 40, PH, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
  f.add([...[...sie, keeper, ...wir].map(o => o.boden), pfeile, ...sie, keeper, ...wir, ...namen, ...koennen, ...rollen, ballSchatten, ball, schilder, flaeche]);
  const amFuss = () => ({ x: wir[p.hat].x + 26, y: wir[p.hat].y + 4 }), flug = { hoch: 0 }; ball.setPosition(amFuss().x, amFuss().y);

  // Zustand der Bedienung: 'lauf' (wer soll laufen, gewaehlt = Mitspieler), 'ball' (wohin mit dem Ball), 'film' (Figuren laufen), 'ende'
  let phase = 'lauf', gewaehlt = -1;
  const links = knopf(sz, PX + 170, 680, 340, 48, '', () => { if (phase === 'lauf') { phase = 'ball'; gewaehlt = -1; } else if (phase === 'ball') { if (p.laeufe.length) { const i = p.laeufe.at(-1).i; laufZurueck(p); sz.tweens.add({ targets: wir[i], x: FX(p.wir[i].c), y: FY(p.wir[i].r), duration: 200 }); } phase = 'lauf'; } male(); }, { farbe: K.flaeche });
  const schuss = hauptknopf(sz, BREITE / 2, 680, 300, 48, 'Schuss', () => { if (phase === 'lauf' || phase === 'ball') tu(() => schiesse(p)); });
  const legende = [[fw, true, 'Wir', 830], [fs, false, 'Gegner', 940]].flatMap(([farbe, unser, wort, x]) => { const o = figur(sz, farbe, HAAR[0], unser).setScale(0.6); o.setPosition(x, 680); o.boden.setPosition(x, 680).setScale(0.6); return [o.boden, o, fett(sz, x + 28, 680, wort, 28).setOrigin(0, 0.5)]; });
  const hilfe = knopf(sz, BREITE - PX - 65, 680, 130, 48, 'Regeln', () => zeigeRegeln(), { farbe: K.flaeche });
  f.add([links, schuss, ...legende, hilfe]);

  // Alles zum Nachschlagen, die Zeit steht ja
  function zeigeRegeln() {
    const b = 960, h = 560, x = (BREITE - b) / 2, y = 80, c = sz.add.container(0, 0), zeile = (yy, kopf, satz, farbe) => c.add([fett(sz, x + 32, yy, kopf, 28, farbe).setOrigin(0, 0.5), text(sz, x + 250, yy, satz, 28).setOrigin(0, 0.5)]);
    c.add([abdunkeln(sz, null, 0.7), tafel(sz, x, y, b, h).setInteractive(), zahl(sz, x + 32, y + 40, 'Regeln', 36).setOrigin(0, 0.5),
      text(sz, x + 32, y + 72, 'Erst dürfen zwei Mitspieler laufen, dann kommt der Ball, dann laufen die Gegner den roten Pfeilen nach. Wer den Ball hat und erreicht wird, verliert ihn.', 28, T.text2, { wordWrap: { width: b - 64 }, lineSpacing: 4 })]);
    STAERKEN.forEach((k, i) => zeile(y + 172 + i * 36, k.name, k.text, T.gelb)); Object.values(ROLLEN).forEach((k, i) => zeile(y + 338 + i * 36, k.name, k.text, '#ffb3ab'));
    c.add([text(sz, x + 32, y + 446, 'Jeder Gegner direkt neben dem Ball greift an. Gelbe Strichlinie: hoher Pass, weil einer im Weg steht.', 28, T.text2).setOrigin(0, 0.5), hauptknopf(sz, BREITE / 2, y + h - 48, 300, 48, 'Alles klar', () => c.destroy())]); f.add(c);
  }
  const pfeil = (g, x1, y1, x2, y2, farbe, dicke = 7) => { const w = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1); if (l < 20) return; const ex = x2 - Math.cos(w) * 14, ey = y2 - Math.sin(w) * 14; g.lineStyle(dicke, farbe, 1).lineBetween(x1, y1, ex, ey).fillStyle(farbe, 1).fillTriangle(x2, y2, x2 - Math.cos(w - 0.5) * 26, y2 - Math.sin(w - 0.5) * 26, x2 - Math.cos(w + 0.5) * 26, y2 - Math.sin(w + 0.5) * 26); };
  const feldFarbe = (q, farbe, a, rand = 0) => { const x = PX + q.c * ZB + 4, y = PY + q.r * ZH + 4; felder.fillStyle(farbe, a).fillRoundedRect(x, y, ZB - 8, ZH - 8, 12); if (rand) felder.lineStyle(3, farbe, rand).strokeRoundedRect(x, y, ZB - 8, ZH - 8, 12); };
  const schild = (x, y, zeilen, farbe) => { const t = fett(sz, x, y, zeilen, 24, farbe, { align: 'center', lineSpacing: -2 }).setOrigin(0.5), h = sz.add.graphics().fillStyle(F.grund, 0.88).fillRoundedRect(x - t.width / 2 - 10, y - t.height / 2 - 4, t.width + 20, t.height + 8, 8); schilder.add([h, t]); };
  const strichel = (a, b, farbe) => { const l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.floor(l / 22); linien.lineStyle(6, farbe, 0.9); for (let k = 1; k < n - 1; k += 2) linien.lineBetween(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n, a.x + (b.x - a.x) * (k + 1) / n, a.y + (b.y - a.y) * (k + 1) / n); };
  // Zeichnet alles, was man gerade wissen und antippen kann
  function male() {
    koennen.forEach(n => n.setVisible(phase === 'lauf' && p.zugNr < ZUG.zuege)); rollen.forEach(n => n.setVisible(phase !== 'ende'));
    felder.clear(); linien.clear(); pfeile.clear(); schilder.removeAll(true); if (phase === 'film' || phase === 'ende') { links.setAktiv(false); schuss.setAktiv(false); ansage.setText(''); return; }
    const traeger = p.wir[p.hat], von = { x: FX(traeger.c), y: FY(traeger.r) };
    for (const g of p.sie) if (g.absicht.c !== g.c || g.absicht.r !== g.r) { feldFarbe(g.absicht, ROT, 0.16); const w = Math.atan2(FY(g.absicht.r) - FY(g.r), FX(g.absicht.c) - FX(g.c)); pfeil(pfeile, FX(g.c) + Math.cos(w) * 32, FY(g.r) + Math.sin(w) * 32, FX(g.absicht.c), FY(g.absicht.r), ROT); }
    for (const g of p.sie) if (g.rolle === 'mann' && g.mann && !g.schlaeft) { const m = p.wir[g.mann]; linien.lineStyle(2, 0xffb3ab, 0.6).lineBetween(FX(g.c), FY(g.r), FX(m.c), FY(m.r)); }
    const letzter = p.zugNr === ZUG.zuege;
    if (letzter) ansage.setText('Letzter Zug: Schieß!');
    else if (phase === 'lauf') {
      if (gewaehlt >= 0) for (const q of laufFelder(p, gewaehlt)) feldFarbe(q, 0xffffff, 0.2, 0.7);
      p.wir.forEach((s, i) => { if (laufFelder(p, i).length) linien.lineStyle(i === gewaehlt ? 7 : 4, i === gewaehlt ? F.gelb : 0xffffff, 1).strokeCircle(FX(s.c), FY(s.r), 40); });
      ansage.setText(gewaehlt >= 0 ? `Wohin soll ${p.wir[gewaehlt].name} laufen?` : p.laeufe.length ? 'Soll noch einer laufen?' : '1. Wer soll laufen?'); links.beschrifte(p.laeufe.length ? 'Weiter zum Ball' : 'Keiner läuft');
    } else {
      for (const q of dribbelFelder(p)) { const rot = !!wirdErreicht(p, q), w = dribbelWert(p, q); feldFarbe(q, rot ? ROT : F.akzent, rot ? 0.1 : 0.16, rot ? 0.5 : 0.6); if (!rot && w < 1) schild(FX(q.c), FY(q.r) - 34, `${Math.round(w * 100)} %`, T.gelb); }
      p.wir.forEach((s, i) => {
        if (i === p.hat) return; const zu = { x: FX(s.c), y: FY(s.r) }, oben = zu.y - 62 < PY + 14 ? zu.y + 78 : zu.y - 62;
        if (!kannPassen(p, i)) { schild(zu.x, oben, imAbseits(p, i) ? 'Abseits' : '', T.leise); return; }
        const { hoch, wert } = passWert(p, i), c = nachher(p, { i }); if (hoch) strichel(von, zu, F.gelb); else linien.lineStyle(6, F.akzent, 0.9).lineBetween(von.x, von.y, zu.x, zu.y);
        schild(zu.x, oben, `${hoch ? 'Hoher Pass' : 'Pass'} ${Math.round(wert * 100)} %\n${c ? `dann Schuss ${Math.round(c * 100)} %` : 'wird gestellt!'}`, c ? hoch ? T.gelb : T.text : T.schlecht);
      });
      ansage.setText('2. Wohin mit dem Ball?'); links.beschrifte(p.laeufe.length ? 'Laufweg zurücknehmen' : 'Doch noch laufen');
    }
    if (wirdErreicht(p, traeger)) linien.lineStyle(7, ROT, 1).strokeCircle(von.x, von.y, 42); else linien.lineStyle(7, F.akzent, 1).strokeCircle(von.x, von.y, 42);
    links.setVisible(!letzter).setAktiv(!letzter); schuss.setAktiv(true).beschrifte(`Schuss: ${Math.round(torchance(p) * 100)} %`); runde.setText(`Zug ${p.zugNr} von ${ZUG.zuege}`);
  }
  const lauf = (o, q, ms = 420) => sz.tweens.add({ targets: o, x: FX(q.c), y: FY(q.r), duration: ms, ease: 'Sine.easeInOut' });
  // Führt Pass, Dribbling oder Schuss aus und zeigt es: erst der Ball, dann die Gegner
  function tu(zug) {
    const war = p.hat; phase = 'film'; if (!zug()) { phase = 'ball'; male(); return; } male();
    const e = p.ende, tor = e && ['tor', 'parade', 'daneben'].includes(e.art); ton(sz, 'schuss', tor ? 0.8 : 0.35);
    if (tor) {
      const ziel = e.art === 'tor' ? Y(TOR[e.oben ? 0 : 1]) + (e.oben ? 22 : -22) : e.art === 'daneben' ? Y(TOR[e.oben ? 0 : 1]) + (e.oben ? -34 : 34) : Y(BREIT / 2) + (e.oben ? -34 : 34);
      sz.tweens.add({ targets: keeper, y: e.art === 'parade' ? ziel : Y(BREIT / 2) + (e.oben ? 26 : -26), duration: 360 }); sz.tweens.add({ targets: ball, x: e.art === 'parade' ? keeper.x - 14 : X(LAENGE) + (e.art === 'tor' ? 16 : 30), y: ziel, duration: 400, onComplete: () => zeigeEnde(e) }); return;
    }
    if (e?.art === 'abgefangen') { const g = p.sie.findIndex(q => q.name === e.gegner), o = sie[g] ?? sie[0]; sz.tweens.add({ targets: ball, x: o.x - 20, y: o.y, duration: 420, onComplete: () => zeigeEnde(e) }); return; }
    const an = wir[p.hat], q = p.wir[p.hat], weg = p.hat !== war; if (!weg) lauf(an, q);
    sz.tweens.add({ targets: ball, x: FX(q.c) + 26, y: FY(q.r) + 4, duration: weg ? 460 : 420, ease: weg ? 'Linear' : 'Sine.easeInOut' }); if (weg && p.hoch) sz.tweens.add({ targets: flug, hoch: 1, duration: 230, yoyo: true, ease: 'Sine.easeOut' });
    sz.time.delayedCall(480, () => { if (!f.active) return; p.sie.forEach((g, i) => lauf(sie[i], g)); sz.time.delayedCall(460, () => { if (!f.active) return; if (p.ende) zeigeEnde(p.ende); else { phase = 'lauf'; gewaehlt = -1; male(); } }); });
  }
  // Antippen: Es zählt immer das ganze Feld, nicht die Figur
  function tippe(x, y) {
    if (phase !== 'lauf' && phase !== 'ball') return;
    if (x > PX + PB) { tu(() => schiesse(p)); return; } if (p.zugNr === ZUG.zuege) return;
    const q = { c: Math.floor((x - PX) / ZB), r: Math.min(ZUG.reihen - 1, Math.floor((y - PY) / ZH)) }, da = p.wir.findIndex(s => s.c === q.c && s.r === q.r);
    if (phase === 'lauf') {
      if (da >= 0) { gewaehlt = da === gewaehlt || !laufFelder(p, da).length ? -1 : da; if (da === p.hat) phase = 'ball'; ton(sz, 'klick', 0.35); }
      else if (gewaehlt >= 0 && laufe(p, gewaehlt, q)) { lauf(wir[gewaehlt], q, 260); gewaehlt = -1; if (p.laeufe.length >= ZUG.laeufe) phase = 'ball'; ton(sz, 'klick', 0.35); }
      male(); return;
    }
    if (da >= 0 && da !== p.hat) { if (kannPassen(p, da)) tu(() => passe(p, da)); } else if (dribbelFelder(p).some(k => k.c === q.c && k.r === q.r)) tu(() => dribble(p, q));
  }
  flaeche.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, z => tippe(z.worldX, z.worldY));
  let zu = false;
  function zeigeEnde(e) {
    if (phase === 'ende' || !f.active) return; phase = 'ende'; male(); [links, schuss, hilfe].forEach(o => o.setVisible(false)); runde.setText('');
    const WORT = { tor: 'TOR!', parade: 'Gehalten!', daneben: 'Daneben!', abgefangen: 'Abgefangen!', gestellt: 'Ball weg!', vorbei: 'Zu spät!' }, gut = Math.round(plan * 100), c = Math.round((e.chance ?? 0) * 100);
    const satz = e.chance ? `Torchance ${c} %. ${c >= gut ? 'Besser hätte es der Co-Trainer auch nicht geplant.' : `Mit dem besten Plan wären ${gut} % drin gewesen.`}` : `${e.gegner ? `${e.gegner} war schneller.` : 'Die Abwehr steht wieder.'} Mit dem besten Plan wären ${gut} % drin gewesen.`;
    if (e.art === 'tor') ton(sz, 'netz', 0.8); else if (!e.chance) ton(sz, 'fehler', 0.4);
    const gross = zahl(sz, BREITE / 2, 300, WORT[e.art], 84, e.art === 'tor' ? T.akzent : T.text, { stroke: T.grund, strokeThickness: 12 }).setOrigin(0.5).setScale(0.5);
    f.add([gross, fett(sz, BREITE / 2, 382, satz, 28, T.text, { stroke: T.grund, strokeThickness: 8 }).setOrigin(0.5), hauptknopf(sz, BREITE / 2, 680, 300, 48, 'Weiter im Spiel', schliesse)]);
    sz.tweens.add({ targets: gross, scale: 1.3, duration: 240, ease: 'Back.easeOut' });
  }
  function schliesse() { if (zu || !f.active) return; zu = true; const e = p.ende; zurueck({ art: e.art, schuetze: p.wir[e.schuetze]?.spieler, vorlage: e.art === 'tor' ? p.wir[e.vorlage]?.spieler : undefined, gegner: e.gegner, zug: p.zug }); }
  const takt = (_, ms) => {
    const dt = Math.min(0.1, ms / 1000); [...sie, keeper, ...wir].forEach(o => o.zeige(dt)); namen.forEach((n, i) => n.setPosition(wir[i].x, wir[i].y + 32)); koennen.forEach((n, i) => n.setPosition(wir[i].x, wir[i].y + (wir[i].y > FY(ZUG.reihen - 1) - 20 ? -64 : 53))); rollen.forEach((n, i) => n.setPosition(sie[i].x, sie[i].y + 26));
    ball.setScale(mass * (1 + flug.hoch * 0.7)); ballSchatten.setPosition(ball.x + 3 + flug.hoch * 16, ball.y + 8 + flug.hoch * 26);
  };
  sz.events.on(Phaser.Scenes.Events.UPDATE, takt); sz.zug = { p, tippe, FX, FY, phase: () => phase };
  sz.szeneEnde = () => { sz.events.off(Phaser.Scenes.Events.UPDATE, takt); sz.zug = null; };
  sz.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { sz.szeneEnde?.(); sz.szeneEnde = null; });
  takt(0, 0); male();
}
