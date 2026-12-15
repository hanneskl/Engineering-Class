import { describe, expect, it } from 'vitest'
import { autoSides, middleOf, type Point, routeArrow, sideAt, SIDES, type Box } from './flowRoute'

const box = (x: number, y: number): Box => ({ x, y, halfW: 80, halfH: 30 })

const isStraight = (points: Point[]) =>
  points.slice(1).every((q, i) => q.x === points[i]!.x || q.y === points[i]!.y)

function runsThrough(points: Point[], b: Box) {
  return points.slice(1).some((q, i) => {
    const p = points[i]!
    return (
      Math.min(p.x, q.x) < b.x + b.halfW &&
      Math.max(p.x, q.x) > b.x - b.halfW &&
      Math.min(p.y, q.y) < b.y + b.halfH &&
      Math.max(p.y, q.y) > b.y - b.halfH
    )
  })
}

describe('arrows in a flowchart', () => {
  it('never run diagonally or through their own symbols, whichever sides they join', () => {
    const a = box(400, 300)
    for (const b of [box(400, 400), box(400, 180), box(640, 320), box(160, 460), box(520, 420)]) {
      for (const from of SIDES) {
        for (const to of SIDES) {
          const points = routeArrow(a, from, b, to, [])
          expect(isStraight(points)).toBe(true)
          expect(runsThrough(points, a)).toBe(false)
          expect(runsThrough(points, b)).toBe(false)
        }
      }
    }
  })

  it('start and end at the chosen side', () => {
    const points = routeArrow(box(400, 100), 'right', box(400, 300), 'left', [])
    expect(points[0]).toEqual({ x: 480, y: 100 })
    expect(points.at(-1)).toEqual({ x: 320, y: 300 })
  })

  it('are one straight line between facing sides', () => {
    expect(routeArrow(box(400, 100), 'bottom', box(400, 200), 'top', [])).toHaveLength(2)
  })

  it('go around a symbol in the way', () => {
    const between = box(400, 200)
    const points = routeArrow(box(400, 100), 'bottom', box(400, 300), 'top', [between])
    expect(isStraight(points)).toBe(true)
    expect(runsThrough(points, between)).toBe(false)
  })

  it('pick sides themselves: straight down, and round the right on the way back up', () => {
    const [top, middle, bottom] = [box(400, 100), box(400, 200), box(400, 300)]
    expect(autoSides(top, middle, [bottom])).toEqual({ from: 'bottom', to: 'top' })
    expect(autoSides(bottom, middle, [top])).toEqual({ from: 'right', to: 'right' })
    expect(autoSides(top, bottom, [middle])).toEqual({ from: 'right', to: 'right' })
    expect(autoSides(top, box(700, 120), [])).toEqual({ from: 'right', to: 'left' })
  })

  it('dock on the side they are dropped at, or the simplest one in the middle', () => {
    const [a, b] = [box(400, 100), box(400, 300)]
    expect(sideAt({ x: 325, y: 302 }, a, 'bottom', b, [])).toBe('left')
    expect(sideAt({ x: 400, y: 328 }, a, 'bottom', b, [])).toBe('bottom')
    expect(sideAt({ x: 402, y: 303 }, a, 'bottom', b, [])).toBe('top')
  })

  it('carry their label on the longest piece', () => {
    expect(middleOf([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 100 }])).toEqual({
      x: 20,
      y: 50,
      vertical: true,
    })
  })
})
