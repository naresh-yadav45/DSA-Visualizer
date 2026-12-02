import { useMemo, useState } from 'react'
import { Page, Note, Pill, Section } from '../components/ui'
import { Controls, usePlayer } from '../components/Player'
import { runDp, DP_INFO, DpId } from '../engines/dp'
import { useRecentViz } from '../lib/recent'
const IDS = Object.keys(DP_INFO) as DpId[]
export default function Dp() {
  useRecentViz('dp', 'DP Visualizer', '/dp')
  const [id, setId] = useState<DpId>('lcs'); const [text, setText] = useState(DP_INFO.lcs.def)
  const run = useMemo(() => runDp(id, text), [id, text]); const p = usePlayer(run.steps.length, 600); const s = run.steps[Math.min(p.i, run.steps.length - 1)]; const info = DP_INFO[id]
  const isDep = (r: number, c: number) => s?.deps.some((d) => d[0] === r && d[1] === c)
  return (
    <Page title="Dynamic Programming Visualizer" badge="Visualizer" lead="Watch the DP table fill cell by cell. Blue cells are the earlier answers each new cell is built from; amber is the cell being computed.">
      <div className="flex flex-wrap gap-1.5" role="tablist">{IDS.map((k) => <button key={k} role="tab" aria-selected={k === id} className={`badge ${k === id ? '!bg-brand !text-white' : ''}`} onClick={() => { setId(k); setText(DP_INFO[k].def); p.reset() }}>{DP_INFO[k].name.split(' (')[0]}</button>)}</div>
      <div className="max-w-2xl"><label className="label" htmlFor="dpi">Input — {info.hint}</label><input id="dpi" className="input font-mono" value={text} onChange={(e) => { setText(e.target.value); p.reset() }} aria-invalid={!!run.error} /></div>
      {run.error ? <Note tone="warn">{run.error}</Note> : s && <>
        <Controls p={p} len={run.steps.length} label="Cell" />
        <div className="overflow-x-auto rounded border border-line bg-white p-2"><table className="border-collapse" aria-label="DP table"><thead><tr><th className="w-24 min-w-24 p-1 text-xs text-mute"></th>{run.cols.map((c, j) => <th key={j} className="min-w-9 p-1 text-xs font-semibold text-mute">{c}</th>)}</tr></thead><tbody>{s.table.map((row, r) => <tr key={r}><th className="max-w-[110px] truncate p-1 pr-2 text-right text-xs font-semibold text-mute">{run.rows[r]}</th>{row.map((v, c) => { const cur = s.r === r && s.c === c; const dep = isDep(r, c); return <td key={c} className="h-9 min-w-9 border border-line text-center font-mono text-sm" style={{ background: cur ? '#FEF3C7' : dep ? '#DBEAFE' : v === null ? '#F8FAFC' : '#fff', fontWeight: cur ? 700 : 400, outline: cur ? '2px solid #D97706' : undefined }}>{v === null ? '' : v}</td> })}</tr>)}</tbody></table></div>
        <div className="grid gap-4 md:grid-cols-[1fr_300px]"><div className="card" aria-live="polite"><div className="label">How this cell was computed</div><p className="prose-p">{s.msg}</p></div><div className="card space-y-1 text-sm"><div className="font-semibold">{info.name}</div><div className="font-mono text-xs">{info.formula}</div><div className="flex gap-1.5"><Pill>time {info.time}</Pill><Pill>space {info.space}</Pill></div></div></div>
        {p.i === run.steps.length - 1 && <Note>Answer: <b>{run.answer}</b></Note>}
      </>}
      <Section title="How to design a DP solution"><div className="card prose-p"><ol className="list-decimal space-y-1 pl-5"><li><b>State:</b> what does one table cell mean? (e.g. dp[i][j] = LCS of the first i and first j characters).</li><li><b>Recurrence:</b> how does a cell depend on smaller cells? (the blue cells).</li><li><b>Base cases:</b> the first row/column.</li><li><b>Order:</b> fill so dependencies are ready.</li><li><b>Answer:</b> the cell that represents the whole problem; backtrack through the table to recover the actual solution.</li></ol><p className="mt-2">Memoization (top-down) computes only the cells that are needed; tabulation (bottom-up) fills them all but avoids recursion overhead. Greedy would fail on 0/1 knapsack and on coin change with coins like {'{1,3,4}'} for amount 6 (greedy picks 4+1+1 = 3 coins; DP finds 3+3 = 2 coins).</p></div></Section>
    </Page>
  )
}
