// Fenster zu einem Sponsorenangebot: unterschreiben oder einmal nachfordern (Regeln in kern/sponsoren.js).
import { text, fett, zahl, knopf, hauptknopf, tafel, passend, fensterRahmen, ton, T, F, K } from '../ui.js';
import { firmenlogo } from '../ui/firmenlogo.js';
import { trikot } from '../ui/werbung.js';
import { VEREIN } from '../daten.js';
import { euro, vereinsDaten } from '../kern/liga.js';
import { platzName, stadionName, sponsorAnnehmen, zwielichtig, wunschName, wunschText, saisonWert, POKER, kannNachfordern, pokerChance, pokerBetraege, nachfordern } from '../kern/sponsoren.js';

const W = { x: 280, y: 84, b: 720, h: 548, r: 1000, u: 632 };
export const ART = { sicher: 'Sicher', ausgewogen: 'Ausgewogen', erfolg: 'Viel bei Sieg' };
const NAME = { wenig: 'Etwas mehr', mittel: 'Deutlich mehr', viel: 'Alles oder nichts' };
const TITEL = { ja: ['Die Firma schlägt ein', T.gut], nein: ['Die Firma bleibt beim alten Angebot', T.gelb], weg: ['Das Angebot ist weg', T.schlecht] };
const prozent = x => `${Math.round(x * 100)} %`;

export function oeffneSponsorfenster(sz, slot, nr) { sz.fenster = { art: 'sponsor', slot, nr, antwort: null, name: '' }; sz.neu(); }
const zu = sz => { sz.fenster = null; sz.neu(); };

export function zeichneSponsorfenster(sz) {
  const st = sz.stand, f = sz.fenster, a = st.verein.sponsorAngebote[f.slot].find(x => x.nr === f.nr), x = W.x + 24, mitte = W.x + W.b / 2;
  if (!a && f.antwort?.art !== 'weg') { sz.fenster = null; return; }
  const name = a?.name ?? f.name;
  sz.rein(fensterRahmen(sz, `Angebot: ${platzName(f.slot).replace(/ \(.*/, '')}`, () => zu(sz), W));
  sz.rein(['haupt', 'aermel'].includes(f.slot) ? trikot(sz, x + 44, W.y + 112, vereinsDaten(st.eigen), f.slot === 'haupt' ? name : st.verein.sponsoren.haupt?.name, 84, f.slot === 'aermel' ? name : st.verein.sponsoren.aermel?.name) : firmenlogo(sz, x + 44, W.y + 112, name, 88), passend(fett(sz, x + 112, W.y + 84, name, 36).setOrigin(0, 0.5), 540));
  if (!a) { // zu hoch gepokert
    antwort(sz, f.antwort, W.y + 188);
    sz.rein(text(sz, mitte, W.y + 320, 'Die anderen Angebote für diesen Platz gelten weiter.', 28, T.text2).setOrigin(0.5));
    sz.rein(hauptknopf(sz, mitte, W.u - 44, 300, 48, 'Zurück', () => zu(sz)));
    return;
  }
  sz.rein(text(sz, x + 112, W.y + 112, `${ART[a.art]}, ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}${f.slot === 'name' ? `, „${stadionName(st, name)}“${a.treu ? '' : `, kostet ${VEREIN.stadionnameFans} Fanpunkte`}` : ''}`, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(passend(text(sz, x + 112, W.y + 136, zwielichtig(name) ? 'Zwielichtig: kostet Fans, stellt keine Fragen' : `Wunsch: ${wunschName(name)} (${wunschText(st, name)})`, 24, zwielichtig(name) ? T.schlecht : T.text2).setOrigin(0, 0.5), 560));
  [['je Spieltag', euro(a.betrag)], ['je Sieg', euro(a.praemie)], ['Saison, geschätzt', euro(saisonWert(st, a))]].forEach(([n, w], i) =>
    sz.rein(zahl(sz, x + 112 + i * 224, W.y + 184, w, 36, i === 2 ? T.akzent : T.text).setOrigin(0.5), text(sz, x + 112 + i * 224, W.y + 210, n, 24, T.text2).setOrigin(0.5)));
  if (f.antwort) antwort(sz, f.antwort, W.y + 240);
  else if (kannNachfordern(st, f.slot)) forderungen(sz, a, W.y + 252);
  else sz.rein(text(sz, mitte, W.y + 320, 'Für diesen Werbeplatz wurde schon verhandelt.', 28, T.text2).setOrigin(0.5));
  sz.rein(hauptknopf(sz, mitte, W.u - 44, 300, 48, 'Unterschreiben', () => { const e = sponsorAnnehmen(st, f.slot, f.nr); sz.fenster = null; sz.meldung = e.grund; sz.sichern(); sz.neu(); }));
}
function forderungen(sz, a, y) {
  const st = sz.stand, f = sz.fenster, x = W.x + 24, b = W.b - 48;
  sz.rein(fett(sz, x, y, 'Mehr fordern', 28).setOrigin(0, 0.5), text(sz, x + b, y, 'einmal je Werbeplatz', 24, T.text2).setOrigin(1, 0.5));
  POKER.forEach((p, i) => {
    const yy = y + 20 + i * 54, neu = pokerBetraege(a, p.id), plus = saisonWert(st, neu) - saisonWert(st, a);
    sz.rein(sz.add.rectangle(x, yy, b, 48, F.flaeche, 0.6).setOrigin(0).setRounded(8));
    const k = knopf(sz, x + 88, yy + 24, 164, 40, NAME[p.id], () => {
      f.name = a.name; const e = nachfordern(st, f.slot, a.nr, p.id);
      if (e.ok) { f.antwort = e; ton(sz, e.art === 'ja' ? 'erfolg' : e.art === 'weg' ? 'fehler' : 'papier', 0.6); sz.sichern(); }
      sz.neu();
    }, { farbe: K.flaeche, groesse: 24 });
    k.forderung = p.id; sz.rein(k);
    sz.rein(fett(sz, x + 186, yy + 24, `+${prozent(p.mehr)}`, 28, T.gut).setOrigin(0, 0.5), text(sz, x + 252, yy + 24, `ca. +${euro(plus)}`, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(fett(sz, x + 390, yy + 24, `Chance ${prozent(pokerChance(st, a, p.id))}`, 28).setOrigin(0, 0.5));
    sz.rein(text(sz, x + b - 12, yy + 24, p.weg ? 'sonst Angebot weg' : 'sonst bleibt es', 24, p.weg ? T.schlecht : T.text2).setOrigin(1, 0.5));
  });
  sz.rein(text(sz, x, y + 194, 'Fans, Tabellenplatz und Treue verbessern die Chance. Wer mehr zahlt, ist anfangs ungeduldiger.', 24, T.leise).setOrigin(0, 0.5));
}
function antwort(sz, e, y) {
  const [titel, farbe] = TITEL[e.art];
  sz.rein(tafel(sz, W.x + 24, y, W.b - 48, 104).setFillStyle(F.flaeche, 0.7));
  sz.rein(fett(sz, W.x + W.b / 2, y + 34, titel, 36, farbe).setOrigin(0.5), passend(text(sz, W.x + W.b / 2, y + 70, `„${e.satz}“`, 28, T.text).setOrigin(0.5), W.b - 80));
}
