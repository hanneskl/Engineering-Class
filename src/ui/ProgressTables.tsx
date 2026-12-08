import type { ReactNode } from 'react'
import { LESSONS, taskIdsFor } from '../lessons'
import type { Lesson } from '../model/types'

/**
 * The dashboard's two progress tables: the lessons, as solved out of total,
 * and the tests, as how many of a test's questions were answered and how many
 * of those right.
 *
 * They used to be one table with a column for every module — twenty-one
 * columns in a 960-pixel page, so it ran off to the right and its scrollbar
 * sat at the very bottom of the dashboard. A lesson and a test also ask
 * different things: for a lesson, how far; for a test, how well.
 */

export type ProgressStudent = { id: string; display_name: string | null }
export type ProgressRow = { student_id: string; lesson_id: string; solved: boolean }

/**
 * A task count per module, independent of any student's seed — the two quiz
 * modules draw a fixed count of numbers, just different ones per seed. For a
 * test it is the test's own questions; the repeated ones a student also gets
 * are not synced to the server and are not counted here.
 */
const TOTAL_BY_MODULE = new Map(LESSONS.map((l) => [l.module, taskIdsFor(l, 1).length]))

const isTestModule = (l: Lesson) => l.module.startsWith('T')
const byNumber = (a: Lesson, b: Lesson) => Number(a.module.slice(1)) - Number(b.module.slice(1))

/** Sorted by module number: a lookup table, not the curriculum order of Home. */
const LESSON_COLUMNS = LESSONS.filter((l) => !isTestModule(l)).sort(byNumber)
/** T1, T2, … — the order the class took them in. */
const TEST_COLUMNS = LESSONS.filter(isTestModule).sort(byNumber)

function tally(rows: Iterable<ProgressRow>, studentId: string, module: string) {
  let answered = 0
  let correct = 0
  for (const row of rows) {
    if (row.student_id !== studentId || row.lesson_id !== module) continue
    answered++
    if (row.solved) correct++
  }
  return { answered, correct }
}

export function LessonProgress({
  students,
  rows,
  codeCell,
}: {
  students: ProgressStudent[]
  rows: Iterable<ProgressRow>
  /** The login code and its reset, which belong to the roster rather than to progress. */
  codeCell: (student: ProgressStudent) => ReactNode
}) {
  const all = [...rows]
  return (
    <div className="matrix-scroll">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            {LESSON_COLUMNS.map((l) => (
              <th key={l.module} title={l.title}>
                {l.module}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.display_name ?? '(ohne Namen)'}</td>
              <td>{codeCell(s)}</td>
              {LESSON_COLUMNS.map((l) => {
                const total = TOTAL_BY_MODULE.get(l.module) ?? 0
                const solved = tally(all, s.id, l.module).correct
                const done = total > 0 && solved === total
                return (
                  <td
                    key={l.module}
                    className={done ? 'done' : undefined}
                    title={done ? `${solved}/${total} — alle Aufgaben gelöst` : undefined}
                  >
                    {done ? <span aria-label={`${solved} von ${total}, fertig`}>✓</span> : `${solved}/${total}`}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TestProgress({
  students,
  rows,
}: {
  students: ProgressStudent[]
  rows: Iterable<ProgressRow>
}) {
  const all = [...rows]
  return (
    <div className="matrix-scroll">
      <table className="test-progress">
        <thead>
          <tr>
            <th>Name</th>
            {TEST_COLUMNS.map((l) => {
              const total = TOTAL_BY_MODULE.get(l.module) ?? 0
              return (
                <th key={l.module}>
                  {l.title}
                  <span className="tp-total">
                    {total} {l.kind === 'test' ? 'Fragen' : total === 1 ? 'Aufgabe' : 'Aufgaben'}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.display_name ?? '(ohne Namen)'}</td>
              {TEST_COLUMNS.map((l) => {
                const { answered, correct } = tally(all, s.id, l.module)
                return (
                  <td key={l.module}>
                    {answered === 0 ? (
                      <span className="muted">–</span>
                    ) : (
                      <>
                        <span className="tp-correct">{correct} richtig</span>
                        <span className="tp-answered">{answered} beantwortet</span>
                      </>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
