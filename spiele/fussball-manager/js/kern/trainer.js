// Der eigene Trainer (stand.trainer = { typ, name }). Ältere Spielstände haben keinen, dann wirkt nichts, bis er beim nächsten Laden gewählt ist.
// Bleibt über Vereinswechsel hinweg derselbe. Ohne Phaser.
import { TRAINERTYPEN, TRAINERRUFE, NAME_MAX } from '../daten/trainer.js';

export const trainerTyp = id => TRAINERTYPEN.find(t => t.id === id) ?? null;
export const trainer = stand => { const t = trainerTyp(stand.trainer?.typ); return t && { ...t, name: stand.trainer.name || t.name }; };
// Wirkung des Trainers, sonst der neutrale Wert (1 für Faktoren, 0 für Zuschläge)
export const trainerWert = (stand, was, neutral = 1) => trainerTyp(stand.trainer?.typ)?.werte[was] ?? neutral;

// Gesicht zum Ergebnis: d > 0 Jubel, d < 0 Ärger, sonst das normale Bild
export const trainerLaune = d => (d > 0 ? 'jubel' : d < 0 ? 'aerger' : '');
// Sein Satz nach dem Abpfiff, je Spieltag ein anderer
export const trainerRuf = (stand, d) => { const l = TRAINERRUFE[stand.trainer?.typ]?.[trainerLaune(d) || 'remis']; return l ? l[(stand.saison * 7 + stand.spieltag) % l.length] : ''; };

// Nur Buchstaben, Leerzeichen, Punkt, Bindestrich und Apostroph
export const saubererName = roh => String(roh ?? '').normalize('NFC').replace(/[^\p{L}\p{M} .'’-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, NAME_MAX);
export function setzeTrainer(stand, typ, name = '') {
  const t = trainerTyp(typ);
  if (!t) return false;
  stand.trainer = { typ, name: saubererName(name).trim() || t.name };
  return true;
}
export function pruefeTrainer(t) {
  if (!t || !trainerTyp(t.typ) || typeof t.name !== 'string') return undefined;
  return { typ: t.typ, name: saubererName(t.name).trim() || trainerTyp(t.typ).name };
}

// Gute Ansprachen zünden je nach Trainer stärker oder schwächer, schlechte bleiben, wie sie sind
export const redeMoral = (stand, moral) => (moral > 1 ? Math.round((1 + (moral - 1) * trainerWert(stand, 'rede')) * 1000) / 1000 : moral);

// Texte sind für „Trainer“ geschrieben. Ist es eine Frau, werden Anrede und Schlagzeile angepasst. Fremde Trainer bleiben unberührt.
export function anrede(stand, text) {
  if (!trainer(stand)?.frau) return text;
  return text.replace(/(^|, |\. |„)Trainer(?=[ ,.:!?“]|$)(?! und Mannschaft)/g, '$1Trainerin')
    .replace(/über den Trainer\b/g, 'über die Trainerin')
    .replace(/\bals Trainer\b/g, 'als Trainerin').replace(/^Der Trainer privat/, 'Die Trainerin privat').replace(/klatscht der Trainer\b/, 'klatscht die Trainerin').replace(/^Trainer und Mannschaft/, 'Trainerin und Mannschaft')
    .replace(/\b([Ll]ieb|Wert|Nass)er Trainer\b/g, '$1e Trainerin').replace(/\bmein (liebe Trainerin)/g, 'meine $1').replace(/\bHallo Trainer\b/g, 'Hallo Trainerin').replace(/\bfür den Trainer\b/g, 'für die Trainerin');
}
