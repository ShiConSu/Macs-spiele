// Live-Tabelle am letzten Spieltag (Saisonfinale): ganze Liga mit Zwischenständen. Die Vereine rutschen sichtbar auf ihre neuen Plätze.
import { text, fett, passend, wappen, tafel, T, F } from '../ui.js';
import { vereinsDaten, stufeVon } from '../kern/liga.js';
import { tabelleLive } from '../kern/spieltag.js';
import { finaleStand, kurzStand } from '../kern/saisonfinale.js';
import { zone, rivalenName } from './ligen.js';

export function liveTabelle(sz, lage, x, y, b, h) {
  const st = sz.stand, n = tabelleLive(st).length, kopfH = 62, zh = Math.floor((h - kopfH - 6) / n), y0 = y + kopfH, stelle = i => y0 + i * zh, reihen = new Map(), stufe = stufeVon(st);
  tafel(sz, x, y, b, h);
  const titel = fett(sz, x + 24, y + 22, '', 36).setOrigin(0, 0.5), hinweis = text(sz, x + b - 20, y + 23, '', 24, T.text2).setOrigin(1, 0.5);
  for (const [name, r] of [['Zwischenstand', 456], ['Diff', 540], ['Pkt', b - 24]]) text(sz, x + r, y + 50, name, 24, T.leise).setOrigin(1, 0.5);
  // Feste Teile: Streifen und Auf-/Abstiegszonen bleiben stehen, die Vereine bewegen sich darüber
  for (let i = 0; i < n; i++) {
    if (i % 2) sz.add.rectangle(x + 10, stelle(i), b - 20, zh, F.flaeche, 0.5).setOrigin(0).setRounded(4);
    const z = zone(st, stufe, i, n); if (z !== null) sz.add.rectangle(x + 4, stelle(i) + 3, 4, zh - 6, z).setOrigin(0).setRounded(2);
  }
  const ich = sz.add.rectangle(x + 10, 0, b - 20, zh, F.flaecheHoch).setOrigin(0).setRounded(4);
  for (let i = 0; i < n; i++) text(sz, x + 44, stelle(i) + zh / 2, `${i + 1}.`, 24, T.text2).setOrigin(1, 0.5);
  const linie = sz.add.graphics().lineStyle(2, F.gelb, 0.9); for (let lx = x + 14; lx < x + b - 20; lx += 14) linie.lineBetween(lx, stelle(lage.grenze), lx + 8, stelle(lage.grenze));
  const reihe = id => {
    const c = sz.add.container(x, 0), eigen = id === st.eigen, f = eigen ? T.gelb : T.text, m = zh / 2, vd = vereinsDaten(id), art = eigen ? fett : text;
    const z = { c, stand: fett(sz, 456, m, '', 24, f).setOrigin(1, 0.5), gegner: text(sz, 398, m, '', 24, T.leise).setOrigin(1, 0.5), diff: text(sz, 540, m, '', 24, eigen ? f : T.text2).setOrigin(1, 0.5), pkt: fett(sz, b - 24, m, '', 24, f).setOrigin(1, 0.5) };
    c.add([wappen(sz, 66, m, vd, Math.min(20, zh - 3)), rivalenName(sz, st, id, passend(art(sz, 86, m, vd.name, 24, f).setOrigin(0, 0.5), 225)), z.stand, z.gegner, z.diff, z.pkt]);
    return z;
  };
  linie.setDepth(1);
  return {
    // Neu rechnen und zeichnen. spiele: Partien des Spieltags, fertig: alles abgepfiffen. Liefert den Stand der Dinge.
    zeige(spiele, fertig = false) {
      const tab = tabelleLive(st), s = finaleStand(st, lage);
      titel.setText(kurzStand(lage, s.drin, fertig)).setColor(s.drin ? T.gut : T.schlecht); hinweis.setText(s.text).setScale(1); passend(hinweis, b - titel.width - 64);
      tab.forEach((z, i) => {
        const neu = !reihen.has(z.id); if (neu) reihen.set(z.id, reihe(z.id));
        const r = reihen.get(z.id), sp = spiele.find(p => p.heim === z.id || p.gast === z.id), k = sp?.gast === z.id ? 1 : 0, ziel = stelle(i);
        const inhalt = sp ? `${sp.tore[k]} : ${sp.tore[1 - k]}` : '';
        if (sp && !r.gegner.text) r.gegner.setText(`gegen ${vereinsDaten(k ? sp.heim : sp.gast).kurz}`);
        if (r.stand.text !== inhalt) { r.stand.setText(inhalt); if (!neu) { r.stand.setColor(T.akzent); sz.tweens.add({ targets: r.stand, scale: 1.5, duration: 160, yoyo: true, onComplete: () => sz.time.delayedCall(4000, () => r.stand.active && r.stand.setColor(z.id === st.eigen ? T.gelb : T.text)) }); } }
        r.diff.setText((z.diff > 0 ? '+' : '') + z.diff); r.pkt.setText(String(z.pkt));
        if (neu || r.ziel === undefined) r.c.setY(ziel); else if (r.ziel !== ziel) { sz.tweens.killTweensOf(r.c); sz.tweens.add({ targets: r.c, y: ziel, duration: 520, ease: 'Cubic.easeInOut' }); }
        if (z.id === st.eigen) { if (r.ziel === undefined) ich.setY(ziel); else if (r.ziel !== ziel) { sz.tweens.killTweensOf(ich); sz.tweens.add({ targets: ich, y: ziel, duration: 520, ease: 'Cubic.easeInOut' }); } }
        r.ziel = ziel;
      });
      return s;
    }
  };
}
