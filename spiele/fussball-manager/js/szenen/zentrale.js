// Zentrale: der Startbildschirm im Büro. Links das nächste Spiel, rechts was vorher zu tun ist und die Tabelle.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, hauptknopf, tafel, zeile, wappen, formZeile, passend, spielsymbol, INHALT, KNOPF_H, runde1, T, F, K, kachel } from '../ui.js';
import { BRIEFE_JE_SEITE, postListe } from './post.js';
import { arenaTextur } from '../ui/arena.js';
import { comicTextur } from '../ui/dorfplatz.js';
import { comicOrt, maleAusschnitt } from '../ui/comicstadion.js';
import { auslastung, stadionBild, fremdesStadion } from '../kern/verein.js';
import { bandenFirmen } from '../kern/sponsoren.js';
import { LIGEN } from '../daten/inhalte.js';
import { vereinsDaten, eigenerVerein, tabelleSortiert, platz, naechstesSpiel, saisonVorbei, stufeVon, abschlussSatz } from '../kern/liga.js';
import { pokalFaellig, imPokal, rundenName } from '../kern/pokal.js';
import { rivalenName } from './ligen.js';
import { derbySteht, derbys, bilanz } from '../kern/derby.js';
import { medien } from '../kern/medien.js';
import { festJetzt } from '../kern/feiern.js';
import { finaleLage, worum } from '../kern/saisonfinale.js';
import { festfarben, wimpelkette } from '../ui/fest.js';
import { aufgaben, formVon, mannschaftsteile, rotiere } from '../kern/zentrale.js';

const { x: X, y: Y, h: H } = INHALT, LB = 640;

// Stadionbild hinter dem nächsten Spiel: zu Hause das eigene Stadion mit allen Ausbauten, auswärts das des Gegners.
function bild(sz) {
  const st = sz.stand, n = pokalFaellig(st) ? null : naechstesSpiel(st), fremd = n && !n.zuhause ? n.heim : null, vd = vereinsDaten(fremd ?? st.eigen);
  const au = auslastung(st);
  const ausbau = fremd ? fremdesStadion(st, fremd) : stadionBild(st);
  const voll = fremd || !au ? { steh: 0.55, sitz: 0.55 } : { steh: au.steh / 100, sitz: au.sitz / 100 };
  const o = { ausbau, farbe1: vd.farbe1, farbe2: vd.farbe2, voll, firmen: fremd ? null : bandenFirmen(st) }, male = comicOrt(sz, ausbau);
  const danach = c => {
    // Abdunkeln, wo Text steht
    const g = c.createLinearGradient(0, 0, 0, H), dunkel = male ? [[0, 0.4], [0.16, 0.05], [0.72, 0.03], [0.86, 0.3], [1, 0.92]] : [[0, 0.55], [0.16, 0.08], [0.52, 0.1], [0.75, 0.5], [1, 0.94]];
    for (const [t, a] of dunkel) g.addColorStop(t, `rgba(8,16,30,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, LB, H);
  };
  if (male) comicTextur(sz, 'heldenkarte', LB, H, o, { radius: 12, male: maleAusschnitt(male, 'held'), danach });
  else arenaTextur(sz, 'heldenkarte', LB, H, { kamera: 'held', ...o }, { radius: 12, danach });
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
  const derby = !pokal && !vorbei && derbySteht(st);
  const titel = pokal ? `Pokal, ${rundenName(st.pokal.runde)}` : vorbei ? `Saison ${st.saison} ist beendet` : `${derby ? (n.zuhause ? 'Derby zu Hause' : 'Derby auswärts') : n.zuhause ? 'Heimspiel' : 'Auswärtsspiel'}, ${st.spieltag + 1}. Spieltag von ${st.plan.length}`;
  sz.rein(fett(sz, mx, Y + 30, titel, 36, derby ? T.gelb : T.text2).setOrigin(0.5));
  const fest = !vorbei && festJetzt(st);
  if (fest) sz.rein(wimpelkette(sz, X + 6, Y + 2, LB - 12, festfarben(st), 0.5), fett(sz, mx, Y + 58, fest === 'meister' ? 'Wir sind Meister!' : 'Der Aufstieg ist sicher!', 28, T.gelb).setOrigin(0.5));
  const lage = !pokal && !vorbei && !fest && finaleLage(st);
  if (lage) sz.rein(fett(sz, mx, Y + 58, `Letzter Spieltag: Es geht um ${worum(st, lage)}!`, 28, T.gelb).setOrigin(0.5));
  if (vorbei) {
    const p = platz(st);
    sz.rein(wappen(sz, mx, Y + 150, vereinsDaten(st.eigen), 110), zahl(sz, mx, Y + 256, p === 1 ? 'Meister!' : `Platz ${p}`, 84).setOrigin(0.5));
    sz.rein(text(sz, mx, Y + 320, abschlussSatz(p, st.plan.length / 2 + 1, st.abschluss?.bewegung), 28, T.text2, { align: 'center', wordWrap: { width: 560 } }).setOrigin(0.5));
  } else {
    const heim = pokal ? st.eigen : n.heim, gast = pokal ? null : n.gast;
    [[heim, X + 160], [gast, X + LB - 160]].forEach(([id, cx]) => {
      sz.rein(wappen(sz, cx, Y + 116, id ? vereinsDaten(id) : null, 84));
      sz.rein(passend(zahl(sz, cx, Y + 184, id ? vereinsDaten(id).name : 'Wird gelost', 36, T.text).setOrigin(0.5), 250));
      if (id && st.ergebnisse.length) sz.rein(formZeile(sz, cx, Y + 218, formVon(st, id)));
    });
    const tab = tabelleSortiert(st), pl = id => tab.findIndex(z => z.id === id) + 1;
    sz.rein(zahl(sz, mx, Y + 116, pokal ? 'K.-o.-Spiel' : st.spieltag ? `${pl(heim)}. gegen ${pl(gast)}.` : 'gegen', 36, T.text2).setOrigin(0.5));
    if (derby) sz.rein(spielsymbol(sz, mx, Y + 80, 'derby', 34), text(sz, mx, Y + 146, derbys(st, n.gegner) ? 'Derby-Bilanz' : 'Erstes Derby', 24, T.gelb).setOrigin(0.5), ...(derbys(st, n.gegner) ? [fett(sz, mx, Y + 172, bilanz(st).slice(0, 3).map((z, i) => `${z} ${'SUN'[i]}`).join(', '), 24).setOrigin(0.5)] : []));
    if (pokal) sz.rein(text(sz, mx, Y + 320, 'Der Gegner wird beim Anpfiff ausgelost.\nBei Unentschieden gibt es Verlängerung.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
    else staerken(sz, heim, gast);
  }
  sz.heldKnopf = sz.rein(hauptknopf(sz, mx, Y + H - 48, LB - 48, 56, sz.spielName(), () => sz.zumSpiel()));
}
// Vergleich Abwehr, Mittelfeld, Sturm: wir blau, Gegner lila (wie im Spiel)
function staerken(sz, heim, gast) {
  const a = mannschaftsteile(sz.stand, heim), b = mannschaftsteile(sz.stand, gast), mx = X + LB / 2, max = 20;
  sz.rein(sz.add.rectangle(X + 24, Y + 256, LB - 48, 112, F.grund, 0.62).setOrigin(0).setRounded(10));
  [['abwehr', 'Abwehr'], ['mittelfeld', 'Mittelfeld'], ['sturm', 'Sturm']].forEach(([k, name], i) => {
    const y = Y + 280 + i * 32, w = 170;
    sz.rein(text(sz, mx, y, name, 24, T.text2).setOrigin(0.5));
    [[a[k], heim, -1], [b[k], gast, 1]].forEach(([wert, id, d]) => {
      const innen = mx + d * 60, l = Math.max(8, w * Math.min(1, wert / max));
      sz.rein(sz.add.rectangle(innen, y, w, 8, 0xffffff, 0.14).setOrigin(d < 0 ? 1 : 0, 0.5).setRounded(4));
      sz.rein(sz.add.rectangle(innen, y, l, 8, id === sz.stand.eigen ? F.blau : F.gegner).setOrigin(d < 0 ? 1 : 0, 0.5).setRounded(4));
      sz.rein(zahl(sz, innen + d * (w + 12), y, runde1(wert), 36).setOrigin(d < 0 ? 1 : 0, 0.5));
    });
  });
}

// ---------- Rechts: Aufgaben und Tabelle ----------
export function erledige(sz, a) {
  const [bereich, ansicht, nr] = a.ziel;
  if (bereich === 'rotieren') {
    const n = rotiere(eigenerVerein(sz.stand)); sz.sichern();
    sz.meldung = `${n} Spieler gewechselt. So geht die Elf ins Spiel.`;
    return sz.zeige('Aufstellung');
  }
  if (nr || a.id === 'post') { // den passenden Brief oder Wochenbericht aufschlagen
    const l = postListe(sz.stand, ansicht), i = l.findIndex(p => (nr ? p.nr === nr : !p.gelesen && p.nr !== medien(sz.stand).ereignis?.nr));
    if (i >= 0) { sz[ansicht === 'berichte' ? 'berichtOffen' : 'postOffen'] = l[i].nr; sz.seite[ansicht === 'berichte' ? 'berichte' : 'post'] = Math.floor(i / BRIEFE_JE_SEITE); }
  }
  sz.gehe(bereich, ansicht);
}
function vorDemSpiel(sz) {
  const x = X + LB + 16, b = INHALT.r - x, l = aufgaben(sz.stand), h = 316, pro = 4;
  sz.rein(tafel(sz, x, Y, b, h));
  sz.rein(fett(sz, x + 20, Y + 28, 'Zu erledigen', 36).setOrigin(0, 0.5));
  const seiten = Math.max(1, Math.ceil(l.length / pro)); sz.seite.aufgaben = Math.min(sz.seite.aufgaben ?? 0, seiten - 1);
  if (seiten > 1) {
    const rest = l.length - pro, weiter = () => { sz.seite.aufgaben = (sz.seite.aufgaben + 1) % seiten; sz.neu(); };
    sz.rein(knopf(sz, x + b - 68, Y + 28, 112, 32, sz.seite.aufgaben ? 'Weitere' : `${rest} mehr`, weiter, { farbe: K.flaeche, groesse: 24 }));
  }
  if (!l.length) {
    sz.rein(sz.add.circle(x + b / 2, Y + 130, 28, F.gut));
    sz.rein(sz.add.graphics().lineStyle(6, F.grund, 1).beginPath().moveTo(x + b / 2 - 12, Y + 131).lineTo(x + b / 2 - 3, Y + 140).lineTo(x + b / 2 + 13, Y + 120).strokePath());
    sz.rein(fett(sz, x + b / 2, Y + 190, 'Alles erledigt', 28).setOrigin(0.5), text(sz, x + b / 2, Y + 216, 'Die Mannschaft ist bereit.', 24, T.text2).setOrigin(0.5));
  }
  l.slice(sz.seite.aufgaben * pro, (sz.seite.aufgaben + 1) * pro).forEach((a, i) => {
    const y = Y + 92 + i * 62;
    sz.rein(zeile(sz, x + 12, y - 28, b - 24, 56, {}));
    sz.rein(kachel(sz, x + 44, y, 36, a.art === 'achtung' ? F.gelb : F.blau, 8), zahl(sz, x + 44, y, a.zeichen, 28, T.akzentText).setOrigin(0.5));
    const k = sz.rein(knopf(sz, x + b - 82, y, 128, KNOPF_H, a.knopf, () => erledige(sz, a), { farbe: K.flaeche, groesse: 24 }));
    k.aufgabe = a.id;
    sz.rein(passend(fett(sz, x + 76, y - 11, a.titel, 28).setOrigin(0, 0.5), b - 230), passend(text(sz, x + 76, y + 12, a.text, 24, T.text2).setOrigin(0, 0.5), b - 230));
  });
}
function kleineTabelle(sz) {
  const st = sz.stand, x = X + LB + 16, y = Y + 332, b = INHALT.r - x, tab = tabelleSortiert(st), p = tab.findIndex(z => z.id === st.eigen), n = 7;
  sz.rein(tafel(sz, x, y, b, H - 332));
  sz.rein(fett(sz, x + 20, y + 26, 'Tabelle', 36).setOrigin(0, 0.5), text(sz, x + b - 80, y + 26, 'Tore', 24, T.leise).setOrigin(1, 0.5), text(sz, x + b - 20, y + 26, 'Pkt', 24, T.leise).setOrigin(1, 0.5));
  const ab = Math.max(0, Math.min(tab.length - n, p - 3));
  tab.slice(ab, ab + n).forEach((z, i) => {
    const yy = y + 66 + i * 30, ich = z.id === st.eigen, f = ich ? T.gelb : T.text, art = ich ? fett : text;
    if (ich) sz.rein(sz.add.rectangle(x + 10, yy, b - 20, 28, F.flaecheHoch).setOrigin(0, 0.5).setRounded(6));
    sz.rein(art(sz, x + 44, yy, `${ab + i + 1}.`, 28, f).setOrigin(1, 0.5), wappen(sz, x + 64, yy, vereinsDaten(z.id), 22), rivalenName(sz, st, z.id, passend(art(sz, x + 84, yy, vereinsDaten(z.id).name, 28, f).setOrigin(0, 0.5), b - 224)));
    sz.rein(text(sz, x + b - 80, yy, `${z.tf}:${z.tg}`, 28, ich ? f : T.text2).setOrigin(1, 0.5), fett(sz, x + b - 20, yy, String(z.pkt), 28, f).setOrigin(1, 0.5));
  });
}
export const kopfZeile = st => `${LIGEN[stufeVon(st)].kurz} ${st.saison}, Ziel Platz ${st.ziel}`;
