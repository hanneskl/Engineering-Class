import type { Lesson, TestLesson } from '../model/types'
import { m1Geraete } from './m1-geraete'
import { m2Netzwerk } from './m2-netzwerk'
import { m3Adressen } from './m3-adressen'
import { m4Binaer } from './m4-binaer'
import { m5Befehle } from './m5-befehle'
import { m6Internetseite } from './m6-internetseite'
import { m7Spuren } from './m7-spuren'
import { m8Abkuerzungen } from './m8-abkuerzungen'
import { m9Flussdiagramm } from './m9-flussdiagramm'
import { m10Tabellen } from './m10-tabellen'
import { t1TestM1 } from './t1-test-m1'
import { t2TestM2 } from './t2-test-m2'
import { t3TestM3 } from './t3-test-m3'
import { t4TestM5 } from './t4-test-m5'
import { t7TestM6 } from './t7-test-m6'
import { t8TestM7 } from './t8-test-m7'
import { t9TestM4 } from './t9-test-m4'
import { t10TestM8 } from './t10-test-m8'
import { t5MiniQuali } from './t5-mini-quali'
import { t6MiniQuali } from './t6-mini-quali'

/**
 * Lessons are content, deliberately kept clear of the engine (ARCHITECTURE.md
 * §8) so tasks can be added or reworded without touching simulation code.
 *
 * M3's addressing *work* (giving every device an address) lives inside M2's
 * last two tasks and M5's console; M3 itself is the knowledge around it, as
 * the Quali asks it. M1 T1.6 (the router's own web interface) is still open.
 *
 * M10 is the Datenverarbeitung third of the Quali rather than a networking
 * module, which is why it sits last despite being worth the most points.
 *
 * The tests come first, newest on top: each is done at the start of the
 * lesson that follows its module (Test M2 at the start of M3, Test M3 at the
 * start of M5, Test M5 at the start of M6, Test M6 at the start of M7, Test M7 at the start of M4, Test M4 at the start of M8, Test M8 at the start of M9), so the current one should be the first thing on the screen
 * that day.
 */
export const LESSONS: Lesson[] = [
  // Test M8 at the start of M9 — this week's test, so it goes on top.
  t10TestM8,
  t9TestM4,
  t8TestM7,
  t7TestM6,
  t4TestM5,
  // Mini-Quali nach den Herbstferien: Teil A (Fragen) und Teil B (Tabelle).
  t5MiniQuali,
  t6MiniQuali,
  t3TestM3,
  t2TestM2,
  t1TestM1,
  m1Geraete,
  m2Netzwerk,
  m3Adressen,
  m5Befehle,
  m6Internetseite,
  m7Spuren,
  m4Binaer,
  m8Abkuerzungen,
  m9Flussdiagramm,
  m10Tabellen,
]

/** Every test, the question bank repetitions are drawn from. */
export const TEST_LESSONS = LESSONS.filter((l): l is TestLesson => l.kind === 'test')

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}

/**
 * Every task id in a lesson. Most lessons carry a fixed `tasks` array; the
 * two quiz modules (M4, M8) generate theirs from the student's seed instead,
 * so a caller needs the seed to enumerate them at all.
 */
export function taskIdsFor(lesson: Lesson, seed: number): string[] {
  return lesson.kind === 'quiz'
    ? lesson.buildTasks(seed).map((t) => t.id)
    : lesson.tasks.map((t) => t.id)
}

/**
 * task.id → the module badge of the lesson it belongs to (e.g. 'M2', 'M7').
 * `Progress.tasks` is a single flat map across every module, with no lesson
 * of its own attached — this is how anything that needs to group by module
 * (Home's stats, the progress-sync module) recovers it.
 */
export function moduleByTaskId(seed: number): Map<string, string> {
  const map = new Map<string, string>()
  for (const lesson of LESSONS) {
    for (const id of taskIdsFor(lesson, seed)) map.set(id, lesson.module)
  }
  return map
}
