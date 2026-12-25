// Mini-Game „Der Steuerprüfer“: Regeln ohne Bildschirm, damit sie testbar sind.
// Peinliche Belege in den Schredder, echte in den Ordner. Schreddern geht nur, solange der Prüfer liest.
// Er kündigt jeden Blick kurz an. Langes Schreddern am Stück macht Lärm und lockt ihn früher.
import { zufall } from './zufall.js';

export const PRUEFER = {
  dauer: 35, anzahl: 14, peinlich: 9, // Sekunden, Belege, davon peinlich
  schreddern: 1.0,                    // Sekunden je Beleg
  liest: [1.7, 3.6], stutzt: [0.55, 0.85], schaut: [0.9, 1.9], finte: 0.22, // Finte: er stutzt und liest doch weiter
  laerm: 0.6,                         // so viel schneller wird er beim Schreddern ungeduldig
  gnade: 0.16,                        // Reaktionszeit nach Beginn des Blicks
  ertappt: 0.34, falschAbgelegt: 0.25, brav: 0.08, // Verdacht: beim Schreddern erwischt, peinlicher Beleg im Ordner, Ablegen unter seinen Augen
  stufen: { held: 0.85, glimpflich: 0.5 },
  // Varianten. nervoes: schaut oft, kurz und häufig umsonst. schlaf: Er schläft, bis der Lärm ihn weckt (wecken: Sekunden Schreddern am Stück, ruhe: Sekunden bis es wieder still ist).
  varianten: {
    nervoes: { liest: [0.7, 1.5], stutzt: [0.45, 0.65], schaut: [0.6, 1.2], finte: 0.4, ertappt: 0.3 },
    schlaf: { dauer: 30, wecken: 1.5, ruhe: 1.6, stutzt: [0.45, 0.6], schaut: [1.6, 2.4], finte: 0 }
  }
};
export const BELEGE = {
  kreisliga: {
    peinlich: [['Dienstreise Mallorca', '4.800,-'], ['Whirlpool „Physio“', '3.900,-'], ['Beratung vom Schwager', '2.000,-'], ['Trainingslager Freibad', '640,-'], ['Friseur fürs Maskottchen', '180,-'], ['Karaoke „Teamsitzung“', '750,-'], ['Wahrsagerin (Elfmeter)', '300,-'], ['Angelboot „Abseits“', '5.500,-'], ['Freibier Vorstand', '1.111,-'], ['Sonnenbank Trainer', '95,-'], ['Goldene Wurst (Deko)', '870,-']],
    echt: [['Rasendünger', '80,-'], ['Vier Eckfahnen', '60,-'], ['Zehn Fußbälle', '250,-'], ['Linienkreide', '35,-'], ['Trikots waschen', '90,-'], ['Neue Trillerpfeife', '12,-'], ['Bus zum Auswärtsspiel', '340,-']]
  },
  profi: {
    peinlich: [['Trainingslager Karibik', '64.000,-'], ['Beratung vom Schwager', '18.000,-'], ['Sportwagen „Dienstrad“', '89.000,-'], ['Ausflug der Glücksbringer', '7.200,-'], ['Zauberer für die Kabine', '3.500,-'], ['Whirlpool im Bus', '22.000,-'], ['Porträt vom Präsidenten', '9.900,-'], ['Sterndeuter (Aufstieg)', '4.400,-'], ['Zigarren „Physio“', '1.900,-'], ['Rodeo-Bulle Teamabend', '2.750,-'], ['Perücke für den Trainer', '1.250,-']],
    echt: [['Rasenheizung, Gas', '4.300,-'], ['Fünfzig Fußbälle', '3.500,-'], ['Trikots waschen', '480,-'], ['Hotel Auswärtsspiel', '2.900,-'], ['Ordner am Spieltag', '5.200,-'], ['Neue Tornetze', '640,-'], ['Bus zum Auswärtsspiel', '1.100,-']]
  },
  bundesliga: {
    peinlich: [['Privatjet zum Bäcker', '45.000,-'], ['Hai fürs Aquarium', '88.000,-'], ['Zweite Jacht (Ersatz)', '2 Mio.'], ['Schokobrunnen Kabine', '12.500,-'], ['Pony für den Präsidenten', '9.800,-'], ['Eisskulptur vom Trainer', '17.000,-'], ['Goldener Toilettensitz', '31.000,-'], ['Beratung vom Schwager', '250.000,-'], ['Champagner für den Rasen', '6.400,-'], ['Denkmal für mich', '120.000,-'], ['Butler fürs Maskottchen', '54.000,-']],
    echt: [['Flutlicht, Strom', '8.400,-'], ['Neuer Rollrasen', '42.000,-'], ['Vereinsarzt', '7.900,-'], ['Eintrittskarten drucken', '5.100,-'], ['Trikots waschen', '900,-'], ['Bus zum Auswärtsspiel', '2.300,-'], ['Hundert Fußbälle', '9.000,-']]
  }
};

const mische = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r.zahl() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
export function neuePruefung(seed = 1, ort = 'kreisliga', variante = '') {
  const r = zufall(seed), t = BELEGE[ort], nimm = (l, n, peinlich) => mische(r, l).slice(0, n).map(([was, preis]) => ({ was, preis, peinlich }));
  let belege = mische(r, [...nimm(t.peinlich, PRUEFER.peinlich, true), ...nimm(t.echt, PRUEFER.anzahl - PRUEFER.peinlich, false)]);
  const i = belege.findIndex(b => b.peinlich); [belege[0], belege[i]] = [belege[i], belege[0]]; // der erste ist immer einer für den Schredder
  return { w: { ...PRUEFER, ...PRUEFER.varianten[variante] }, laerm: 0, t: 0, r, belege, nr: 0, rein: 0, verdacht: 0, richtig: 0, falsch: 0, ertappt: 0, gut: { schredder: 0, ordner: 0 }, schlecht: { schredder: 0, ordner: 0 }, blick: 'liest', rest: 2.6, seit: 0, sperre: false, fertig: false, meldungen: [] };
}
const spanne = (p, [a, b]) => a + (b - a) * p.r.zahl();
export const beleg = p => p.belege[p.nr] ?? null;
function weiter(p, gut, wohin) { p[gut ? 'richtig' : 'falsch']++; p[gut ? 'gut' : 'schlecht'][wohin]++; p.nr++; p.rein = 0; if (p.nr >= p.belege.length) p.fertig = true; }
function verdacht(p, plus) { p.verdacht = Math.max(0, Math.min(1, p.verdacht + plus)); if (p.verdacht >= 1) p.fertig = true; }

// Beleg in den Ordner. Geht jederzeit, solange er nicht schon halb im Schredder steckt.
export function ablegen(p) {
  const b = beleg(p); if (p.fertig || !b || p.rein > 0) return false;
  if (b.peinlich) { verdacht(p, PRUEFER.falschAbgelegt); p.meldungen.push({ art: 'peinlich', b }); }
  else { if (p.blick === 'schaut') verdacht(p, -PRUEFER.brav); p.meldungen.push({ art: 'abgelegt', b }); }
  weiter(p, !b.peinlich, 'ordner'); return true;
}
// Ein kleiner Zeitschritt. drueckt = Schredder wird gehalten. Liefert, ob er gerade läuft.
export function schritt(p, dt, drueckt) {
  if (p.fertig) return false;
  p.t += dt; if (!drueckt) p.sperre = false;
  const laeuft = drueckt && !p.sperre && !!beleg(p);
  p.seit += dt;
  if (p.w.wecken && p.blick === 'liest') { p.laerm = Math.max(0, p.laerm + (laeuft ? dt / p.w.wecken : -dt / p.w.ruhe)); p.rest = p.laerm >= 1 ? 0 : 1; }
  else p.rest -= dt * (p.blick === 'liest' && laeuft ? 1 + PRUEFER.laerm : 1);
  if (p.rest <= 0) {
    const vor = p.blick; p.seit = 0;
    p.blick = vor === 'liest' ? 'stutzt' : vor === 'stutzt' && p.r.zahl() >= p.w.finte ? 'schaut' : 'liest';
    if (p.blick === 'liest') p.laerm = 0;
    p.rest = spanne(p, p.w[p.blick]); p.meldungen.push({ art: p.blick, finte: vor === 'stutzt' && p.blick === 'liest' });
  }
  if (laeuft) {
    if (p.blick === 'schaut' && p.seit > PRUEFER.gnade) { p.sperre = true; p.ertappt++; verdacht(p, p.w.ertappt); p.meldungen.push({ art: 'ertappt' }); return false; }
    p.rein += dt / PRUEFER.schreddern;
    if (p.rein >= 1) { const b = beleg(p); p.meldungen.push({ art: b.peinlich ? 'geschreddert' : 'verschreddert', b }); weiter(p, b.peinlich, 'schredder'); p.sperre = true; }
  }
  if (p.t >= p.w.dauer) p.fertig = true;
  return laeuft;
}
// Ordnung: Anteil richtig versorgter Belege, Verdacht zieht ab
export const ordnung = p => Math.max(0, p.richtig / p.belege.length - p.verdacht * 0.3);
export const ergebnis = p => { const o = ordnung(p); return p.verdacht >= 1 ? 'abgebrannt' : o >= PRUEFER.stufen.held ? 'held' : o >= PRUEFER.stufen.glimpflich ? 'glimpflich' : 'abgebrannt'; };
// Für die Mail: Anteil in Prozent und Zahlen in der Reihenfolge von zahlen (daten/medien.js)
export const bilanz = p => ({ anteil: Math.round(ordnung(p) * 100), zahlen: [p.gut.schredder, p.gut.ordner, p.schlecht.schredder, p.schlecht.ordner, p.belege.length - p.nr, p.ertappt] });
