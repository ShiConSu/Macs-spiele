// Minispiel „Der letzte Pass“ im Spieltag: Angebot, Szene von oben, Ergebnis zurück in den Ticker. Regeln in kern/spielzug.js. sz ist die Szene Spiel.
import { text, fett, zahl, knopf, hauptknopf, tafel, abdunkeln, ton, spielsymbol, T, F, K } from '../ui.js';
import { BREITE } from '../daten.js';
import { ZUG, ZUGTEXTE } from '../daten/spielzuege.js';
import { fuelleSatz } from '../kern/ticker.js';
import { vereinsDaten } from '../kern/liga.js';
import { minutenText, szeneAufbauen, szeneBeginnen, loeseSzene } from '../kern/spieltag.js';
import { schritt, passe, schiesse, torchance, amBall, kannPassen } from '../kern/spielzug.js';

export const zugText = (r, art, werte) => fuelleSatz(r.wahl(ZUGTEXTE[art]), werte);
const MASS = 18.75, PX = 40, PY = 76, PB = ZUG.laenge * MASS, PH = ZUG.breite * MASS, X = x => PX + x * MASS, Y = y => PY + y * MASS;
const ROT = 0xff5a4d, SCHNITT = 1 / 60;

// Die Uhr steht. Das Fenster sagt, warum gerade jetzt: Der Kapitän will die Ansage des Trainers für einen einstudierten Spielzug.
// Selbst spielen oder den Co-Trainer machen lassen (dann wird die Chance ausgewürfelt wie jede andere).
export function bieteSzeneAn(sz, danach = () => sz.nachMinute()) {
  const p = szeneAufbauen(sz.stand), l = sz.stand.lauf, b = 700, h = 412, x = (BREITE - b) / 2, y = 146, umbruch = { wordWrap: { width: b - 64 }, lineSpacing: 4 };
  const zurueck = ergebnis => { const e = loeseSzene(sz.stand, ergebnis); sz.schliesseFenster(); const halt = sz.verarbeite(e); sz.sichern(); sz.zeichneAlles(); danach(halt); };
  const f = sz.oeffneFenster([abdunkeln(sz, null, 0.6), tafel(sz, x, y, b, h).setInteractive()]);
  f.add([zahl(sz, x + 32, y + 42, p.moment, 36, T.akzent).setOrigin(0, 0.5), text(sz, x + b - 32, y + 42, `${minutenText(l)}. Minute, ${sz.sp.tore[0]} : ${sz.sp.tore[1]}`, 28, T.text2).setOrigin(1, 0.5),
    text(sz, x + 32, y + 76, p.grund, 28, T.text, umbruch),
    fett(sz, x + 32, y + 166, `${p.kapitaen || 'Dein Kapitän'} schaut zur Bank. Einstudiert ist: „${p.name}“.`, 28, T.gelb, umbruch),
    text(sz, x + 32, y + 236, 'Du sagst an: Mitspieler antippen heißt passen (höchstens dreimal), aufs Tor tippen heißt schießen.', 28, T.text2, umbruch),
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
  c.zeige = (o, dt) => {
    const v = Math.hypot(o.vx, o.vy); c.setPosition(X(o.x), Y(o.y)); boden.setPosition(c.x, c.y); c.schritt += dt * (4 + v * 3); const s = v > 0.3 ? Math.sin(c.schritt) * 11 : 0; beine[0].x = s; beine[1].x = -s;
    if (v > 0.3) dreh.rotation = Phaser.Math.Angle.RotateTo(dreh.rotation, Math.atan2(o.vy, o.vx), dt * 9);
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
  g.strokeRect(X(50), Y(4), 14 * MASS, 22 * MASS).strokeRect(X(59), Y(9), 5 * MASS, 12 * MASS).fillStyle(0xffffff, w).fillCircle(X(54.5), Y(15), 4); g.beginPath(); g.arc(X(54.5), Y(15), 6 * MASS, Math.PI - 0.72, Math.PI + 0.72); g.strokePath();
  g.beginPath(); g.arc(X(0), Y(15), 8 * MASS, -Math.PI / 2, Math.PI / 2); g.strokePath();
  // Tor mit Netz, ragt rechts über die Linie
  const [a, b] = ZUG.tor, t = 28; g.fillStyle(0x0a1220, 0.45).fillRect(X(64), Y(a), t, (b - a) * MASS).lineStyle(1, 0xffffff, 0.45);
  for (let y = Y(a); y <= Y(b); y += 9) g.lineBetween(X(64), y, X(64) + t, y); for (let x = X(64); x <= X(64) + t; x += 9) g.lineBetween(x, Y(a), x, Y(b));
  g.lineStyle(5, 0xffffff, 1).strokeRect(X(64), Y(a), t, (b - a) * MASS);
  return g;
}

function spiele(sz, p, zurueck) {
  const f = sz.oeffneFenster([abdunkeln(sz, null, 1)]), sp = sz.sp, [fw, fs, ft] = trikots(vereinsDaten(sz.seite.id), vereinsDaten(sz.gegner.id)), HAAR = [0x3a2418, 0x1b1512, 0xb5803a, 0x6b3a1e, 0x8d8d8d];
  f.add([zahl(sz, PX, 34, p.name, 36).setOrigin(0, 0.5), text(sz, BREITE - PX, 34, `${minutenText(sz.stand.lauf)}. Minute, ${sp.tore[0]} : ${sp.tore[1]}`, 28, T.text2).setOrigin(1, 0.5), platz(sz)]);
  const ansage = fett(sz, BREITE / 2, 34, 'Schau hin …', 28, T.gelb).setOrigin(0.5), spur = sz.add.graphics(), unten = sz.add.graphics(); f.add([ansage, spur, unten]);
  const sie = p.sie.map((_, i) => figur(sz, fs, HAAR[(i * 3 + 1) % 5])), keeper = figur(sz, ft, HAAR[1]), wir = p.wir.map((_, i) => figur(sz, fw, HAAR[i % 5], true));
  const namen = p.wir.map(s => fett(sz, 0, 0, s.name, 24, T.text, { stroke: '#0f3a22', strokeThickness: 4 }).setOrigin(0.5, 0)), neuer = p.neu >= 0 ? fett(sz, 0, 0, `Neu: ${p.sie[p.neu].name}`, 24, T.gelb, { stroke: '#0f3a22', strokeThickness: 4 }).setOrigin(0.5, 1) : null;
  const ballSchatten = sz.add.ellipse(0, 0, 16, 10, 0x000000, 0.35), ball = spielsymbol(sz, 0, 0, 'ball', 20), mass = ball.scale;
  // Tippfläche über dem ganzen Platz: aufs Tor = Schuss, sonst der nächste Mitspieler
  const flaeche = sz.add.rectangle(PX - 16, PY - 12, PB + 56, PH + 24, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
  f.add([...[...sie, keeper, ...wir].map(o => o.boden), ...sie, keeper, ...wir, ...namen, ...(neuer ? [neuer] : []), ballSchatten, ball, flaeche]);
  const schuss = hauptknopf(sz, BREITE / 2, 680, 300, 48, 'Schuss', () => ab()), rest = text(sz, PX, 680, '', 28, T.text2).setOrigin(0, 0.5);
  // Wer ist wer: dieselben Figuren mit Vereinsnamen, rechts unten
  const legende = [[fw, true, 'Wir', 870], [fs, false, 'Gegner', 1040]].flatMap(([farbe, unser, wort, x]) => { const o = figur(sz, farbe, HAAR[0], unser).setScale(0.6); o.setPosition(x, 680); o.boden.setPosition(x, 680).setScale(0.6); return [o.boden, o, fett(sz, x + 28, 680, wort, 28).setOrigin(0, 0.5)]; });
  f.add([schuss, rest, ...legende]); schuss.setAktiv(false);
  const ab = () => { if (schiesse(p)) flaeche.disableInteractive(); };
  const tippe = (x, y) => {
    if (p.ende || p.phase === 'bereit') return;
    const u = (x - PX) / MASS, v = (y - PY) / MASS; if (u > 60 && v > ZUG.tor[0] - 2.5 && v < ZUG.tor[1] + 2.5) { ab(); return; }
    const i = p.wir.map((s, n) => ({ n, d: Math.hypot(s.x - u, s.y + 0.8 - v) })).filter(k => k.n !== p.hat && k.n !== p.flug?.an).sort((a, b) => a.d - b.d)[0];
    if (i && i.d < 4 && passe(p, i.n)) { ringe.push({ i: i.n, t: 0 }); ton(sz, 'klick', 0.35); }
  };
  flaeche.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, z => tippe(z.worldX, z.worldY));
  const taste = () => ab(); sz.input.keyboard?.on('keydown-SPACE', taste);
  const ringe = [], punkte = []; let speicher = 0, warChance = -1, fertig = false;
  const bild = dt => {
    p.wir.forEach((s, i) => { wir[i].zeige(s, dt); namen[i].setPosition(X(s.x), Y(s.y) + 32); }); neuer?.setPosition(X(p.sie[p.neu].x), Y(p.sie[p.neu].y) - 28); p.sie.forEach((s, i) => sie[i].zeige(s, dt)); keeper.zeige(p.tw, dt);
    const q = p.flug ? Math.min(1, p.flug.t / p.flug.dauer) : 0, hoch = p.flug?.hoch ? Math.sin(q * Math.PI) : 0;
    ballSchatten.setPosition(X(p.ball.x) + 3 + hoch * 14, Y(p.ball.y) + 6 + hoch * 20); ball.setPosition(X(p.ball.x), Y(p.ball.y) - hoch * 16).setScale(mass * (1 + hoch * 0.6)); if (p.flug || p.ende) ball.rotation += dt * 12;
    // Ballspur, Ring um den Ballführenden (grün: Zeit, gelb: Gegner kommt, rot: gleich weg), Ringe beim Antippen
    if (p.phase === 'flug') punkte.push({ x: ball.x, y: ball.y, t: 0.35 }); spur.clear(); for (const o of punkte) { o.t -= dt; if (o.t > 0) spur.fillStyle(0xffffff, o.t).fillCircle(o.x, o.y, 6 * o.t / 0.35); } while (punkte[0]?.t <= 0) punkte.shift();
    unten.clear(); const s = amBall(p);
    if (!p.ende) p.wir.forEach((o, i) => { if (i !== p.hat && (p.phase === 'bereit' || kannPassen(p, i))) unten.lineStyle(2, 0xffffff, 0.4).strokeCircle(X(o.x), Y(o.y), 39); });
    if (s && !p.ende) { const n = Math.min(...p.sie.map(g => Math.hypot(g.x - s.x, g.y - s.y))); unten.lineStyle(6, n < 2.6 ? ROT : n < 5 ? F.gelb : F.akzent, 1).strokeCircle(X(s.x), Y(s.y), 39); }
    if (p.plan?.art === 'pass') { const o = p.wir[p.plan.i]; unten.lineStyle(5, F.gelb, 1).strokeCircle(X(o.x), Y(o.y), 39); }
    for (const o of ringe) { o.t += dt; const w = p.wir[o.i]; if (o.t < 0.4) unten.lineStyle(4, 0xffffff, 1 - o.t / 0.4).strokeCircle(X(w.x), Y(w.y), 36 + o.t * 70); }
    const c = s && !p.ende ? Math.round(torchance(p) * 100) : -1;
    if (c !== warChance) { warChance = c; if (c >= 0) schuss.beschrifte(`Schuss: ${c} %`); schuss.setAktiv(!p.ende && p.phase !== 'bereit'); }
    rest.setText(`Noch ${ZUG.paesse - p.paesse} ${ZUG.paesse - p.paesse === 1 ? 'Pass' : 'Pässe'}, Leertaste schießt`);
  };
  const melde = () => {
    for (const m of p.meldungen.splice(0)) {
      if (m.art === 'los') { ansage.setText('Los!'); warChance = -2; sz.time.delayedCall(700, () => { if (ansage.active && !p.ende) ansage.setText(''); }); }
      else if (m.art === 'pass') ton(sz, 'schuss', 0.3);
      else if (['tor', 'parade', 'daneben'].includes(m.art)) { ton(sz, 'schuss', 0.8); const s = p.ball, zx = m.art === 'tor' ? 65 : m.art === 'parade' ? p.tw.x - 0.4 : 66, zy = m.art === 'parade' ? p.tw.y + (m.y - p.tw.y) * 0.5 : m.y;
        sz.tweens.add({ targets: s, x: zx, y: zy, duration: 380, onComplete: () => zeigeEnde(m) }); if (m.art === 'parade') sz.tweens.add({ targets: p.tw, y: zy, duration: 340 }); else sz.tweens.add({ targets: p.tw, y: p.tw.y + (m.y - p.tw.y) * 0.45, duration: 380 }); }
      else if (m.art !== 'angekommen') { ton(sz, 'fehler', 0.4); zeigeEnde(m); }
    }
  };
  const zeigeEnde = m => {
    if (fertig || !f.active) return; fertig = true; [schuss, rest].forEach(o => o.setVisible(false)); ansage.setText('');
    const WORT = { tor: 'TOR!', parade: 'Gehalten!', daneben: 'Daneben!', abgefangen: 'Abgefangen!', gestellt: 'Ball weg!', vorbei: 'Zu spät!' }, s = p.wir[p.ende.schuetze];
    const satz = m.art === 'tor' || m.chance ? `${s.name}, Torchance ${Math.round(m.chance * 100)} %` : m.gegner ? `${m.gegner} war schneller.` : 'Die Abwehr hat sich sortiert.';
    if (m.art === 'tor') ton(sz, 'netz', 0.8);
    const gross = zahl(sz, BREITE / 2, 300, WORT[m.art], 84, m.art === 'tor' ? T.akzent : T.text, { stroke: T.grund, strokeThickness: 12 }).setOrigin(0.5).setScale(0.5);
    f.add([gross, fett(sz, BREITE / 2, 372, satz, 36, T.text, { stroke: T.grund, strokeThickness: 8 }).setOrigin(0.5)]);
    sz.tweens.add({ targets: gross, scale: 1.3, duration: 240, ease: 'Back.easeOut' });
    f.add(hauptknopf(sz, BREITE / 2, 680, 300, 48, 'Weiter im Spiel', schliesse));
    sz.time.delayedCall(3200, schliesse);
  };
  let zu = false;
  const schliesse = () => { if (zu || !f.active) return; zu = true; const e = p.ende; zurueck({ art: e.art, schuetze: p.wir[e.schuetze]?.spieler, vorlage: e.art === 'tor' ? p.wir[e.vorlage]?.spieler : undefined, gegner: e.gegner, zug: p.zug }); };
  const takt = (_, ms) => { const dt = Math.min(0.1, ms / 1000); speicher += dt; while (speicher >= SCHNITT) { speicher -= SCHNITT; schritt(p, SCHNITT); } melde(); bild(dt); };
  sz.events.on(Phaser.Scenes.Events.UPDATE, takt); sz.zug = { p, tippe, X, Y };
  sz.szeneEnde = () => { sz.events.off(Phaser.Scenes.Events.UPDATE, takt); sz.input.keyboard?.off('keydown-SPACE', taste); sz.zug = null; };
  sz.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { sz.szeneEnde?.(); sz.szeneEnde = null; });
  bild(0);
}
