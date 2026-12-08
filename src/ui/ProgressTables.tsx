import type { ReactNode } from 'react'
import { LESSONS, taskIdsFor } from '../lessons'
import type { Lesson } from '../model/types'
import { emptyProgress, hasProgress, type Progress } from '../progress/store'

/**
 * The dashboard's two progress tables, one for the lessons and one for the
 * tests, read the same way: the header says how many tasks or questions a
 * module has, each cell how many of them a student has worked on and how many
 * are right, and a tick once all of them are.
 *
 * They used to be one table with a column for every module — twenty-one
 * columns in a 960-pixel page, so it ran off to the right and its scrollbar
 * sat at the very bottom of the dashboard.
 */

export type ProgressStudent = {
  id: string
  display_name: string | null
  progress_snapshot?: Progress | null
}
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

/**
 * How many of a module's tasks a student has worked on, and how many are solved.
 *
 * Solved comes from the server's rows. Worked on mostly can't: a lesson only
 * writes a row on a solve or a hint, so a half-drawn network or a sheet with a
 * wrong formula never shows there, and counting rows read „bearbeitet" as a
 * second „richtig". The student's progress snapshot has it all — the same
 * test the home screen uses to offer a reset. A test writes a row for every
 * answer, so its rows already are the truth.
 */
export function tally(rows: readonly ProgressRow[], student: ProgressStudent, lesson: Lesson) {
  let fromRows = 0
  let correct = 0
  for (const row of rows) {
    if (row.student_id !== student.id || row.lesson_id !== lesson.module) continue
    fromRows++
    if (row.solved) correct++
  }
  const snapshot = student.progress_snapshot
  if (lesson.kind === 'test' || !snapshot) return { worked: fromRows, correct }
  // Older snapshots may lack newer fields; hasProgress reads them all.
  const progress: Progress = { ...emptyProgress(''), ...snapshot }
  const fromSnapshot = taskIdsFor(lesson, progress.seed).filter((id) => hasProgress(progress, [id])).length
  return { worked: Math.max(fromRows, fromSnapshot), correct }
}

/**
 * A test is finished when every question is answered — the server never
 * learns that it was handed in, and a wrong answer still finishes it. Any
 * other module, Mini-Quali Teil B included, when every task is solved.
 */
function isFinished(lesson: Lesson, counts: { worked: number; correct: number }, total: number) {
  return lesson.kind === 'test' ? counts.worked >= total : counts.correct >= total
}

function ProgressTable({
  columns,
  heading,
  unit,
  worked,
  students,
  rows,
  codeCell,
}: {
  columns: Lesson[]
  /** The column title above the count. */
  heading: (lesson: Lesson) => string
  /** „Aufgaben" or „Fragen", singular when there is one. */
  unit: (lesson: Lesson, total: number) => string
  /** „bearbeitet" for a lesson, „beantwortet" for a test. */
  worked: string
  students: ProgressStudent[]
  rows: Iterable<ProgressRow>
  codeCell?: (student: ProgressStudent) => ReactNode
}) {
  const all = [...rows]
  return (
    <div className="matrix-scroll">
      <table className="progress-table">
        <thead>
          <tr>
            <th>Name</th>
            {codeCell && <th>Code</th>}
            {columns.map((l) => {
              const total = TOTAL_BY_MODULE.get(l.module) ?? 0
              return (
                <th key={l.module} title={l.title}>
                  {heading(l)}
                  <span className="pt-total">
                    {total} {unit(l, total)}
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
              {codeCell && <td>{codeCell(s)}</td>}
              {columns.map((l) => {
                const total = TOTAL_BY_MODULE.get(l.module) ?? 0
                const counts = tally(all, s, l)
                const finished = total > 0 && isFinished(l, counts, total)
                return (
                  <td key={l.module} className={finished ? 'done' : undefined}>
                    {counts.worked === 0 ? (
                      <span className="muted">–</span>
                    ) : (
                      <>
                        <span className="pt-correct">
                          {finished && (
                            <span className="pt-check" aria-label="abgeschlossen">
                              ✓
                            </span>
                          )}
                          {counts.correct} richtig
                        </span>
                        <span className="pt-worked">
                          {counts.worked} {worked}
                        </span>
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
  return (
    <ProgressTable
      columns={LESSON_COLUMNS}
      heading={(l) => l.module}
      unit={(_, total) => (total === 1 ? 'Aufgabe' : 'Aufgaben')}
      worked="bearbeitet"
      students={students}
      rows={rows}
      codeCell={codeCell}
    />
  )
}

export function TestProgress({
  students,
  rows,
}: {
  students: ProgressStudent[]
  rows: Iterable<ProgressRow>
}) {
  return (
    <ProgressTable
      columns={TEST_COLUMNS}
      heading={(l) => l.title}
      unit={(l, total) =>
        l.kind === 'test' ? (total === 1 ? 'Frage' : 'Fragen') : total === 1 ? 'Aufgabe' : 'Aufgaben'
      }
      worked="beantwortet"
      students={students}
      rows={rows}
    />
  )
}
