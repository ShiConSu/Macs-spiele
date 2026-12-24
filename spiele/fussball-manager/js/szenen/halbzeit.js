// Halbzeitfenster im Spieltag, alles auf einer Seite: links Kabine und Ansprache, Mitte der Bericht des Co-Trainers, rechts eine von drei Kniff-Karten.
// Regeln in kern/halbzeit.js. sz ist die Szene Spiel.
import { text, fett, knopf, zeile, passend, ton, T, K } from '../ui.js';
import { spielsymbol } from '../ui/symbole.js';
import { ANSPRACHE, HALBZEIT } from '../daten/halbzeit.js';
import { ersteHaelfte, kabinenZitat, abgenutzt, halbzeitAnsprache, redeErgebnis, bericht, setzeMittel, kniffKarten, spieleKniff } from '../kern/halbzeit.js';
import { kabinenBild } from '../kern/spieltag.js';

const OBEN = 100, prozent = f => `${f >= 1 ? '+' : '−'}${(Math.round(Math.abs(f - 1) * 1000) / 10).toString().replace('.', ',')} %`;
const moral = f => (f === 1 ? 'keine Wirkung' : `Moral ${prozent(f)}`);
const FARBEN = { gut: T.gut, schlecht: T.schlecht };

export function zeigeHalbzeit(sz) {
  const wieder = () => zeigeHalbzeit(sz), e = ersteHaelfte(sz.stand), lage = e.d > 0 ? 'wir führen' : e.d < 0 ? 'wir liegen zurück' : 'unentschieden';
  const f = sz.pausenFenster(`Halbzeit, ${sz.sp.tore[0]} : ${sz.sp.tore[1]}, ${lage}`, 'Zweite Halbzeit', wieder), karten = [e.gelb ? `${e.gelb} × Gelb` : '', e.rot ? `${e.rot} × Rot` : ''].filter(Boolean).join(', ');
  f.add(text(sz, 1224, 56, `Schüsse ${e.schuesse}, Gegner ${e.gegner}   ·   Ballbesitz ${e.besitz} %   ·   Unsere Karten: ${karten || 'keine'}`, 28, T.text2).setOrigin(1, 0.5));
  const fertig = () => { sz.sichern(); wieder(); };
  kabine(sz, f, 56, 420, fertig);
  if (sz.seite.hz) { coTrainer(sz, f, 492, 392, fertig); kniffe(sz, f, 900, 324, fertig); sz.sichern(); }
}

// Links: Kabinenbild, Beobachtung, vier Ansprachen. Nach der Wahl steht da, wie die Mannschaft wirklich drauf war.
function kabine(sz, f, x, b, fertig) {
  const st = sz.stand, bild = kabinenBild(st), wahl = st.lauf.ansprache, e = redeErgebnis(st);
  f.add(fett(sz, x, OBEN, 'Welchen Ton brauchen sie jetzt?', 36).setOrigin(0, 0.5));
  if (bild && sz.textures.exists(bild)) f.add(sz.add.image(x, 122, bild).setOrigin(0).setDisplaySize(b, b * 9 / 16));
  f.add(text(sz, x, 376, kabinenZitat(st), 28, T.text, { wordWrap: { width: b } }));
  const kb = (b - 8) / 2;
  Object.entries(ANSPRACHE).forEach(([art, a], i) => {
    const k = knopf(sz, x + kb / 2 + (i % 2) * (kb + 8), 460 + Math.floor(i / 2) * 56, kb, 48, a.name, () => {
      if (!halbzeitAnsprache(st, art)) return;
      const r = redeErgebnis(st), gut = r.faktor > 1.01;
      sz.schreibe(`Kabine: „${a.text}“ Die Mannschaft war ${r.laune}, ${moral(r.faktor)}.`, gut ? T.gut : r.faktor < 1 ? T.schlecht : T.text2, 'kabine');
      ton(sz, gut ? 'sieg' : 'fehler', 0.5); fertig();
    }, { farbe: K.flaeche });
    if (!wahl && abgenutzt(st, art)) { k.t.setY(-9); k.add(text(sz, 0, 12, 'neulich gehört, wirkt halb', 24, T.gelb).setOrigin(0.5)); }
    if (wahl) { if (art === wahl) k.setFarbe(K.wahl).disableInteractive(); else k.setAktiv(false); }
    f.add(k);
  });
  f.add(text(sz, x, 552, e ? `Sie waren ${e.laune}. ${e.grund} Ergebnis: ${moral(e.faktor)}${e.muede ? ' (halbe Wirkung, kannten sie schon)' : ''}.` : 'Achte auf die Stimmung und die Zahlen oben. Der richtige Ton hebt die Moral, der falsche senkt sie.',
    24, !e ? T.leise : e.faktor > 1.01 ? T.gut : e.faktor < 1 ? T.schlecht : T.text2, { wordWrap: { width: b } }));
}

// Mitte: Der Co-Trainer erzählt, was er gesehen hat. Daraus folgt genau eine der drei Antworten.
function coTrainer(sz, f, x, b, fertig) {
  const a = bericht(sz.stand), H = HALBZEIT, offen = !a.gewaehlt;
  f.add(fett(sz, x, OBEN, 'Was sagt der Co-Trainer?', 36).setOrigin(0, 0.5));
  f.add([zeile(sz, x, 122, b, 170, { hell: true }), passend(text(sz, x + 14, 142, a.wer, 24, T.leise).setOrigin(0, 0.5), b - 28), text(sz, x + 14, 160, `„${a.text}“`, 28, T.text, { wordWrap: { width: b - 28 }, lineSpacing: 3 })]);
  f.add(fett(sz, x, 320, offen ? 'Wie spielen wir weiter?' : a.treffer ? 'Richtig gelesen!' : 'Das war der falsche Plan.', 28, offen ? T.text : a.treffer ? T.gut : T.schlecht).setOrigin(0, 0.5));
  a.antworten.forEach((o, i) => {
    const y = 342 + i * 56, ist = o.id === a.gewaehlt, richtig = !offen && o.id === a.richtig, an = offen && !o.gestrichen;
    f.add([zeile(sz, x, y, b, 48, { hell: an || ist, gewaehlt: ist, aktion: an ? () => {
      const e = setzeMittel(sz.stand, o.id);
      if (!e.ok) return;
      sz.schreibe(`Kabine: ${o.name}! ${e.treffer ? 'Genau der richtige Plan.' : 'Der Co-Trainer runzelt die Stirn.'}`, e.treffer ? T.gut : T.schlecht, 'kabine');
      ton(sz, e.treffer ? 'sieg' : 'fehler', 0.5); fertig();
    } : null }), fett(sz, x + 14, y + 24, o.name, 28, an || ist || richtig ? T.text : T.leise).setOrigin(0, 0.5)]);
    const marke = richtig ? ['richtig', T.gut] : ist ? ['falsch', T.schlecht] : o.gestrichen ? ['Scout: bringt nichts', T.leise] : null;
    if (marke) f.add(fett(sz, x + b - 14, y + 24, marke[0], 24, marke[1]).setOrigin(1, 0.5));
  });
  const wo = a.teil === 'abwehr' ? 'Abwehr' : 'Angriff';
  f.add(text(sz, x, 516, offen ? `Richtig: Angriff oder Abwehr ${prozent(H.treffer)}, falsch: ${prozent(H.daneben)}.`
    : `${a.treffer ? '' : `${a.warum} Besser: `}${a.grund} ${wo} ${prozent(a.treffer ? H.treffer : H.daneben)}.`, offen ? 24 : 28, offen ? T.leise : a.treffer ? T.gut : T.text2, { wordWrap: { width: b } }));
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
