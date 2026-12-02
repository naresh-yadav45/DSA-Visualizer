import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { traceRec, replay, REC_INFO, RecId, Trace, nQueens } from '../engines/recursion'
import { useRecentViz } from '../lib/recent'

const IDS = Object.keys(REC_INFO) as RecId[]
function layout(t: Trace) {
  const pos = new Map<number, { x: number; y: number }>(); let leaf = 0
  const go = (id: number): number => { const n = t.nodes[id]; if (!n.children.length) { const x = leaf++; pos.set(id, { x, y: n.depth }); return x } const xs = n.children.map(go); const x = (xs[0] + xs[xs.length - 1]) / 2; pos.set(id, { x, y: n.depth }); return x }
  if (t.nodes.length) go(0); return { pos, w: Math.max(1, leaf), d: t.maxDepth }
}
function TreeView({ t, step }: { t: Trace; step: number }) {
  const { pos, w, d } = useMemo(() => layout(t), [t]); const st = replay(t, step); const dx = Math.max(46, Math.min(80, 760 / w)), dy = 58; const OX = dx / 2 + 6; const W = w * dx + 12, H = d * dy + 40
  const cur = st.last ? st.last.id : -1; const seen = new Map<string, number>(); t.nodes.forEach((n) => { if (st.called.has(n.id)) seen.set(n.params, (seen.get(n.params) ?? 0) + 1) })
  return (
    <div className="overflow-auto rounded border border-line bg-white" style={{ maxHeight: 420 }}><svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 900), width: Math.max(W, 320) }} role="img" aria-label="Recursion tree">
      {t.nodes.filter((n) => n.parent !== null && st.called.has(n.id)).map((n) => { const a = pos.get(n.parent!)!, b = pos.get(n.id)!; return <line key={n.id} x1={OX + a.x * dx} y1={26 + a.y * dy} x2={OX + b.x * dx} y2={26 + b.y * dy} stroke="#94A3B8" strokeWidth="1.5" /> })}
      {t.nodes.filter((n) => st.called.has(n.id)).map((n) => { const p = pos.get(n.id)!; const ret = st.returned.has(n.id); const active = st.stack.includes(n.id); const dup = (seen.get(n.params) ?? 0) > 1; const fill = n.id === cur && !ret ? '#FEF3C7' : ret ? (n.base ? '#DCFCE7' : '#EFF6FF') : active ? '#DBEAFE' : '#fff'; const stroke = n.id === cur ? '#D97706' : dup ? '#DC2626' : n.base && ret ? '#16A34A' : '#2563EB'
        return <g key={n.id} transform={`translate(${OX + p.x * dx},${26 + p.y * dy})`}><rect x={-dx / 2 + 3} y={-19} width={dx - 6} height={38} rx={6} fill={fill} stroke={stroke} strokeWidth={n.id === cur ? 2.5 : 1.5} /><text y={-4} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#172033">{n.params.length > 14 ? n.params.slice(0, 13) + '…' : n.params}</text><text y={11} textAnchor="middle" fontSize="9.5" fill={ret ? '#15803D' : '#94A3B8'}>{ret ? `→ ${(n.ret ?? '').length > 12 ? (n.ret ?? '').slice(0, 11) + '…' : n.ret}` : '…'}</text></g> })}
    </svg></div>
  )
}
function Queens() {
  const [n, setN] = useState(4); const res = useMemo(() => nQueens(n), [n]); const steps = 'steps' in res ? res.steps : []; const p = usePlayer(steps.length, 350); const s = steps[Math.min(p.i, steps.length - 1)]
  return (
    <div className="space-y-3"><label className="text-sm">Board size n = <b>{n}</b><input type="range" min={1} max={6} value={n} onChange={(e) => { setN(Number(e.target.value)); p.reset() }} className="ml-2 w-40 accent-[#2563EB]" aria-label="Board size" /></label>
      {'error' in res ? <Note tone="warn">{res.error}</Note> : s && <><Controls p={p} len={steps.length} />
        <div className="grid gap-4 md:grid-cols-[auto_1fr]"><div className="inline-grid rounded border border-line" style={{ gridTemplateColumns: `repeat(${n}, 40px)` }} role="img" aria-label="Chessboard">{Array.from({ length: n * n }, (_, k) => { const r = Math.floor(k / n), c = k % n; const q = s.board[r] === c; const tr = s.row === r && s.col === c; const bg = tr ? (s.kind === 'conflict' ? '#FEE2E2' : s.kind === 'backtrack' ? '#FEF3C7' : '#DBEAFE') : (r + c) % 2 ? '#F1F5F9' : '#fff'; return <div key={k} className="flex h-10 w-10 items-center justify-center text-xl" style={{ background: bg, border: '1px solid #E2E8F0' }}>{q ? '♛' : tr && s.kind === 'conflict' ? '✕' : ''}</div> })}</div>
          <div className="card" aria-live="polite"><div className="label">Backtracking step</div><p className="prose-p">{s.msg}</p><p className="mt-2 text-sm text-mute">Solutions found so far: <b>{s.solutions}</b> · queens placed: {s.board.length}</p>{p.i === steps.length - 1 && <p className="mt-2 text-sm"><b>Total solutions for n = {n}: {(res as { solutions: number[][] }).solutions.length}</b> (known values: n=4→2, 5→10, 6→4).</p>}</div></div></>}</div>
  )
}
export default function Recursion() {
  useRecentViz('recursion', 'Recursion Visualizer', '/recursion')
  const [id, setId] = useState<RecId>('fibonacci'); const info = REC_INFO[id]; const [input, setInput] = useState(info.defaultInput)
  const res = useMemo(() => traceRec(id, input), [id, input]); const trace = 'nodes' in res ? res : null
  const len = trace ? trace.events.length + 1 : 0; const p = usePlayer(len, 600); const st = trace ? replay(trace, p.i) : null
  const cur = trace && st?.last ? trace.nodes[st.last.id] : null
  const depthNow = st?.stack.length ?? 0
  return (
    <Page title="Recursion Tree & Call Stack Visualizer" badge="Core feature 3" lead="Run real recursive functions and watch every call, return value, stack frame and the tree they build. The tree comes from executing the function, not from a picture.">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Example">{IDS.map((k) => <button key={k} role="tab" aria-selected={k === id} className={`badge ${k === id ? '!bg-brand !text-white' : ''}`} onClick={() => { setId(k); setInput(REC_INFO[k].defaultInput); p.reset() }}>{REC_INFO[k].name}</button>)}</div>
      <div className="max-w-xl"><label className="label" htmlFor="ri">Input — {info.inputHint}</label><input id="ri" className="input font-mono" value={input} onChange={(e) => { setInput(e.target.value); p.reset() }} aria-invalid={'error' in res} /></div>
      {'error' in res ? <Note tone="warn">{res.error}</Note> : trace && st && <>
        <Controls p={p} len={len} label="Event" />
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-3"><TreeView t={trace} step={p.i} />
            <div className="flex flex-wrap gap-3 text-xs text-mute"><span><i className="mr-1 inline-block h-3 w-3 rounded border border-[#D97706] bg-[#FEF3C7]" />current call</span><span><i className="mr-1 inline-block h-3 w-3 rounded border border-[#2563EB] bg-[#DBEAFE]" />waiting on its children (on the stack)</span><span><i className="mr-1 inline-block h-3 w-3 rounded border border-[#16A34A] bg-[#DCFCE7]" />base case returned</span><span><i className="mr-1 inline-block h-3 w-3 rounded border border-[#DC2626] bg-white" />repeated subproblem (red outline)</span></div>
            <div className="card" aria-live="polite"><div className="label">What just happened</div>{p.i === 0 ? <p className="prose-p">Press Play or Next. The first call will be <b>{trace.nodes[0].label}({trace.nodes[0].params})</b>.</p> : st.last?.type === 'call' && cur ? <p className="prose-p"><b>CALL</b> {cur.label}({cur.params}) at depth {cur.depth + 1}. Push a new stack frame.</p> : cur && <p className="prose-p"><b>RETURN</b> from {cur.label}({cur.params}) with value <b className="font-mono">{cur.ret}</b>{cur.note ? ` — ${cur.note}` : ''}. Pop its frame.</p>}
              {cur && st.last?.type === 'call' && <p className="mt-1 text-sm text-mute">Execution order: this is call #{cur.id + 1}.</p>}</div></div>
          <div className="space-y-3"><div className="card"><div className="label">Call stack (top first)</div>{st.stack.length === 0 ? <p className="text-sm text-mute">{p.i === 0 ? 'Empty' : 'Empty — all calls have returned'}</p> : <ol className="space-y-1">{[...st.stack].reverse().map((sid, k) => { const n = trace.nodes[sid]; return <li key={sid} className={`rounded border px-2 py-1 font-mono text-xs ${k === 0 ? 'border-[#D97706] bg-[#FEF3C7]' : 'border-line bg-white'}`}>{n.label}({n.params})</li> })}</ol>}</div>
            <div className="card grid grid-cols-3 gap-2 text-center"><div><div className="text-xl font-bold text-brand">{depthNow}</div><div className="text-[11px] text-mute">stack depth now</div></div><div><div className="text-xl font-bold text-brand">{trace.maxDepth}</div><div className="text-[11px] text-mute">max depth</div></div><div><div className="text-xl font-bold text-brand">{trace.calls}</div><div className="text-[11px] text-mute">total calls</div></div></div>
            <div className="card text-sm"><div className="font-semibold">{info.name}</div><div className="mt-1 flex flex-wrap gap-1.5"><Pill>time {info.time}</Pill><Pill>space {info.space}</Pill></div></div></div>
        </div>
        {p.i === len - 1 && <Note>Finished. Result: <b className="font-mono">{trace.result}</b></Note>}
        <Section title="How this works"><div className="card prose-p space-y-2"><p>{info.text}</p><p><b>Recursion vs iteration:</b> {info.iter}</p><p><b>Stack overflow:</b> every active call occupies a stack frame. If recursion goes too deep (or never reaches its base case) the stack runs out of memory — in practice at a depth of thousands to hundreds of thousands of calls depending on the language and frame size. Python’s default recursion limit is 1000 calls.</p><p><b>Repeated subproblems:</b> in naive Fibonacci the same call (e.g. n=2) appears many times. Memoized Fibonacci caches results so each n is computed once (try “Fibonacci (memoized)” and compare the number of calls).</p></div></Section>
      </>}
      <Section title="Backtracking: N-Queens"><Queens /></Section>
    </Page>
  )
}
