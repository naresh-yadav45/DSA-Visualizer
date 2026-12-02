import { useMemo, useState } from 'react'
import { Page, Section, Note, Pill } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { Cells } from '../components/Viz'
import { runSearch, runMatrix, SearchId, SEARCH_INFO } from '../engines/searching'
import { useRecentViz } from '../lib/recent'

const IDS = Object.keys(SEARCH_INFO) as SearchId[]
const DEF: Record<SearchId, [string, string]> = { linear: ['7, 3, 9, 1, 5, 8', '5'], binary: ['1, 3, 5, 7, 9, 11, 13, 15', '11'], binrec: ['1, 3, 5, 7, 9, 11, 13, 15', '13'], lower: ['1, 2, 2, 2, 3, 5, 8', '2'], upper: ['1, 2, 2, 2, 3, 5, 8', '2'], rotated: ['4, 5, 6, 7, 0, 1, 2', '0'], matrix: ['1,4,7,11; 2,5,8,12; 3,6,9,16; 10,13,14,17', '9'], answer: ['', '50'] }
export default function Searching() {
  useRecentViz('searching', 'Searching Visualizer', '/searching')
  const [id, setId] = useState<SearchId>('binary'); const [text, setText] = useState(DEF.binary[0]); const [target, setTarget] = useState(DEF.binary[1])
  const parsed = useMemo(() => {
    const t = Number(target); if (!Number.isInteger(t)) return { error: 'Target must be a whole number.' }
    if (id === 'matrix') { const rows = text.split(';').map((r) => r.split(/[\s,]+/).filter(Boolean).map(Number)); if (!rows.length || rows.some((r) => !r.length || r.length !== rows[0].length || r.some((x) => !Number.isInteger(x)))) return { error: 'Matrix: rows separated by “;”, equal-length rows of whole numbers.' }; if (rows.length > 6 || rows[0].length > 8) return { error: 'Use at most 6 rows and 8 columns.' }; if (rows.some((r) => r.some((x, i) => i && r[i - 1] > x)) || rows[0].some((_, c) => rows.some((r, i) => i && rows[i - 1][c] > r[c]))) return { error: 'Rows and columns must both be sorted ascending.' }; return { out: runMatrix(rows, t) } }
    if (id === 'answer') { if (t < 0 || t > 100000) return { error: 'Enter n between 0 and 100000.' }; return { out: runSearch(id, [], t) } }
    const a = text.split(/[\s,]+/).filter(Boolean).map(Number); if (!a.length) return { error: 'Enter at least one number.' }; if (a.length > 24 || a.some((x) => !Number.isInteger(x))) return { error: 'Use up to 24 whole numbers.' }
    if (id !== 'linear' && id !== 'rotated' && a.some((x, i) => i && a[i - 1] > x)) return { error: `${SEARCH_INFO[id].name} needs a sorted (ascending) array. Sort it first, or use Linear Search.` }
    if (id === 'rotated' && new Set(a).size !== a.length) return { error: 'This variant assumes distinct values.' }
    return { out: runSearch(id, a, t) }
  }, [id, text, target])
  const out = 'out' in parsed ? parsed.out : null; const steps = out?.steps ?? []; const p = usePlayer(steps.length, 800); const s = steps[Math.min(p.i, steps.length - 1)]; const info = SEARCH_INFO[id]
  const marks: Record<number, string> = {}; if (s && !s.grid) { s.arr.forEach((_, i) => { if (i < s.lo || i > s.hi) marks[i] = 'prev' }); if (s.mid !== null) marks[s.mid] = s.found !== null ? 'best' : 'curr'; if (s.lo >= 0 && s.lo < s.arr.length && id !== 'linear' && s.mid === null && marks[s.lo] === undefined) marks[s.lo] = 'L' }
  return (
    <Page title="Searching Visualizer" badge="Visualizer" lead="Linear search, binary search and its important variants, with comparison and iteration counters.">
      <div className="flex flex-wrap gap-1.5" role="tablist">{IDS.map((k) => <button key={k} role="tab" aria-selected={k === id} className={`badge ${k === id ? '!bg-brand !text-white' : ''}`} onClick={() => { setId(k); setText(DEF[k][0]); setTarget(DEF[k][1]); p.reset() }}>{SEARCH_INFO[k].name.split(' (')[0].split(' —')[0]}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">{id !== 'answer' && <div><label className="label" htmlFor="sa">{id === 'matrix' ? 'Matrix (rows separated by ;)' : 'Array'}</label><input id="sa" className="input font-mono" value={text} onChange={(e) => { setText(e.target.value); p.reset() }} /></div>}<div><label className="label" htmlFor="st">{id === 'answer' ? 'n (find floor(√n))' : 'Target'}</label><input id="st" className="input font-mono" value={target} onChange={(e) => { setTarget(e.target.value); p.reset() }} /></div></div>
      {'error' in parsed && <Note tone="warn">{parsed.error}</Note>}
      {s && out && <>
        <Controls p={p} len={steps.length} />
        {s.grid ? <div className="card inline-block"><table className="border-collapse">{<tbody>{s.grid.map((row, r) => <tr key={r}>{row.map((v, c) => { const on = s.cell && s.cell[0] === r && s.cell[1] === c; return <td key={c} className="h-10 w-12 border border-line text-center font-mono text-sm" style={{ background: on ? (s.found ? '#DCFCE7' : '#DBEAFE') : '#fff', fontWeight: on ? 700 : 400, outline: on ? '2px solid #2563EB' : undefined }}>{v}</td> })}</tr>)}</tbody>}</table></div>
          : id === 'answer' ? <div className="card"><div className="font-mono text-sm">lo = {s.lo} · mid = {s.mid ?? '–'} · hi = {s.hi}</div></div> : <div className="card"><Cells cells={s.arr.map(String)} marks={marks} /><p className="text-xs text-mute">Greyed cells are already eliminated. lo = {s.lo}, hi = {s.hi}{s.mid !== null ? `, mid = ${s.mid}` : ''}{s.depth ? ` · recursion depth ${s.depth}` : ''}</p></div>}
        <div className="grid gap-4 md:grid-cols-[1fr_300px]"><div className="space-y-3"><div className="card" aria-live="polite"><div className="label">Current operation</div><p className="prose-p">{s.msg}</p></div><div className="card"><div className="label">Pseudocode</div><ol className="font-mono text-[13px] leading-6">{info.pseudo.map((l, i) => <li key={i} className="whitespace-pre px-2">{l}</li>)}</ol></div></div>
          <div className="space-y-3"><div className="card grid grid-cols-2 gap-2 text-center"><div><div className="text-2xl font-bold text-brand">{s.comparisons}</div><div className="text-xs text-mute">comparisons</div></div><div><div className="text-2xl font-bold text-brand">{s.iterations}</div><div className="text-xs text-mute">iterations</div></div></div>
            <div className="card text-sm space-y-1"><div className="font-semibold">{info.name}</div><div className="flex gap-1.5"><Pill>time {info.time}</Pill><Pill>space {info.space}</Pill></div><p className="text-xs text-mute">Needs: {info.needs}</p></div></div></div>
        {p.i === steps.length - 1 && <Note>Result: <b>{out.result}</b></Note>}
      </>}
      <Note>Binary search on 1,000 sorted items needs at most 10 steps; on 1,000,000 items at most 20. Try a large sorted array with the Complexity page’s log n curve in mind.</Note>
      <Section title="Edge cases to test"><ul className="list-disc space-y-1 pl-5 text-[15px] leading-7"><li>Target smaller than every element / larger than every element → “not found”.</li><li>Single-element array, and an empty input (shows an error here).</li><li>Duplicates: binary search may return any matching index — lower/upper bound make the answer unambiguous.</li><li>Overflow: compute mid as lo + (hi − lo)/2 in C++/Java.</li></ul></Section>
    </Page>
  )
}
