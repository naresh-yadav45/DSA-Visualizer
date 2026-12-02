import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { TreeSvg, Cells } from '../components/Viz'
import { TNode, bstInsert, bstDelete, traversal, height, diameter, isBalanced, avlInsert, heapOp, isHeap, HeapStep } from '../engines/ds'
import { useRecentViz } from '../lib/recent'

const nums = (s: string) => s.split(/[\s,]+/).filter(Boolean).map(Number)
const build = (vals: number[], avl: boolean) => { let r: TNode | null = null; const logs: string[] = []; for (const v of vals) { if (avl) { const x = avlInsert(r, v); r = x.root; logs.push(...x.log.filter((l) => l.includes('rotate'))) } else r = bstInsert(r, v).root } return { r, logs } }
const arrToTree = (a: number[], i = 0): TNode | null => (i < a.length ? { v: a[i], l: arrToTree(a, 2 * i + 1), r: arrToTree(a, 2 * i + 2) } : null)
const TravName = { in: 'Inorder (left, node, right)', pre: 'Preorder (node, left, right)', post: 'Postorder (left, right, node)', level: 'Level-order (BFS)' } as const
function Bst({ avl }: { avl: boolean }) {
  const [text, setText] = useState(avl ? '10, 20, 30, 40, 50, 25' : '50, 30, 70, 20, 40, 60, 80'); const [v, setV] = useState('35'); const [log, setLog] = useState<string[]>([]); const [path, setPath] = useState<number[]>([]); const [tv, setTv] = useState<'in' | 'pre' | 'post' | 'level'>('in')
  const initial = useMemo(() => build(nums(text), avl), [text, avl]); const bad = nums(text).length > 15 || nums(text).some((x) => !Number.isInteger(x))
  const [tree, setTree] = useState<TNode | null>(null); const [custom, setCustom] = useState(false); const root = custom ? tree : initial.r
  const order = traversal(root, tv); const tp = usePlayer(order.length, 500)
  const act = (fn: () => void) => { if (!custom) setCustom(true); fn() }
  const base = () => (custom ? tree : initial.r)
  const ins = () => { const x = Number(v); if (!Number.isInteger(x)) { setLog(['Enter a whole number.']); return } act(() => { if (avl) { const r = avlInsert(base(), x); setTree(r.root); setLog(r.log); setPath([x]) } else { const r = bstInsert(base(), x); setTree(r.root); setPath(r.path.concat(r.dup ? [] : [x])); setLog([r.dup ? `${x} already exists — BST keeps unique keys.` : `Path from the root: ${r.path.join(' → ') || '(empty tree)'} → insert ${x} as a new leaf.`]) } tp.reset() }) }
  const find = () => { const x = Number(v); const p: number[] = []; let c = base(); while (c) { p.push(c.v); if (x === c.v) break; c = x < c.v ? c.l : c.r } setPath(p); setLog([c ? `Found ${x} after visiting ${p.join(' → ')} (${p.length} comparisons).` : `${x} not found. Visited ${p.join(' → ') || '(empty)'} then reached a null child.`]) }
  const del = () => { const x = Number(v); const r = bstDelete(base(), x); act(() => { setTree(r.root); setPath([]); setLog([r.found ? `Deleted ${x}: ${r.kind}.` : `${x} is not in the tree.`]); tp.reset() }) }
  return (
    <div className="space-y-3">
      <div className="max-w-xl"><label className="label" htmlFor={`bt${avl}`}>Build tree by inserting (≤ 15 numbers, in this order)</label><input id={`bt${avl}`} className="input font-mono" value={text} onChange={(e) => { setText(e.target.value); setCustom(false); setPath([]); setLog([]) }} /></div>
      {bad && <Note tone="warn">Use up to 15 whole numbers.</Note>}
      <div className="flex flex-wrap items-end gap-2"><label className="block"><span className="label">Value</span><input className="input !w-24 font-mono" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="btn-primary" onClick={ins}>Insert</button>{!avl && <><button className="btn-ghost" onClick={find}>Search</button><button className="btn-ghost" onClick={del}>Delete</button></>}<button className="btn-ghost" onClick={() => { setCustom(false); setPath([]); setLog([]) }}>Reset to input</button></div>
      <TreeSvg root={root} hi={path} visited={tp.i > 0 || tp.playing ? order.slice(0, tp.i + 1) : []} />
      {log.length > 0 && <div className="card" aria-live="polite"><div className="label">What happened</div>{log.map((l, i) => <p key={i} className="prose-p">{l}</p>)}</div>}
      <div className="card grid grid-cols-2 gap-2 text-center sm:grid-cols-4"><div><div className="text-xl font-bold text-brand">{height(root)}</div><div className="text-[11px] text-mute">height (nodes on longest path)</div></div><div><div className="text-xl font-bold text-brand">{order.length}</div><div className="text-[11px] text-mute">nodes</div></div><div><div className="text-xl font-bold text-brand">{diameter(root)}</div><div className="text-[11px] text-mute">diameter (edges)</div></div><div><div className="text-xl font-bold text-brand">{isBalanced(root) ? 'yes' : 'no'}</div><div className="text-[11px] text-mute">height-balanced</div></div></div>
      {avl && initial.logs.length > 0 && !custom && <Note>While building from your input, these rotations happened: {initial.logs.join(' · ')}</Note>}
      <div className="card space-y-2"><div className="flex flex-wrap gap-1.5">{(['in', 'pre', 'post', 'level'] as const).map((k) => <button key={k} className={`badge ${k === tv ? '!bg-brand !text-white' : ''}`} onClick={() => { setTv(k); tp.reset() }}>{TravName[k]}</button>)}</div>
        <Controls p={tp} len={order.length} label="Visit" /><Cells cells={order.map(String)} marks={Object.fromEntries(order.map((_, i) => [i, i === tp.i ? 'curr' : i < tp.i ? 'best' : '']).filter(([, m]) => m))} /><p className="text-xs text-mute">Traversal order: {order.join(', ') || '—'}{tv === 'in' ? ' (sorted order for a BST)' : ''}. Visited nodes turn green in the tree.</p></div>
    </div>
  )
}
function Heap() {
  const [min, setMin] = useState(true); const [arr, setArr] = useState<number[]>([3, 9, 5, 12, 10, 8]); const [v, setV] = useState('2'); const [steps, setSteps] = useState<HeapStep[]>([]); const [build, setBuild] = useState('9, 4, 7, 1, 8, 2, 3, 6')
  const p = usePlayer(steps.length, 700); const s = steps[Math.min(p.i, steps.length - 1)]; const shown = s ? s.arr : arr; const hi = s ? s.hi : []
  const run = (op: 'insert' | 'extract' | 'build', input = arr) => { const x = Number(v); if (op === 'insert' && !Number.isInteger(x)) return; if (op === 'insert' && arr.length >= 15) return; const r = heapOp(input, op, x, min); setArr(r.arr); setSteps(r.steps); p.reset(); }
  const toggleType = () => { const m = !min; setMin(m); const r = heapOp(arr, 'build', 0, m); setArr(r.arr); setSteps(r.steps); p.reset() }
  return (
    <div className="space-y-3"><div className="flex flex-wrap items-end gap-2"><button className="btn-ghost" onClick={toggleType}>{min ? 'Min-heap' : 'Max-heap'} (click to switch)</button><label className="block"><span className="label">Value</span><input className="input !w-24 font-mono" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="btn-primary" onClick={() => run('insert')}>Insert</button><button className="btn-ghost" onClick={() => run('extract')}>Extract {min ? 'min' : 'max'}</button><button className="btn-ghost" onClick={() => { setArr([]); setSteps([]); p.reset() }}>Clear</button></div>
      <div className="flex flex-wrap items-end gap-2"><div className="max-w-sm flex-1"><label className="label" htmlFor="hb">Build heap from an unordered array (heapify, O(n))</label><input id="hb" className="input font-mono" value={build} onChange={(e) => setBuild(e.target.value)} /></div><button className="btn-ghost" onClick={() => { const a = nums(build); if (!a.length || a.length > 15 || a.some((x) => !Number.isInteger(x))) return; setArr(a); const r = heapOp(a, 'build', 0, min); setSteps(r.steps); setArr(r.arr); p.reset() }}>Heapify</button></div>
      {steps.length > 0 && <Controls p={p} len={steps.length} />}
      <TreeSvg root={arrToTree(shown)} hi={hi.map((i) => shown[i])} /><div className="card"><Cells cells={shown.map(String)} marks={Object.fromEntries(hi.map((i) => [i, 'curr']))} /><p className="text-xs text-mute">Array layout: children of index i are 2i+1 and 2i+2; parent is ⌊(i−1)/2⌋. Heap property holds: <b>{isHeap(shown, min) ? 'yes' : 'in progress'}</b>.</p></div>
      {s && <div className="card" aria-live="polite"><div className="label">Current operation</div><p className="prose-p">{s.msg}</p></div>}
      <Note>Binary heap: peek O(1), insert O(log n) (O(1) average on random data), extract O(log n), build-heap O(n). Heap sort = build a max-heap, then repeatedly extract the max — O(n log n), in place.</Note></div>
  )
}
export default function Trees() {
  useRecentViz('trees', 'Tree Visualizer', '/trees'); const [tab, setTab] = useState<'bst' | 'avl' | 'heap'>('bst')
  return (
    <Page title="Trees & Heaps Visualizer" badge="Visualizer" lead="Binary search trees, AVL trees with rotations, and binary heaps — build them, change them and traverse them.">
      <div className="flex gap-1.5" role="tablist">{([['bst', 'Binary search tree'], ['avl', 'AVL tree (rotations)'], ['heap', 'Heap']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={`badge ${tab === k ? '!bg-brand !text-white' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'bst' && <Bst key="bst" avl={false} />}{tab === 'avl' && <Bst key="avl" avl />}{tab === 'heap' && <Heap />}
      <Section title="Remember"><div className="card prose-p"><p><b>BST:</b> insert/search/delete cost O(h): O(log n) when balanced, O(n) for sorted input (try inserting 1,2,3,4,5,6 and watch the tree become a chain). <b>AVL:</b> keeps heights of siblings within 1 using LL/RR/LR/RL rotations, so h = O(log n) always (try 10,20,30). <b>Delete in a BST:</b> leaf → remove; one child → replace by child; two children → copy inorder successor, then delete it.</p><div className="mt-2 flex flex-wrap gap-1.5"><Pill>Tries, segment trees, Fenwick trees, B-trees and Red-Black trees are explained in Roadmap Level 10 (no interactive visualizer yet).</Pill></div></div></Section>
    </Page>
  )
}
