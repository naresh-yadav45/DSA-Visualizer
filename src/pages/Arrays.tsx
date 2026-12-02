import { useMemo, useState } from 'react'
import { Page, Note, Pill } from '../components/ui'
import ListRunner from '../components/ListRunner'
import { runArray, ARR_INFO, ArrId } from '../engines/ds'
import { useRecentViz } from '../lib/recent'
const IDS = Object.keys(ARR_INFO) as ArrId[]
export default function Arrays() {
  useRecentViz('arrays', 'Array Visualizer', '/arrays')
  const [id, setId] = useState<ArrId>('kadane'); const [text, setText] = useState(ARR_INFO.kadane.def); const info = ARR_INFO[id]
  const res = useMemo(() => runArray(id, text), [id, text])
  return (
    <Page title="Array Visualizer" badge="Visualizer" lead="Array techniques that turn O(n²) into O(n): Kadane, prefix sums, two pointers, sliding window, reversal and rotation.">
      <div className="flex flex-wrap gap-1.5" role="tablist">{IDS.map((k) => <button key={k} role="tab" aria-selected={k === id} className={`badge ${k === id ? '!bg-brand !text-white' : ''}`} onClick={() => { setId(k); setText(ARR_INFO[k].def) }}>{ARR_INFO[k].name.split(':')[0].split(' (')[0]}</button>)}</div>
      <div className="max-w-2xl"><label className="label" htmlFor="ai">Input — {info.hint}</label><input id="ai" className="input font-mono" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="flex gap-1.5"><Pill>{info.name}</Pill><Pill>time {info.time}</Pill><Pill>space {info.space}</Pill></div>
      {'error' in res ? <Note tone="warn">{res.error}</Note> : <><ListRunner key={id + text} steps={res.steps} /><Note>Answer: <b>{res.answer}</b></Note></>}
      <Note>Arrays: access O(1), search O(n) (O(log n) if sorted), insert/delete in the middle O(n) because later elements shift, append amortised O(1). Dynamic arrays double their capacity when full.</Note>
    </Page>
  )
}
