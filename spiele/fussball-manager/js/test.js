// Testschnittstelle für den Skill spieltest. Liest nur Zustand, keine Geheimnisse.
export function meldeBereit(szene) {
  window.__spiel = {
    bereit: true,
    szene: () => szene.scene.key,
    fps: () => Math.round(szene.game.loop.actualFps),
    zustand: () => (szene.zustand ? szene.zustand() : {}),
    selbsttest: () => (szene.selbsttest ? szene.selbsttest() : [])
  };
}
