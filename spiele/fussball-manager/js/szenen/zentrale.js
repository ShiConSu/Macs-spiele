// Zentrale: der Startbildschirm im Büro. Links das nächste Spiel, rechts was vorher zu tun ist und die Tabelle.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, hauptknopf, tafel, wappen, formZeile, passend, INHALT, runde1, T, F, K } from '../ui.js';
import { arenaTextur } from '../ui/arena.js';
import { auslastung } from '../kern/verein.js';
import { LIGEN, ABSCHLUSS } from '../daten/inhalte.js';
import { vereinsDaten, eigenerVerein, tabelleSortiert, platz, naechstesSpiel, saisonVorbei, stufeVon } from '../kern/liga.js';
import { pokalFaellig, imPokal, rundenName } from '../kern/pokal.js';
import { aufgaben, formVon, mannschaftsteile, rotiere } from '../kern/zentrale.js';

const { x: X, y: Y, h: H } = INHALT, LB = 696;

// Stadionbild hinter dem nächsten Spiel: zu Hause das eigene Stadion mit allen Ausbauten, auswärts das des Gegners.
// Mit Flutlicht ist es Abend, ohne geht gerade die Sonne unter.
function bild(sz) {
  const st = sz.stand, n = pokalFaellig(st) ? null : naechstesSpiel(st), fremd = n && !n.zuhause ? n.heim : null, vd = vereinsDaten(fremd ?? st.eigen);
  const au = auslastung(st), stufe = fremd ? stufeVon(st, fremd) : 0;
  const ausbau = fremd ? { steh: Math.min(3, stufe + 1), tribuene: Math.min(2, stufe), dach: stufe > 1 ? 1 : 0, flutlicht: stufe > 0 ? 1 : 0, heim: 1, shop: stufe > 1 ? 1 : 0 } : st.verein.stadion;
  const voll = fremd || !au ? { steh: 0.55, sitz: 0.55 } : { steh: au.steh / 100, sitz: au.sitz / 100 };
  arenaTextur(sz, 'heldenkarte', LB, H, { kamera: 'held', ausbau, bau: fremd ? undefined : st.verein.bau?.id, farbe1: vd.farbe1, farbe2: vd.farbe2, voll }, { radius: 20, danach: c => {
    // Abdunkeln, wo Text steht
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,16,30,0.55)'); g.addColorStop(0.16, 'rgba(8,16,30,0.08)'); g.addColorStop(0.52, 'rgba(8,16,30,0.1)'); g.addColorStop(0.75, 'rgba(8,16,30,0.5)'); g.addColorStop(1, 'rgba(8,16,30,0.94)');
    c.fillStyle = g; c.fillRect(0, 0, LB, H);
  } });
}

export function zeichneZentrale(sz) {
  bild(sz);
  sz.rein(sz.add.image(X, Y, 'heldenkarte').setOrigin(0).setDisplaySize(LB, H));
  held(sz);
  vorDemSpiel(sz);
  kleineTabelle(sz);
}

// ---------- Links: das nächste Spiel ----------
function held(sz) {
  const st = sz.stand, mx = X + LB / 2;
  const pokal = pokalFaellig(st) && imPokal(st), vorbei = !pokal && saisonVorbei(st), n = naechstesSpiel(st);
  const titel = pokal ? `Pokal, ${rundenName(st.pokal.runde)}` : vorbei ? `Saison ${st.saison} ist beendet` : `${n.zuhause ? 'Heimspiel' : 'Auswärtsspiel'}, ${st.spieltag + 1}. Spieltag von ${st.plan.length}`;
  sz.rein(fett(sz, mx, Y + 36, titel, 28, T.text2).setOrigin(0.5));
  if (vorbei) {
    const p = platz(st);
    sz.rein(wappen(sz, mx, Y + 150, vereinsDaten(st.eigen), 130), zahl(sz, mx, Y + 268, p === 1 ? 'Meister!' : `Platz ${p}`, 84).setOrigin(0.5));
    sz.rein(text(sz, mx, Y + 346, ABSCHLUSS[p - 1], 28, T.text2, { align: 'center', wordWrap: { width: 560 } }).setOrigin(0.5));
  } else {
    const heim = pokal ? st.eigen : n.heim, gast = pokal ? null : n.gast;
    [[heim, X + 186], [gast, X + LB - 186]].forEach(([id, cx]) => {
      sz.rein(wappen(sz, cx, Y + 110, id ? vereinsDaten(id) : null, 92));
      sz.rein(passend(zahl(sz, cx, Y + 188, id ? vereinsDaten(id).name : 'Wird gelost', 36, id === st.eigen ? T.text : T.text).setOrigin(0.5), 264));
      if (id && st.ergebnisse.length) sz.rein(formZeile(sz, cx, Y + 232, formVon(st, id)));
    });
    const tab = tabelleSortiert(st), pl = id => tab.findIndex(z => z.id === id) + 1;
    sz.rein(zahl(sz, mx, Y + 112, pokal ? 'K.-o.-Spiel' : st.spieltag ? `${pl(heim)}. gegen ${pl(gast)}.` : 'gegen', 36, T.text2).setOrigin(0.5));
    if (pokal) sz.rein(text(sz, mx, Y + 330, 'Der Gegner wird beim Anpfiff ausgelost.\nBei Unentschieden gibt es Verlängerung.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
    else staerken(sz, heim, gast);
  }
  sz.heldKnopf = sz.rein(hauptknopf(sz, mx, Y + H - 60, 632, 80, sz.spielName(), () => sz.zumSpiel()));
}
// Vergleich Abwehr, Mittelfeld, Sturm: wir blau, Gegner lila (wie im Spiel)
function staerken(sz, heim, gast) {
  const a = mannschaftsteile(sz.stand, heim), b = mannschaftsteile(sz.stand, gast), mx = X + LB / 2, max = 20;
  sz.rein(sz.add.rectangle(X + 24, Y + 264, LB - 48, 126, F.grund, 0.62).setOrigin(0).setRounded(16));
  [['abwehr', 'Abwehr'], ['mittelfeld', 'Mittelfeld'], ['sturm', 'Sturm']].forEach(([k, name], i) => {
    const y = Y + 287 + i * 40, w = 158;
    sz.rein(text(sz, mx, y, name, 24, T.text2).setOrigin(0.5));
    [[a[k], heim, -1], [b[k], gast, 1]].forEach(([wert, id, d]) => {
      const innen = mx + d * 78, l = Math.max(12, w * Math.min(1, wert / max));
      sz.rein(sz.add.rectangle(innen, y, w, 12, 0xffffff, 0.14).setOrigin(d < 0 ? 1 : 0, 0.5).setRounded(6));
      sz.rein(sz.add.rectangle(innen, y, l, 12, id === sz.stand.eigen ? F.blau : F.gegner).setOrigin(d < 0 ? 1 : 0, 0.5).setRounded(6));
      sz.rein(zahl(sz, innen + d * (w + 12), y, runde1(wert), 36).setOrigin(d < 0 ? 1 : 0, 0.5));
    });
  });
}

const briefSeite = (post, i) => (post.length > 6 ? Math.floor(Math.max(0, i) / 5) : 0); // so viele Briefe je Seite wie in post.js
// ---------- Rechts: Aufgaben und Tabelle ----------
export function erledige(sz, a) {
  const [bereich, ansicht, nr] = a.ziel;
  if (bereich === 'rotieren') {
    const n = rotiere(eigenerVerein(sz.stand)); sz.sichern();
    sz.meldung = `${n} Spieler gewechselt. So geht die Elf ins Spiel.`;
    return sz.zeige('Aufstellung');
  }
  if (nr) { sz.postOffen = nr; sz.seite.post = briefSeite(sz.stand.post, sz.stand.post.findIndex(p => p.nr === nr)); }
  else if (a.id === 'post') { const i = sz.stand.post.findIndex(p => !p.gelesen); sz.postOffen = sz.stand.post[i].nr; sz.seite.post = briefSeite(sz.stand.post, i); }
  sz.gehe(bereich, ansicht);
}
function vorDemSpiel(sz) {
  const x = X + LB + 16, b = INHALT.r - x, l = aufgaben(sz.stand), h = 330, pro = 3;
  sz.rein(tafel(sz, x, Y, b, h));
  sz.rein(fett(sz, x + 20, Y + 34, 'Zu erledigen', 28).setOrigin(0, 0.5));
  const seiten = Math.max(1, Math.ceil(l.length / pro)); sz.seite.aufgaben = Math.min(sz.seite.aufgaben ?? 0, seiten - 1);
  if (seiten > 1) {
    const rest = l.length - pro, weiter = () => { sz.seite.aufgaben = (sz.seite.aufgaben + 1) % seiten; sz.neu(); };
    sz.rein(knopf(sz, x + b - 84, Y + 40, 136, 64, sz.seite.aufgaben ? 'Weitere' : `${rest} mehr`, weiter, { farbe: K.flaeche, groesse: 24 }));
  }
  if (!l.length) {
    sz.rein(sz.add.circle(x + b / 2, Y + 140, 34, F.gut));
    sz.rein(sz.add.graphics().lineStyle(7, F.grund, 1).beginPath().moveTo(x + b / 2 - 14, Y + 141).lineTo(x + b / 2 - 4, Y + 152).lineTo(x + b / 2 + 15, Y + 129).strokePath());
    sz.rein(fett(sz, x + b / 2, Y + 212, 'Alles erledigt', 28).setOrigin(0.5), text(sz, x + b / 2, Y + 250, 'Die Mannschaft ist bereit.', 24, T.text2).setOrigin(0.5));
  }
  l.slice(sz.seite.aufgaben * pro, (sz.seite.aufgaben + 1) * pro).forEach((a, i) => {
    const y = Y + 110 + i * 86;
    sz.rein(sz.add.rectangle(x + 46, y, 52, 52, a.art === 'achtung' ? F.gelb : F.blau).setRounded(14), zahl(sz, x + 46, y, a.zeichen, 36, T.akzentText).setOrigin(0.5));
    const k = sz.rein(knopf(sz, x + b - 88, y, 144, 72, a.knopf, () => erledige(sz, a), { farbe: K.flaeche, groesse: 24 }));
    k.aufgabe = a.id;
    sz.rein(passend(fett(sz, x + 88, y - 16, a.titel, 28).setOrigin(0, 0.5), b - 258), passend(text(sz, x + 88, y + 17, a.text, 24, T.text2).setOrigin(0, 0.5), b - 258));
  });
}
function kleineTabelle(sz) {
  const st = sz.stand, x = X + LB + 16, y = Y + 346, b = INHALT.r - x, tab = tabelleSortiert(st), p = tab.findIndex(z => z.id === st.eigen);
  sz.rein(tafel(sz, x, y, b, H - 346));
  const ab = Math.max(0, Math.min(tab.length - 3, p - 1));
  tab.slice(ab, ab + 3).forEach((z, i) => {
    const yy = y + 36 + i * 47, ich = z.id === st.eigen, f = ich ? T.gelb : T.text, art = ich ? fett : text;
    sz.rein(art(sz, x + 20, yy, `${ab + i + 1}.`, 24, f).setOrigin(0, 0.5), art(sz, x + 64, yy, vereinsDaten(z.id).name, 24, f).setOrigin(0, 0.5), fett(sz, x + b - 20, yy, String(z.pkt), 24, f).setOrigin(1, 0.5));
  });
}
export const kopfZeile = st => `${LIGEN[stufeVon(st)].kurz} ${st.saison}, Ziel Platz ${st.ziel}`;
