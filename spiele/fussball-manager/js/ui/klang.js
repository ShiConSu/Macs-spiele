// Klang: zwei Lautstärken (Stadion, Effekte), Töne aus Laden.js und die Stadionatmosphäre im Spiel.
import { buehne } from '../kern/ticker.js';

export const TONLISTE = [
  'klick', 'wechsel', 'papier', 'kasse', 'erfolg', 'fehler', 'titel', 'meister', 'sieg', 'niederlage', 'herzschlag',
  'anpfiff', 'foulpfiff', 'halbzeitpfiff', 'abpfiff', 'schuss', 'pfosten', 'netz', 'horn', 'klatschen', 'gesang_1', 'gesang_2', 'gesang_derby',
  ...['klein', 'mittel', 'gross'].flatMap(g => [`atmo_${g}`, `jubel_${g}`]), ...['klein', 'gross'].flatMap(g => [`raunen_${g}`, `stoehnen_${g}`, `pfiffe_${g}`, `applaus_${g}`])
];
const MENGE = /^(atmo|jubel|raunen|stoehnen|pfiffe|applaus|gesang|klatschen|horn)/; // diese Töne regelt „Stadion“, alle anderen „Effekte“
export const LAUTSTAERKEN = [[0, 'Aus'], [0.4, 'Leise'], [0.75, 'Mittel'], [1, 'Laut']];

// Einstellungen gelten für alle Spielstände und liegen nur in diesem Browser.
const SCHLUESSEL = 'macs-tabellenfuehrer-ton', regler = { stadion: 0.75, effekte: 0.75, stumm: false };
try {
  const g = JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '{}');
  for (const k of ['stadion', 'effekte']) if (LAUTSTAERKEN.some(([w]) => w === g[k])) regler[k] = g[k];
  regler.stumm = g.stumm === true;
} catch { /* ohne Speicher gelten die Standardwerte */ }
const merke = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(regler)); } catch { /* egal */ } };
export const lautstaerke = art => regler[art];
export function setzeLautstaerke(art, wert) { regler[art] = wert; merke(); }
export const istStumm = () => regler.stumm;
export function setzeStumm(s, an) { regler.stumm = !!an; s.sound.mute = regler.stumm; merke(); }

export function ton(s, key, volume = 0.6, extra = {}) {
  const v = volume * regler[MENGE.test(key) ? 'stadion' : 'effekte'];
  if (v > 0 && s.cache.audio.exists(key)) s.sound.play(key, { volume: v, ...extra });
}

const LAENGE = 14, BLENDE = 1.5; // Sekunden: Die Schleife blendet in sich selbst über, darum hört man keine Naht.

// Stadion während eines Spiels. stufe = Liga des Heimvereins, daheim = eigenes Heimspiel.
export class Stadion {
  constructor(s, stufe, daheim) {
    this.s = s; this.stufe = stufe; this.daheim = daheim; this.gr = buehne(stufe); this.wucht = this.gr === 'klein' ? 'klein' : 'gross';
    this.pegel = { v: 0 }; this.ziel = 0.5; this.laufend = []; this.zuletzt = {}; this.ruhig = false;
    this.runde();
    this.uhr = s.time.addEvent({ delay: (LAENGE - BLENDE) * 1000, loop: true, callback: () => this.runde() });
    this.takt = s.time.addEvent({ delay: 100, loop: true, callback: () => this.angleichen() });
    s.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.stopp());
    this.auf(0.5, 1500);
  }
  runde() {
    const key = `atmo_${this.gr}`;
    if (!this.s.cache.audio.exists(key)) return;
    const k = this.s.sound.add(key); k.play({ volume: this.pegel.v * regler.stadion });
    k.once('complete', () => { this.laufend = this.laufend.filter(x => x !== k); k.destroy(); });
    this.laufend.push(k);
  }
  angleichen() { for (const k of this.laufend) k.setVolume(this.pegel.v * regler.stadion); }
  // Grundlautstärke weich verändern (0 bis 1)
  auf(wert, dauer = 1200) { this.ziel = wert; this.s.tweens.killTweensOf(this.pegel); this.s.tweens.add({ targets: this.pegel, v: wert, duration: dauer }); }
  // Kurz aufbrausen und zurück zur Grundlautstärke
  welle(plus = 0.3, dauer = 2500) { this.s.tweens.killTweensOf(this.pegel); this.pegel.v = Math.min(1, this.ziel + plus); this.s.tweens.add({ targets: this.pegel, v: this.ziel, duration: dauer }); }
  // Mengengeräusch in der Größe des Stadions. Dasselbe Geräusch höchstens alle „pause“ Millisekunden.
  menge(name, v = 0.6, pause = 900) {
    const jetzt = this.s.time.now;
    if (jetzt - (this.zuletzt[name] ?? -1e9) < pause) return;
    this.zuletzt[name] = jetzt;
    const key = name === 'jubel' ? `jubel_${this.gr}` : ['raunen', 'stoehnen', 'pfiffe', 'applaus'].includes(name) ? `${name}_${this.wucht}` : name;
    ton(this.s, key, v, { rate: 0.96 + Math.random() * 0.08 }); // kleine Abweichung, damit es nie gleich klingt
  }
  stopp() { this.uhr?.remove(); this.takt?.remove(); for (const k of this.laufend) { k.stop(); k.destroy(); } this.laufend = []; for (const k of this.s.sound.sounds.filter(x => MENGE.test(x.key))) k.stop(); }
}

// Wie laut ist es im Stadion? Führung daheim, enge Schlussphase, Pokal und Derby heben die Stimmung, Rückstand daheim drückt sie.
export function stimmung({ tore, minute, pokal = false, derby = false }) {
  const d = tore[0] - tore[1], eng = Math.abs(d) <= 1;
  return Math.max(0.3, Math.min(1, 0.5 + (d > 0 ? 0.12 : d < -1 ? -0.15 : 0) + (eng && minute >= 75 ? 0.2 : 0) + (eng && minute >= 88 ? 0.1 : 0) + (pokal ? 0.08 : 0) + (derby ? 0.12 : 0)));
}
