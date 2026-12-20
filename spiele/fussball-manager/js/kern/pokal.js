// Meilenstein 6: Verbandspokal im K.-o.-System. Die 16 Vereine aus Kreis- und Bezirksliga starten in Runde 1,
// die Landesligisten steigen im Achtelfinale ein. Der klassentiefere Verein hat Heimrecht. Unentschieden: Elfmeterschießen.
import { POKAL } from '../daten.js';
import { zufall } from './zufall.js';
import { testSpiel, verlaengerung } from './spieltag.js';
import { vereinsDaten, eigenerVerein, stufeVon, buche, schreibePost, euro, ersetzeAusfaelle, besteElf, pruefeAufstellung } from './liga.js';
import { FAZIT } from '../daten/inhalte.js';
import { rekordePokal } from './rekorde.js';

export function neuerPokal(stand) {
  return (stand.pokal = { runde: 0, dabei: [...stand.ligen[0], ...stand.ligen[1]], spiele: [], sieger: '' });
}
export const pokalRundeNach = stand => POKAL.nachSpieltag.indexOf(stand.spieltag);
export const imPokal = stand => !!stand.pokal && stand.pokal.dabei.includes(stand.eigen) && !stand.pokal.sieger;
export const rundenName = i => POKAL.runden[i] ?? '';

function elfmeter(r) {
  let a = 0, b = 0;
  for (let i = 0; i < 5; i++) { if (r.zahl() < POKAL.elfmeter) a++; if (r.zahl() < POKAL.elfmeter) b++; }
  while (a === b) { if (r.zahl() < POKAL.elfmeter) a++; if (r.zahl() < POKAL.elfmeter) b++; }
  return [a, b];
}

// Spielt die nächste Pokalrunde (wird nach den Spieltagen aus POKAL.nachSpieltag aufgerufen).
export function pokalRunde(stand, r = zufall((stand.zufall ^ 0x90ca1) >>> 0)) {
  const p = stand.pokal;
  if (!p || p.sieger || p.runde >= POKAL.runden.length) return null;
  if (p.runde === 1) p.dabei.push(...stand.ligen[2].filter(id => !p.dabei.includes(id))); // Landesligisten steigen ein
  const lose = [...p.dabei];
  for (let i = lose.length - 1; i > 0; i--) { const j = r.ganz(0, i); [lose[i], lose[j]] = [lose[j], lose[i]]; }
  const eigen = eigenerVerein(stand);
  if (!pruefeAufstellung(eigen).ok) { ersetzeAusfaelle(eigen); if (!pruefeAufstellung(eigen).ok) besteElf(eigen); }
  for (const id of lose) if (id !== stand.eigen) besteElf(stand.vereine[id]);
  const spiele = [], weiter = [];
  for (let i = 0; i + 1 < lose.length; i += 2) {
    let [heim, gast] = [lose[i], lose[i + 1]];
    if (stufeVon(stand, gast) < stufeVon(stand, heim)) [heim, gast] = [gast, heim]; // Klassentieferer hat Heimrecht
    const e = testSpiel(stand, heim, gast, r);
    const nv = e.sp.tore[0] === e.sp.tore[1]; // Unentschieden nach 90 Minuten: Verlängerung
    if (nv) verlaengerung(stand, e.sp, r);
    const [th, tg] = e.sp.tore, elf = th === tg ? elfmeter(r) : null;
    const heimWeiter = elf ? elf[0] > elf[1] : th > tg;
    spiele.push({ heim, gast, th, tg, elf, nv });
    weiter.push(heimWeiter ? heim : gast);
  }
  const runde = p.runde;
  p.spiele.push(spiele); p.dabei = weiter; p.runde++;
  if (p.runde >= POKAL.runden.length) p.sieger = weiter[0];
  // Eigener Verein: Bericht und Prämie
  const meins = spiele.find(s => s.heim === stand.eigen || s.gast === stand.eigen);
  if (meins) {
    const gewonnen = weiter.includes(stand.eigen);
    if (gewonnen) buche(stand, 'praemie', POKAL.praemie[runde]);
    const ich = meins.heim === stand.eigen ? 0 : 1, gegner = ich ? meins.heim : meins.gast;
    schreibePost(stand, 'pokal', {
      runde: rundenName(runde), heim: vereinsDaten(meins.heim).name, gast: vereinsDaten(meins.gast).name, heimKurz: vereinsDaten(meins.heim).kurz, gastKurz: vereinsDaten(meins.gast).kurz,
      th: meins.th, tg: meins.tg, nv: meins.elf ? ' i. E.' : meins.nv ? ' n. V.' : '', elf: (meins.nv ? ' nach Verlängerung' : '') + (meins.elf ? `, ${meins.elf[0]}:${meins.elf[1]} im Elfmeterschießen` : ''),
      fazit: gewonnen ? (p.sieger ? 'Pokalsieg!' : `Wir sind eine Runde weiter, Prämie: ${euro(POKAL.praemie[runde])}.`) : `${FAZIT.niederlage} Für uns ist der Pokal vorbei.`
    });
    if (gewonnen && p.sieger === stand.eigen) schreibePost(stand, 'pokalSieg', { gegner: vereinsDaten(gegner).name, praemie: euro(POKAL.praemie[runde]) });
    rekordePokal(stand, meins, gewonnen);
  }
  return { runde, spiele };
}
