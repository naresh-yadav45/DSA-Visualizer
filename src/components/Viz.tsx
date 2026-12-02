import { TNode } from '../engines/ds'
export const MARK: Record<string, { bg: string; bd: string; txt: string }> = {
  curr: { bg: '#DBEAFE', bd: '#2563EB', txt: 'curr' }, best: { bg: '#DCFCE7', bd: '#16A34A', txt: '✓' }, restart: { bg: '#FEE2E2', bd: '#DC2626', txt: '!' }, prev: { bg: '#F1F5F9', bd: '#94A3B8', txt: 'prev' },
  add: { bg: '#FEF3C7', bd: '#D97706', txt: '' }, new: { bg: '#E0E7FF', bd: '#4F46E5', txt: 'new' }, extend: { bg: '#DBEAFE', bd: '#2563EB', txt: '' }, head: { bg: '#DBEAFE', bd: '#2563EB', txt: 'head' },
  slow: { bg: '#DBEAFE', bd: '#2563EB', txt: 'slow' }, fast: { bg: '#FEF3C7', bd: '#D97706', txt: 'fast' }, 'slow+fast': { bg: '#E0E7FF', bd: '#4F46E5', txt: 'slow+fast' }, next: { bg: '#F1F5F9', bd: '#64748B', txt: 'next' }, L: { bg: '#DBEAFE', bd: '#2563EB', txt: 'L' }, R: { bg: '#FEF3C7', bd: '#D97706', txt: 'R' },
}
export function Cells({ cells, marks, arrows = false }: { cells: string[]; marks: Record<number, string>; arrows?: boolean }) {
  return (
    <div className="flex flex-wrap items-end gap-1.5 py-2" role="list" aria-label="Elements">
      {cells.map((c, i) => { const m = marks[i] ? MARK[marks[i]] ?? MARK.curr : null; return (
        <div key={i} role="listitem" className="flex items-center gap-1.5"><div className="text-center"><div className="h-4 text-[10px] font-semibold" style={{ color: m?.bd ?? 'transparent' }}>{m ? (m.txt || marks[i]) : '.'}</div>
          <div className="flex h-11 min-w-11 items-center justify-center rounded border-2 px-2 font-mono text-sm font-semibold transition-colors" style={{ background: m?.bg ?? '#fff', borderColor: m?.bd ?? '#CBD5E1' }}>{c}</div><div className="text-[10px] text-mute">{i}</div></div>{arrows && i < cells.length - 1 && <span className="text-mute">→</span>}</div>) })}
    </div>
  )
}
export function Bars({ arr, cmp, act, sorted, h = 180, showVals = true }: { arr: number[]; cmp: number[]; act: number[]; sorted: number[]; h?: number; showVals?: boolean }) {
  const mx = Math.max(1, ...arr.map(Math.abs)); const n = arr.length; const set = new Set(sorted)
  return (
    <div className="flex items-end gap-px rounded border border-line bg-white p-2" style={{ height: h + 28 }} role="img" aria-label={`Array bars: ${arr.join(', ')}`}>
      {arr.map((v, i) => { const color = act.includes(i) ? '#F59E0B' : cmp.includes(i) ? '#2563EB' : set.has(i) ? '#16A34A' : '#94A3B8'; return (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end" style={{ height: '100%' }}><span className="mb-0.5 text-[9px] leading-none text-mute" style={{ display: showVals && n <= 30 ? 'block' : 'none' }}>{v}</span><div style={{ height: `${Math.max(3, (Math.abs(v) / mx) * h)}px`, background: color, width: '100%', transition: 'height .15s, background .15s' }} className="rounded-t-sm" /></div>) })}
    </div>
  )
}
export function layoutTree(root: TNode | null) {
  const pos = new Map<TNode, { x: number; y: number }>(); let xi = 0; let maxD = 0
  const walk = (n: TNode | null, d: number) => { if (!n) return; walk(n.l, d + 1); pos.set(n, { x: xi++, y: d }); maxD = Math.max(maxD, d); walk(n.r, d + 1) }; walk(root, 0)
  return { pos, w: xi, d: maxD + 1 }
}
export function TreeSvg({ root, hi = [], visited = [], note }: { root: TNode | null; hi?: number[]; visited?: number[]; note?: string }) {
  if (!root) return <div className="rounded border border-dashed border-line p-6 text-center text-sm text-mute">Empty tree — insert a value.</div>
  const { pos, w, d } = layoutTree(root); const dx = Math.min(54, 640 / Math.max(1, w)), dy = 56; const W = Math.max(300, w * dx + 40), H = d * dy + 30
  const edges: JSX.Element[] = []; const nodes: JSX.Element[] = []
  const walk = (n: TNode | null) => { if (!n) return; const p = pos.get(n)!; for (const c of [n.l, n.r]) if (c) { const q = pos.get(c)!; edges.push(<line key={`${n.v}-${c.v}`} x1={20 + p.x * dx} y1={20 + p.y * dy} x2={20 + q.x * dx} y2={20 + q.y * dy} stroke="#94A3B8" strokeWidth="1.5" />) } walk(n.l); walk(n.r)
    const on = hi.includes(n.v), seen = visited.includes(n.v); nodes.push(<g key={`n${n.v}`}><circle cx={20 + p.x * dx} cy={20 + p.y * dy} r={16} fill={on ? '#FEF3C7' : seen ? '#DCFCE7' : '#fff'} stroke={on ? '#D97706' : seen ? '#16A34A' : '#2563EB'} strokeWidth="2" /><text x={20 + p.x * dx} y={25 + p.y * dy} textAnchor="middle" fontSize="12" fontWeight="600" fill="#172033">{n.v}</text>{n.h !== undefined && <text x={20 + p.x * dx + 16} y={14 + p.y * dy} fontSize="9" fill="#64748B">h{n.h}</text>}</g>) }
  walk(root)
  return <div className="overflow-x-auto rounded border border-line bg-white"><svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 640), width: '100%', maxHeight: 340 }} role="img" aria-label={note ?? 'Binary tree'}>{edges}{nodes}</svg></div>
}
