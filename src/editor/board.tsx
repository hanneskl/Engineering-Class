/**
 * What the two drawing editors — network plans (M2) and flowcharts (M9) — have
 * in common: a surface that scrolls and zooms, snaps to a grid, selects and
 * moves several symbols at once, pulls a connection out of a port, and throws
 * symbols away over the palette. Each editor only draws its own symbols and
 * lines and decides what a connection means.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/** How far the pointer may travel before a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 5
/** How far outside a symbol a pulled connection still counts as dropped on it. */
const PORT_REACH = 8

/** Spacing of the background grid; symbol centres snap to its crossings. */
export const GRID = 20
export const snap = (v: number) => Math.round(v / GRID) * GRID

/*
 * At zoom 100 % the board shows 900 units across, whatever the pane's width.
 *
 * Width stays fixed so saved coordinates keep their meaning; the height follows
 * the pane, but never below 560, so a drawing made on a tall screen still opens
 * on a short one. Beyond that the board is as large as its symbols need — drag
 * one past the edge and it grows and scrolls (#6).
 */
const VIEW_W = 900
const VIEW_H_MIN = 560
/** Room kept free past the right-most and lowest symbol, so there's space to grow into. */
const GROW_MARGIN = 160

const ZOOM_MIN = 0.5
const ZOOM_MAX = 2
const ZOOM_STEP = 0.25

export type Positions = Record<string, { x: number; y: number }>
type Item = { id: string; x: number; y: number }
type Size = { halfW: number; halfH: number }

/** Tracks the scroll pane's inner size in pixels. */
function usePaneSize(ref: React.RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.contentRect
      if (!box || box.width === 0) return
      setSize({ w: box.width, h: box.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  return size
}

/** Typing in a field must never delete the symbol being edited. */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

// ------------------------------------------------------------- the editor side

/** Everything an editor hands straight on to its canvas. */
export type BoardControls = {
  zoom: number
  selectedIds: string[]
  onSelect: (ids: string[]) => void
  onZoom: (next: number) => void
  /** Is this screen point over the place a dragged symbol is thrown away? */
  isOverTrash: (clientX: number, clientY: number) => boolean
  onTrashHover: (over: boolean) => void
  onTrash: (ids: string[]) => void
}

/**
 * Selection, zoom, the palette as a bin, and the keys: Entf and Backspace
 * delete whatever is selected, Esc lets go of it.
 */
export function useBoardControls({
  exists,
  onRemove,
  onClear,
  onDeleteOther,
}: {
  exists: (id: string) => boolean
  onRemove: (ids: string[]) => void
  /** The selection was dropped or deleted — let go of whatever else is half-done. */
  onClear: () => void
  /** Entf with no symbol selected: delete something else, and say whether it did. */
  onDeleteOther?: () => boolean
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [zoom, setZoom] = useState(1)
  const [trashHover, setTrashHover] = useState(false)
  const paletteRef = useRef<HTMLDivElement>(null)

  // Ids of symbols that no longer exist (a reset) drop out here.
  const selection = selectedIds.filter(exists)

  function removeSymbols(ids: string[]) {
    if (ids.length === 0) return
    onRemove(ids)
    setSelectedIds([])
    onClear()
  }

  // Re-bound on every render, so the keys always act on what is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selection.length > 0) removeSymbols(selection)
        else if (!onDeleteOther?.()) return
        e.preventDefault()
      } else if (e.key === 'Escape') {
        setSelectedIds([])
        onClear()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const isOverTrash = useCallback((x: number, y: number) => {
    const box = paletteRef.current?.getBoundingClientRect()
    return Boolean(box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
  }, [])

  const zoomTo = useCallback(
    (next: number) => setZoom(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next))),
    [],
  )

  const controls: BoardControls = {
    zoom,
    selectedIds: selection,
    onSelect: setSelectedIds,
    onZoom: zoomTo,
    isOverTrash,
    onTrashHover: setTrashHover,
    onTrash: removeSymbols,
  }
  return { selection, select: setSelectedIds, removeSymbols, paletteRef, trashHover, controls }
}

export function ZoomButtons({ zoom, onZoom }: { zoom: number; onZoom: (next: number) => void }) {
  return (
    <div className="zoom" role="group" aria-label="Zoom">
      <button
        className="tool"
        onClick={() => onZoom(zoom - ZOOM_STEP)}
        disabled={zoom <= ZOOM_MIN}
        aria-label="Verkleinern"
      >
        −
      </button>
      <button className="tool zoom-level" onClick={() => onZoom(1)} title="Zurück auf 100 %">
        {Math.round(zoom * 100)} %
      </button>
      <button
        className="tool"
        onClick={() => onZoom(zoom + ZOOM_STEP)}
        disabled={zoom >= ZOOM_MAX}
        aria-label="Vergrößern"
      >
        +
      </button>
    </div>
  )
}

/**
 * Where symbols come from — and where they go back to: one dragged off the
 * board and dropped here is deleted (#3). `trash` is set while one hovers.
 */
export function PaletteBox({
  boxRef,
  trash,
  children,
}: {
  boxRef: React.Ref<HTMLDivElement>
  trash: boolean
  children: React.ReactNode
}) {
  return (
    <div ref={boxRef} className={`palette${trash ? ' trash' : ''}`}>
      {trash && (
        <div className="palette-trash" aria-live="polite">
          Loslassen zum Löschen
        </div>
      )}
      {children}
    </div>
  )
}

/** Stands in for the inspector while more than one symbol is selected. */
export function MultiSelection({
  count,
  noun,
  onRemove,
}: {
  count: number
  noun: string
  onRemove: () => void
}) {
  return (
    <aside className="inspector">
      <p className="insp-multi">
        <strong>
          {count} {noun} markiert.
        </strong>{' '}
        Zieh eins davon, um alle zusammen zu verschieben.
      </p>
      <button className="ghost danger" onClick={onRemove}>
        Alle {count} löschen
      </button>
    </aside>
  )
}

// ------------------------------------------------------------- the canvas side

/**
 * The pointer work of a board.
 *
 * Dragging works in every tool, not just "Auswählen" — a student laying cables
 * still wants to tidy the layout without switching back and forth. A click and
 * a drag are told apart by distance travelled, so a wobbly trackpad press still
 * registers as a click.
 */
export function useBoard<T extends Item>({
  items,
  sizeOf,
  labelSpace = 0,
  sideSpace = 0,
  boxSelect,
  onMove,
  onItemClick,
  onBackgroundClick,
  onConnect,
  controls,
}: {
  items: readonly T[]
  sizeOf: (item: T) => Size
  /** Extra room below a symbol for text printed under it. */
  labelSpace?: number
  /** Extra room right of a symbol for lines running around it. */
  sideSpace?: number
  /** Whether dragging over the empty board pulls open a selection box. */
  boxSelect: boolean
  onMove: (positions: Positions) => void
  onItemClick: (id: string) => void
  onBackgroundClick: () => void
  /** Also says which port was pulled, and where exactly it was let go. */
  onConnect: (fromId: string, toId: string, port: number, at: { x: number; y: number }) => void
  controls: BoardControls
}) {
  const { zoom, selectedIds, onSelect, onZoom, isOverTrash, onTrashHover, onTrash } = controls
  const paneRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pane = usePaneSize(paneRef)

  const [dragging, setDragging] = useState<
    { ids: string[]; origin: Positions; startX: number; startY: number } | null
  >(null)
  const [moved, setMoved] = useState(false)
  const [overTrash, setOverTrash] = useState(false)
  const [hoverId, setHoverId] = useState<string | null>(null)
  /** A box being pulled open over the empty board, in drawing units. */
  const [marquee, setMarquee] = useState<
    { x0: number; y0: number; x: number; y: number; additive: boolean } | null
  >(null)
  /** A connection being pulled from a port: where it's from, and where the pointer is. */
  const [wiring, setWiring] = useState<
    { fromId: string; port: number; x: number; y: number; overId: string | null } | null
  >(null)
  // Set once a press on a port has been dealt with, so that a click the browser
  // may still send for it is ignored. Cleared by the next press on a symbol.
  const portHandled = useRef(false)
  /** Was Shift (or Cmd/Ctrl) held when the current press on a symbol began? */
  const additivePress = useRef(false)

  const byId = (id: string) => items.find((i) => i.id === id)

  // Pixels per drawing unit, and how big the drawing is: at least the pane,
  // at least the classic 900 x 560, and always enough to hold every symbol.
  const scale = ((pane.w || VIEW_W) / VIEW_W) * zoom
  const right = Math.max(0, ...items.map((i) => i.x + sizeOf(i).halfW + sideSpace))
  const bottom = Math.max(0, ...items.map((i) => i.y + sizeOf(i).halfH + labelSpace))
  const worldW = Math.max(
    VIEW_W,
    (pane.w || VIEW_W) / scale,
    right > VIEW_W ? right + GROW_MARGIN : 0,
  )
  const minH = Math.max(VIEW_H_MIN, (pane.h || VIEW_H_MIN) / scale)
  const worldH = Math.max(minH, bottom > minH ? bottom + GROW_MARGIN : 0)

  // Ctrl/Cmd + wheel (and a trackpad pinch, which browsers report the same
  // way) zooms instead of scrolling the page. Needs a non-passive listener,
  // which React's onWheel is not.
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  useEffect(() => {
    const el = paneRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      onZoom(zoomRef.current * (e.deltaY < 0 ? 1.1 : 1 / 1.1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [onZoom])

  /** With a little reach, so a port on the edge can be hit from outside too. */
  function itemAt(x: number, y: number): T | undefined {
    return items.find((i) => {
      const { halfW, halfH } = sizeOf(i)
      return Math.abs(i.x - x) <= halfW + PORT_REACH && Math.abs(i.y - y) <= halfH + PORT_REACH
    })
  }

  function toSvgPoint(e: { clientX: number; clientY: number }) {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    const vb = svg.viewBox.baseVal
    return {
      x: ((e.clientX - rect.left) / rect.width) * vb.width,
      y: ((e.clientY - rect.top) / rect.height) * vb.height,
    }
  }

  function startWiring(e: React.PointerEvent, fromId: string, port: number) {
    // Not a drag of the symbol — the port is inside the symbol's <g>.
    e.stopPropagation()
    e.preventDefault()
    additivePress.current = e.shiftKey || e.metaKey || e.ctrlKey
    setWiring({ fromId, port, ...toSvgPoint(e), overId: null })
  }

  /**
   * Pressing a symbol that is part of the selection drags the whole
   * selection; pressing any other drags just that one.
   */
  function startDrag(e: React.PointerEvent<SVGGElement>, id: string) {
    const p = toSvgPoint(e)
    const ids = selectedIds.includes(id) ? selectedIds : [id]
    const origin: Positions = {}
    for (const i of items) if (ids.includes(i.id)) origin[i.id] = { x: i.x, y: i.y }
    portHandled.current = false
    additivePress.current = e.shiftKey || e.metaKey || e.ctrlKey
    setDragging({ ids, origin, startX: p.x, startY: p.y })
    setMoved(false)
    // Without this the browser starts selecting the SVG labels the drag
    // passes over. Focus is restored by hand, since preventDefault drops it.
    e.preventDefault()
    e.currentTarget.focus()
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  function startMarquee(e: React.PointerEvent<SVGElement>) {
    if (e.button !== 0) return
    const p = toSvgPoint(e)
    setMarquee({
      x0: p.x,
      y0: p.y,
      x: p.x,
      y: p.y,
      additive: e.shiftKey || e.metaKey || e.ctrlKey,
    })
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent) {
    if (wiring) {
      const p = toSvgPoint(e)
      const over = itemAt(p.x, p.y)
      setWiring({ ...wiring, ...p, overId: over && over.id !== wiring.fromId ? over.id : null })
      return
    }
    if (marquee) {
      setMarquee({ ...marquee, ...toSvgPoint(e) })
      return
    }
    if (!dragging) return
    const p = toSvgPoint(e)
    if (!moved && Math.hypot(p.x - dragging.startX, p.y - dragging.startY) < DRAG_THRESHOLD) {
      return
    }
    setMoved(true)

    const trash = isOverTrash(e.clientX, e.clientY)
    if (trash !== overTrash) {
      setOverTrash(trash)
      onTrashHover(trash)
    }

    // The whole group shifts by the same amount, held back only so far that
    // every symbol stays on the board; every centre lands on the grid.
    const group = items.filter((i) => dragging.origin[i.id])
    const least = (half: number) => Math.ceil(half / GRID) * GRID
    let dx = p.x - dragging.startX
    let dy = p.y - dragging.startY
    for (const i of group) {
      const o = dragging.origin[i.id]!
      dx = Math.max(dx, least(sizeOf(i).halfW) - o.x)
      dy = Math.max(dy, least(sizeOf(i).halfH) - o.y)
    }
    const next: Positions = {}
    for (const i of group) {
      const o = dragging.origin[i.id]!
      next[i.id] = { x: snap(o.x + dx), y: snap(o.y + dy) }
    }
    if (group.some((i) => i.x !== next[i.id]!.x || i.y !== next[i.id]!.y)) onMove(next)
  }

  function onPointerUp(e: React.PointerEvent) {
    if (dragging && moved && overTrash) onTrash(dragging.ids)
    if (overTrash) {
      setOverTrash(false)
      onTrashHover(false)
    }
    setDragging(null)

    if (wiring) {
      const p = toSvgPoint(e)
      const target = itemAt(p.x, p.y)
      // Let go where it was pressed, it was a click on the symbol. The browser
      // won't say so: the ports vanish while pulling, and with them the click.
      if (target?.id === wiring.fromId) press(target.id)
      else if (target) onConnect(wiring.fromId, target.id, wiring.port, p)
      portHandled.current = true
      setWiring(null)
    }

    if (marquee) {
      const wide = Math.hypot(marquee.x - marquee.x0, marquee.y - marquee.y0) >= DRAG_THRESHOLD
      if (wide && boxSelect) {
        const [x1, x2] = [Math.min(marquee.x0, marquee.x), Math.max(marquee.x0, marquee.x)]
        const [y1, y2] = [Math.min(marquee.y0, marquee.y), Math.max(marquee.y0, marquee.y)]
        const inside = items
          .filter((i) => i.x >= x1 && i.x <= x2 && i.y >= y1 && i.y <= y2)
          .map((i) => i.id)
        onSelect(marquee.additive ? [...new Set([...selectedIds, ...inside])] : inside)
      } else if (!wide) {
        // A plain click on the empty board.
        onSelect([])
        onBackgroundClick()
      }
      setMarquee(null)
    }
  }

  function onItemPress(e: React.MouseEvent, id: string) {
    e.stopPropagation()
    // A drag should not also count as a click.
    if (!portHandled.current && !moved) press(id)
  }

  function press(id: string) {
    if (additivePress.current) {
      onSelect(
        selectedIds.includes(id) ? selectedIds.filter((s) => s !== id) : [...selectedIds, id],
      )
      return
    }
    onSelect([id])
    onItemClick(id)
  }

  const busy = Boolean(dragging || wiring || marquee)

  return {
    busy,
    wiring,
    /** Ports show on the hovered symbol, and on a single selected one — a tablet has no hover. */
    showsPorts: (id: string) =>
      !busy && (hoverId === id || (selectedIds.length === 1 && selectedIds[0] === id)),
    startWiring,
    /** The state classes every symbol shares. */
    stateOf: (id: string) =>
      [
        selectedIds.includes(id) ? 'sel' : '',
        wiring?.overId === id ? 'drop' : '',
        overTrash && dragging?.ids.includes(id) ? 'trash' : '',
      ]
        .filter(Boolean)
        .join(' '),
    /** Spread on a symbol's <g>: place, focus, click, drag and keyboard. */
    itemProps: (item: T) => ({
      transform: `translate(${item.x} ${item.y})`,
      tabIndex: 0,
      role: 'button',
      'aria-pressed': selectedIds.includes(item.id),
      onPointerEnter: () => setHoverId(item.id),
      onPointerLeave: () => setHoverId((h) => (h === item.id ? null : h)),
      onPointerDown: (e: React.PointerEvent<SVGGElement>) => startDrag(e, item.id),
      onClick: (e: React.MouseEvent) => onItemPress(e, item.id),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onSelect([item.id])
        onItemClick(item.id)
      },
    }),
    /** Where the pulled connection ends: the symbol under the pointer, or the pointer. */
    wiringEnd: wiring ? ((wiring.overId && byId(wiring.overId)) || wiring) : null,
    frame: {
      paneRef,
      svgRef,
      trashing: overTrash,
      worldW,
      worldH,
      scale,
      marquee: boxSelect ? marquee : null,
      startMarquee,
      onPointerMove,
      onPointerUp,
      onPointerCancel: () => {
        setDragging(null)
        setWiring(null)
        setMarquee(null)
      },
    },
  }
}

type Frame = ReturnType<typeof useBoard>['frame']

/** The scroll pane, the grid and the selection box around an editor's drawing. */
export function BoardFrame({
  frame,
  className,
  label,
  children,
}: {
  frame: Frame
  className: string
  label: string
  children: React.ReactNode
}) {
  const { marquee, worldW, worldH, scale } = frame
  return (
    <div ref={frame.paneRef} className={`canvas-pane${frame.trashing ? ' trashing' : ''}`}>
      <svg
        ref={frame.svgRef}
        className={`canvas ${className}`}
        viewBox={`0 0 ${worldW} ${worldH}`}
        width={worldW * scale}
        height={worldH * scale}
        role="application"
        aria-label={label}
        onPointerMove={frame.onPointerMove}
        onPointerUp={frame.onPointerUp}
        onPointerCancel={frame.onPointerCancel}
      >
        <defs>
          <pattern id="grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <path
              d={`M${GRID} 0H0V${GRID}`}
              fill="none"
              stroke="var(--line)"
              strokeWidth="1"
              opacity=".5"
            />
          </pattern>
        </defs>
        <rect
          className="canvas-bg"
          width={worldW}
          height={worldH}
          fill="url(#grid)"
          onPointerDown={frame.startMarquee}
        />
        {children}
        {marquee && (
          <rect
            className="marquee"
            x={Math.min(marquee.x0, marquee.x)}
            y={Math.min(marquee.y0, marquee.y)}
            width={Math.abs(marquee.x - marquee.x0)}
            height={Math.abs(marquee.y - marquee.y0)}
          />
        )}
      </svg>
    </div>
  )
}

/** The green dots a connection is pulled from. */
export function Ports({
  at,
  onStart,
}: {
  at: ReadonlyArray<readonly [number, number]>
  onStart: (e: React.PointerEvent, port: number) => void
}) {
  return (
    <>
      {at.map(([x, y], i) => (
        <circle
          key={`${x},${y}`}
          className="port"
          cx={x}
          cy={y}
          r={6}
          onPointerDown={(e) => onStart(e, i)}
        />
      ))}
    </>
  )
}

/** Which line the pointer is on, held a moment longer so it can reach the delete button. */
export function useLineHover(busy: boolean) {
  const [lineId, setLineId] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function show(id: string) {
    if (timer.current) clearTimeout(timer.current)
    setLineId(id)
  }
  /**
   * Delayed, so the pointer can travel from the line onto its delete button
   * — which sits on top of the line, so the line reports a leave first.
   */
  function hide() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setLineId(null), 200)
  }

  return {
    lineId: busy ? null : lineId,
    show,
    hide,
    hoverProps: (id: string) => ({
      onPointerEnter: () => !busy && show(id),
      onPointerLeave: hide,
    }),
  }
}

/** The × on a hovered line. Draw it last, so no symbol covers it. */
export function LineDelete({
  x,
  y,
  label,
  onEnter,
  onLeave,
  onDelete,
}: {
  x: number
  y: number
  label: string
  onEnter: () => void
  onLeave: () => void
  onDelete: () => void
}) {
  return (
    <g
      className="wire-delete"
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onDelete()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onDelete()
      }}
    >
      <title>{label}</title>
      <circle r={11} />
      <path d="M-4 -4L4 4M4 -4L-4 4" />
    </g>
  )
}
