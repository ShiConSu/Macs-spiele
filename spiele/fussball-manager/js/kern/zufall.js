// Zufall mit Startwert (mulberry32): gleicher Startwert = gleiche Saison. Der Zustand ist eine Zahl und lässt sich speichern.
export function zufall(zustand) {
  const r = { s: zustand >>> 0 };
  r.zahl = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.ganz = (a, b) => a + Math.floor(r.zahl() * (b - a + 1));
  r.wahl = liste => liste[Math.floor(r.zahl() * liste.length)];
  r.normal = (mitte = 0, streuung = 1) => { const u = Math.max(1e-9, r.zahl()), v = r.zahl(); return mitte + streuung * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  return r;
}
