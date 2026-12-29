import type { Routine } from './sequence'

/** Curated stretch routines by body area (bilateral = Links/Rechts). */
export const STRETCH_ROUTINES: Routine[] = [
  {
    id: 'nacken-schultern',
    name: 'Nacken & Schultern',
    name_en: 'Neck & shoulders',
    description: 'Löst Verspannungen vom Sitzen – ca. 4 min.',
    description_en: 'Releases tension from sitting – approx. 4 min.',
    moves: [
      { name: 'Nacken seitlich dehnen', name_en: 'Side neck stretch', seconds: 30, bilateral: true, instruction: 'Ohr Richtung Schulter, Gegenhand sanft ziehen.', instruction_en: 'Ear toward shoulder, gently pull with the opposite hand.' },
      { name: 'Kinn zur Brust', name_en: 'Chin to chest', seconds: 30, instruction: 'Nacken lang machen, Schultern tief.', instruction_en: 'Lengthen the neck, keep shoulders low.' },
      { name: 'Schulterkreisen', name_en: 'Shoulder circles', seconds: 30, instruction: 'Langsam rückwärts kreisen.', instruction_en: 'Circle slowly backward.' },
      { name: 'Arm vor der Brust', name_en: 'Arm across the chest', seconds: 30, bilateral: true, instruction: 'Arm gestreckt zur Gegenseite ziehen.', instruction_en: 'Pull the straight arm across to the opposite side.' },
      { name: 'Trizeps über Kopf', name_en: 'Overhead triceps', seconds: 30, bilateral: true, instruction: 'Ellbogen nach oben, Hand zwischen Schulterblätter.', instruction_en: 'Elbow up, hand between the shoulder blades.' },
    ],
  },
  {
    id: 'ruecken',
    name: 'Rücken',
    name_en: 'Back',
    description: 'Mobilisiert die Wirbelsäule – ca. 4 min.',
    description_en: 'Mobilises the spine – approx. 4 min.',
    moves: [
      { name: 'Katze–Kuh', name_en: 'Cat–cow', seconds: 45, instruction: 'Im Vierfüßlerstand Rücken runden und sanft senken.', instruction_en: 'On all fours, round the back and gently let it drop.' },
      { name: 'Kindhaltung', name_en: "Child's pose", seconds: 45, instruction: 'Hüfte Richtung Fersen, Arme lang nach vorne.', instruction_en: 'Hips toward heels, arms stretched long forward.' },
      { name: 'Drehsitz', name_en: 'Seated twist', seconds: 30, bilateral: true, instruction: 'Im Sitzen Oberkörper zur Seite drehen.', instruction_en: 'Seated, twist your torso to the side.' },
      { name: 'Knie zur Brust', name_en: 'Knee to chest', seconds: 30, bilateral: true, instruction: 'Rückenlage, ein Knie heranziehen.', instruction_en: 'Lying on your back, draw one knee in.' },
    ],
  },
  {
    id: 'beine-huefte',
    name: 'Beine & Hüfte',
    name_en: 'Legs & hips',
    description: 'Für Läuferinnen & langes Sitzen – ca. 5 min.',
    description_en: 'For runners & long sitting – approx. 5 min.',
    moves: [
      { name: 'Hüftbeuger-Ausfallschritt', name_en: 'Hip flexor lunge', seconds: 40, bilateral: true, instruction: 'Hinteres Bein lang, Hüfte nach vorne schieben.', instruction_en: 'Back leg long, push the hips forward.' },
      { name: 'Hintere Oberschenkel', name_en: 'Hamstrings', seconds: 40, bilateral: true, instruction: 'Bein gestreckt, Oberkörper nach vorne neigen.', instruction_en: 'Leg straight, lean your torso forward.' },
      { name: 'Wadendehnung', name_en: 'Calf stretch', seconds: 30, bilateral: true, instruction: 'Hinteres Bein gestreckt, Ferse am Boden.', instruction_en: 'Back leg straight, heel on the floor.' },
      { name: 'Taube / Hüftöffner', name_en: 'Pigeon / hip opener', seconds: 40, bilateral: true, instruction: 'Vorderes Bein angewinkelt, Hüfte senken.', instruction_en: 'Front leg bent, lower the hips.' },
    ],
  },
]
