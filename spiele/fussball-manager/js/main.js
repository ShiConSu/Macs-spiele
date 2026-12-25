import { Laden } from './szenen/Laden.js';
import { Titel } from './szenen/Titel.js';
import { Trainerwahl } from './szenen/Trainerwahl.js';
import { Buero } from './szenen/Buero.js';
import { Spiel } from './szenen/Spiel.js';
import { Ende } from './szenen/Ende.js';
import { Brand } from './szenen/Brand.js';
import { Pruefer } from './szenen/Pruefer.js';
import { Schwalbe } from './szenen/Schwalbe.js';
import { Sichtung } from './szenen/Sichtung.js';
import { Phrasen } from './szenen/Phrasen.js';
import { Feier } from './szenen/Feier.js';
import { Finale } from './szenen/Finale.js';
import { BREITE, HOEHE } from './daten.js';
import { SCHAERFE } from './ui/thema.js';

// Erst die Schriften laden (liegen im Repo), damit kein Text mit Ersatzschrift gezeichnet wird.
const SCHRIFTEN = ['400 20px Barlow', '700 20px Barlow', '400 20px "Barlow Condensed"', '700 20px "Barlow Condensed"',
  '20px Zeitungskopf', '20px Schlagzeile', '400 20px Zeitungstext', '700 20px Zeitungstext', 'italic 20px Zeitungstext'];
const geladen = document.fonts ? Promise.all(SCHRIFTEN.map(f => document.fonts.load(f, 'A0'))).catch(() => null) : Promise.resolve();
const warte = new Promise(fertig => setTimeout(fertig, 3000)); // nie länger als 3 Sekunden warten
await Promise.race([geladen, warte]);

const spiel = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'spiel',
  width: BREITE * SCHAERFE, // intern feiner, die Szenen rechnen weiter in 1280 × 720
  height: HOEHE * SCHAERFE,
  backgroundColor: '#0a1220',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [Laden, Titel, Trainerwahl, Buero, Spiel, Ende, Brand, Pruefer, Schwalbe, Phrasen, Sichtung, Feier, Finale]
});
window.__phaser = spiel; // nur für die Testschnittstelle
