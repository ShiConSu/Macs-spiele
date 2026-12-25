// Halbzeitfenster im Spieltag, alles auf einer Seite: links Kabine mit Stimmungsbarometer, Mitte der Bericht des Co-Trainers, rechts eine von drei Kniff-Karten.
// Regeln in kern/halbzeit.js. sz ist die Szene Spiel.
import { text, fett, zeile, passend, ton, T, F } from '../ui.js';
import { spielsymbol } from '../ui/symbole.js';
import { HALBZEIT } from '../daten/halbzeit.js';
import { trainerBild } from '../ui/trainerbild.js';
import { REDE } from '../daten/ansprachen.js';
import { BREITE, HOEHE } from '../daten.js';
import { ersteHaelfte, kabine, sageSatz, bericht, setzeMittel, kniffKarten, spieleKniff } from '../kern/halbzeit.js';
import { kabinenBild } from '../kern/spieltag.js';

const OBEN = 100, prozent = f => `${f >= 1 ? '+' : '−'}${(Math.round(Math.abs(f - 1) * 1000) / 10).toString().replace('.', ',')} %`;
const moral = f => (f === 1 ? 'keine Wirkung' : `Moral ${prozent(f)}`);

export function zeigeHalbzeit(sz) {
  const wieder = () => zeigeHalbzeit(sz), e = ersteHaelfte(sz.stand), lage = e.d > 0 ? 'wir führen' : e.d < 0 ? 'wir liegen zurück' : 'unentschieden';
  const f = sz.pausenFenster(`Halbzeit, ${sz.sp.tore[0]} : ${sz.sp.tore[1]}, ${lage}`, 'Zweite Halbzeit', wieder), karten = [e.gelb ? `${e.gelb} × Gelb` : '', e.rot ? `${e.rot} × Rot` : ''].filter(Boolean).join(', ');
  f.add(text(sz, 1224, 56, `Schüsse ${e.schuesse}, Gegner ${e.gegner}   ·   Ballbesitz ${e.besitz} %   ·   Unsere Karten: ${karten || 'keine'}`, 28, T.text2).setOrigin(1, 0.5));
  const fertig = () => { sz.sichern(); wieder(); };
  ansprache(sz, f, 56, 420, fertig);
  if (sz.seite.hz) { coTrainer(sz, f, 492, 392, fertig); kniffe(sz, f, 900, 324, fertig); sz.sichern(); }
}

// Links: Kabinenbild, Reaktion der Mannschaft, Stimmungsbarometer und drei Sätze zur Wahl. Nach der Wahl läuft ein Zeiger durch die Spanne
// des Satzes, ein Klick (oder die Leertaste) stoppt ihn. Grün ist das Ziel, aufhören geht jederzeit.
const STUFENFARBE = [0x4f7fc9, 0x6fb6d6, F.gut, 0xf0a441, 0xe0524a], ARTFARBE = { kuehl: '#8fc4ff', warm: T.gelb, heiss: '#ff9a7a' };
function ansprache(sz, f, x, b, fertig) {
  const st = sz.stand, bild = kabinenBild(st), a = kabine(st), BY = 352, BH = 26, px = t => x + b * t / 100, von = sz.barometerVon ?? a.temp;
  const zi = REDE.stufen.findIndex(s => s.ziel), ziel = { ab: REDE.stufen[zi - 1].bis, bis: REDE.stufen[zi].bis };
  let hinweis = null;
  sz.barometerVon = null;
  f.add(fett(sz, x, OBEN, 'Triff den richtigen Ton', 36).setOrigin(0, 0.5));
  if (bild && sz.textures.exists(bild)) {
    const q = sz.textures.get(bild).getSourceImage(), sicht = 166, mass = b / q.width, oben = Math.round(q.height * 0.21);
    f.add(sz.add.image(x, 122 - oben * mass, bild).setOrigin(0).setScale(mass).setCrop(0, oben, q.width, sicht / mass));
  }
  if (st.trainer) { // Der eigene Trainer spricht: sein letzter Satz als Sprechblase
    f.add([sz.add.rectangle(x + 8, 132, 114, 150, 0xffffff).setOrigin(0).setRounded(10), ...trainerBild(sz, st.trainer.typ, x + 11, 135, 108, 144)]);
    const t = fett(sz, x + 158, 0, a.gesagt || '„Alle mal herhören!“', 24, T.akzentText, { wordWrap: { width: b - 184 } }), h = t.height + 20;
    t.setY(278 - h + 10);
    f.add([sz.add.rectangle(x + 144, 278 - h, b - 156, h, 0xffffff).setOrigin(0).setRounded(12), sz.add.triangle(0, 0, x + 128, 262 - h / 2 + 12, x + 146, 262 - h / 2 - 4, x + 146, 262 - h / 2 + 14, 0xffffff).setOrigin(0), t]);
  }
  f.add(text(sz, x, 298, a.zitat, 28, T.text, { wordWrap: { width: b } }));
  // Barometer
  let links = 0;
  REDE.stufen.forEach((s, i) => { const jetzt = s === a.stufe; f.add(sz.add.rectangle(px(links) + 1, BY, b * (s.bis - links) / 100 - 2, BH, STUFENFARBE[i], jetzt ? 1 : s.ziel ? 0.85 : 0.3).setOrigin(0)); links = s.bis; });
  const vorschau = sz.add.rectangle(x, BY - 4, 10, BH + 8).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.9).setVisible(false);
  const zeiger = sz.add.rectangle(px(von), BY + BH / 2, 6, BH + 12, 0xffffff).setRounded(3);
  f.add([vorschau, zeiger]);
  if (von !== a.temp) sz.tweens.add({ targets: zeiger, x: px(a.temp), duration: 450, ease: 'Back.easeOut' });
  const gut = a.moral > 1.02, wert = !a.moral ? 'noch keine Ansprache' : moral(a.moral);
  f.add([fett(sz, x, BY + BH + 20, `Stimmung: ${a.stufe.name}`, 24).setOrigin(0, 0.5), fett(sz, x + b, BY + BH + 20, wert, 24, !a.moral ? T.leise : gut ? T.gut : a.moral < 1 ? T.schlecht : T.text2).setOrigin(1, 0.5)]);
  // Sätze
  a.saetze.forEach((s, i) => {
    const y = 412 + i * 60, an = a.rest > 0, unten = Math.max(0, a.temp + s.spanne[0]), oben = Math.min(100, a.temp + s.spanne[1]);
    const sage = anteil => {
      const e = sageSatz(st, s.id, anteil);
      if (!e.ok) return;
      sz.barometerVon = e.temp; // der Zeiger steht schon dort, wo er gestoppt wurde
      sz.schreibe(`Kabine: ${e.text} ${e.folge}`, e.stufe.ziel ? T.gut : e.stufe.moral < 1 ? T.schlecht : T.text2, 'kabine');
      ton(sz, e.stufe.ziel ? 'sieg' : e.stufe.moral < 1 ? 'fehler' : 'klick', 0.5); fertig();
    };
    const grund = zeile(sz, x, y, b, 54, { hell: an, aktion: an ? () => {
      vorschau.setPosition(px(unten), BY - 4).setSize(Math.max(6, b * (oben - unten) / 100), BH + 8).setVisible(true);
      grund.setStrokeStyle(2, F.akzent, 1); hinweis.setText(unten <= ziel.bis && oben > ziel.ab ? 'Klick, sobald der Zeiger im Grünen ist!' : `Ins Grüne reicht es noch nicht. Klick so weit ${a.temp > ziel.bis ? 'links' : 'rechts'} wie möglich!`).setColor(T.gelb);
      stoppeZeiger(sz, f, a.tempo, s.spanne, t => zeiger.setX(px(Math.max(0, Math.min(100, a.temp + t)))), sage);
    } : null });
    if (an) {
      grund.on('pointerover', () => vorschau.setPosition(px(unten), BY - 4).setSize(Math.max(6, b * (oben - unten) / 100), BH + 8).setVisible(true));
      grund.on('pointerout', () => vorschau.setVisible(false));
    }
    grund.satz = s.art;
    f.add([grund, text(sz, x + 14, y + 27, s.text, 24, an ? T.text : T.leise, { wordWrap: { width: b - 116 } }).setOrigin(0, 0.5), fett(sz, x + b - 14, y + 27, s.wirkt, 24, an ? ARTFARBE[s.art] : T.leise).setOrigin(1, 0.5)]);
  });
  hinweis = text(sz, x, 594, a.rest ? (!a.moral ? `${a.tipp} Du hast fünf Sätze, Ziel ist Grün.` : gut ? 'Genau richtig. Jetzt besser aufhören.' : `Noch ${a.rest === 1 ? 'ein Satz' : `${a.rest} Sätze`} möglich, aufhören geht jederzeit.`) : gut ? 'Perfekt. Genau so gehen sie wieder raus.' : 'Mehr hören sie nicht. So gehen sie wieder raus.', 24, gut ? T.gut : a.rest ? T.leise : T.text2, { wordWrap: { width: b } });
  f.add(hinweis);
}
// Lässt den Zeiger zwischen den Enden der Spanne hin und her laufen. Der nächste Klick irgendwo stoppt ihn dort, wo er gerade zu sehen ist.
function stoppeZeiger(sz, f, tempo, [von, bis], zeige, fertig) {
  const start = performance.now(), weite = bis - von, tasten = sz.input.keyboard; let anteil = 0, vorbei = false;
  const lauf = () => { const weg = ((performance.now() - start) / 1000 * tempo / weite) % 2; anteil = weg > 1 ? 2 - weg : weg; zeige(von + weite * anteil); };
  const auf = () => { vorbei = true; sz.events.off('update', lauf); tasten?.off('keydown-SPACE', halt); };
  const halt = () => { if (vorbei) return; auf(); fertig(anteil); };
  const decke = sz.add.rectangle(0, 0, BREITE, HOEHE, 0x000000, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
  decke.on('pointerdown', halt); decke.once('destroy', () => { if (!vorbei) auf(); });
  f.add(decke); sz.events.on('update', lauf); tasten?.on('keydown-SPACE', halt);
}

// Mitte: Der Co-Trainer erzählt, was er gesehen hat. Von vier Maßnahmen passt eine am besten, manchmal ist eine zweite vertretbar.
// Nach der Wahl bleiben nur die eigene und die beste stehen, darunter die Begründung.
const URTEIL = { treffer: ['Genau richtig gelesen!', T.gut], vertretbar: ['Vertretbar, es gab Besseres.', T.gelb], daneben: ['Das passt hier nicht.', T.schlecht] };
function coTrainer(sz, f, x, b, fertig) {
  const a = bericht(sz.stand), H = HALBZEIT, offen = !a.gewaehlt, [titel, farbe] = offen ? ['Was änderst du?', T.text] : URTEIL[a.note];
  f.add(fett(sz, x, OBEN, 'Was sagt der Co-Trainer?', 36).setOrigin(0, 0.5));
  const satz = text(sz, x + 14, 154, `„${a.text}“`, 26, T.text, { wordWrap: { width: b - 28 }, lineSpacing: 2 }), hoehe = Math.max(150, satz.height + 44);
  f.add([zeile(sz, x, 122, b, hoehe, { hell: true }), passend(text(sz, x + 14, 140, a.wer, 24, T.leise).setOrigin(0, 0.5), b - 28), satz]);
  let y = 122 + hoehe + 22;
  f.add(fett(sz, x, y, titel, 28, farbe).setOrigin(0, 0.5)); y += 18;
  for (const o of a.antworten.filter(o => offen || o.id === a.gewaehlt || o.id === a.richtig)) {
    const ist = o.id === a.gewaehlt, best = !offen && o.id === a.richtig, an = offen && !o.gestrichen;
    const marke = best ? ['beste Wahl', T.gut] : ist ? ['deine Wahl', farbe] : o.gestrichen ? ['Scout: nein', T.leise] : null;
    f.add([zeile(sz, x, y, b, 54, { hell: an || ist, gewaehlt: ist, aktion: an ? () => {
      const e = setzeMittel(sz.stand, o.id);
      if (!e.ok) return;
      sz.schreibe(`Kabine: ${o.text}. ${{ treffer: 'Der Co-Trainer nickt anerkennend.', vertretbar: 'Der Co-Trainer wiegt den Kopf.', daneben: 'Der Co-Trainer runzelt die Stirn.' }[e.note]}`, URTEIL[e.note][1], 'kabine');
      ton(sz, e.note === 'treffer' ? 'sieg' : e.note === 'daneben' ? 'fehler' : 'klick', 0.5); fertig();
    } : null }), text(sz, x + 14, y + 27, o.text, 24, an || ist || best ? T.text : T.leise, { wordWrap: { width: b - (marke ? 124 : 28) } }).setOrigin(0, 0.5)]);
    if (marke) f.add(fett(sz, x + b - 14, y + 27, marke[0], 24, marke[1]).setOrigin(1, 0.5));
    y += 58;
  }
  const wo = a.teil === 'abwehr' ? 'Abwehr' : 'Angriff';
  f.add(text(sz, x, y + 4, offen ? `Beste Wahl ${prozent(H.treffer)}, vertretbar ${prozent(H.vertretbar)}, falsch ${prozent(H.daneben)}.`
    : `${a.warum ? `${a.warum} Besser: ` : ''}${a.grund} ${wo} ${prozent(a.wirkung)}.`, offen ? 24 : 26, offen ? T.leise : T.text2, { wordWrap: { width: b } }));
}

// Rechts: drei Karten, eine wird gespielt. Grün = Vorteil, Gelb = Preis.
function kniffe(sz, f, x, b, fertig) {
  const st = sz.stand, karten = kniffKarten(st), schon = karten.some(k => k.gespielt), h = 146;
  f.add(fett(sz, x, OBEN, 'Spiel eine Karte', 36).setOrigin(0, 0.5));
  f.add(text(sz, x, 122, schon ? 'Dein Kniff für dieses Spiel steht.' : 'Nur ein Kniff je Spiel, im nächsten Spiel liegen andere aus.', 24, T.text2, { wordWrap: { width: b } }));
  karten.forEach((k, i) => {
    const y = 170 + i * (h + 8), an = !schon && k.moeglich, o = [];
    const spiele = () => {
      const e = spieleKniff(st, k.id);
      if (!e.ok) return;
      sz.schreibe(e.text, e.gut ? T.gelb : T.schlecht, k.id === 'joker' ? 'wechsel' : 'kabine');
      ton(sz, k.id === 'joker' ? 'wechsel' : e.gut ? 'sieg' : 'fehler', 0.5);
      fertig();
    };
    const grund = zeile(sz, x, y, b, h, { hell: an || k.gespielt, gewaehlt: k.gespielt, aktion: an ? spiele : null });
    grund.kniff = k.id;
    o.push(grund, spielsymbol(sz, x + 30, y + 28, k.symbol, 30), passend(fett(sz, x + 56, y + 28, k.name, 28).setOrigin(0, 0.5), b - 70));
    if (k.gespielt) {
      const folge = text(sz, x + 16, y + 50, k.folge, 28, T.text, { wordWrap: { width: b - 32 } });
      o.push(folge, text(sz, x + 16, folge.y + folge.height + 6, k.wirkung, 24, k.gut ? T.gut : T.schlecht, { wordWrap: { width: b - 32 } }));
    } else {
      const plus = text(sz, x + 16, y + 50, k.plus, 28, T.gut, { wordWrap: { width: b - 32 } });
      o.push(plus, text(sz, x + 16, plus.y + plus.height + 6, k.moeglich ? k.minus : 'Geht nach deinem Wechsel nicht mehr', 24, T.gelb, { wordWrap: { width: b - 32 } }));
      if (!an) o.forEach(q => q.setAlpha(0.45));
    }
    f.add(o);
  });
}
