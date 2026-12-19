import { Laden } from './szenen/Laden.js';
import { Titel } from './szenen/Titel.js';
import { Buero } from './szenen/Buero.js';
import { Spiel } from './szenen/Spiel.js';
import { Ende } from './szenen/Ende.js';
import { BREITE, HOEHE } from './daten.js';

const spiel = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'spiel',
  width: BREITE,
  height: HOEHE,
  backgroundColor: '#0f1a14',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [Laden, Titel, Buero, Spiel, Ende]
});
window.__phaser = spiel; // nur für die Testschnittstelle
