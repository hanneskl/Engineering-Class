import type { TestLesson, TestTask } from '../model/types'
import type { Option } from '../model/frage'

/**
 * Test M4 — ten questions on Binärzahlen, done at the start of the M8 lesson
 * (Downloads briefing „Test M4"). Same shape as Test M7: one right option per
 * question, listed first — the screen shuffles per student — and a `warum` on
 * every option; for a sum, the wrong ones show the way to the right result.
 *
 * Ten questions, so with the repetition (`src/model/review.ts`) every student
 * gets all of them plus up to ten due ones from earlier tests. Binary numbers
 * are written without spaces, as students will write them on paper.
 */

const ok = (text: string, warum: string): Option => ({ text, ok: true, warum })
const no = (text: string, warum: string): Option => ({ text, ok: false, warum })

const frage = (id: string, text: string, optionen: Option[]): TestTask => ({
  id,
  frage: { id, text, optionen },
})

const TASKS: TestTask[] = [
  // Teil A — Warum zwei Ziffern
  frage('t9-01', 'Warum arbeitet ein Computer mit dem Binärsystem?', [
    ok('Er wird durch elektrische Signale gesteuert, die nur zwei Zustände haben: Strom an (1) oder aus (0)', 'Richtig — zwei Zustände, zwei Ziffern: 1 und 0.'),
    no('Weil Binärzahlen kürzer sind', 'Sie sind sogar länger als Dezimalzahlen. Der Grund ist die Technik: Strom an oder aus.'),
    no('Weil Programmierer es so festgelegt haben', 'Der Grund ist die Technik: Ein Signal ist entweder an (1) oder aus (0).'),
    no('Weil ein Computer nur bis 2 zählen kann', 'Er kann jede Zahl darstellen, nur eben mit 0 und 1 — weil Strom an oder aus ist.'),
  ]),
  frage('t9-02', 'Wie viele verschiedene Zustände kann ein Bit haben?', [
    ok('2', 'Genau — ein Bit ist 0 oder 1, sonst nichts.'),
    no('8', 'So viele Bit hat ein Byte. Ein einzelnes Bit hat 2 Zustände: 0 oder 1.'),
    no('10', 'Das sind die Ziffern im Dezimalsystem. Ein Bit hat 2 Zustände: 0 oder 1.'),
    no('16', 'Das sind die Ziffern im Hexadezimalsystem. Ein Bit hat 2 Zustände: 0 oder 1.'),
  ]),
  frage('t9-03', 'Welche Stellenwerte hat eine Binärzahl – von rechts nach links?', [
    ok('1, 2, 4, 8, 16, …', 'Richtig — jede Stelle ist doppelt so viel wert wie die rechts daneben.'),
    no('1, 10, 100, 1000, …', 'Das ist das Dezimalsystem. Im Binärsystem verdoppelt sich der Wert: 1, 2, 4, 8, 16.'),
    no('1, 2, 3, 4, 5, …', 'Jeder Wert ist doppelt so groß wie der davor: 1, 2, 4, 8, 16.'),
    no('128, 64, 32, 16, …', 'Das ist von links gelesen. Rechts steht die 1: 1, 2, 4, 8, 16.'),
  ]),

  // Teil B — Umrechnen
  frage('t9-04', 'Welche Dezimalzahl ist die Binärzahl 1101?', [
    ok('13', 'Richtig — 8 + 4 + 1 = 13.'),
    no('11', 'Das ist von links gelesen. Rechts steht die 1: 8 + 4 + 1 = 13.'),
    no('1101', 'Das ist die Binärzahl selbst, nicht umgerechnet. 8 + 4 + 1 = 13.'),
    no('7', '7 wäre 111. Hier steht ganz links noch die 8: 8 + 4 + 1 = 13.'),
  ]),
  frage('t9-05', 'Welche Binärzahl ist die Dezimalzahl 25?', [
    ok('11001', 'Genau — 25 = 16 + 8 + 1.'),
    no('10011', 'Das ist rückwärts geschrieben und ergibt 19. 25 = 16 + 8 + 1, also 11001.'),
    no('11010', 'Das ist 26. 25 = 16 + 8 + 1, also 11001.'),
    no('11101', 'Das ist 29. 25 = 16 + 8 + 1, also 11001.'),
  ]),
  frage('t9-06', 'Die Binärzahl hat sieben Stellen: 1000000. Welchen Wert hat die 1 ganz links?', [
    ok('64', 'Richtig — die siebte Stelle von rechts ist 64 wert: 1, 2, 4, 8, 16, 32, 64.'),
    no('7', 'Das ist nur die Anzahl der Stellen. Die siebte Stelle ist 64 wert.'),
    no('128', 'Das wäre die achte Stelle. Die siebte ist 64 wert.'),
    no('1000000', 'Im Dezimalsystem wäre das eine Million — im Binärsystem ist das 64.'),
  ]),
  frage('t9-07', 'Welche Binärzahl ist die Dezimalzahl 45?', [
    ok('101101', 'Genau — 45 = 32 + 8 + 4 + 1.'),
    no('110101', 'Das ist 53. 45 = 32 + 8 + 4 + 1, also 101101.'),
    no('101011', 'Das ist 43. 45 = 32 + 8 + 4 + 1, also 101101.'),
    no('111101', 'Das ist 61. 45 = 32 + 8 + 4 + 1, also 101101.'),
  ]),
  frage('t9-08', 'Welche Dezimalzahl ist die Binärzahl 1010011?', [
    ok('83', 'Richtig — 64 + 16 + 2 + 1 = 83.'),
    no('79', '79 wäre 1001111. Hier: 64 + 16 + 2 + 1 = 83.'),
    no('85', '85 wäre 1010101. Hier: 64 + 16 + 2 + 1 = 83.'),
    no('1010011', 'Das ist die Binärzahl selbst. Umgerechnet: 64 + 16 + 2 + 1 = 83.'),
  ]),

  // Teil C — Grenzen und andere Systeme
  frage('t9-09', 'Welche Zahl ist die größte, die du mit sieben Bit schreiben kannst?', [
    ok('127', 'Genau — alle sieben Stellen auf 1: 64 + 32 + 16 + 8 + 4 + 2 + 1 = 127.'),
    no('128', 'Dafür bräuchtest du eine achte Stelle. Mit sieben Bit sind es höchstens 127.'),
    no('100', 'Alle sieben Stellen auf 1: 64 + 32 + 16 + 8 + 4 + 2 + 1 = 127.'),
    no('64', 'Das ist nur der Wert der höchsten Stelle. Alle sieben auf 1 ergeben 127.'),
  ]),
  frage('t9-10', 'Welches weitere Zahlensystem spielt in der Informatik eine Rolle?', [
    ok('Das Hexadezimalsystem', 'Richtig — mit 16 Ziffern, 0 bis 9 und A bis F, zum Beispiel in MAC-Adressen.'),
    no('Der Morsecode', 'Der ist kein Zahlensystem, sondern ein Code aus Strichen und Punkten. Gemeint ist das Hexadezimalsystem.'),
    no('Die Pixel', 'Pixel sind Bildpunkte, kein Zahlensystem. Gemeint ist das Hexadezimalsystem.'),
    no('Die Uhrzeit', 'Sie hat 60 Minuten, ist aber kein Zahlensystem der Informatik. Gemeint ist das Hexadezimalsystem.'),
  ]),
]

export const t9TestM4: TestLesson = {
  kind: 'test',
  id: 't9',
  module: 'T9',
  title: 'Test M4',
  quali:
    'Binärzahlen umrechnen, hin und zurück, und die Stellenwerte kennen — ' +
    'genau so fragt die Quali nach dem Binärsystem.',
  intro: {
    heading: 'Binärzahlen',
    body: [
      '10 Fragen zu M4, etwa 10 Minuten — dazu Wiederholungsfragen aus früheren Tests. Es gibt keine Hinweise.',
      'Rechne auf einem Zettel mit – schreib dir die Stellenwerte 64 32 16 8 4 2 1 oben hin.',
      'Bis zur Abgabe kannst du zwischen den Fragen blättern und Antworten ändern — danach stehen sie fest.',
      'Ob eine Antwort richtig war, siehst du erst am Ende — dann aber für jede Frage, mit Erklärung.',
    ],
  },
  tasks: TASKS,
}
