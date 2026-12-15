import { useState } from 'react'
import { FLOW_KINDS, type Flow, type FlowNode, nodeById } from '../model/flow'
import {
  BoardFrame,
  LineDelete,
  Ports,
  useBoard,
  useLineHover,
  type BoardControls,
  type Positions,
} from './board'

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

/** Arrows are pulled from the middle of a side, or from a tip of the diamond. */
function portsOf(n: FlowNode): ReadonlyArray<readonly [number, number]> {
  const { halfW, halfH } = sizeOf(n)
  return [[0, -halfH], [halfW, 0], [0, halfH], [-halfW, 0]]
}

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

/** Where an arrow should touch a symbol, given the direction it comes from. */
function anchor(n: FlowNode, towardX: number, towardY: number) {
  const dx = towardX - n.x
  const dy = towardY - n.y
  if (n.kind === 'decision') {
    // Diamond: step out along whichever axis dominates.
    return Math.abs(dx) * DH > Math.abs(dy) * DW
      ? { x: n.x + Math.sign(dx) * (DW / 2), y: n.y }
      : { x: n.x, y: n.y + Math.sign(dy) * (DH / 2) }
  }
  if (n.kind === 'start' || n.kind === 'end') {
    const length = Math.hypot(dx, dy) || 1
    return { x: n.x + (dx / length) * R, y: n.y + (dy / length) * R }
  }
  const halfW = W / 2
  const halfH = H / 2
  if (Math.abs(dy) * halfW > Math.abs(dx) * halfH) {
    return { x: n.x + (dy === 0 ? 0 : (dx / Math.abs(dy)) * halfH), y: n.y + Math.sign(dy) * halfH }
  }
  return { x: n.x + Math.sign(dx) * halfW, y: n.y + (dx === 0 ? 0 : (dy / Math.abs(dx)) * halfW) }
}

/**
 * Beside the middle of an arrow rather than on it: a click on an arrow selects
 * it, to label it Ja or Nein, and must not land on the delete button.
 */
function besideMiddle(p1: { x: number; y: number }, p2: { x: number; y: number }) {
  const length = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1
  let nx = (p2.y - p1.y) / length
  let ny = (p1.x - p2.x) / length
  // To the right of a steep arrow, below a flat one — the label sits above.
  if (Math.abs(nx) > 0.3 ? nx < 0 : ny < 0) [nx, ny] = [-nx, -ny]
  return { x: (p1.x + p2.x) / 2 + nx * 26, y: (p1.y + p2.y) / 2 + ny * 26 }
}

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
  onConnect: (fromId: string, toId: string) => void
}) {
  const board = useBoard({
    items: flow.nodes,
    sizeOf,
    boxSelect: tool === 'select',
    onMove,
    onItemClick: onNodeClick,
    onBackgroundClick,
    onConnect,
    controls,
  })
  const hover = useLineHover(board.busy)
  const [editingId, setEditingId] = useState<string | null>(null)
  const hoveredEdge = flow.edges.find((e) => e.id === hover.lineId)

  function endsOf(a: FlowNode, b: FlowNode) {
    return { p1: anchor(a, b.x, b.y), p2: anchor(b, a.x, a.y) }
  }

  return (
    <BoardFrame frame={board.frame} className={`flow-canvas tool-${tool}`} label="Flussdiagramm">
      <defs>
        <marker id="arrowhead" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
          <polygon points="0 0, 9 3.5, 0 7" fill="var(--muted)" />
        </marker>
      </defs>

      {flow.edges.map((e) => {
        const a = nodeById(flow, e.from)
        const b = nodeById(flow, e.to)
        if (!a || !b) return null
        const { p1, p2 } = endsOf(a, b)
        const ends = { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }
        return (
          <g
            key={e.id}
            className={e.id === selectedEdgeId ? 'edge sel' : 'edge'}
            {...hover.hoverProps(e.id)}
          >
            <line
              className="edge-hit"
              {...ends}
              onPointerDown={(ev) => {
                // A tap on a tablet has no hover — it shows the button instead.
                ev.stopPropagation()
                hover.show(e.id)
              }}
              onClick={() => onSelectEdge(e.id)}
            />
            <line className="edge-line" {...ends} markerEnd="url(#arrowhead)" />
            {e.label && (
              <text
                className="edge-label"
                x={(p1.x + p2.x) / 2}
                y={(p1.y + p2.y) / 2 - 6}
                textAnchor="middle"
              >
                {e.label}
              </text>
            )}
          </g>
        )
      })}

      {board.wiring && board.wiringEnd && (() => {
        const from = nodeById(flow, board.wiring.fromId)
        if (!from) return null
        const over = board.wiring.overId ? nodeById(flow, board.wiring.overId) : undefined
        const p1 = anchor(from, board.wiringEnd.x, board.wiringEnd.y)
        const p2 = over ? anchor(over, from.x, from.y) : board.wiringEnd
        return (
          <line
            className="edge-line wire-draft"
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            markerEnd="url(#arrowhead)"
          />
        )
      })()}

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
              <Ports at={portsOf(n)} onStart={(e) => board.startWiring(e, n.id)} />
            )}
          </g>
        )
      })}

      {hoveredEdge && (() => {
        const a = nodeById(flow, hoveredEdge.from)
        const b = nodeById(flow, hoveredEdge.to)
        if (!a || !b) return null
        const { p1, p2 } = endsOf(a, b)
        return (
          <LineDelete
            {...besideMiddle(p1, p2)}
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
