// Regeltests für den eigenen Trainer: Typen, Wirkungen, Name, Anrede, Speichern.
import { TRAINERTYPEN, NAME_MAX, TRAINER_BILDER, TRAINERRUFE } from '../daten/trainer.js';
import { SYMBOLPFADE } from '../daten/symbole.js';
import { REDE } from '../daten/ansprachen.js';
import { trainer, trainerWert, setzeTrainer, pruefeTrainer, saubererName, redeMoral, anrede, trainerLaune, trainerRuf } from './trainer.js';
import { neuesSpiel, stufeVon, eigenerVerein, vorstandsZiel, schreibePost } from './liga.js';
import { spieltagSpielen } from './spieltag.js';
import { staerkeGrenze, noetigesPrestige } from './prestige.js';
import { gehaltsWunsch, marktListe } from './transfer.js';
import { naechsteStufe } from './verein.js';
import { trainingsWoche } from './training.js';
import { jugendWoche } from './jugend.js';
import { angebote } from './sponsoren.js';
import { karriere, vertrauenSpieltag, wechsleVerein } from './karriere.js';
import { exportText, importText, pruefeStand } from './speicher.js';
import { WERTE_LISTE } from './spieler.js';
import { zufall } from './zufall.js';

const kopie = x => JSON.parse(JSON.stringify(x));
export function trainerTests(ok) {
  const ids = TRAINERTYPEN.map(t => t.id), basis = neuesSpiel(77), mit = typ => { const s = kopie(basis); setzeTrainer(s, typ); return s; };
  ok('Trainer: zehn verschiedene Typen, vier Frauen, jeder mit Stärke, Schwäche und eigenem Symbol', ids.length === 10 && new Set(ids).size === 10 && TRAINERTYPEN.filter(t => t.frau).length === 4 && new Set(TRAINERTYPEN.map(t => t.symbol)).size === 10
    && TRAINERTYPEN.every(t => t.plus && t.minus && SYMBOLPFADE[t.symbol] && t.name.length <= NAME_MAX && Object.keys(t.werte).length === 2) && TRAINER_BILDER.every(b => ids.includes(b)));
  const rufe = Object.values(TRAINERRUFE).flatMap(r => [r.jubel, r.remis, r.aerger]);
  ok('Trainer: jeder Typ hat eigene, kurze Sätze für Jubel, Unentschieden und Ärger', ids.every(id => TRAINERRUFE[id]) && rufe.length === 30 && rufe.every(l => l.length >= 2 && l.every(t => t.length <= 60 && /[.!?“]$/.test(t))) && new Set(rufe.flat()).size === rufe.flat().length);
  ok('Trainer: Gesicht und Satz passen zum Ergebnis', trainerLaune(2) === 'jubel' && trainerLaune(-1) === 'aerger' && trainerLaune(0) === '' && TRAINERRUFE.kumpel.jubel.includes(trainerRuf(mit('kumpel'), 1)) && TRAINERRUFE.kumpel.aerger.includes(trainerRuf(mit('kumpel'), -3)) && TRAINERRUFE.kumpel.remis.includes(trainerRuf(mit('kumpel'), 0)));
  ok('Trainer (Gegenprobe): ohne Trainer kein Satz', trainerRuf(basis, 1) === '');
  // Die Zahlen in den Sätzen gehören zu den Werten
  const zahlen = t => [...`${t.plus} ${t.minus}`.matchAll(/(\d+(?:,\d+)?)( %)?/g)].map(m => Number(m[1].replace(',', '.')) / (m[2] ? 100 : 1));
  ok('Trainer: Prozente im Text stimmen mit den Regeln überein', TRAINERTYPEN.every(t => { const z = zahlen(t); return Object.entries(t.werte).every(([k, w]) => ['erwartung', 'ungeduld', 'erholung', 'alte'].includes(k) || (['fansMinus', 'rede'].includes(k) && w === 0.5) ? true : z.some(x => Math.abs(x - (k === 'zusage' ? w : Math.abs(w - 1))) < 1e-9)); }));
  ok('Trainer (Gegenprobe): ohne Trainer ist jede Wirkung neutral', !trainer(basis) && trainerWert(basis, 'lernen') === 1 && trainerWert(basis, 'zusage', 0) === 0 && redeMoral(basis, 1.06) === 1.06);

  ok('Ex-Profi: stärkere Spieler sagen zu, die Absage rechnet das mit', Math.abs(staerkeGrenze(mit('profi')) - staerkeGrenze(basis) - 0.5) < 1e-9 && noetigesPrestige(mit('profi'), 3.6) < noetigesPrestige(basis, 3.6));
  const z0 = vorstandsZiel(basis), zp = vorstandsZiel(mit('profi'));
  ok('Ex-Profi: der Vorstand erwartet einen Platz mehr', zp === Math.max(1, z0 - 1), `${z0} → ${zp}`);
  const bau = s => naechsteStufe(s, 'heim').kosten;
  ok('Zahlenmensch: Ausbau ist rund 10 % billiger', Math.abs(bau(mit('zahlen')) / bau(basis) - 0.9) < 0.03, `${bau(basis)} → ${bau(mit('zahlen'))}`);
  const teuer = s => marktListe(s).reduce((a, e) => a + e.preis, 0), h = mit('handel'), sp = eigenerVerein(basis).kader[0];
  ok('Verhandlerin: Ablösen 10 % niedriger, Gehälter 3 % höher', Math.abs(teuer(h) / teuer(basis) - 0.9) < 0.02 && gehaltsWunsch(h, eigenerVerein(h).kader[0], false) >= gehaltsWunsch(basis, sp, false));
  const geld = s => angebote(s, zufall(5), 'haupt').reduce((a, x) => a + x.betrag, 0);
  ok('Medienfrau und Vereinslegende: Sponsoren bieten mehr oder weniger', geld(mit('medien')) > geld(basis) && geld(mit('legende')) < geld(basis));

  const punkte = l => l.reduce((a, s) => a + WERTE_LISTE.reduce((b, k) => b + s.werte[k] + (s.fort?.[k] ?? 0), 0), 0);
  const lernt = (typ, filter) => { const s = typ ? mit(typ) : kopie(basis), l = eigenerVerein(s).kader.filter(filter), vor = punkte(l), r = zufall(9); for (let i = 0; i < 10; i++) trainingsWoche(s, r, null, { ohneRisiko: true }); return punkte(l) - vor; };
  const alle = () => true, jung = s => s.alter < 24, alt = s => s.alter >= 24, n = lernt('', alle);
  ok('Training: Schleifer schneller, Kumpeltyp langsamer', Math.abs(lernt('schleifer', alle) / n - 1.1) < 0.02 && Math.abs(lernt('kumpel', alle) / n - 0.93) < 0.02);
  ok('Jugendförderin: nur Profis ab 24 lernen langsamer', Math.abs(lernt('jugend', jung) / lernt('', jung) - 1) < 1e-6 && Math.abs(lernt('jugend', alt) / lernt('', alt) - 0.85) < 0.02);
  const talente = typ => { const s = typ ? mit(typ) : kopie(basis), l = s.jugend.spieler, vor = punkte(l), r = zufall(3); for (let i = 0; i < 10; i++) jugendWoche(s, r); return punkte(l) - vor; };
  ok('Jugendförderin: Talente lernen 15 % schneller', Math.abs(talente('jugend') / talente('') - 1.15) < 0.03);

  ok('Ansprache: Motivator stärker, Taktikerin schwächer, schlechte Reden bleiben gleich', redeMoral(mit('motivator'), 1.06) > 1.06 && redeMoral(mit('taktik'), 1.06) === 1.03 && REDE.stufen.filter(x => x.moral < 1).every(x => redeMoral(mit('motivator'), x.moral) === x.moral));
  const vertraut = typ => { const s = mit(typ); s.karriere.vertrauen = 60; s.tabelle[s.eigen].n = 2; vertrauenSpieltag(s, 'niederlage'); const a = karriere(s).vertrauen; s.karriere.vertrauen = 60; s.tabelle[s.eigen].n = 3; vertrauenSpieltag(s, 'niederlage'); return [a, karriere(s).vertrauen]; };
  const vm = vertraut('medien'), vn = vertraut('kumpel');
  ok('Medienfrau: jede zweite Niederlage kostet doppelt Vertrauen', vm[1] === vn[1] && 60 - vm[0] === 2 * (60 - vn[0]), `${vm} statt ${vn}`);
  const frisch = typ => { const s = typ ? mit(typ) : kopie(basis); for (let i = 0; i < 4; i++) spieltagSpielen(s); return eigenerVerein(s).kader.reduce((a, x) => a + x.frische, 0); };
  ok('Frische: Kumpeltyp erholt besser, Schleifer macht müde', frisch('kumpel') > frisch('') && frisch('schleifer') < frisch(''));
  const fans = typ => { const s = mit(typ); for (let i = 0; i < 12; i++) spieltagSpielen(s); return s.verein.fans; };
  ok('Fans: die Vereinslegende hält sie besser als der Zahlenmensch', fans('legende') > fans('zahlen'), `${fans('legende')} / ${fans('zahlen')}`);

  // Name und Anrede
  ok('Name: Sonderzeichen fallen weg, Länge begrenzt, leer nimmt den Vorschlag', saubererName('<b>Ötzi  Müller-Lüd’</b>!') === 'bÖtzi Müller-Lüd’b' && saubererName('x'.repeat(60)).length === NAME_MAX && setzeTrainer(kopie(basis), 'taktik', '  ') && trainer(mit('taktik')).name === 'Amira Voss' && !setzeTrainer(kopie(basis), 'quatsch'));
  const f = mit('taktik'), m = mit('profi');
  ok('Anrede: „Trainerin“ für Frauen, sonst unverändert', anrede(f, 'Schön, dass Sie da sind, Trainer. Los!') === 'Schön, dass Sie da sind, Trainerin. Los!' && anrede(f, 'Trainer: „Hallo“') === 'Trainerin: „Hallo“' && anrede(f, 'Geschichte über den Trainer: Wohnzimmer') === 'Geschichte über die Trainerin: Wohnzimmer' && anrede(f, 'möchte Sie als Trainer.') === 'möchte Sie als Trainerin.' && anrede(m, 'Trainer: „Hallo“') === 'Trainer: „Hallo“' && anrede(f, 'Lieber Trainer, hallo') === 'Liebe Trainerin, hallo' && anrede(f, 'mit „mein lieber Trainer“ an') === 'mit „meine liebe Trainerin“ an');
  ok('Anrede (Gegenprobe): fremde Trainer und der Co-Trainer bleiben, wie sie sind', ['Der Co-Trainer nickt.', 'Beide Trainer lachen.', 'Der Trainer dort heißt Kurt.', 'Der Jugendtrainer lobt.'].every(t => anrede(f, t) === t));
  schreibePost(f, 'vorstandWarnung', { vertrauen: 20 });
  ok('Anrede: Briefe sprechen die Trainerin richtig an', f.post[0].text.startsWith('Trainerin, so geht'));

  // Neue Karriere, Vereinswechsel, Speichern
  const neu = neuesSpiel(5, undefined, { typ: 'medien', name: 'Pia Punkt' });
  ok('Neue Karriere: Trainer von Anfang an dabei, auch im ersten Brief', trainer(neu).name === 'Pia Punkt' && neu.post.some(p => p.text.includes('Trainerin')));
  ok('Neue Karriere (Gegenprobe): gleiche Welt wie ohne Trainer', JSON.stringify(neuesSpiel(5).vereine) === JSON.stringify(neu.vereine));
  karriere(neu).angebote = [neu.ligen[stufeVon(neu)].find(id => id !== neu.eigen)]; wechsleVerein(neu, karriere(neu).angebote[0]);
  ok('Vereinswechsel: der Trainer bleibt derselbe', trainer(neu).id === 'medien');
  const vorher = kopie(basis);
  ok('Alter Spielstand: läuft ohne Trainer weiter', spieltagSpielen(vorher) && !vorher.trainer);
  const zurueck = importText(exportText(neu));
  ok('Speichern: Trainer übersteht Export und Import', zurueck.ok && trainer(zurueck.stand).name === 'Pia Punkt');
  const kaputt = kopie(neu); kaputt.trainer = { typ: 'hacker', name: 'x' };
  ok('Speichern (Gegenprobe): unbekannter Trainer fällt weg, der Spielstand bleibt', pruefeStand(kaputt) && !pruefeStand(kaputt).trainer && !pruefeTrainer({ typ: 'profi', name: 5 }) && pruefeStand(kopie(basis)) && !pruefeStand(kopie(basis)).trainer);
}
