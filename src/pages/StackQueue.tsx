import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import ListRunner from '../components/ListRunner'
import { Cells } from '../components/Viz'
import { balanced, postfixEval, nextGreater } from '../engines/ds'
import { useRecentViz } from '../lib/recent'

function StackDemo() {
  const [cap, setCap] = useState(6); const [st, setSt] = useState<number[]>([]); const [v, setV] = useState('7'); const [log, setLog] = useState('Stack is empty (top = −1).'); const [hi, setHi] = useState<number | null>(null)
  const push = () => { const x = Number(v); if (!Number.isInteger(x)) { setLog('Enter a whole number to push.'); return } if (st.length >= cap) { setLog(`OVERFLOW: the stack is full (capacity ${cap}); push rejected.`); return } setSt([...st, x]); setHi(st.length); setLog(`push(${x}): top moves to index ${st.length}.`) }
  const pop = () => { if (!st.length) { setLog('UNDERFLOW: cannot pop from an empty stack.'); return } setLog(`pop() → ${st[st.length - 1]}; top moves to index ${st.length - 2}.`); setSt(st.slice(0, -1)); setHi(null) }
  const peek = () => { if (!st.length) { setLog('peek on an empty stack: nothing to return.'); return } setHi(st.length - 1); setLog(`peek() → ${st[st.length - 1]} (stack unchanged).`) }
  const cells = Array.from({ length: cap }, (_, i) => (i < st.length ? String(st[i]) : '·')); const marks: Record<number, string> = {}; if (st.length) marks[st.length - 1] = 'curr'; if (hi !== null && hi < st.length) marks[hi] = 'best'
  return <div className="card space-y-3"><div className="flex flex-wrap items-end gap-2"><label className="block"><span className="label">Value</span><input className="input !w-24 font-mono" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="btn-primary" onClick={push}>push</button><button className="btn-ghost" onClick={pop}>pop</button><button className="btn-ghost" onClick={peek}>peek</button><button className="btn-ghost" onClick={() => { setSt([]); setLog('Cleared.') }}>clear</button><label className="text-xs text-mute">capacity {cap}<input type="range" min={2} max={10} value={cap} onChange={(e) => { setCap(Number(e.target.value)); setSt((s) => s.slice(0, Number(e.target.value))) }} className="ml-2 accent-[#2563EB]" aria-label="Capacity" /></label></div>
    <Cells cells={cells} marks={marks} /><p className="text-xs text-mute">Array implementation — index 0 is the bottom, the blue cell is the top. All operations are O(1).</p><p className="text-sm" aria-live="polite">{log}</p></div>
}
type QKind = 'simple' | 'circular' | 'deque' | 'priority'
function QueueDemo() {
  const [kind, setKind] = useState<QKind>('circular'); const [cap, setCap] = useState(5); const [v, setV] = useState('4'); const [log, setLog] = useState('Queue is empty.')
  const [buf, setBuf] = useState<(number | null)[]>(Array(5).fill(null)); const [front, setFront] = useState(0); const [count, setCount] = useState(0); const [list, setList] = useState<number[]>([])
  const reset = (k = kind, c = cap) => { setBuf(Array(c).fill(null)); setFront(0); setCount(0); setList([]); setLog('Queue is empty.'); setKind(k); setCap(c) }
  const x = Number(v); const okv = Number.isInteger(x)
  const enq = (atFront = false) => {
    if (!okv) { setLog('Enter a whole number.'); return }
    if (kind === 'circular' || kind === 'simple') { if (count >= cap) { setLog(`FULL: capacity ${cap} reached.`); return } const rear = (front + count) % cap; if (kind === 'simple' && front + count >= cap) { setLog('Simple array queue: rear hit the end although cells at the front are free — this wasted space is why circular queues exist.'); return } const b = [...buf]; b[rear] = x; setBuf(b); setCount(count + 1); setLog(`enqueue(${x}) at index ${rear}${kind === 'circular' ? ` = (front ${front} + count ${count}) mod ${cap}` : ''}.`) }
    else if (kind === 'deque') { if (list.length >= cap) { setLog('FULL.'); return } setList(atFront ? [x, ...list] : [...list, x]); setLog(`${atFront ? 'push_front' : 'push_back'}(${x}).`) }
    else { if (list.length >= cap) { setLog('FULL.'); return } setList([...list, x].sort((a, b) => a - b)); setLog(`insert(${x}) — priority queue keeps the smallest value first (min-priority).`) }
  }
  const deq = (fromBack = false) => {
    if (kind === 'circular' || kind === 'simple') { if (!count) { setLog('EMPTY: nothing to dequeue (underflow).'); return } const b = [...buf]; setLog(`dequeue() → ${b[front]} from index ${front}.`); b[front] = null; setBuf(b); setFront((front + 1) % cap); setCount(count - 1) }
    else { if (!list.length) { setLog('EMPTY.'); return } if (kind === 'deque' && fromBack) { setLog(`pop_back() → ${list[list.length - 1]}.`); setList(list.slice(0, -1)) } else { setLog(`${kind === 'priority' ? 'extract-min' : kind === 'deque' ? 'pop_front' : 'dequeue'}() → ${list[0]}.`); setList(list.slice(1)) } }
  }
  const arrCells = buf.map((b) => (b === null ? '·' : String(b))); const marks: Record<number, string> = {}; if (count) { marks[front] = 'head'; marks[(front + count - 1) % cap] = 'curr' }
  return <div className="card space-y-3"><div className="flex flex-wrap gap-1.5">{(['simple', 'circular', 'deque', 'priority'] as const).map((k) => <button key={k} onClick={() => reset(k)} className={`badge ${k === kind ? '!bg-brand !text-white' : ''}`}>{k === 'simple' ? 'Simple queue' : k === 'circular' ? 'Circular queue' : k === 'deque' ? 'Deque' : 'Priority queue (min)'}</button>)}</div>
    <div className="flex flex-wrap items-end gap-2"><label className="block"><span className="label">Value</span><input className="input !w-24 font-mono" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="btn-primary" onClick={() => enq(false)}>{kind === 'deque' ? 'push_back' : kind === 'priority' ? 'insert' : 'enqueue'}</button>{kind === 'deque' && <button className="btn-ghost" onClick={() => enq(true)}>push_front</button>}<button className="btn-ghost" onClick={() => deq(false)}>{kind === 'deque' ? 'pop_front' : kind === 'priority' ? 'extract-min' : 'dequeue'}</button>{kind === 'deque' && <button className="btn-ghost" onClick={() => deq(true)}>pop_back</button>}<button className="btn-ghost" onClick={() => reset()}>clear</button></div>
    {kind === 'circular' || kind === 'simple' ? <><Cells cells={arrCells} marks={marks} /><p className="text-xs text-mute">front = {front}, size = {count}, capacity {cap}. “head” = front, blue = rear.{kind === 'circular' ? ' Indices wrap around with mod.' : ''}</p></> : <Cells cells={list.length ? list.map(String) : ['(empty)']} marks={list.length ? { 0: 'head' } : {}} />}
    <p className="text-sm" aria-live="polite">{log}</p></div>
}
export default function StackQueue() {
  useRecentViz('sq', 'Stack & Queue', '/stack-queue')
  const [par, setPar] = useState('{[()]}(('); const [pf, setPf] = useState('2 3 1 * + 9 -'); const [ng, setNg] = useState('4, 5, 2, 25, 7, 8')
  const pr = useMemo(() => balanced(par), [par]); const pe = useMemo(() => postfixEval(pf), [pf])
  const ngA = ng.split(/[\s,]+/).filter(Boolean).map(Number); const ngBad = !ngA.length || ngA.length > 12 || ngA.some((x) => !Number.isInteger(x))
  return (
    <Page title="Stack & Queue Visualizers" badge="Visualizer" lead="Interactive stacks and four kinds of queues, plus classic applications: balanced brackets, postfix evaluation and the monotonic stack.">
      <Section title="Stack (LIFO)"><StackDemo /></Section>
      <Section title="Queues (FIFO), circular queue, deque, priority queue"><QueueDemo /><p className="mt-2 text-sm text-mute">Queue using two stacks and stack using two queues are covered in the roadmap; the key idea is moving elements between the two structures to reverse their order. Priority queue here is shown as a sorted list for clarity — real implementations use a heap (see the Trees page) with O(log n) operations.</p></Section>
      <Section title="Balanced parentheses"><div className="space-y-3"><div className="max-w-md"><label className="label" htmlFor="pp">Expression (≤ 30 chars)</label><input id="pp" className="input font-mono" value={par} onChange={(e) => setPar(e.target.value)} /></div>{'error' in pr ? <Note tone="warn">{pr.error}</Note> : <><ListRunner key={par} steps={pr.steps} /><Note>Verdict: <b>{pr.ok ? 'balanced ✓' : 'NOT balanced ✗'}</b> · O(n) time, O(n) space.</Note></>}</div></Section>
      <Section title="Postfix (reverse Polish) expression evaluation"><div className="space-y-3"><div className="max-w-md"><label className="label" htmlFor="pf">Postfix tokens separated by spaces</label><input id="pf" className="input font-mono" value={pf} onChange={(e) => setPf(e.target.value)} /></div>{'error' in pe ? <Note tone="warn">{pe.error}</Note> : <><ListRunner key={pf} steps={pe.steps} /><Note>Value: <b>{pe.value}</b></Note></>}<p className="text-sm text-mute">Infix 2 + 3 × 1 − 9 is written 2 3 1 * + 9 − in postfix. Infix→postfix conversion uses a stack of operators with precedence rules (shunting-yard).</p></div></Section>
      <Section title="Monotonic stack: next greater element"><div className="space-y-3"><div className="max-w-md"><label className="label" htmlFor="ng">Array (≤ 12 numbers)</label><input id="ng" className="input font-mono" value={ng} onChange={(e) => setNg(e.target.value)} /></div>{ngBad ? <Note tone="warn">Enter 1–12 whole numbers.</Note> : <ListRunner key={ng} steps={nextGreater(ngA).steps} />}</div></Section>
      <div className="flex gap-1.5"><Pill>Stack ops O(1)</Pill><Pill>Queue ops O(1)</Pill><Pill>Priority queue (heap) O(log n)</Pill></div>
    </Page>
  )
}
