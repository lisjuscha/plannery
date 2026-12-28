import type { Routine } from './sequence'

/** Kuratierte Dehn-Routinen nach Körperbereich (bilateral = Links/Rechts). */
export const STRETCH_ROUTINES: Routine[] = [
  {
    id: 'nacken-schultern',
    name: 'Nacken & Schultern',
    description: 'Löst Verspannungen vom Sitzen – ca. 4 min.',
    moves: [
      { name: 'Nacken seitlich dehnen', seconds: 30, bilateral: true, instruction: 'Ohr Richtung Schulter, Gegenhand sanft ziehen.' },
      { name: 'Kinn zur Brust', seconds: 30, instruction: 'Nacken lang machen, Schultern tief.' },
      { name: 'Schulterkreisen', seconds: 30, instruction: 'Langsam rückwärts kreisen.' },
      { name: 'Arm vor der Brust', seconds: 30, bilateral: true, instruction: 'Arm gestreckt zur Gegenseite ziehen.' },
      { name: 'Trizeps über Kopf', seconds: 30, bilateral: true, instruction: 'Ellbogen nach oben, Hand zwischen Schulterblätter.' },
    ],
  },
  {
    id: 'ruecken',
    name: 'Rücken',
    description: 'Mobilisiert die Wirbelsäule – ca. 4 min.',
    moves: [
      { name: 'Katze–Kuh', seconds: 45, instruction: 'Im Vierfüßlerstand Rücken runden und sanft senken.' },
      { name: 'Kindhaltung', seconds: 45, instruction: 'Hüfte Richtung Fersen, Arme lang nach vorne.' },
      { name: 'Drehsitz', seconds: 30, bilateral: true, instruction: 'Im Sitzen Oberkörper zur Seite drehen.' },
      { name: 'Knie zur Brust', seconds: 30, bilateral: true, instruction: 'Rückenlage, ein Knie heranziehen.' },
    ],
  },
  {
    id: 'beine-huefte',
    name: 'Beine & Hüfte',
    description: 'Für Läuferinnen & langes Sitzen – ca. 5 min.',
    moves: [
      { name: 'Hüftbeuger-Ausfallschritt', seconds: 40, bilateral: true, instruction: 'Hinteres Bein lang, Hüfte nach vorne schieben.' },
      { name: 'Hintere Oberschenkel', seconds: 40, bilateral: true, instruction: 'Bein gestreckt, Oberkörper nach vorne neigen.' },
      { name: 'Wadendehnung', seconds: 30, bilateral: true, instruction: 'Hinteres Bein gestreckt, Ferse am Boden.' },
      { name: 'Taube / Hüftöffner', seconds: 40, bilateral: true, instruction: 'Vorderes Bein angewinkelt, Hüfte senken.' },
    ],
  },
]
