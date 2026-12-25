// Der eigene Trainer: zehn Typen zur Wahl beim Karrierestart. Figuren und Namen sind erfunden.
// werte: Zahlen, mit denen kern/trainer.js rechnet. Die Sätze unter plus und minus nennen genau diese Zahlen (wird getestet).
// frau: für Anreden in Briefen. farbe: Hintergrund des Porträts. symbol: steht dort, solange das gemalte Bild fehlt.
export const TRAINERTYPEN = [
  { id: 'profi', art: 'Der Ex-Profi', name: 'Rocco Lorenz', symbol: 'krone', farbe: 0x8a5a14, werte: { zusage: 0.5, erwartung: 1 },
    text: 'Erzählt gern vom Halbfinale. Es wird jedes Jahr knapper.', plus: 'Auch Spieler sagen zu, die 0,5 stärker sind als sonst möglich', minus: 'Der Vorstand erwartet einen Platz mehr' },
  { id: 'jugend', art: 'Die Jugendförderin', name: 'Marlene Sommer', frau: true, symbol: 'hut', farbe: 0x1f7a5a, werte: { talente: 1.15, alte: 0.85 },
    text: 'Kennt jedes Talent beim Vornamen und dessen Oma auch.', plus: 'Talente in der Jugend lernen 15 % schneller', minus: 'Profis ab 24 Jahren lernen 15 % langsamer' },
  { id: 'zahlen', art: 'Der Zahlenmensch', name: 'Edgar Winkler', symbol: 'uhr', farbe: 0x2d5c96, werte: { bauen: 0.9, fansPlus: 0.8 },
    text: 'Feiert Tore erst, wenn sie verbucht sind.', plus: 'Alle Ausbauten kosten 10 % weniger', minus: 'Nach Siegen kommen 20 % weniger Fans dazu' },
  { id: 'legende', art: 'Die Vereinslegende', name: 'Willi Hansen', symbol: 'haus', farbe: 0x8c2f39, werte: { fansMinus: 0.5, sponsoren: 0.93 },
    text: 'Hat eine eigene Eckfahne mit Namensschild. Die linke.', plus: 'Niederlagen kosten nur halb so viele Fans', minus: 'Neue Sponsoren bieten 7 % weniger' },
  { id: 'schleifer', art: 'Der Schleifer', name: 'Bruno Stahl', symbol: 'hantel', farbe: 0x4d5666, werte: { lernen: 1.1, muede: 1.08 },
    text: 'Sein Lieblingswort ist „nochmal“.', plus: 'Der ganze Kader lernt 10 % schneller', minus: 'Spiele kosten 8 % mehr Frische' },
  { id: 'taktik', art: 'Die Taktikerin', name: 'Amira Voss', frau: true, symbol: 'taktik', farbe: 0x4b3f94, werte: { elf: 1.01, rede: 0.5 },
    text: 'Bestellt im Restaurant mit Pfeilen auf der Serviette.', plus: 'Die Elf spielt immer 1 % stärker', minus: 'Gute Ansprachen in der Halbzeit wirken nur halb so stark' },
  { id: 'motivator', art: 'Der Motivator', name: 'Django Bello', symbol: 'flamme', farbe: 0xa8441c, werte: { rede: 1.6, fouls: 1.25 },
    text: 'Hat schon einen Kaffeeautomaten zum Weinen gebracht.', plus: 'Gute Ansprachen in der Halbzeit wirken 60 % stärker', minus: '25 % mehr Fouls und Karten' },
  { id: 'handel', art: 'Die Verhandlerin', name: 'Carla Benedetti', frau: true, symbol: 'handy', farbe: 0x7a2f6b, werte: { abloese: 0.9, gehalt: 1.03 },
    text: 'Bekommt beim Bäcker das Brötchen und die Tüte Rabatt.', plus: 'Neue Spieler kosten 10 % weniger Ablöse', minus: 'Alle Spieler wollen 3 % mehr Gehalt' },
  { id: 'kumpel', art: 'Der Kumpeltyp', name: 'Samuel Okoro', symbol: 'lachen', farbe: 0x2b7a86, werte: { erholung: 0.04, lernen: 0.93 },
    text: 'Bringt zum Training Kuchen mit. Der Physio weint.', plus: 'Der ganze Kader erholt sich jede Woche schneller', minus: 'Der ganze Kader lernt 7 % langsamer' },
  { id: 'medien', art: 'Die Medienfrau', name: 'Yuna Falk', frau: true, symbol: 'konferenz', farbe: 0x99306a, werte: { sponsoren: 1.07, ungeduld: 2 },
    text: 'Findet jede Kamera, auch die im Aufzug.', plus: 'Neue Sponsoren bieten 7 % mehr', minus: 'Jede zweite Niederlage kostet doppelt Vertrauen' }
];
export const NAME_MAX = 22;
// Gemalte Porträts, die es schon gibt (assets/bilder/trainer/ID.webp). Fehlt eines, steht dort das Symbol.
export const TRAINER_BILDER = TRAINERTYPEN.map(t => t.id);
