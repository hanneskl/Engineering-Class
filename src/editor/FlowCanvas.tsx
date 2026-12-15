import { useMemo, useState } from 'react'
import {
  FLOW_KINDS,
  type Flow,
  type FlowEdge,
  type FlowNode,
  nodeById,
  type Side,
} from '../model/flow'
import {
  BoardFrame,
  LineDelete,
  Ports,
  useBoard,
  useLineHover,
  type BoardControls,
  type Positions,
} from './board'
import {
  autoSides,
  type Box,
  LANE,
  middleOf,
  type Point,
  portOf,
  routeArrow,
  sideAt,
  SIDES,
} from './flowRoute'

const W = 158
const H = 58
/** Decisions are wide and flat: their text is a question, not one verb. */
const DW = 176
const DH = 96
/** Start and end are true circles; their text is always just "Start" or "Ende". */
const R = 32
const LINE = 14

function sizeOf(n: FlowNode) {
  if (n.kind === 'decision') return { halfW: DW / 2, halfH: DH / 2 }
  if (n.kind === 'process') return { halfW: W / 2, halfH: H / 2 }
  return { halfW: R, halfH: R }
}

const boxOf = (n: FlowNode): Box => ({ x: n.x, y: n.y, ...sizeOf(n) })

/** Arrows are pulled from the middle of a side, or from a tip of the diamond. */
function portsOf(n: FlowNode): ReadonlyArray<readonly [number, number]> {
  const box = { x: 0, y: 0, ...sizeOf(n) }
  return SIDES.map((side) => {
    const p = portOf(box, side)
    return [p.x, p.y] as const
  })
}

/** Every symbol but these two: what an arrow between them has to run around. */
const othersThan = (flow: Flow, ...ids: string[]) =>
  flow.nodes.filter((n) => !ids.includes(n.id)).map(boxOf)

function routeOf(flow: Flow, e: FlowEdge): Point[] | null {
  const a = nodeById(flow, e.from)
  const b = nodeById(flow, e.to)
  if (!a || !b) return null
  const others = othersThan(flow, a.id, b.id)
  const auto = autoSides(boxOf(a), boxOf(b), others)
  return routeArrow(boxOf(a), e.fromSide ?? auto.from, boxOf(b), e.toSide ?? auto.to, others)
}

const pointsAttr = (points: readonly Point[]) => points.map((p) => `${p.x},${p.y}`).join(' ')

/** Greedy wrap so a label sits inside its shape instead of spilling over it. */
function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const lines: string[] = []
  let current = ''
  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
      if (lines.length === maxLines) break
    }
  }
  if (lines.length < maxLines && current) lines.push(current)
  if (lines.length === maxLines && current && lines[maxLines - 1] !== current) {
    lines[maxLines - 1] = `${lines[maxLines - 1]!.slice(0, maxChars - 1)}…`
  }
  return lines.length ? lines : ['']
}

export type FlowTool = 'select' | 'connect'

/**
 * A symbol's text, edited in place. It writes through on every key, like the
 * field in the inspector, so both always show the same; Esc puts the old text
 * back. Nothing may reach the symbol underneath, which would start a drag.
 */
function InlineText({
  node,
  onText,
  onDone,
}: {
  node: FlowNode
  onText: (text: string) => void
  onDone: () => void
}) {
  const [before] = useState(node.text)
  const width = node.kind === 'decision' ? 120 : W - 12
  const height = 42
  return (
    <foreignObject x={-width / 2} y={-height / 2} width={width} height={height}>
      <textarea
        className="fnode-input"
        aria-label="Beschriftung"
        autoFocus
        value={node.text}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => onText(e.target.value)}
        onBlur={onDone}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key !== 'Enter' && e.key !== 'Escape') return
          e.preventDefault()
          if (e.key === 'Escape') onText(before)
          onDone()
        }}
      />
    </foreignObject>
  )
}

/**
 * The flowchart. Draws the four symbols and their arrows; selecting, moving,
 * deleting, scrolling and zooming are the shared board's (`board.tsx`), so it
 * handles exactly like the network plan in M2.
 */
export function FlowCanvas({
  flow,
  tool,
  connectFromId,
  selectedEdgeId,
  faultyIds,
  controls,
  onSelectEdge,
  onRemoveEdge,
  onMove,
  onText,
  onNodeClick,
  onBackgroundClick,
  onConnect,
}: {
  flow: Flow
  tool: FlowTool
  connectFromId: string | null
  selectedEdgeId: string | null
  faultyIds: Set<string>
  controls: BoardControls
  onSelectEdge: (id: string) => void
  onRemoveEdge: (id: string) => void
  onMove: (positions: Positions) => void
  onText: (id: string, text: string) => void
  onNodeClick: (id: string) => void
  onBackgroundClick: () => void
  onConnect: (fromId: string, toId: string, fromSide: Side, toSide: Side) => void
}) {
  const board = useBoard({
    items: flow.nodes,
    sizeOf,
    // Room for an arrow that runs around the outermost symbol.
    labelSpace: LANE + 10,
    sideSpace: LANE + 10,
    boxSelect: tool === 'select',
    onMove,
    onItemClick: onNodeClick,
    onBackgroundClick,
    onConnect: (fromId, toId, port, at) => {
      const fromSide = SIDES[port]!
      const toSide = dropSide(fromId, fromSide, toId, at)
      if (toSide) onConnect(fromId, toId, fromSide, toSide)
    },
    controls,
  })
  const hover = useLineHover(board.busy)
  const [editingId, setEditingId] = useState<string | null>(null)
  const hoveredEdge = flow.edges.find((e) => e.id === hover.lineId)

  const routes = useMemo(() => {
    const byEdge = new Map<string, Point[]>()
    for (const e of flow.edges) {
      const points = routeOf(flow, e)
      if (points) byEdge.set(e.id, points)
    }
    return byEdge
  }, [flow])

  function dropSide(fromId: string, fromSide: Side, toId: string, at: Point): Side | null {
    const a = nodeById(flow, fromId)
    const b = nodeById(flow, toId)
    if (!a || !b) return null
    return sideAt(at, boxOf(a), fromSide, boxOf(b), othersThan(flow, fromId, toId))
  }

  /** The arrow being pulled, and the side it would dock on if let go now. */
  const draft = (() => {
    const { wiring } = board
    const from = wiring && nodeById(flow, wiring.fromId)
    if (!wiring || !from) return null
    const fromSide = SIDES[wiring.port]!
    const over = wiring.overId ? nodeById(flow, wiring.overId) : undefined
    const target = over ? boxOf(over) : { x: wiring.x, y: wiring.y, halfW: 0, halfH: 0 }
    const others = othersThan(flow, from.id, over?.id ?? '')
    const toSide = sideAt(wiring, boxOf(from), fromSide, target, others)
    return { points: routeArrow(boxOf(from), fromSide, target, toSide, others), toSide }
  })()

  return (
    <BoardFrame frame={board.frame} className={`flow-canvas tool-${tool}`} label="Flussdiagramm">
      <defs>
        <marker id="arrowhead" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <polygon points="0 0, 9 3.5, 0 7" fill="var(--muted)" />
        </marker>
      </defs>

      {flow.edges.map((e) => {
        const route = routes.get(e.id)
        if (!route) return null
        const points = pointsAttr(route)
        const middle = middleOf(route)
        return (
          <g
            key={e.id}
            className={e.id === selectedEdgeId ? 'edge sel' : 'edge'}
            {...hover.hoverProps(e.id)}
          >
            <polyline
              className="edge-hit"
              points={points}
              onPointerDown={(ev) => {
                // A tap on a tablet has no hover — it shows the button instead.
                ev.stopPropagation()
                hover.show(e.id)
              }}
              onClick={() => onSelectEdge(e.id)}
            />
            <polyline className="edge-line" points={points} markerEnd="url(#arrowhead)" />
            {e.label && (
              <text
                className="edge-label"
                x={middle.x + (middle.vertical ? 12 : 0)}
                y={middle.y + (middle.vertical ? 0 : -6)}
                textAnchor={middle.vertical ? 'start' : 'middle'}
              >
                {e.label}
              </text>
            )}
          </g>
        )
      })}

      {draft && (
        <polyline
          className="edge-line wire-draft"
          points={pointsAttr(draft.points)}
          markerEnd="url(#arrowhead)"
        />
      )}

      {flow.nodes.map((n) => {
        const state = [
          board.stateOf(n.id),
          n.id === connectFromId ? 'linking' : '',
          faultyIds.has(n.id) ? 'faulty' : '',
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <g
            key={n.id}
            className={`fnode fnode-${n.kind} ${state}`}
            aria-label={`${FLOW_KINDS[n.kind].label}: ${n.text}`}
            {...board.itemProps(n)}
            onDoubleClick={() => FLOW_KINDS[n.kind].editableText && setEditingId(n.id)}
          >
            {n.kind === 'decision' ? (
              <polygon
                className="fnode-shape"
                points={`0,${-DH / 2} ${DW / 2},0 0,${DH / 2} ${-DW / 2},0`}
              />
            ) : n.kind === 'process' ? (
              <rect className="fnode-shape" x={-W / 2} y={-H / 2} width={W} height={H} rx={8} />
            ) : (
              <circle className="fnode-shape" r={R} />
            )}
            {n.id === editingId ? (
              <InlineText
                node={n}
                onText={(text) => onText(n.id, text)}
                onDone={() => setEditingId(null)}
              />
            ) : (
              <text className="fnode-text" textAnchor="middle">
                {(() => {
                  const lines = wrapText(n.text, n.kind === 'decision' ? 16 : 20, 2)
                  const top = -((lines.length - 1) * LINE) / 2 + 4
                  return lines.map((line, i) => (
                    <tspan key={i} x="0" y={top + i * LINE}>
                      {line}
                    </tspan>
                  ))
                })()}
              </text>
            )}
            {/* Nothing leaves an end, so it offers nothing to pull. */}
            {n.id !== editingId && board.showsPorts(n.id) && FLOW_KINDS[n.kind].maxOut > 0 && (
              <Ports at={portsOf(n)} onStart={(e, port) => board.startWiring(e, n.id, port)} />
            )}
            {/* Where the pulled arrow can dock, the side it would take drawn bigger. */}
            {draft &&
              board.wiring?.overId === n.id &&
              portsOf(n).map(([x, y], i) => (
                <circle
                  key={i}
                  className="port"
                  cx={x}
                  cy={y}
                  r={SIDES[i] === draft.toSide ? 9 : 5}
                />
              ))}
          </g>
        )
      })}

      {hoveredEdge && (() => {
        const a = nodeById(flow, hoveredEdge.from)
        const b = nodeById(flow, hoveredEdge.to)
        const route = routes.get(hoveredEdge.id)
        if (!a || !b || !route) return null
        // Beside the arrow, not on it: a click there selects it, to label it Ja
        // or Nein. The label has the other side.
        const { x, y, vertical } = middleOf(route)
        return (
          <LineDelete
            x={vertical ? x - 26 : x}
            y={vertical ? y : y + 26}
            label={`Pfeil ${a.text} → ${b.text} löschen`}
            onEnter={() => hover.show(hoveredEdge.id)}
            onLeave={hover.hide}
            onDelete={() => onRemoveEdge(hoveredEdge.id)}
          />
        )
      })()}
    </BoardFrame>
  )
}
