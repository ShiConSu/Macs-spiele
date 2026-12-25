// Bilder der Zeitung (assets/bilder/zeitung/). Was hier fehlt, ersetzt die Zeitung durch vorhandene Bilder.
// Aufmacher je Ort (Kreisliga, Profi, Bundesliga wie bei den Mini-Games) und Spielausgang; fehlt ein Ort, zeigt die Zeitung die Kabine
const SZENEN = ['kantersieg', 'sieg', 'remis', 'niederlage', 'debakel'];
export const ZEITUNGSBILDER = ['kreisliga', 'profi', 'bundesliga'].flatMap(ort => SZENEN.map(art => `${art}_${ort}`));
// Kleines Bild zu einer Meldung: Ereignis (Kennung aus daten/medien.js und daten/nachwuchs.js) → Bild im Atlas
export const MELDUNGSBILD = {
  hund: 'hund', erbe: 'hund', maskottchen: 'maskottchen', fernsehen: 'kamera', reporter: 'kamera', influencer: 'kamera', phrasenschwein: 'kamera',
  trikot: 'trikot', trikotdesign: 'trikot', waschmaschine: 'trikot', schule: 'jugend', hallenturnier: 'jugend',
  lied: 'feier', promis: 'feier', hochzeit: 'feier', herbstfest: 'feier', meisterfeier: 'feier', pokalparty: 'feier', abschied: 'feier',
  farbe: 'pinsel', stadionname: 'pinsel', maehroboter: 'maeher', kanone: 'torjaeger', torjaeger: 'torjaeger',
  buergermeister: 'handschlag', krisengipfel: 'handschlag', homestory: 'zwerg', heiler: 'salbe',
  abwerbung: 'jugend', auswahl: 'jugend', wunderkind: 'jugend', heimweh: 'hund', mofa: 'maeher', video: 'kamera', position: 'jugend', frisur: 'jugend', marathon: 'jugend',
  // Fortsetzungen
  maulwurf: 'maeher', maulwurffamilie: 'kamera', welpen: 'hund', hundzurueck: 'hund', kochbuch: 'kamera', achtjaehriger: 'handschlag', schulbrief: 'jugend', langeslied: 'feier', nachwuchsbaby: 'feier',
  waldilebt: 'hund', kaltduschen: 'torjaeger', pilgerfans: 'jugend', polonaise: 'feier', wurstzahler: 'feier', roboterflucht: 'maeher', acker: 'maeher', legendeweg: 'feier', fotosieg: 'handschlag', blitzer: 'kamera', postkarte: 'trikot',
  doppelmaskottchen: 'maskottchen', enten: 'hund', zwergenpost: 'zwerg', wetterfee: 'kamera', heimwerker: 'pinsel', senfstand: 'salbe', fairplaypreis: 'handschlag', stadttheater: 'feier'
};
// Wer in ZEITUNG_TEXT.stimme zu Wort kommt, gleiche Reihenfolge
export const STIMMENBILD = ['platzwart', 'rentner', 'grill', 'kapitaen', 'schiedsrichter'];
export const BILDZEILE = {
  kantersieg: 'Grenzenloser Jubel nach dem Torfestival', sieg: 'So sehen Sieger aus: ein bisschen müde, sehr zufrieden', remis: 'Einer freut sich halb, der andere auch',
  niederlage: 'Der Ball liegt im falschen Tor', debakel: 'Es gibt Tage, da bleibt man besser liegen'
};
export const KABINENZEILE = { kantersieg: 'Beste Laune in der Kabine', sieg: 'Zufriedene Gesichter in der Kabine', remis: 'Gemischte Gefühle in der Kabine' };
export const DATUMSZEILE = ['Unabhängig, überparteilich, manchmal im Abseits', 'Die Zeitung, in die schon Oma den Fisch wickelte', 'Alles, was im Verein zählt. Und die Bratwurstpreise'];
export const KLEINANZEIGEN = [
  'Suche Stürmer, der trifft. Biete Rasenmäher, der anspringt.', 'Trillerpfeife gefunden. Bitte leise abholen.', 'Verkaufe Glücksschal, kaum gewirkt.',
  'Fahrgemeinschaft zum Auswärtsspiel gesucht. Gesang Pflicht.', 'Tausche Dauerkarte gegen Nerven.', 'Wer hat den linken Pfosten vom Trainingstor gesehen?',
  'Kuchenspende fürs Vereinsheim erbeten. Bitte ohne Rosinen.', 'Rentner erklärt Abseits. Hausbesuche möglich.'
];
