// Textfeld über der Leinwand. Ein echtes Eingabefeld, damit auf dem Handy die Tastatur aufgeht.
// x, y, b, h in Spielpixeln (1280 × 720). Verschwindet mit der Szene.
import { BREITE } from '../daten.js';

export function textfeld(s, x, y, b, h, { wert = '', name = '', max = 22, sauber = t => t, beiEingabe = () => {}, fertig = () => {} } = {}) {
  const f = document.createElement('input');
  Object.assign(f, { type: 'text', value: wert, maxLength: max, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' });
  f.setAttribute('aria-label', name); f.setAttribute('autocapitalize', 'words');
  Object.assign(f.style, { position: 'fixed', zIndex: 1, boxSizing: 'border-box', margin: 0, border: '2px solid #5b6b86', borderRadius: '8px', background: '#eef3ff', color: '#0a1220', fontFamily: 'Barlow, system-ui, sans-serif', fontWeight: 700, outlineColor: '#c8f04b', userSelect: 'text', webkitUserSelect: 'text', touchAction: 'auto' });
  const lege = () => {
    const r = s.game.canvas.getBoundingClientRect(), k = r.width / BREITE;
    Object.assign(f.style, { left: r.left + x * k + 'px', top: r.top + y * k + 'px', width: b * k + 'px', height: h * k + 'px', fontSize: Math.max(16, 28 * k) + 'px', padding: `0 ${12 * k}px` }); // unter 16 px zoomt das iPhone hinein
  };
  const tippen = e => { if (e.isComposing) return; const p = sauber(f.value); if (p !== f.value) f.value = p; beiEingabe(f.value); };
  f.addEventListener('input', tippen);
  f.addEventListener('compositionend', tippen);
  f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { f.blur(); fertig(); } });
  document.body.appendChild(f); lege();
  s.scale.on(Phaser.Scale.Events.RESIZE, lege); window.addEventListener('resize', lege);
  const weg = () => { s.scale.off(Phaser.Scale.Events.RESIZE, lege); window.removeEventListener('resize', lege); f.remove(); };
  s.events.once(Phaser.Scenes.Events.SHUTDOWN, weg);
  // Antippen der Leinwand beendet die Eingabe
  s.input.on(Phaser.Input.Events.POINTER_DOWN, () => f.blur());
  return f;
}
