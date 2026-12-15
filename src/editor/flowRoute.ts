/**
 * The path of an arrow in a flowchart: only horizontal and vertical pieces,
 * leaving and entering a symbol at the middle of a side. Pure geometry — the
 * canvas draws the result.
 */
import type { Side } from '../model/flow'

export type Point = { x: number; y: number }
/** A symbol as its bounding box: centre and half extents. */
export type Box = Point & { halfW: number; halfH: number }

/** In the order the ports are drawn. */
export const SIDES: readonly Side[] = ['top', 'right', 'bottom', 'left']

const OUT: Record<Side, Point> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
}

/** How far an arrow keeps from a symbol it runs around. */
export const LANE = 20

const BEND_COST = 40
const REVERSE_COST = 1000
const CROSSING_COST = 2000
const OFF_BOARD_COST = 1000

export const portOf = (b: Box, side: Side): Point => ({
  x: b.x + OUT[side].x * b.halfW,
  y: b.y + OUT[side].y * b.halfH,
})

function crosses(p: Point, q: Point, b: Box, margin: number): boolean {
  return (
    Math.min(p.x, q.x) < b.x + b.halfW + margin &&
    Math.max(p.x, q.x) > b.x - b.halfW - margin &&
    Math.min(p.y, q.y) < b.y + b.halfH + margin &&
    Math.max(p.y, q.y) > b.y - b.halfH - margin
  )
}

/** Drops repeated points and points in the middle of a straight piece. */
function tidy(points: Point[]): Point[] {
  const out: Point[] = []
  for (const p of points) {
    const last = out[out.length - 1]
    if (last && last.x === p.x && last.y === p.y) continue
    const before = out[out.length - 2]
    if (
      last &&
      before &&
      ((before.x === last.x && last.x === p.x) || (before.y === last.y && last.y === p.y))
    ) {
      out.pop()
    }
    out.push(p)
  }
  return out
}

/** Short, with few bends, and never through a symbol if there is a way around. */
function costOf(points: Point[], from: Box, to: Box, others: readonly Box[]): number {
  let cost = 0
  let previous: Point | null = null
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1]!
    const q = points[i]!
    const length = Math.abs(q.x - p.x) + Math.abs(q.y - p.y)
    if (length === 0) continue
    const direction = { x: Math.sign(q.x - p.x), y: Math.sign(q.y - p.y) }
    cost += length
    if (previous) {
      const turn = previous.x * direction.x + previous.y * direction.y
      if (turn === 0) cost += BEND_COST
      if (turn < 0) cost += REVERSE_COST
    }
    previous = direction
    if (Math.min(q.x, q.y) < 4) cost += OFF_BOARD_COST
    // Both ends touch their own symbol, so there only the inside counts.
    if (crosses(p, q, from, -1)) cost += CROSSING_COST
    if (crosses(p, q, to, -1)) cost += CROSSING_COST
    for (const b of others) if (crosses(p, q, b, 4)) cost += CROSSING_COST
  }
  return cost
}

function bestRoute(from: Box, fromSide: Side, to: Box, toSide: Side, others: readonly Box[]) {
  const p1 = portOf(from, fromSide)
  const p2 = portOf(to, toSide)
  const d1 = OUT[fromSide]
  const d2 = OUT[toSide]

  // Two sides that face each other share the gap between them.
  const gap = (p2.x - p1.x) * d1.x + (p2.y - p1.y) * d1.y
  const facing = d1.x === -d2.x && d1.y === -d2.y && gap > 0
  const stub = facing ? Math.min(LANE, gap / 2) : LANE
  const q1 = { x: p1.x + d1.x * stub, y: p1.y + d1.y * stub }
  const q2 = { x: p2.x + d2.x * stub, y: p2.y + d2.y * stub }

  const around = (boxes: readonly Box[], axis: 'x' | 'y') =>
    boxes.flatMap((b) => {
      const half = (axis === 'x' ? b.halfW : b.halfH) + LANE
      return [b[axis] + half, b[axis] - half]
    })
  const xs = [(q1.x + q2.x) / 2, q1.x, q2.x, ...around([from, to], 'x')]
  const ys = [(q1.y + q2.y) / 2, q1.y, q2.y, ...around([from, to], 'y')]

  const candidates: Point[][] = []
  for (const x of [...xs, ...around(others, 'x')]) {
    candidates.push([{ x, y: q1.y }, { x, y: q2.y }])
  }
  for (const y of [...ys, ...around(others, 'y')]) {
    candidates.push([{ x: q1.x, y }, { x: q2.x, y }])
  }
  for (const x of xs) {
    for (const y of ys) {
      candidates.push([{ x, y: q1.y }, { x, y }, { x: q2.x, y }])
      candidates.push([{ x: q1.x, y }, { x, y }, { x, y: q2.y }])
    }
  }

  let best = { points: [p1, p2], cost: Infinity }
  for (const middle of candidates) {
    const points = [p1, q1, ...middle, q2, p2]
    const cost = costOf(points, from, to, others)
    if (cost < best.cost) best = { points, cost }
  }
  return { points: tidy(best.points), cost: best.cost }
}

/** The arrow's corner points, first to last. `others` are the symbols to run around. */
export function routeArrow(
  from: Box,
  fromSide: Side,
  to: Box,
  toSide: Side,
  others: readonly Box[],
): Point[] {
  return bestRoute(from, fromSide, to, toSide, others).points
}

/**
 * The sides of an arrow nobody has chosen any for — drawn with two clicks, or
 * before arrows had sides. Downwards or sideways it takes the direct way; back
 * up, or past another symbol, it goes round on the right.
 */
export function autoSides(from: Box, to: Box, others: readonly Box[]): { from: Side; to: Side } {
  const gapX = Math.abs(to.x - from.x) - from.halfW - to.halfW
  const gapY = Math.abs(to.y - from.y) - from.halfH - to.halfH
  if (gapX > gapY) {
    return to.x > from.x ? { from: 'right', to: 'left' } : { from: 'left', to: 'right' }
  }
  const blocked = others.some((b) => crosses(from, { x: from.x, y: to.y }, b, 0))
  if (to.y < from.y || blocked) return { from: 'right', to: 'right' }
  return { from: 'bottom', to: 'top' }
}

/**
 * The side of `to` an arrow pulled to `point` is let go on. Near an edge it is
 * that edge; in the middle of the symbol nobody has aimed, so it is whichever
 * gives the simplest arrow.
 */
export function sideAt(
  point: Point,
  from: Box,
  fromSide: Side,
  to: Box,
  others: readonly Box[],
): Side {
  const u = to.halfW ? (point.x - to.x) / to.halfW : 0
  const v = to.halfH ? (point.y - to.y) / to.halfH : 0
  if (Math.max(Math.abs(u), Math.abs(v)) >= 0.5) {
    if (Math.abs(u) > Math.abs(v)) return u > 0 ? 'right' : 'left'
    return v > 0 ? 'bottom' : 'top'
  }
  let best: Side = 'top'
  let least = Infinity
  for (const side of SIDES) {
    const { cost } = bestRoute(from, fromSide, to, side, others)
    if (cost < least) [best, least] = [side, cost]
  }
  return best
}

/** The middle of the longest piece: where the label goes, and the delete button. */
export function middleOf(points: readonly Point[]): Point & { vertical: boolean } {
  let best = { x: 0, y: 0, vertical: true }
  let longest = -1
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1]!
    const q = points[i]!
    const length = Math.abs(q.x - p.x) + Math.abs(q.y - p.y)
    if (length <= longest) continue
    longest = length
    best = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, vertical: p.x === q.x }
  }
  return best
}
