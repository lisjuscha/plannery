import type { Routine } from './sequence'

/** Ba Duan Jin – "Eight Brocades", classic qigong form (8 movements). */
export const ACHT_BROKATE: Routine = {
  id: 'acht-brokate',
  name: 'Acht Brokate',
  name_en: 'Eight Brocades',
  description: 'Klassische Qigong-Form (Ba Duan Jin) – 8 fließende Bewegungen.',
  description_en: 'Classic qigong form (Ba Duan Jin) – 8 flowing movements.',
  moves: [
    { name: 'Den Himmel stützen', name_en: 'Holding up the sky', seconds: 40, instruction: 'Beide Hände über dem Kopf nach oben drücken, Blick folgt. Ruhig atmen.', instruction_en: 'Press both hands up above your head, let your gaze follow. Breathe calmly.' },
    { name: 'Den Bogen spannen', name_en: 'Drawing the bow', seconds: 40, instruction: 'Wie beim Bogenschießen zur Seite ziehen, Seiten im Wechsel.', instruction_en: 'Draw to the side as in archery, alternating sides.' },
    { name: 'Milz und Magen anheben', name_en: 'Lifting spleen and stomach', seconds: 40, instruction: 'Eine Hand hebt nach oben, die andere drückt nach unten. Seiten wechseln.', instruction_en: 'One hand lifts up, the other presses down. Alternate sides.' },
    { name: 'Der Blick zurück', name_en: 'Looking back', seconds: 40, instruction: 'Oberkörper ruhig, Kopf langsam nach links und rechts drehen.', instruction_en: 'Keep your torso still, slowly turn your head left and right.' },
    { name: 'Kopf und Hüfte wiegen', name_en: 'Swaying head and hips', seconds: 40, instruction: 'Aus der Hüfte sanft kreisen, Herzfeuer senken.', instruction_en: 'Circle gently from the hips to settle the heart fire.' },
    { name: 'Mit den Händen die Füße fassen', name_en: 'Grasping the feet', seconds: 40, instruction: 'Nach vorne beugen, Richtung Füße, Rücken lang. Langsam aufrichten.', instruction_en: 'Bend forward toward your feet with a long back. Rise slowly.' },
    { name: 'Fäuste stoßen mit festem Blick', name_en: 'Punching with a firm gaze', seconds: 40, instruction: 'Aus stabilem Stand Fäuste kraftvoll nach vorne stoßen.', instruction_en: 'From a stable stance, punch your fists forward with power.' },
    { name: 'Auf den Zehen wippen', name_en: 'Bouncing on the toes', seconds: 40, instruction: 'Fersen heben und sanft wieder senken – sieben Mal.', instruction_en: 'Raise your heels and lower them gently – seven times.' },
  ],
}

export const QIGONG_FORMS: Routine[] = [ACHT_BROKATE]
