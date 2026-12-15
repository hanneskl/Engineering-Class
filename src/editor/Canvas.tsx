import { DEVICES, type Medium, type Plan, deviceById } from '../model/plan'
import {
  BoardFrame,
  LineDelete,
  Ports,
  useBoard,
  useLineHover,
  type BoardControls,
  type Positions,
} from './board'
import { DeviceIcon } from './icons'

export const NODE = 64

export type Tool = 'select' | 'cable' | 'wifi'

/**
 * Where the green ports sit on a hovered device: the four corners and the
 * middle of each edge, so there is always one near wherever the pointer is.
 */
const HALF = NODE / 2
const PORTS: ReadonlyArray<readonly [number, number]> = [
  [-HALF, -HALF], [0, -HALF], [HALF, -HALF],
  [-HALF, 0], [HALF, 0],
  [-HALF, HALF], [0, HALF], [HALF, HALF],
]
const SIZE = { halfW: HALF, halfH: HALF }

/**
 * The network plan. SVG rather than canvas: twenty-odd nodes, and hit
 * testing, focus and text come for free.
 *
 * Two ways to link. Hovering a device shows green ports; dragging one onto
 * another device lays a cable (or WLAN, with that tool active) in one go.
 * The older two-click way stays for the link tools — it's more forgiving on
 * a school trackpad, and a tablet has no hover at all, which is also why a
 * *selected* device shows its ports too.
 *
 * Selecting, moving, deleting, scrolling and zooming are the shared board's
 * (`board.tsx`).
 */
export function Canvas({
  plan,
  tool,
  linkFromId,
  faultyIds,
  controls,
  onMove,
  onDeviceClick,
  onBackgroundClick,
  onLink,
  onRemoveLink,
}: {
  plan: Plan
  tool: Tool
  linkFromId: string | null
  faultyIds: Set<string>
  controls: BoardControls
  onMove: (positions: Positions) => void
  onDeviceClick: (id: string) => void
  onBackgroundClick: () => void
  onLink: (fromId: string, toId: string, medium: Medium) => void
  onRemoveLink: (linkId: string) => void
}) {
  const medium: Medium = tool === 'wifi' ? 'wifi' : 'cable'
  const board = useBoard({
    items: plan.devices,
    sizeOf: () => SIZE,
    labelSpace: 30,
    boxSelect: tool === 'select',
    onMove,
    onItemClick: onDeviceClick,
    onBackgroundClick,
    onConnect: (from, to) => onLink(from, to, medium),
    controls,
  })
  const hover = useLineHover(board.busy)
  const hoveredLink = plan.links.find((l) => l.id === hover.lineId)

  return (
    <BoardFrame frame={board.frame} className={`tool-${tool}`} label="Netzwerkplan">
      {plan.links.map((l) => {
        const a = deviceById(plan, l.from)
        const b = deviceById(plan, l.to)
        if (!a || !b) return null
        const ends = { x1: a.x, y1: a.y, x2: b.x, y2: b.y }
        return (
          <g key={l.id} {...hover.hoverProps(l.id)}>
            <line
              className={`wire wire-${l.medium}${hoveredLink?.id === l.id ? ' wire-hover' : ''}`}
              {...ends}
            />
            {/* A wide invisible twin, so the cable is easy to hit (#3). */}
            <line
              className="wire-hit"
              {...ends}
              onPointerDown={(e) => {
                // A tap on a tablet has no hover — it shows the button instead.
                e.stopPropagation()
                hover.show(l.id)
              }}
            />
          </g>
        )
      })}

      {board.wiring && board.wiringEnd && (() => {
        const from = deviceById(plan, board.wiring.fromId)
        if (!from) return null
        return (
          <line
            className={`wire wire-${medium} wire-draft`}
            x1={from.x}
            y1={from.y}
            x2={board.wiringEnd.x}
            y2={board.wiringEnd.y}
          />
        )
      })()}

      {plan.devices.map((d) => {
        const state = [
          board.stateOf(d.id),
          d.id === linkFromId ? 'linking' : '',
          faultyIds.has(d.id) ? 'faulty' : '',
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <g
            key={d.id}
            className={`node ${state}`}
            aria-label={`${DEVICES[d.type].label} ${d.name}`}
            {...board.itemProps(d)}
          >
            <rect className="node-box" x={-HALF} y={-HALF} width={NODE} height={NODE} rx="12" />
            <g className="node-icon" transform="translate(-17 -22) scale(1.45)">
              <DeviceIcon type={d.type} />
            </g>
            <text className="node-label" y={HALF + 15} textAnchor="middle">
              {d.name}
            </text>
            {d.ip && (
              <text className="node-ip" y={HALF + 29} textAnchor="middle">
                {d.ip}
              </text>
            )}
            {board.showsPorts(d.id) && (
              <Ports at={PORTS} onStart={(e, port) => board.startWiring(e, d.id, port)} />
            )}
          </g>
        )
      })}

      {hoveredLink && (() => {
        const a = deviceById(plan, hoveredLink.from)
        const b = deviceById(plan, hoveredLink.to)
        if (!a || !b) return null
        return (
          <LineDelete
            x={(a.x + b.x) / 2}
            y={(a.y + b.y) / 2}
            label={`Verbindung ${a.name} – ${b.name} löschen`}
            onEnter={() => hover.show(hoveredLink.id)}
            onLeave={hover.hide}
            onDelete={() => onRemoveLink(hoveredLink.id)}
          />
        )
      })()}
    </BoardFrame>
  )
}

export const MEDIUM_LABEL: Record<Medium, string> = {
  cable: 'Kabel',
  wifi: 'WLAN',
}
