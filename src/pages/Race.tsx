import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { Bars } from '../components/Viz'
import { SORTS, SORT_IDS, SortId, runSort, makeInput, validateInput, timeSort } from '../engines/sorting'
import { useRecentViz } from '../lib/recent'

type Kind = 'random' | 'sorted' | 'reversed' | 'nearly' | 'few' | 'custom'
const WHY: Record<Kind, string> = {
  sorted: 'Already sorted: bubble (with its early exit) and insertion finish in about n comparisons. Selection still does n(n−1)/2 comparisons. Quick sort with a last-element pivot is at its WORST case (every partition is lopsided → n(n−1)/2 comparisons). Merge and heap sort stay near n log n.',
  reversed: 'Reverse-sorted: the worst case for bubble and insertion (every pair is out of order → n(n−1)/2 swaps/shifts) and for quick sort with this pivot. Merge and heap sort are unaffected.',
  random: 'Random data is the “typical” case: the O(n²) sorts do roughly n²/4 swaps while merge, quick and heap sort do about n log n work. Quick sort usually wins on real machines because of its tight inner loop.',
  nearly: 'Nearly sorted: insertion sort shines (cost ≈ n + number of inversions), bubble also does few passes; merge/heap don’t care. This is why hybrid sorts use insertion sort on almost-sorted or tiny runs.',
  few: 'Few distinct values: counting/bucket sort exploit the tiny key range. Quick sort with Lomuto partitioning degrades because equal keys all land on one side. Stable O(n log n) sorts are unaffected.',
  custom: 'Your own array — compare the operation counts to see which algorithm’s cost model fits your data.',
}
export default function Race() {
  useRecentViz('race', 'Sorting Race', '/race')
  const [sel, setSel] = useState<SortId[]>(['bubble', 'insertion', 'merge', 'quick']); const [kind, setKind] = useState<Kind>('random'); const [n, setN] = useState(24); const [seed, setSeed] = useState(0.42); const [custom, setCustom] = useState('9, 3, 7, 1, 8, 2, 6, 4, 5')
  const data = useMemo(() => (kind === 'custom' ? validateInput(custom) : { arr: makeInput(kind, n, seed) }), [kind, n, seed, custom])
  const runs = useMemo(() => ('arr' in data ? sel.map((id) => ({ id, r: runSort(id, data.arr) })) : []), [data, sel])
  const maxLen = Math.max(1, ...runs.map((x) => x.r.steps.length)); const p = usePlayer(maxLen, 120)
  const toggle = (id: SortId) => { setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); p.reset() }
  const [bench, setBench] = useState<{ n: number; rows: { id: SortId; ms: number; ops: number }[] } | null>(null); const [bn, setBn] = useState(2000); const [busy, setBusy] = useState(false)
  const runBench = () => { setBusy(true); setTimeout(() => { const arr = Array.from({ length: bn }, () => Math.floor(Math.random() * bn * 10)); const rows = sel.map((id) => { const ref = runSort(id, arr, false); return { id, ms: timeSort(id, arr, 5), ops: ref.comparisons + ref.swaps + ref.writes } }); setBench({ n: bn, rows }); setBusy(false) }, 30) }
  const done = runs.filter((x) => p.i >= x.r.steps.length - 1).length
  const ranking = [...runs].sort((a, b) => a.r.comparisons + a.r.swaps + a.r.writes - (b.r.comparisons + b.r.swaps + b.r.writes))
  return (
    <Page title="Sorting Algorithm Race" badge="Core feature 1" lead="Run several sorting algorithms on the same input at the same time. The race advances one primitive operation (compare, swap or write) per tick, so longer bars of work really take longer.">
      <Note>Race progress is measured in <b>recorded operations</b>, which is reproducible. Runtime in milliseconds is only shown in the separate benchmark below, on large arrays, and varies with your device and browser.</Note>
      <div className="flex flex-wrap gap-1.5" aria-label="Choose algorithms">{SORT_IDS.map((k) => <button key={k} onClick={() => toggle(k)} aria-pressed={sel.includes(k)} className={`badge ${sel.includes(k) ? '!bg-brand !text-white' : ''}`}>{sel.includes(k) ? '✓ ' : ''}{SORTS[k].info.name.split(' (')[0]}</button>)}</div>
      {sel.length < 2 && <Note tone="warn">Select at least two algorithms to race.</Note>}
      <div className="grid gap-3 md:grid-cols-[auto_1fr]"><div className="flex flex-wrap items-end gap-2"><label className="block"><span className="label">Dataset</span><select className="input" value={kind} onChange={(e) => { setKind(e.target.value as Kind); p.reset() }}><option value="random">Random</option><option value="sorted">Already sorted</option><option value="reversed">Reverse sorted</option><option value="nearly">Nearly sorted</option><option value="few">Few unique values</option><option value="custom">Custom…</option></select></label>
        {kind !== 'custom' && <><label className="block"><span className="label">Size {n}</span><input type="range" min={5} max={40} value={n} onChange={(e) => { setN(Number(e.target.value)); p.reset() }} className="accent-[#2563EB]" aria-label="Array size" /></label><button className="btn-ghost" onClick={() => { setSeed(Math.random()); p.reset() }}>New data</button></>}</div>
        {kind === 'custom' && <div><label className="label" htmlFor="rc">Custom array (up to 60 numbers; counting/radix need non-negative)</label><input id="rc" className="input font-mono" value={custom} onChange={(e) => { setCustom(e.target.value); p.reset() }} /></div>}</div>
      {'error' in data && <Note tone="warn">{data.error}</Note>}
      {runs.some((x) => SORTS[x.id].info.needsNonNeg) && 'arr' in data && data.arr.some((v) => v < 0) && <Note tone="warn">Counting and radix sort need non-negative numbers; they were skipped for this input.</Note>}
      {runs.length >= 2 && <>
        <Controls p={p} len={maxLen} label="Tick" />
        <div className="grid gap-3 md:grid-cols-2">{runs.map(({ id, r }) => { const st = r.steps[Math.min(p.i, r.steps.length - 1)]; const fin = p.i >= r.steps.length - 1; return (
          <div key={id} className="card space-y-2"><div className="flex items-center justify-between gap-2"><div className="font-semibold">{SORTS[id].info.name.split(' (')[0]}</div>{fin ? <span className="badge-ok">finished ({r.steps.length - 1} ops)</span> : <span className="badge">{Math.round((p.i / Math.max(1, r.steps.length - 1)) * 100)}%</span>}</div>
            <Bars arr={st.arr} cmp={st.cmp} act={st.act} sorted={st.sorted} h={90} showVals={false} /><div className="flex justify-between text-xs text-mute"><span>cmp {st.comparisons}</span><span>swaps {st.swaps}</span><span>writes {st.writes}</span><span>{SORTS[id].info.avg}</span></div></div>) })}</div>
        {done > 0 && <Note>{done}/{runs.length} finished. Total operations (comparisons + swaps + writes), fewest first: {ranking.map((x, i) => `${i + 1}. ${SORTS[x.id].info.name.split(' (')[0]} — ${x.r.comparisons + x.r.swaps + x.r.writes}`).join('  ·  ')}</Note>}
        <Section title="Why do they perform differently here?"><div className="card prose-p">{WHY[kind]}</div></Section>
        <Section title="Complexity of the selected algorithms"><div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Properties</th></tr></thead><tbody>{runs.map(({ id }) => { const x = SORTS[id].info; return <tr key={id}><td className="font-medium">{x.name}</td><td>{x.best}</td><td>{x.avg}</td><td>{x.worst}</td><td>{x.space}</td><td><Pill>{x.stable ? 'stable' : 'unstable'}</Pill> <Pill>{x.inPlace ? 'in-place' : 'extra memory'}</Pill></td></tr> })}</tbody></table></div></Section>
      </>}
      <Section title="Measured runtime benchmark (optional)">
        <div className="card space-y-3"><p className="text-sm text-mute">Runs each selected algorithm 5× on the same random array and reports the median wall-clock time of the real algorithm code (without animation recording). Timers are coarse and JIT warm-up matters, so treat the result as a rough guide for <b>large</b> n only — and different on every device. Operation counts are exact and reproducible.</p>
          <div className="flex flex-wrap items-end gap-3"><label className="block"><span className="label">Array size</span><select className="input" value={bn} onChange={(e) => setBn(Number(e.target.value))}>{[500, 1000, 2000, 5000, 10000].map((v) => <option key={v}>{v}</option>)}</select></label><button className="btn-primary" disabled={busy || sel.length === 0} onClick={runBench}>{busy ? 'Running…' : 'Run benchmark'}</button></div>
          {bench && <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>Algorithm</th><th>Median time (n = {bench.n})</th><th>Operations (cmp + swaps + writes)</th></tr></thead><tbody>{[...bench.rows].sort((a, b) => a.ms - b.ms).map((r) => <tr key={r.id}><td>{SORTS[r.id].info.name.split(' (')[0]}</td><td>{r.ms < 0.05 ? '< 0.05 ms (below timer resolution)' : r.ms.toFixed(2) + ' ms'}</td><td>{r.ops.toLocaleString()}</td></tr>)}</tbody></table><p className="mt-2 text-xs text-mute">Measured just now in your browser; not stored anywhere.</p></div>}</div>
      </Section>
    </Page>
  )
}
