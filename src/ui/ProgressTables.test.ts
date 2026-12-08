import { describe, expect, it } from 'vitest'
import { tally, type ProgressRow } from './ProgressTables'
import { lessonById } from '../lessons'
import { emptyProgress, savePlan, withTask } from '../progress/store'

const m2 = lessonById('m2')!
const t7 = lessonById('t7')!

describe('progress counts on the teacher dashboard', () => {
  it('counts a lesson task worked on but not solved as worked, not as right', () => {
    let snapshot = emptyProgress('Mia')
    // Solved: m2-lan. Started but not solved: a drawing in m2-internet.
    snapshot = withTask(snapshot, 'm2-lan', { solved: true })
    snapshot = savePlan(snapshot, 'm2-internet', { devices: [{ id: 'r', type: 'router', name: 'Router', x: 0, y: 0 }], links: [] })
    const rows: ProgressRow[] = [{ student_id: 's', lesson_id: 'M2', solved: true }]
    expect(tally(rows, { id: 's', display_name: 'Mia', progress_snapshot: snapshot }, m2)).toEqual({ worked: 2, correct: 1 })
  })

  it('falls back to the rows for a student without a snapshot', () => {
    const rows: ProgressRow[] = [{ student_id: 's', lesson_id: 'M2', solved: true }]
    expect(tally(rows, { id: 's', display_name: 'Ben' }, m2)).toEqual({ worked: 1, correct: 1 })
  })

  it('counts a test from its rows: every answer, right or wrong', () => {
    const rows: ProgressRow[] = [
      { student_id: 's', lesson_id: 'T7', solved: true },
      { student_id: 's', lesson_id: 'T7', solved: false },
    ]
    expect(tally(rows, { id: 's', display_name: 'Ben', progress_snapshot: emptyProgress('Ben') }, t7)).toEqual({ worked: 2, correct: 1 })
  })
})
