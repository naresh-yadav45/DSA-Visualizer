import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { Bars } from '../components/Viz'
import { SORTS, SORT_IDS, SortId, runSort, validateInput, makeInput } from '../engines/sorting'
import { useRecentViz } from '../lib/recent'

export default function Sorting() {
  useRecentViz('sorting', 'Sorting Lab', '/sorting')
  const [id, setId] = useState<SortId>('bubble'); const [text, setText] = useState('29, 10, 14, 37, 13, 5, 22, 8'); const [n, setN] = useState(12)
  const parsed = useMemo(() => validateInput(text, id), [text, id]); const info = SORTS[id].info
  const run = useMemo(() => ('arr' in parsed ? runSort(id, parsed.arr) : null), [parsed, id])
  const steps = run?.steps ?? []; const p = usePlayer(steps.length, 450); const s = steps[Math.min(p.i, steps.length - 1)]
  const gen = (k: Parameters<typeof makeInput>[0]) => { setText(makeInput(k, n).join(', ')); p.reset() }
  return (
    <Page title="Sorting Lab" badge="Visualizer" lead="Ten sorting algorithms running for real on your array. Every bar movement is a recorded compare, swap or write.">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Algorithm">{SORT_IDS.map((k) => <button key={k} role="tab" aria-selected={k === id} onClick={() => { setId(k); p.reset() }} className={`badge ${k === id ? '!bg-brand !text-white' : ''}`}>{SORTS[k].info.name.split(' (')[0]}</button>)}</div>
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div><label className="label" htmlFor="arr">Array (comma or space separated, up to 60 whole numbers, −999…999)</label><input id="arr" className="input font-mono" value={text} onChange={(e) => { setText(e.target.value); p.reset() }} aria-invalid={'error' in parsed} /></div>
        <div className="flex flex-wrap items-end gap-2"><label className="text-xs text-mute">Size {n}<input type="range" min={3} max={50} value={n} onChange={(e) => setN(Number(e.target.value))} className="ml-2 w-28 accent-[#2563EB]" aria-label="Array size" /></label>
          <button className="btn-ghost" onClick={() => gen('random')}>Random</button><button className="btn-ghost" onClick={() => gen('sorted')}>Sorted</button><button className="btn-ghost" onClick={() => gen('reversed')}>Reversed</button><button className="btn-ghost" onClick={() => gen('nearly')}>Nearly sorted</button><button className="btn-ghost" onClick={() => gen('few')}>Few unique</button></div>
      </div>
      {'error' in parsed && <Note tone="warn">{parsed.error}</Note>}
      {s && <>
        <Controls p={p} len={steps.length} />
        <Bars arr={s.arr} cmp={s.cmp} act={s.act} sorted={s.sorted} />
        <div className="flex flex-wrap gap-4 text-xs text-mute"><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />comparing</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />swap / write</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#16A34A]" />in final position</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#94A3B8]" />unsorted</span></div>
        <div className="grid gap-4 md:grid-cols-[1fr_320px]">
          <div className="space-y-3"><div className="card" aria-live="polite"><div className="label">Current operation</div><p className="prose-p">{s.msg}</p>{s.aux && <p className="mt-2 font-mono text-xs text-mute">count[] = [{s.aux.join(', ')}]</p>}</div>
            <div className="card"><div className="label">Pseudocode</div><ol className="font-mono text-[13px] leading-6">{info.pseudo.map((l, i) => <li key={i} className={`whitespace-pre rounded px-2 ${s.line === i + 1 ? 'bg-brand-soft font-semibold text-brand-dark' : ''}`}>{l}</li>)}</ol></div></div>
          <div className="space-y-3"><div className="card grid grid-cols-3 gap-2 text-center"><div><div className="text-2xl font-bold text-brand">{s.comparisons}</div><div className="text-xs text-mute">comparisons</div></div><div><div className="text-2xl font-bold text-brand">{s.swaps}</div><div className="text-xs text-mute">swaps</div></div><div><div className="text-2xl font-bold text-brand">{s.writes}</div><div className="text-xs text-mute">writes</div></div></div>
            <div className="card space-y-1 text-sm"><div className="font-semibold">{info.name}</div><div>Best <b>{info.best}</b> · Average <b>{info.avg}</b> · Worst <b>{info.worst}</b></div><div>Space <b>{info.space}</b></div><div className="flex gap-1.5"><Pill>{info.stable ? 'Stable' : 'Not stable'}</Pill><Pill>{info.inPlace ? 'In-place' : 'Out-of-place'}</Pill></div><p className="text-xs leading-5 text-mute">{info.note}</p></div></div>
        </div>
        {p.i === steps.length - 1 && run && <Note>Finished: {run.comparisons} comparisons, {run.swaps} swaps, {run.writes} writes → sorted array [{run.result.join(', ')}].</Note>}
      </>}
      <Section title="Stable vs unstable, in-place vs out-of-place"><div className="card prose-p space-y-2"><p><b>Stable</b> means equal keys keep their original relative order (important when sorting records by one field after another). Stable here: bubble, insertion, merge, counting (in its prefix-sum form), radix, bucket (with a stable inner sort). Not stable: selection, quick, heap, shell.</p><p><b>In-place</b> means only O(1) (or O(log n) stack) extra memory. In-place: bubble, selection, insertion, quick, heap, shell. Out-of-place: merge (O(n)), counting (O(k)), radix, bucket.</p><p><b>Counters:</b> “comparisons” = element-vs-element tests, “swaps” = exchanges of two array slots, “writes” = single assignments (merge, counting, shifts in insertion sort). Counting sort makes 0 comparisons.</p></div></Section>
      <Section title="All algorithms at a glance"><div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Stable</th><th>In-place</th></tr></thead><tbody>{SORT_IDS.map((k) => { const x = SORTS[k].info; return <tr key={k}><td className="font-medium">{x.name}</td><td>{x.best}</td><td>{x.avg}</td><td>{x.worst}</td><td>{x.space}</td><td>{x.stable ? 'Yes' : 'No'}</td><td>{x.inPlace ? 'Yes' : 'No'}</td></tr> })}</tbody></table></div></Section>
    </Page>
  )
}
