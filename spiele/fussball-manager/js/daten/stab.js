// Der Trainerstab: wer sich bewirbt, welche Aufträge es gibt und was sie bewirken.
// WIRKUNGEN: jede Zahl, die der Stab verändert, mit dem Satz dafür. Die Texte im Spiel entstehen aus diesen Zahlen, deshalb stimmen sie immer.
const pz = x => String(Math.round(Math.abs(x) * 1000) / 10).replace('.', ',') + ' %';
const mehr = (x, a, b) => `${pz(x)} ${x > 0 ? a : b}`;
const punkte = x => String(Math.round(Math.abs(x) * 10) / 10).replace('.', ',');
export const WIRKUNGEN = {
  erholung: x => mehr(x, 'mehr Erholung nach jedem Spiel', 'weniger Erholung nach jedem Spiel'),
  training: x => mehr(x, 'mehr Fortschritt im Training', 'weniger Fortschritt im Training'),
  trost: x => mehr(x, 'mehr Moral ohne Sieg', 'weniger Moral ohne Sieg'),
  gegentor: x => mehr(x, 'weniger Gegentore', 'mehr Gegentore'),
  gegentorSpaet: x => mehr(x, 'weniger Gegentore ab der 75. Minute', 'mehr Gegentore ab der 75. Minute'),
  gegentorPokal: x => mehr(x, 'weniger Gegentore im Pokal', 'mehr Gegentore im Pokal'),
  elfmeter: x => `Elfmeterschießen: hält ${pz(x)} ${x > 0 ? 'mehr' : 'weniger'}`,
  twTalent: x => mehr(x, 'mehr Fortschritt fürs Torwarttalent', 'weniger Fortschritt fürs Torwarttalent'),
  heilen: x => mehr(x, 'kürzere Verletzungen', 'längere Verletzungen'),
  vorbeugen: x => mehr(x, 'weniger Verletzungen', 'mehr Verletzungen'),
  lockern: x => `${punkte(x)} Frische ${x > 0 ? 'mehr' : 'weniger'} für alle, die gespielt haben`,
  spicken: x => (x >= 1 ? 'Streicht zur Halbzeit eine falsche Antwort' : `Chance ${pz(x)}: streicht eine falsche Antwort`),
  tipp: x => (x > 0 ? `Meldet alle ${tippAbstand(x)} Spieltage einen Spieler, der euch hilft` : ''),
  berichte: x => mehr(x, 'günstigere Scout-Berichte', 'teurere Scout-Berichte'),
  sichtungPreis: x => mehr(x, 'günstigerer Sichtungstag', 'teurerer Sichtungstag'),
  sichtung: x => `${punkte(x)} Stärke ${x > 0 ? 'mehr' : 'weniger'} am Sichtungstag`,
  jugend: x => mehr(x, 'mehr Fortschritt für alle Talente', 'weniger Fortschritt für alle Talente'),
  diamant: x => mehr(x, 'mehr Fortschritt fürs größte Talent', 'weniger Fortschritt fürs größte Talent'),
  jungprofi: x => mehr(x, 'mehr Fortschritt für Profis bis 21 Jahre', 'weniger Fortschritt für Profis bis 21 Jahre'),
  fans: x => `Fans je Spieltag ${x > 0 ? '+' : '−'}${punkte(x)}`,
  spesen: x => `Spesen: ${pz(x)} Aufschlag auf das Gehalt`
};
export const tippAbstand = x => Math.max(2, 5 - Math.round(x));
export const SCHLECHT_WENN_POSITIV = ['spesen'];

export const KOENNEN = ['', 'Anfänger', 'erfahren', 'Könner'];
export const STAB = {
  abfindung: 4,       // so viele Spieltagsgehälter kostet eine Trennung
  bewerberTage: 4,    // nach so vielen Spieltagen stellen sich neue Leute vor
  jungprofiAlter: 21, spaet: 75
};

// Aufträge je Stelle. grund(k): wirkt immer, k = Können 1 bis 3 (0 = Stelle frei). wirkung(k): kommt mit dem Auftrag dazu.
export const AUFTRAEGE = {
  co: {
    grund: k => ({ erholung: k ? (k - 1) * 0.015 : -0.03, training: k ? (k - 1) * 0.05 : -0.1 }),
    liste: [
      { id: 'schonen', name: 'Beine schonen', text: 'Müde Spieler werden schneller wieder frisch.', wirkung: k => ({ erholung: 0.015 * k }) },
      { id: 'extra', name: 'Extraschicht', text: 'Alle lernen im Training schneller.', wirkung: k => ({ training: 0.05 * k }) },
      { id: 'kabine', name: 'Kabine pflegen', text: 'Nach einer Pleite kommt das Team schneller auf die Beine.', wirkung: k => ({ trost: 0.012 * k }) }
    ]
  },
  tw: {
    grund: k => ({ gegentor: 0.015 * k }),
    liste: [
      { id: 'strafraum', name: 'Strafraum', text: 'Weniger Gegentore in jedem Spiel.', wirkung: k => ({ gegentor: 0.015 * k }) },
      { id: 'pokal', name: 'Pokalabend', text: 'Stark im Pokal, vor allem im Elfmeterschießen.', wirkung: k => ({ gegentorPokal: 0.05 * k, elfmeter: 0.06 * k }) },
      { id: 'talent', name: 'Talent formen', text: 'Dein jüngster Torwart lernt viel schneller.', wirkung: k => ({ twTalent: 0.4 * k }) }
    ]
  },
  physio: {
    grund: k => ({ heilen: 0.125 * k }),
    liste: [
      { id: 'heilen', name: 'Heilen', text: 'Verletzte kommen früher zurück.', wirkung: k => ({ heilen: 0.125 * k }) },
      { id: 'vorbeugen', name: 'Vorbeugen', text: 'Es verletzen sich weniger Spieler.', wirkung: k => ({ vorbeugen: 0.12 * k }) },
      { id: 'lockern', name: 'Lockern', text: 'Wer gespielt hat, ist schneller wieder fit.', wirkung: k => ({ lockern: 0.7 * k }) }
    ]
  },
  scout: {
    grund: () => ({}),
    liste: [
      { id: 'gegner', name: 'Gegner ausspähen', text: 'Streicht zur Halbzeit eine falsche Antwort beim Bericht des Co-Trainers.', wirkung: k => ({ spicken: [0, 0.5, 1, 1][k] }) },
      { id: 'markt', name: 'Markt beobachten', text: 'Meldet Spieler, die euch helfen und bezahlbar sind.', wirkung: k => ({ tipp: k }) },
      { id: 'talente', name: 'Dorfplätze', text: 'Bessere Kandidaten am Sichtungstag, für weniger Geld.', wirkung: k => ({ sichtung: 0.4 * k, sichtungPreis: 0.15 * k }) }
    ]
  },
  jugend: {
    grund: k => ({ jugend: 0.08 * k }),
    liste: [
      { id: 'alle', name: 'Alle fördern', text: 'Alle Talente lernen schneller.', wirkung: k => ({ jugend: 0.07 * k }) },
      { id: 'diamant', name: 'Rohdiamant', text: 'Dein größtes Talent bekommt Extrastunden.', wirkung: k => ({ diamant: 0.3 * k }) },
      { id: 'sprungbrett', name: 'Sprungbrett', text: 'Junge Profis lernen im Männerteam schneller.', wirkung: k => ({ jungprofi: 0.12 * k }) }
    ]
  }
};

// Leute: id, Name, Alter, Können, Gehalt im Verhältnis zum üblichen, Spruch, Stärke und Macke (Name und Wirkung).
// Alle Namen sind erfunden.
const P = (id, name, alter, k, lohn, spruch, staerke, plus, macke, minus) => ({ id, name, alter, k, lohn, spruch, staerke, plus, macke, minus });
export const STAB_LEUTE = {
  co: [
    P('broemmel', 'Horst Brömmel', 58, 1, 1, 'Früher sind wir auch gelaufen.', 'Alte Schule', { training: 0.04 }, 'Schleifer', { erholung: -0.01 }),
    P('kieselbach', 'Ayla Kieselbach', 27, 1, 0.9, 'Ich habe das im Lehrgang gelernt!', 'Sonnenschein', { trost: 0.015 }, 'Grün hinter den Ohren', { training: -0.02 }),
    P('falkenried', 'Jette Falkenried', 34, 2, 1.1, 'Ich habe da eine Tabelle.', 'Zahlenmensch', { erholung: 0.02 }, 'Besserwisserin', { trost: -0.01 }),
    P('pohlert', 'Kalle Pohlert', 51, 2, 0.95, 'Noch eine Runde. Und noch eine.', 'Antreiber', { training: 0.06 }, 'Trillerpfeife im Bett', { erholung: -0.01 }),
    P('stolpmann', 'Manni Stolpmann', 47, 3, 0.95, 'Das kriegen wir hin. Irgendwie.', 'Kumpeltyp', { trost: 0.02 }, 'Plaudertasche', { fans: -0.2 }),
    P('eisenhut', 'Dr. Viola Eisenhut', 42, 3, 1.15, 'Müdigkeit ist reine Physik.', 'Professorin', { erholung: 0.025 }, 'Fremdwörter', { training: -0.03 })
  ],
  tw: [
    P('hechtmann', 'Kuno Hechtmann', 29, 1, 0.9, 'Ich springe auch selbst.', 'Vorturner', { twTalent: 0.3 }, 'Übermütig', { vorbeugen: -0.05 }),
    P('fausten', 'Gisbert Fausten', 66, 1, 1, 'Zu meiner Zeit ohne Handschuhe.', 'Ruhepol', { gegentorSpaet: 0.05 }, 'Handschuhe sind für Feiglinge', { elfmeter: -0.05 }),
    P('pfeil', 'Gerda Pfeil', 52, 2, 1, 'Der Ball ist rund, aber nicht unsichtbar.', 'Elfmeterflüsterin', { elfmeter: 0.12 }, 'Abergläubisch', { spesen: 0.08 }),
    P('latten', 'Sönke Lattenkamp', 39, 2, 1.05, 'Den hätte meine Oma gehalten.', 'Lautsprecher', { gegentor: 0.01 }, 'Nörgler', { trost: -0.01 }),
    P('zange', 'Rosalie Zange', 61, 3, 1.1, 'Festhalten. Das ist alles.', 'Eiserne Hand', { gegentorSpaet: 0.08 }, 'Streng', { twTalent: -0.3 }),
    P('winkelmann', 'Ottokar Winkelmann', 45, 3, 1, 'Alles eine Frage des Winkels.', 'Geometer', { gegentorPokal: 0.06 }, 'Zettelkasten', { spesen: 0.06 })
  ],
  physio: [
    P('wadel', 'Bernd Wadel', 63, 1, 0.85, 'Eis drauf, weiter geht’s.', 'Unverwüstlich', { vorbeugen: 0.06 }, 'Eis für alles', { heilen: -0.05 }),
    P('sanft', 'Merle Sanftleben', 25, 1, 1, 'Sag Bescheid, wenn es wehtut.', 'Sanfte Hände', { lockern: 0.5 }, 'Nimmt sich viel Zeit', { training: -0.01 }),
    P('knack', 'Ilse Knack', 44, 2, 1, 'Das hat jetzt nur kurz geknackt.', 'Wunderhände', { heilen: 0.1 }, 'Teure Salben', { spesen: 0.1 }),
    P('kugler', 'Jonte Kugler', 36, 2, 0.95, 'Einmal ausrollen, bitte.', 'Rollenspieler', { lockern: 0.8 }, 'Räucherstäbchen', { trost: -0.008 }),
    P('sehner', 'Dr. Tilda Sehner', 38, 3, 1.15, 'Erst mal schauen wir ganz genau hin.', 'Früherkennung', { vorbeugen: 0.12 }, 'Vorsichtig', { training: -0.03 }),
    P('renk', 'Gustav Renkemeier', 59, 3, 1, 'Das wächst wieder zusammen.', 'Geduldsfaden', { heilen: 0.08 }, 'Derbe Griffe', { lockern: -0.5 })
  ],
  scout: [
    P('spaetling', 'Yvonne Spätling', 31, 1, 0.9, 'Ich war nur zufällig hier.', 'Unauffällig', { berichte: 0.15 }, 'Schwärmerin', { sichtung: -0.2 }),
    P('krumm', 'Detlef Krummholz', 57, 1, 1, 'Vom Parkplatz aus sieht man alles.', 'Fernglas', { spicken: 0.2 }, 'Parkt immer falsch', { spesen: 0.1 }),
    P('linsmeier', 'Bodo Linsmeier', 55, 2, 1, 'Ich habe da einen gesehen.', 'Dorfkenner', { sichtung: 0.3 }, 'Kilometergeld', { spesen: 0.12 }),
    P('merk', 'Nuria Merkwald', 40, 2, 1.1, 'Steht alles im Notizbuch.', 'Notizbuch', { berichte: 0.2 }, 'Geheimniskrämerin', { fans: -0.1 }),
    P('guckert', 'Alfons Guckert', 67, 3, 1, 'Den Vater habe ich schon gesehen.', 'Adressbuch', { sichtungPreis: 0.15 }, 'Zettelwirtschaft', { berichte: -0.15 }),
    P('adler', 'Svea Adlerhorst', 33, 3, 1.15, 'Nummer sechs hinkt links.', 'Adlerauge', { gegentor: 0.012 }, 'Edle Hotels', { spesen: 0.12 })
  ],
  jugend: [
    P('oehlkers', 'Finn Oehlkers', 26, 1, 0.9, 'Wir machen das spielerisch!', 'Vorbild', { jungprofi: 0.08 }, 'Kindskopf', { jugend: -0.03 }),
    P('tornow', 'Hiltrud Tornow', 60, 1, 1, 'Erst die Hausaufgaben.', 'Zweite Oma', { fans: 0.2 }, 'Kuchen in der Pause', { lockern: -0.3 }),
    P('brandtner', 'Wilma Brandtner', 49, 2, 1, 'Schuhe zu, dann reden wir.', 'Respekt', { jugend: 0.06 }, 'Elternabend', { diamant: -0.1 }),
    P('bolz', 'Emre Bolzano', 35, 2, 1.05, 'Auf dem Bolzplatz lernt man alles.', 'Straßenfußballer', { diamant: 0.2 }, 'Kommt gern zu spät', { jungprofi: -0.04 }),
    P('trautwein', 'Egon Trautwein', 64, 3, 1, 'Aus dem wird was. Aus dem auch.', 'Talentblick', { sichtung: 0.4 }, 'Dickkopf', { jungprofi: -0.08 }),
    P('sommer', 'Lotte Sommerfeldt', 41, 3, 1.1, 'Kleine Schritte, große Tore.', 'Geduldige Lehrerin', { jugend: 0.08 }, 'Bastelkeller', { spesen: 0.08 })
  ]
};
// Zeichen je Stelle (Linien auf 48 × 48), solange es keine Porträts gibt
export const STAB_ZEICHEN = {
  co: 'M13 27a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20h15v6h-8M18 14v-3M24 15l2-3',
  tw: 'M15 35v-9l-3-6M15 26V14M20 24V11M25 24V11M30 25V14M30 25l4-5M15 35h15v-8',
  physio: 'M19 12h10v7h7v10h-7v7H19v-7h-7V19h7z',
  scout: 'M12 30a5 5 0 1 0 10 0a5 5 0 1 0-10 0M26 30a5 5 0 1 0 10 0a5 5 0 1 0-10 0M13 27l4-12h4v15M35 27l-4-12h-4v15M22 23h4',
  jugend: 'M24 36V21M24 26c-8 0-10-5-10-10c7 0 10 4 10 10M24 22c0-6 4-9 10-9c0 6-3 9-10 9M17 36h14'
};
