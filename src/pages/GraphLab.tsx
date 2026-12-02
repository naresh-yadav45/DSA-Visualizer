import { useMemo, useRef, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { Graph, GAlgo, ALGO_INFO, runGraph, sampleGraph, randomGraph } from '../engines/graph'
import { useRecentViz } from '../lib/recent'
import { useStore } from '../lib/store'

type Mode = 'move' | 'node' | 'edge' | 'delete'
const ALGOS = Object.keys(ALGO_INFO) as GAlgo[]
const empty = (): Graph => ({ nodes: [], edges: [], directed: false, weighted: true })
export default function GraphLab() {
  useRecentViz('graph', 'Graph Laboratory', '/graph-lab')
  const [g, setG] = useState<Graph>(() => sampleGraph('weighted')); const [mode, setMode] = useState<Mode>('move'); const [algo, setAlgo] = useState<GAlgo>('dijkstra')
  const [src, setSrc] = useState(0); const [dst, setDst] = useState<number | null>(5); const [w, setW] = useState(4); const [pending, setPending] = useState<number | null>(null); const [sel, setSel] = useState<{ t: 'n' | 'e'; id: number } | null>(null); const [msg, setMsg] = useState('')
  const [ran, setRan] = useState(0); const svg = useRef<SVGSVGElement>(null); const drag = useRef<number | null>(null); const [saved, setSaved] = useStore<Graph | null>('graph', null)
  const result = useMemo(() => runGraph(g, algo, Math.min(src, Math.max(0, g.nodes.length - 1)), dst), [g, algo, src, dst, ran]) // eslint-disable-line
  const steps = result.steps; const p = usePlayer(steps.length, 700); const s = steps[Math.min(p.i, steps.length - 1)]
  const info = ALGO_INFO[algo]; const needsSrc = ['bfs', 'dfs', 'dijkstra', 'bellman'].includes(algo)
  const upd = (ng: Graph) => { setG(ng); p.reset() }
  const pt = (e: { clientX: number; clientY: number }) => { const r = svg.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 560, y: ((e.clientY - r.top) / r.height) * 340 } }
  const nextLabel = () => { const used = new Set(g.nodes.map((n) => n.label)); for (let i = 0; i < 26; i++) { const l = String.fromCharCode(65 + i); if (!used.has(l)) return l } return `N${g.nodes.length}` }
  const addEdge = (u: number, v: number) => {
    if (u === v) { setMsg('Self-loops are not supported.'); return }
    const ex = g.edges.find((e) => (e.u === u && e.v === v) || (!g.directed && e.u === v && e.v === u)); const ww = g.weighted ? w : 1
    if (ex) { upd({ ...g, edges: g.edges.map((e) => (e.id === ex.id ? { ...e, w: ww } : e)) }); setMsg('That edge already existed — its weight was updated.') } else { upd({ ...g, edges: [...g.edges, { id: Math.max(-1, ...g.edges.map((e) => e.id)) + 1, u, v, w: ww }] }); setMsg(`Edge ${g.nodes[u].label}${g.directed ? '→' : '–'}${g.nodes[v].label} (weight ${ww}) added.`) }
  }
  const canvasDown = (e: React.PointerEvent) => { if (mode === 'node') { const q = pt(e); const id = Math.max(-1, ...g.nodes.map((n) => n.id)) + 1; if (g.nodes.length >= 26) { setMsg('Maximum 26 nodes.'); return } upd({ ...g, nodes: [...g.nodes, { id, label: nextLabel(), x: Math.round(q.x), y: Math.round(q.y) }] }) } else setSel(null) }
  const nodeDown = (e: React.PointerEvent, id: number) => {
    e.stopPropagation()
    if (mode === 'edge') { if (pending === null) { setPending(id); setMsg('Now click the second node.') } else { addEdge(pending, id); setPending(null) } return }
    if (mode === 'delete') { upd({ ...g, nodes: g.nodes.filter((n) => n.id !== id), edges: g.edges.filter((x) => x.u !== id && x.v !== id) }); if (src === id) setSrc(0); return }
    setSel({ t: 'n', id }); drag.current = id; (e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const move = (e: React.PointerEvent) => { if (drag.current === null || mode !== 'move') return; const q = pt(e); setG((x) => ({ ...x, nodes: x.nodes.map((n) => (n.id === drag.current ? { ...n, x: Math.max(16, Math.min(544, q.x)), y: Math.max(16, Math.min(324, q.y)) } : n)) })) }
  const edgeDown = (e: React.PointerEvent, id: number) => { e.stopPropagation(); if (mode === 'delete') { upd({ ...g, edges: g.edges.filter((x) => x.id !== id) }); return } setSel({ t: 'e', id }); const ed = g.edges.find((x) => x.id === id); if (ed) setW(ed.w) }
  const idx = (id: number) => g.nodes.findIndex((n) => n.id === id)
  const L = (i: number | null | undefined) => (i === null || i === undefined ? '–' : g.nodes[i]?.label ?? '?')
  const nodeFill = (i: number) => { if (!s) return '#fff'; if (s.current === i) return '#FEF3C7'; if (s.highlight?.includes(i)) return '#FEE2E2'; if (s.comp && s.comp[i] >= 0) return ['#DBEAFE', '#DCFCE7', '#FCE7F3', '#FEF9C3', '#E0E7FF', '#FFEDD5'][s.comp[i] % 6]; if (s.visited.includes(i)) return '#DCFCE7'; return '#fff' }
  const pathEdges = new Set<number>(); if (s?.path) for (let k = 0; k + 1 < s.path.length; k++) { const e = g.edges.find((x) => (x.u === s.path![k] && x.v === s.path![k + 1]) || (!g.directed && x.v === s.path![k] && x.u === s.path![k + 1])); if (e) pathEdges.add(e.id) }
  const dist = s?.dist; const par = s?.parent
  return (
    <Page title="Interactive Graph Algorithm Laboratory" badge="Core feature 4" lead="Build your own graph, then run BFS, DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, Prim, Kruskal, topological sort, cycle detection, components and DSU on it — every step recorded from the real algorithm.">
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Graph editor tools">
        {([['move', 'Select / move'], ['node', 'Add node'], ['edge', 'Add edge'], ['delete', 'Delete']] as const).map(([m, l]) => <button key={m} className={mode === m ? 'btn-primary' : 'btn-ghost'} aria-pressed={mode === m} onClick={() => { setMode(m); setPending(null); setMsg(m === 'node' ? 'Click on the canvas to place a node.' : m === 'edge' ? 'Click the first node, then the second.' : m === 'delete' ? 'Click a node or an edge to delete it.' : 'Drag nodes to reposition them.') }}>{l}</button>)}
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={g.directed} onChange={(e) => upd({ ...g, directed: e.target.checked })} />Directed</label>
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={g.weighted} onChange={(e) => upd({ ...g, weighted: e.target.checked, edges: e.target.checked ? g.edges : g.edges.map((x) => ({ ...x, w: 1 })) })} />Weighted</label>
        {g.weighted && <label className="flex items-center gap-1.5 text-sm">weight<input type="number" className="input !w-20" value={w} onChange={(e) => setW(Number(e.target.value))} aria-label="Edge weight for new edges" /></label>}
        {sel?.t === 'e' && g.weighted && <button className="btn-ghost" onClick={() => upd({ ...g, edges: g.edges.map((x) => (x.id === sel.id ? { ...x, w } : x)) })}>Set selected edge weight</button>}
      </div>
      <div className="flex flex-wrap gap-2 text-sm"><span className="self-center text-mute">Load:</span>
        {([['weighted', 'Weighted graph'], ['dag', 'DAG'], ['disconnected', 'Disconnected'], ['negative', 'Negative edges'], ['cycle', 'Directed cycle']] as const).map(([k, l]) => <button key={k} className="badge" onClick={() => { upd(sampleGraph(k, k === 'weighted' || k === 'disconnected' ? g.directed : undefined)); setSrc(0); setDst(k === 'cycle' ? 3 : 5) }}>{l}</button>)}
        <button className="badge" onClick={() => { upd(randomGraph(7, 0.35, g.directed, g.weighted)); setSrc(0); setDst(6) }}>Random</button><button className="badge" onClick={() => { upd(empty()); setSrc(0); setDst(null) }}>Clear</button>
        <button className="badge" onClick={() => { setSaved(g); setMsg('Graph saved in this browser.') }}>Save</button><button className="badge" onClick={() => { if (saved) { upd(saved); setMsg('Loaded.') } else setMsg('Nothing saved yet.') }}>Load saved</button></div>
      <p className="min-h-5 text-xs text-mute" aria-live="polite">{msg}</p>
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-lg border border-line bg-white touch-none"><svg ref={svg} viewBox="0 0 560 340" className="w-full select-none" style={{ aspectRatio: '560/340', cursor: mode === 'node' ? 'crosshair' : 'default' }} onPointerDown={canvasDown} onPointerMove={move} onPointerUp={() => (drag.current = null)} role="application" aria-label="Graph canvas">
            <defs><marker id="ga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748B" /></marker><marker id="gb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563EB" /></marker></defs>
            {g.edges.map((e) => { const a = g.nodes[idx(e.u)], b = g.nodes[idx(e.v)]; if (!a || !b) return null; const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1; const x2 = g.directed ? b.x - (dx / len) * 20 : b.x, y2 = g.directed ? b.y - (dy / len) * 20 : b.y
              const inTree = s?.tree.includes(e.id), active = s?.edge === e.id, rej = s?.rejected?.includes(e.id), onPath = pathEdges.has(e.id); const col = active ? '#D97706' : onPath ? '#7C3AED' : inTree ? '#2563EB' : rej ? '#DC2626' : sel?.t === 'e' && sel.id === e.id ? '#0EA5E9' : '#94A3B8'
              return <g key={e.id} onPointerDown={(ev) => edgeDown(ev, e.id)} className="cursor-pointer"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="14" /><line x1={a.x} y1={a.y} x2={x2} y2={y2} stroke={col} strokeWidth={active || inTree || onPath ? 3.5 : 2} strokeDasharray={rej ? '5 4' : undefined} markerEnd={g.directed ? (inTree || active ? 'url(#gb)' : 'url(#ga)') : undefined} />{g.weighted && <g><rect x={(a.x + b.x) / 2 - 11} y={(a.y + b.y) / 2 - 9} width="22" height="16" rx="4" fill="#fff" stroke="#E2E8F0" /><text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 3} textAnchor="middle" fontSize="10.5" fontWeight="600" fill={e.w < 0 ? '#DC2626' : '#172033'}>{e.w}</text></g>}</g> })}
            {g.nodes.map((n, i) => <g key={n.id} onPointerDown={(e) => nodeDown(e, n.id)} className="cursor-pointer"><circle cx={n.x} cy={n.y} r={18} fill={nodeFill(i)} stroke={pending === n.id || (sel?.t === 'n' && sel.id === n.id) ? '#0EA5E9' : s?.current === i ? '#D97706' : i === src && needsSrc ? '#16A34A' : '#2563EB'} strokeWidth={s?.current === i || i === src ? 3.2 : 2} /><text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#172033">{n.label}</text>{dist && dist[i] !== undefined && <text x={n.x} y={n.y - 24} textAnchor="middle" fontSize="10" fontWeight="600" fill="#1D4ED8">{dist[i] === null ? '∞' : dist[i]}</text>}</g>)}
          </svg></div>
          <div className="flex flex-wrap gap-3 text-xs text-mute"><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-[#D97706] bg-[#FEF3C7]" />current</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-[#2563EB] bg-[#DCFCE7]" />visited</span><span><i className="mr-1 inline-block h-1 w-5 bg-[#2563EB]" />tree / chosen edge</span><span><i className="mr-1 inline-block h-1 w-5 bg-[#D97706]" />active edge</span><span><i className="mr-1 inline-block h-1 w-5 bg-[#7C3AED]" />shortest path</span><span><i className="mr-1 inline-block h-1 w-5 bg-[#DC2626]" />rejected</span></div>
          {s && <><Controls p={p} len={steps.length} /><div className="card" aria-live="polite"><div className="label">Step explanation</div><p className="prose-p">{s.msg}</p></div></>}
          {result.error && <Note tone="warn">{result.error}</Note>}
          {p.i === steps.length - 1 && result.summary && <Note>{result.summary}</Note>}
        </div>
        <div className="space-y-3">
          <div className="card space-y-2"><label className="label" htmlFor="alg">Algorithm</label><select id="alg" className="input" value={algo} onChange={(e) => { setAlgo(e.target.value as GAlgo); p.reset() }}>{ALGOS.map((a) => <option key={a} value={a}>{ALGO_INFO[a].name}</option>)}</select>
            {needsSrc && <div className="grid grid-cols-2 gap-2"><label className="block"><span className="label">Source</span><select className="input" value={src} onChange={(e) => { setSrc(Number(e.target.value)); p.reset() }}>{g.nodes.map((n, i) => <option key={n.id} value={i}>{n.label}</option>)}</select></label><label className="block"><span className="label">Destination</span><select className="input" value={dst ?? ''} onChange={(e) => { setDst(e.target.value === '' ? null : Number(e.target.value)); p.reset() }}><option value="">none</option>{g.nodes.map((n, i) => <option key={n.id} value={i}>{n.label}</option>)}</select></label></div>}
            <div className="flex flex-wrap gap-1.5"><Pill>time {info.time}</Pill><Pill>space {info.space}</Pill></div><p className="text-xs leading-5 text-mute">{info.needs}</p><button className="btn-ghost w-full" onClick={() => { setRan(ran + 1); p.reset() }}>Re-run on current graph</button></div>
          {s && <div className="card space-y-2 text-sm"><div className="label">{s.frontierName || 'Algorithm state'}</div>{s.frontierName && <p className="font-mono text-xs break-all">{s.frontier || '—'}</p>}
            {s.order && <div><b>Order:</b> <span className="font-mono text-xs">{s.order.map((i) => L(i)).join(' → ') || '—'}</span></div>}
            {dist && <div className="overflow-x-auto"><table className="tbl !text-xs"><thead><tr><th>node</th>{g.nodes.map((n) => <th key={n.id}>{n.label}</th>)}</tr></thead><tbody><tr><td>{algo === 'prim' ? 'key' : 'dist'}</td>{g.nodes.map((n, i) => <td key={n.id} className="font-mono">{dist[i] === null || dist[i] === undefined ? '∞' : dist[i]}</td>)}</tr>{par && <tr><td>parent</td>{g.nodes.map((n, i) => <td key={n.id} className="font-mono">{L(par[i])}</td>)}</tr>}</tbody></table></div>}
            {s.dsu && <div className="overflow-x-auto"><table className="tbl !text-xs"><thead><tr><th>node</th>{g.nodes.map((n) => <th key={n.id}>{n.label}</th>)}</tr></thead><tbody><tr><td>parent</td>{s.dsu.map((x, i) => <td key={i} className="font-mono">{L(x)}</td>)}</tr></tbody></table></div>}
            {s.matrix && <div className="overflow-x-auto"><table className="tbl !text-xs"><thead><tr><th></th>{g.nodes.map((n) => <th key={n.id}>{n.label}</th>)}</tr></thead><tbody>{s.matrix.map((row, i) => <tr key={i}><td className="font-semibold">{g.nodes[i].label}</td>{row.map((v, j) => <td key={j} className={`font-mono ${s.highlight && s.highlight[0] === i && s.highlight[1] === j ? 'bg-amber-100 font-bold' : ''}`}>{v === null ? '∞' : v}</td>)}</tr>)}</tbody></table></div>}
            {s.comp && <p className="text-xs text-mute">Colours show component membership.</p>}</div>}
        </div>
      </div>
      <Section title="Correctness rules built into this lab"><div className="card"><ul className="list-disc space-y-1 pl-5 text-[15px] leading-7"><li><b>Dijkstra</b> refuses graphs with negative weights and tells you which edge is the problem (try “Negative edges”, then switch to Bellman-Ford).</li><li><b>Bellman-Ford</b> handles negative weights and, after V−1 rounds, runs one more pass to detect a negative cycle reachable from the source. In an undirected graph, one negative edge already forms a negative cycle (traverse it back and forth).</li><li><b>Prim and Kruskal</b> on a disconnected graph produce a minimum spanning <i>forest</i> (one tree per component) and say so. Edge direction is ignored.</li><li><b>Topological sort</b> needs a directed graph and reports a cycle if some nodes never reach in-degree 0.</li><li><b>BFS and DFS</b> restart from unvisited nodes so disconnected graphs are fully traversed; distances after a restart are relative to the new start node.</li><li><b>Floyd-Warshall</b> flags a negative cycle when a diagonal entry becomes negative.</li></ul></div></Section>
    </Page>
  )
}
