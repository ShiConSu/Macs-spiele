// Verein, Prestige: links Wert, Stufe und die drei Bausteine, rechts was der gute Name bringt und was er kostet.
import { text, fett, zahl, tafel, balken, passend, INHALT, T, F } from '../ui.js';
import { LIGEN } from '../daten/inhalte.js';
import { PRESTIGE, PRESTIGE_STUFEN } from '../daten.js';
import { stufeVon } from '../kern/liga.js';
import { prestige, abstand, uebliches, prestigeStufe, naechstePrestigeStufe, prestigeVorschau, bausteine, staerkeGrenze, gehaltsFaktor, sponsorFaktor, hoheErwartung } from '../kern/prestige.js';

const { x: X, y: Y, b: B, h: H } = INHALT, HB = (B - 16) / 2, X2 = X + HB + 16;
const komma = (w, n = 1) => w.toFixed(n).replace('.', ',').replace('-', '−'), mitPlus = w => (w > 0 ? '+' : '') + komma(w);
const farbe = w => (w > 0 ? T.gut : w < 0 ? T.schlecht : T.text2);
const BAUSTEINE = {
  erfolge: ['Erfolge', 'Titel, Aufstiege und gute Plätze der letzten drei Saisons. Abstieg und Tabellenkeller drücken.'],
  gebaeude: ['Stadion und Gebäude', 'Alles, was über das Übliche der Liga hinausgeht. Umzug und Flutlicht zählen am meisten.'],
  herz: ['Herz des Vereins', 'Gute Fanstimmung und Eigengewächse im Kader. Zwielichtige Sponsoren drücken.']
};

export function zeichnePrestige(sz) {
  const s = sz.stand, w = prestige(s), d = abstand(s), st = stufeVon(s), u = uebliches(st), b = HB - 48, x = X + 24, x2 = X2 + 24;
  sz.rein(tafel(sz, X, Y, HB, H), tafel(sz, X2, Y, HB, H));
  const linie = (lx, y) => sz.rein(sz.add.rectangle(lx, y, b, 1, 0xffffff, 0.12).setOrigin(0));
  // Links oben: Wert auf der Skala, Marke für das Übliche der Liga
  const naechste = naechstePrestigeStufe(w), vor = prestigeVorschau(s), plus = Math.round(w) - Math.round(s.verein.prestigeVor ?? w), pv = Math.round(vor) - Math.round(w);
  sz.rein(zahl(sz, x, Y + 56, String(Math.round(w)), 84, T.akzent).setOrigin(0, 0.5), fett(sz, x + 110, Y + 40, prestigeStufe(w).name, 36).setOrigin(0, 0.5));
  sz.rein(text(sz, x + 110, Y + 74, naechste ? `Ab ${naechste.ab}: ${naechste.name}` : 'Mehr geht nicht', 24, T.text2).setOrigin(0, 0.5));
  if (plus) sz.rein(fett(sz, x + b, Y + 40, `${plus > 0 ? '+' : '−'}${Math.abs(plus)} seit letzter Saison`, 24, farbe(plus)).setOrigin(1, 0.5));
  sz.rein(balken(sz, x, Y + 116, b, 14, w / 100, F.akzent), sz.add.rectangle(x + b * u / 100, Y + 116, 4, 28, 0xffffff).setOrigin(0.5));
  sz.rein(text(sz, Math.min(x + b - 190, Math.max(x, x + b * u / 100 - 90)), Y + 148, `Üblich in der ${LIGEN[st].kurz}: ${u}`, 24, T.text2).setOrigin(0, 0.5));
  linie(x, Y + 176);
  // Darunter die Bausteine: Balken von der Mitte nach links (schlecht) oder rechts (gut)
  sz.rein(fett(sz, x, Y + 206, 'Was den Namen macht', 36).setOrigin(0, 0.5));
  bausteine(s).forEach((t, i) => {
    const y = Y + 252 + i * 92, [name, info] = BAUSTEINE[t.id], mitte = x + b - 170, breit = 90;
    sz.rein(fett(sz, x, y, name, 28).setOrigin(0, 0.5), zahl(sz, x + b, y, mitPlus(t.wert), 28, farbe(t.wert)).setOrigin(1, 0.5));
    sz.rein(sz.add.rectangle(mitte, y, breit * 2, 8, 0xffffff, 0.12).setRounded(4));
    if (t.wert) sz.rein(sz.add.rectangle(mitte, y, Math.max(3, breit * Math.abs(t.wert) / PRESTIGE.erfolg.max), 8, t.wert > 0 ? F.gut : F.schlecht).setOrigin(t.wert > 0 ? 0 : 1, 0.5));
    sz.rein(sz.add.rectangle(mitte, y, 2, 16, 0xffffff, 0.5));
    sz.rein(text(sz, x, y + 18, info, 24, T.text2, { wordWrap: { width: b } }));
  });
  linie(x, Y + 530);
  sz.rein(text(sz, x, Y + 562, 'Nach dieser Saison, falls ihr in der Liga bleibt', 24, T.text2).setOrigin(0, 0.5), fett(sz, x + b, Y + 562, pv ? `etwa ${Math.round(vor)} (${pv > 0 ? '+' : '−'}${Math.abs(pv)})` : `weiter ${Math.round(w)}`, 28, farbe(pv)).setOrigin(1, 0.5));
  // Rechts: Wirkung heute
  sz.rein(fett(sz, x2, Y + 30, 'Was das Prestige bewirkt', 36).setOrigin(0, 0.5), text(sz, x2 + b, Y + 30, d ? `${komma(Math.abs(d))} ${d > 0 ? 'über' : 'unter'} dem Üblichen` : 'genau wie üblich', 24, farbe(d)).setOrigin(1, 0.5));
  const gehalt = (gehaltsFaktor(s) - 1) * 100, geld = (sponsorFaktor(s) - 1) * 100, streng = hoheErwartung(s);
  const prozent = w0 => (Math.abs(w0) < 0.05 ? 'wie üblich' : `${mitPlus(w0)} %`);
  [['Transfers', `bis ${komma(staerkeGrenze(s))} stärker`, d, 'So viel besser als dein Schnitt darf ein Spieler sein, damit er zusagt.'],
    ['Gehaltswünsche', prozent(gehalt), d, 'Zu einem guten Namen kommt und bleibt man auch für weniger.'],
    ['Sponsoren', prozent(geld), d, 'Gilt für neue Angebote, laufende Verträge bleiben.'],
    ['Erwartung des Vorstands', streng ? 'ein Platz mehr' : 'normal', streng ? -1 : 0, `Ab ${u + PRESTIGE.erwartungAb} verlangt er in dieser Liga einen Platz mehr.`]
  ].forEach(([name, wert, gut, info], i) => {
    const y = Y + 80 + i * 66;
    sz.rein(fett(sz, x2, y, name, 28).setOrigin(0, 0.5), fett(sz, x2 + b, y, wert, 28, farbe(gut)).setOrigin(1, 0.5), passend(text(sz, x2, y + 26, info, 24, T.text2).setOrigin(0, 0.5), b));
  });
  linie(x2, Y + 336);
  sz.rein(fett(sz, x2, Y + 366, 'Der Weg zur Legende', 36).setOrigin(0, 0.5));
  PRESTIGE_STUFEN.forEach((p, i) => {
    const y = Y + 402 + i * 25, da = p === prestigeStufe(w), hell = w >= p.ab;
    sz.rein((da ? fett : text)(sz, x2 + 52, y, p.name, 24, da ? T.akzent : hell ? T.text : T.leise).setOrigin(0, 0.5), zahl(sz, x2 + 36, y, String(p.ab), 24, da ? T.akzent : hell ? T.text2 : T.leise).setOrigin(1, 0.5));
  });
  sz.rein(text(sz, x2 + 270, Y + 392, 'Das Prestige ändert sich nur zum\nSaisonwechsel. Nach einem Aufstieg\nseid ihr erst einmal die Kleinen und\nmüsst euch den Namen neu verdienen.', 24, T.text2, { lineSpacing: 4 }));
}
