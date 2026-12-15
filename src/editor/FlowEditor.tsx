import { useCallback, useMemo, useState } from 'react'
import {
  FLOW_KINDS,
  type Flow,
  type FlowKind,
  makeNode,
  newFlowId,
  nodeById,
  outgoing,
  removeNode,
  type Side,
  whyCannotConnect,
} from '../model/flow'
import type { Finding } from '../model/rules'
import { snap, MultiSelection, PaletteBox, ZoomButtons, useBoardControls } from './board'
import { FlowCanvas, type FlowTool } from './FlowCanvas'

const KINDS: FlowKind[] = ['start', 'process', 'decision', 'end']

/** Centre to centre, for symbols added one below the other. A diamond is taller and needs more. */
const stepBetween = (a: FlowKind, b: FlowKind) => (a === 'decision' || b === 'decision' ? 120 : 100)

export function FlowEditor({
  flow,
  onChange,
  findings,
}: {
  flow: Flow
  onChange: (next: Flow) => void
  findings: Finding[]
}) {
  const [tool, setTool] = useState<FlowTool>('select')
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [connectFromId, setConnectFromId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const faultyIds = useMemo(
    () => new Set(findings.flatMap((f) => f.deviceIds)),
    [findings],
  )

  const removeEdge = (id: string) => {
    onChange({ ...flow, edges: flow.edges.filter((e) => e.id !== id) })
    setSelectedEdgeId(null)
  }

  const setText = (id: string, text: string) =>
    onChange({ ...flow, nodes: flow.nodes.map((n) => (n.id === id ? { ...n, text } : n)) })

  const { selection, select, removeSymbols, paletteRef, trashHover, controls } = useBoardControls({
    exists: (id) => nodeById(flow, id) !== undefined,
    onRemove: (ids) => onChange(ids.reduce(removeNode, flow)),
    onClear: () => {
      setSelectedEdgeId(null)
      setConnectFromId(null)
    },
    // An arrow is selected on its own, never together with symbols.
    onDeleteOther: () => {
      if (!flow.edges.some((e) => e.id === selectedEdgeId)) return false
      removeEdge(selectedEdgeId!)
      return true
    },
  })

  const addNode = useCallback(
    (kind: FlowKind) => {
      // Straight down the middle: flowcharts read top to bottom, and a single
      // column keeps the arrows from crossing before the student rearranges.
      // "Ende" always stays the lowest symbol: a student who places it early
      // and then keeps adding steps would otherwise get those steps *below*
      // it, with the arrow between them drawn straight through the end.
      const below = (ns: typeof flow.nodes) => {
        if (ns.length === 0) return 80
        const lowest = ns.reduce((a, b) => (b.y > a.y ? b : a))
        return snap(lowest.y + stepBetween(lowest.kind, kind))
      }
      const isEnd = (n: { kind: FlowKind }) => n.kind === 'end'
      const y =
        kind === 'end' || !flow.nodes.some(isEnd)
          ? below(flow.nodes)
          : below(flow.nodes.filter((n) => !isEnd(n)))
      const node = makeNode(kind, 400, y)
      const nodes =
        kind === 'end'
          ? flow.nodes
          : flow.nodes.map((n) => (isEnd(n) && n.y < y + stepBetween(kind, n.kind) ? { ...n, y: y + stepBetween(kind, n.kind) } : n))
      onChange({ ...flow, nodes: [...nodes, node] })
      select([node.id])
      setSelectedEdgeId(null)
      setNotice(null)
    },
    [flow, onChange, select],
  )

  const connect = useCallback(
    (fromId: string, toId: string, fromSide?: Side, toSide?: Side) => {
      const from = nodeById(flow, fromId)
      const to = nodeById(flow, toId)
      if (!from || !to) return
      // Pulling an arrow that is already there moves it to the new corners.
      const existing = flow.edges.find((e) => e.from === fromId && e.to === toId)
      if (existing && fromSide) {
        onChange({
          ...flow,
          edges: flow.edges.map((e) => (e === existing ? { ...e, fromSide, toSide } : e)),
        })
        setNotice(null)
        return
      }
      const problem = whyCannotConnect(flow, from, to)
      if (problem) {
        setNotice(problem)
        return
      }
      // A decision's two exits are Ja then Nein, so they are never unlabelled —
      // and a redrawn arrow gets back whichever of the two is missing.
      const label =
        from.kind === 'decision'
          ? outgoing(flow, from.id).some((e) => e.label === 'Ja')
            ? 'Nein'
            : 'Ja'
          : undefined
      onChange({
        ...flow,
        edges: [
          ...flow.edges,
          { id: newFlowId('edge'), from: from.id, to: to.id, label, fromSide, toSide },
        ],
      })
      setNotice(null)
    },
    [flow, onChange],
  )

  const handleNodeClick = useCallback(
    (id: string) => {
      setSelectedEdgeId(null)
      if (tool !== 'connect') return
      if (!connectFromId) {
        setConnectFromId(id)
        setNotice(null)
        return
      }
      if (connectFromId !== id) connect(connectFromId, id)
      setConnectFromId(null)
    },
    [tool, connectFromId, connect],
  )

  const selected = selection.length === 1 ? (nodeById(flow, selection[0]!) ?? null) : null
  const selectedEdge = selection.length === 0 ? (flow.edges.find((e) => e.id === selectedEdgeId) ?? null) : null

  return (
    <div className="editor">
      <div className="toolbar">
        <button
          className={tool === 'select' ? 'tool on' : 'tool'}
          aria-pressed={tool === 'select'}
          onClick={() => {
            setTool('select')
            setConnectFromId(null)
            setNotice(null)
          }}
        >
          Auswählen
        </button>
        <button
          className={tool === 'connect' ? 'tool on' : 'tool'}
          aria-pressed={tool === 'connect'}
          onClick={() => {
            setTool('connect')
            setConnectFromId(null)
            setNotice(null)
          }}
        >
          Pfeil ziehen
        </button>
        <span className="toolbar-hint">
          {tool === 'select'
            ? 'Symbole anklicken und verschieben, mit Shift mehrere. Doppelklick zum Beschriften. Für einen Pfeil vom grünen Punkt zum nächsten Symbol ziehen.'
            : connectFromId
              ? `Klick jetzt das Ziel an — von ${nodeById(flow, connectFromId)?.text} aus.`
              : 'Klick zwei Symbole nacheinander an, um einen Pfeil zu ziehen.'}
        </span>
        <ZoomButtons zoom={controls.zoom} onZoom={controls.onZoom} />
      </div>

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      <div className="editor-body">
        <PaletteBox boxRef={paletteRef} trash={trashHover}>
          <section>
            <h3>Symbole</h3>
            <div className="palette-items">
              {KINDS.map((k) => (
                <button
                  key={k}
                  className="pal-item"
                  title={FLOW_KINDS[k].erklaerung}
                  onClick={() => addNode(k)}
                >
                  <span className={`sym sym-${k}`} aria-hidden="true" />
                  <span>{FLOW_KINDS[k].label}</span>
                </button>
              ))}
            </div>
          </section>
        </PaletteBox>

        <FlowCanvas
          flow={flow}
          tool={tool}
          connectFromId={connectFromId}
          selectedEdgeId={selectedEdge?.id ?? null}
          faultyIds={faultyIds}
          controls={controls}
          onSelectEdge={(id) => {
            select([])
            setSelectedEdgeId(id)
          }}
          onRemoveEdge={removeEdge}
          onMove={(positions) =>
            onChange({
              ...flow,
              nodes: flow.nodes.map((n) => (positions[n.id] ? { ...n, ...positions[n.id] } : n)),
            })
          }
          onText={setText}
          onNodeClick={handleNodeClick}
          onBackgroundClick={() => {
            setConnectFromId(null)
            setSelectedEdgeId(null)
          }}
          onConnect={connect}
        />

        {selection.length > 1 ? (
          <MultiSelection
            count={selection.length}
            noun="Symbole"
            onRemove={() => removeSymbols(selection)}
          />
        ) : (
        <aside className="inspector">
          {selectedEdge ? (
            <>
              <div className="insp-head">
                <strong>Pfeil</strong>
              </div>
              <p className="insp-funktion">
                {nodeById(flow, selectedEdge.from)?.text} → {nodeById(flow, selectedEdge.to)?.text}
              </p>
              <label htmlFor="edge-label">Beschriftung</label>
              <div className="row branch-row">
                {['Ja', 'Nein', ''].map((v) => (
                  <button
                    key={v || 'none'}
                    className={selectedEdge.label === (v || undefined) ? 'tool on' : 'tool'}
                    onClick={() =>
                      onChange({
                        ...flow,
                        edges: flow.edges.map((e) =>
                          e.id === selectedEdge.id ? { ...e, label: v || undefined } : e,
                        ),
                      })
                    }
                  >
                    {v || 'ohne'}
                  </button>
                ))}
              </div>
              <button
                className="ghost danger"
                onClick={() => removeEdge(selectedEdge.id)}
              >
                Pfeil löschen
              </button>
            </>
          ) : selected ? (
            <>
              <div className="insp-head">
                <span className={`sym sym-${selected.kind}`} aria-hidden="true" />
                <strong>{FLOW_KINDS[selected.kind].label}</strong>
              </div>
              <p className="insp-funktion">{FLOW_KINDS[selected.kind].erklaerung}</p>

              {FLOW_KINDS[selected.kind].editableText ? (
                <>
                  <label htmlFor="fnode-text">Beschriftung</label>
                  <textarea
                    id="fnode-text"
                    rows={2}
                    value={selected.text}
                    onChange={(e) => setText(selected.id, e.target.value)}
                  />
                </>
              ) : (
                <p className="insp-noip">
                  Start und Ende heißen immer so — sie brauchen keinen eigenen Text.
                </p>
              )}

              <div className="insp-links">
                <h4>
                  Pfeile hinaus ({outgoing(flow, selected.id).length} von{' '}
                  {FLOW_KINDS[selected.kind].maxOut})
                </h4>
                {outgoing(flow, selected.id).length === 0 ? (
                  <p className="muted">Noch keiner.</p>
                ) : (
                  <ul>
                    {outgoing(flow, selected.id).map((e) => (
                      <li key={e.id}>
                        <span className="grow">
                          {e.label ? `${e.label} → ` : '→ '}
                          {nodeById(flow, e.to)?.text}
                        </span>
                        <button
                          className="link danger"
                          onClick={() =>
                            onChange({
                              ...flow,
                              edges: flow.edges.filter((x) => x.id !== e.id),
                            })
                          }
                        >
                          löschen
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                className="ghost danger"
                onClick={() => removeSymbols([selected.id])}
              >
                Symbol löschen
              </button>
            </>
          ) : (
            <div className="inspector empty">
              <p>
                Klick ein Symbol an, um es zu beschriften oder zu löschen — oder doppelt, um direkt
                hineinzuschreiben. Einen Pfeil kannst du
                auch direkt anklicken.
              </p>
            </div>
          )}
        </aside>
        )}
      </div>
    </div>
  )
}
