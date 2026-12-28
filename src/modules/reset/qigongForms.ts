import type { Routine } from './sequence'

/** Ba Duan Jin – „Acht Brokate", klassische Qigong-Form (8 Bewegungen). */
export const ACHT_BROKATE: Routine = {
  id: 'acht-brokate',
  name: 'Acht Brokate',
  description: 'Klassische Qigong-Form (Ba Duan Jin) – 8 fließende Bewegungen.',
  moves: [
    { name: 'Den Himmel stützen', seconds: 40, instruction: 'Beide Hände über dem Kopf nach oben drücken, Blick folgt. Ruhig atmen.' },
    { name: 'Den Bogen spannen', seconds: 40, instruction: 'Wie beim Bogenschießen zur Seite ziehen, Seiten im Wechsel.' },
    { name: 'Milz und Magen anheben', seconds: 40, instruction: 'Eine Hand hebt nach oben, die andere drückt nach unten. Seiten wechseln.' },
    { name: 'Der Blick zurück', seconds: 40, instruction: 'Oberkörper ruhig, Kopf langsam nach links und rechts drehen.' },
    { name: 'Kopf und Hüfte wiegen', seconds: 40, instruction: 'Aus der Hüfte sanft kreisen, Herzfeuer senken.' },
    { name: 'Mit den Händen die Füße fassen', seconds: 40, instruction: 'Nach vorne beugen, Richtung Füße, Rücken lang. Langsam aufrichten.' },
    { name: 'Fäuste stoßen mit festem Blick', seconds: 40, instruction: 'Aus stabilem Stand Fäuste kraftvoll nach vorne stoßen.' },
    { name: 'Auf den Zehen wippen', seconds: 40, instruction: 'Fersen heben und sanft wieder senken – sieben Mal.' },
  ],
}

export const QIGONG_FORMS: Routine[] = [ACHT_BROKATE]
