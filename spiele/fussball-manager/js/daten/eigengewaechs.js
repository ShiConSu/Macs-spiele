// Eigengewächse: Spieler aus der eigenen Jugend. Ab dem Ligadebüt schaut der ganze Ort hin.
// Stufen nach Ligaspielen für den Verein. fans: Freude beim Erreichen, verkauf: so viele Fans-Punkte kostet ein Abschied.
export const STUFEN_EIGEN = [
  { id: 'eigen', name: 'Eigengewächs', ab: 0, fans: 0, verkauf: 2 },
  { id: 'liebling', name: 'Liebling der Fans', ab: 15, fans: 3, verkauf: 6 },
  { id: 'ikone', name: 'Vereinsikone', ab: 90, fans: 5, verkauf: 12 }
];
export const EIGEN = {
  debuet: 2, tor: 2, heimkehr: 3, // Fans-Punkte für Ligadebüt, erstes Ligator und Rückkehr
  gehalt: 0.9                     // verlängert für weniger Geld als andere
};
// Schlagzeilen der Lokalzeitung. Platzhalter: {name}, {voll}, {alter}, {verein}, {ziel}, {spiele}. Ohne Spielergebnis, damit das Spiel der Aufmacher bleibt.
export const EIGEN_TITEL = {
  debuet: ['Einer von uns: {voll} ({alter}) gibt sein Debüt', 'Gestern Bolzplatz, heute Liga: {voll} ist da', 'Oma {name} weint auf der Tribüne: Debüt mit {alter}', '{voll} debütiert, der Dorfbäcker backt ein Sonderbrötchen'],
  tor: ['Das erste Tor! {voll} rennt bis zum Parkplatz', '{name} trifft zum ersten Mal, der Ball kommt ins Vereinsheim', 'Erstes Ligator für {name}: „Mama, hast du das gesehen?“'],
  liebling: ['Neuer Fangesang: Alle Strophen handeln von {name}', 'Vier Täuflinge heißen diesen Monat wie {voll}'],
  ikone: ['{spiele} Spiele, ein Verein: {name} bekommt eine eigene Bratwurst', 'Kreisel am Ortseingang soll „{name}-Kreisel“ heißen'],
  verkauf: { eigen: ['{name} geht: „Dafür habe ich ihn nicht zum Training gefahren“', 'Eigengewächs {name} wechselt, im Vereinsheim wird es still'], liebling: ['Fans sauer: {name} verkauft, Schals im Sonderangebot', 'Pfiffe vor der Geschäftsstelle: Liebling {name} muss gehen'], ikone: ['Unfassbar! {voll} ist weg, der Ort trägt Schwarz', 'Verrat am Bratwurststand: Ikone {name} verkauft'] },
  ablauf: ['Vertrag vergessen? {voll} geht ablösefrei', '{name} räumt den Spind, die Fans verstehen die Welt nicht'],
  ende: ['Danke, {name}! Nach {spiele} Spielen ist Schluss', 'Letzte Ehrenrunde: {voll} hört auf'],
  heimkehr: ['Der verlorene Sohn ist zurück: {voll} kommt heim', '{name} wieder da, sein altes Fahrrad stand noch am Platz']
};
// Zusatz im Zeitungsartikel, passt zu jedem Anlass. Platzhalter: {voll}
export const EIGEN_ARTIKEL = [
  'Über {voll} spricht der ganze Ort. Er kommt aus der eigenen Jugend, und der Platzwart will es als Erster gewusst haben.',
  '{voll} lernte das Fußballspielen hier, zwischen Vereinsheim und Komposthaufen. Seine Grundschullehrerin gab uns ein Interview von 45 Minuten.',
  'Beim Bäcker gibt es nur ein Thema: {voll}, einer aus der eigenen Jugend. Drei Nachbarn behaupten, ihm den Doppelpass beigebracht zu haben.'
];
// Briefe mit Porträt. {wert}: Fans-Punkte.
export const EIGEN_POST = {
  debuet: { von: 'Jugendtrainer', titel: '{name} ist jetzt Ligaspieler', text: '{voll} hat heute zum ersten Mal in der Liga gespielt. Als er zu uns kam, ging ihm der Ball bis zum Knie. Danke für das Vertrauen! Fans +{wert}.' },
  liebling: { von: 'Fanklub', titel: '{name} ist unser Liebling', text: '{voll} hat {spiele} Ligaspiele für uns gemacht, und alle für den richtigen Verein. Sein Name steht jetzt auf dem großen Banner. Bitte nicht verkaufen, wir haben nur das eine Bettlaken. Fans +{wert}.' },
  ikone: { von: 'Fanklub', titel: '{name} ist eine Vereinsikone', text: '{spiele} Ligaspiele, von der Jugend bis heute: {voll} gehört zum Verein wie der Grillgeruch. Wer ihn verkauft, bekommt bei uns kein Bier mehr. Fans +{wert}.' },
  verkauf: { von: 'Fanklub', titel: 'Wie konnten Sie nur?', text: '{voll} ist weg. Einer von uns, aus der eigenen Jugend! {folge} Fans −{wert}.' },
  ablauf: { von: 'Fanklub', titel: '{name} geht, und niemand hat ihn aufgehalten', text: 'Der Vertrag von {voll} ist einfach ausgelaufen. Ein Eigengewächs lässt man nicht zur Hintertür hinaus! {folge} Fans −{wert}.' },
  heimkehr: { von: 'Fanklub', titel: '{name} ist wieder da!', text: 'Wir haben das Banner nie weggeworfen, nur umgedreht. Willkommen zu Hause, {voll}! Fans +{wert}.' }
};
export const EIGEN_FOLGE = { eigen: 'Beim nächsten Mal fragen Sie uns bitte vorher.', liebling: 'Wir haben sein Lied gesungen, jetzt singen wir ein anderes.', ikone: 'Der Fanklub trägt eine Woche lang Schwarz.' };
