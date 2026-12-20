// Kleine Bausteine für die Oberfläche: Text, Knopf, Wappen, Tafel, Ton.
export const SCHRIFT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const text = (s, x, y, inhalt, groesse = 26, farbe = '#ffffff', extra = {}) =>
  s.add.text(x, y, inhalt, { fontFamily: SCHRIFT, fontSize: groesse + 'px', color: farbe, ...extra });

export function tafel(s, x, y, b, h, alpha = 0.82) {
  return s.add.rectangle(x, y, b, h, 0x0f1a14, alpha).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.12);
}

// Knopf mit Tippfläche (mindestens 64 px hoch), sichtbarer Druck-Rückmeldung und Klick-Ton.
export function knopf(s, x, y, b, h, beschriftung, aktion, { farbe = 0x2f9e5b, groesse = 28 } = {}) {
  const c = s.add.container(x, y);
  const r = s.add.rectangle(0, 0, b, h, farbe).setStrokeStyle(2, 0xffffff, 0.35);
  const t = text(s, 0, 0, beschriftung, groesse).setOrigin(0.5);
  c.add([r, t]); c.setSize(b, h).setInteractive({ useHandCursor: true });
  c.aktiv = true; c.r = r; c.t = t; c.farbe = farbe;
  c.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
    if (!c.aktiv) return;
    ton(s, 'klick', 0.5);
    s.tweens.add({ targets: c, scale: 0.95, duration: 60, yoyo: true });
    aktion();
  });
  c.setAktiv = a => { c.aktiv = a; r.setFillStyle(a ? c.farbe : 0x444b47); t.setAlpha(a ? 1 : 0.55); return c; };
  c.setFarbe = f => { c.farbe = f; r.setFillStyle(f); return c; };
  return c;
}

// Wappen aus den Vereinsfarben: Schild, Schrägstreifen, Kürzel. Keine Bilddatei nötig.
export function wappen(s, x, y, v, g = 64) {
  const c = s.add.container(x, y), gr = s.add.graphics();
  const w = g * 0.8, h = g;
  const schild = [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w / 2, y: h * 0.1 }, { x: 0, y: h / 2 }, { x: -w / 2, y: h * 0.1 }];
  gr.fillStyle(v.farbe1).fillPoints(schild, true);
  gr.fillStyle(v.farbe2).fillPoints([{ x: -w / 2, y: -h * 0.05 }, { x: w / 2, y: -h * 0.35 }, { x: w / 2, y: -h * 0.15 }, { x: -w / 2, y: h * 0.15 }], true);
  gr.lineStyle(Math.max(2, g / 24), 0xffffff, 0.9).strokePoints(schild, true);
  const t = text(s, 0, h * 0.12, v.kurz[0], Math.round(g * 0.42), '#ffffff', { fontStyle: 'bold', stroke: '#000000', strokeThickness: Math.max(2, g / 16) }).setOrigin(0.5);
  c.add([gr, t]);
  return c;
}

export function ton(s, key, volume = 0.6) {
  if (s.cache.audio.exists(key)) s.sound.play(key, { volume });
}

// Stummschalter oben rechts, Zustand gilt für das ganze Spiel.
export function stummKnopf(s, x, y) {
  const beschr = () => (s.sound.mute ? 'Ton aus' : 'Ton an');
  const k = knopf(s, x, y, 130, 64, beschr(), () => { s.sound.mute = !s.sound.mute; k.t.setText(beschr()); }, { farbe: 0x24352b, groesse: 24 });
  return k;
}

// Text kürzen, damit er in eine Spalte passt.
export const kuerze = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '.' : s);

// Fortschrittsbalken (z. B. Frische). Farbe wechselt von Grün über Gelb nach Rot.
export function balken(s, x, y, b, h, anteil) {
  const rahmen = s.add.rectangle(x, y, b, h, 0x000000, 0.45).setOrigin(0, 0.5);
  const farbe = anteil >= 0.75 ? 0x7fd37f : anteil >= 0.55 ? 0xf2c230 : 0xe0483d;
  const fuell = s.add.rectangle(x, y, Math.max(2, b * anteil), h, farbe).setOrigin(0, 0.5);
  return [rahmen, fuell];
}

// Antippbare Fläche ohne Beschriftung (für Tabellenzeilen und Spielerplätze).
export function tippflaeche(s, x, y, b, h, aktion, { farbe = 0xffffff, alpha = 0.06, rand = 0.1 } = {}) {
  const r = s.add.rectangle(x, y, b, h, farbe, alpha).setOrigin(0).setStrokeStyle(2, 0xffffff, rand);
  r.setInteractive({ useHandCursor: true });
  r.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { ton(s, 'klick', 0.4); aktion(); });
  return r;
}
