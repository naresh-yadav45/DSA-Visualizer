import { useMemo, useState } from 'react'
import { Page, Note } from '../components/ui'
import ListRunner from '../components/ListRunner'
import { runList, LlOp } from '../engines/ds'
import { useRecentViz } from '../lib/recent'
const OPS: [LlOp, string][] = [['insertHead', 'Insert at head'], ['insertTail', 'Insert at tail'], ['insertAt', 'Insert at position'], ['delete', 'Delete value'], ['reverse', 'Reverse'], ['middle', 'Find middle (slow/fast)'], ['cycle', 'Detect cycle (Floyd)'], ['merge', 'Merge two sorted lists']]
export default function LinkedList() {
  useRecentViz('ll', 'Linked List Visualizer', '/linked-list')
  const [list, setList] = useState('3, 8, 15, 21'); const [list2, setList2] = useState('2, 9, 30'); const [op, setOp] = useState<LlOp>('reverse'); const [val, setVal] = useState('10'); const [pos, setPos] = useState('1')
  const nums = (s: string) => s.split(/[\s,]+/).filter(Boolean).map(Number)
  const a = nums(list); const bad = a.length > 10 || a.some((x) => !Number.isInteger(x)) || nums(list2).some((x) => !Number.isInteger(x))
  const res = useMemo(() => (bad ? { error: 'Use up to 10 whole numbers per list.' } : runList(op, a, Number(val), Number(pos), nums(list2))), [list, list2, op, val, pos, bad]) // eslint-disable-line
  const [cur, setCur] = useState<number[] | null>(null)
  return (
    <Page title="Linked List Visualizer" badge="Visualizer" lead="Singly linked list operations with animated pointers: prev / curr / next, slow / fast, head and new nodes.">
      <div className="flex flex-wrap gap-1.5" role="tablist">{OPS.map(([k, l]) => <button key={k} role="tab" aria-selected={k === op} className={`badge ${k === op ? '!bg-brand !text-white' : ''}`} onClick={() => setOp(k)}>{l}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-4"><div className="sm:col-span-2"><label className="label" htmlFor="ll1">List (head first)</label><input id="ll1" className="input font-mono" value={list} onChange={(e) => setList(e.target.value)} /></div>
        {['insertHead', 'insertTail', 'insertAt', 'delete'].includes(op) && <div><label className="label" htmlFor="llv">Value</label><input id="llv" className="input font-mono" value={val} onChange={(e) => setVal(e.target.value)} /></div>}
        {op === 'insertAt' && <div><label className="label" htmlFor="llp">Position</label><input id="llp" className="input font-mono" value={pos} onChange={(e) => setPos(e.target.value)} /></div>}
        {op === 'cycle' && <div><label className="label" htmlFor="llc">Tail links back to index (−1 = none)</label><input id="llc" className="input font-mono" value={pos} onChange={(e) => setPos(e.target.value)} /></div>}
        {op === 'merge' && <div className="sm:col-span-2"><label className="label" htmlFor="ll2">Second sorted list</label><input id="ll2" className="input font-mono" value={list2} onChange={(e) => setList2(e.target.value)} /></div>}</div>
      {'error' in res ? <Note tone="warn">{res.error}</Note> : <><ListRunner key={op + list + list2 + val + pos} steps={res.steps} arrows /><div className="flex flex-wrap items-center gap-3"><Note>Result: <b>{res.answer}</b></Note>{['insertHead', 'insertTail', 'insertAt', 'delete', 'reverse'].includes(op) && res.list && <button className="btn-ghost" onClick={() => { setCur(res.list); setList(res.list.join(', ')) }}>Use result as the new list</button>}</div></>}
      <Note>Singly linked list: insert at head O(1), insert/delete after a known node O(1), search/access O(n). Real nodes live anywhere in memory; “→” is a pointer. A tail pointer makes insert-at-tail O(1); a doubly linked list also supports O(1) deletion given the node. {cur ? '' : ''}</Note>
    </Page>
  )
}
