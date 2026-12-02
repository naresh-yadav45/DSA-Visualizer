import { useState } from 'react'
import { Page, Note } from '../components/ui'
import { CHEAT } from '../data/learn'
import { SORTS, SORT_IDS } from '../engines/sorting'
import { SEARCH_INFO } from '../engines/searching'
export default function CheatSheet() {
  const [q, setQ] = useState('')
  const groups = CHEAT.filter((g) => !q || (g.group + g.rows.map((r) => r.op).join(' ')).toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Complexity Cheat Sheet" lead="Best, average and worst case plus space for the core structures and algorithms — with the assumptions stated.">
      <div className="flex flex-wrap items-center gap-3"><input className="input max-w-xs" placeholder="Filter (e.g. heap, hash, sort)…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter" /><button className="btn-ghost" onClick={() => window.print()}>Print / save as PDF</button></div>
      {groups.map((g) => <section key={g.group} className="card overflow-x-auto"><h2 className="h2">{g.group}</h2><p className="mb-2 text-xs text-mute">Assumption: {g.assumption}</p><table className="tbl"><thead><tr><th>Operation</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Notes</th></tr></thead><tbody>{g.rows.map((r) => <tr key={r.op}><td className="font-medium">{r.op}</td><td>{r.best}</td><td>{r.avg}</td><td>{r.worst}</td><td>{r.space}</td><td className="text-xs text-mute">{r.note}</td></tr>)}</tbody></table></section>)}
      {(!q || 'sorting'.includes(q.toLowerCase())) && <section className="card overflow-x-auto"><h2 className="h2">Sorting algorithms</h2><p className="mb-2 text-xs text-mute">n = elements, k = value range, d = digits. Quick sort assumes a last-element pivot.</p><table className="tbl"><thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Stable</th><th>In-place</th></tr></thead><tbody>{SORT_IDS.map((k) => { const x = SORTS[k].info; return <tr key={k}><td className="font-medium">{x.name}</td><td>{x.best}</td><td>{x.avg}</td><td>{x.worst}</td><td>{x.space}</td><td>{x.stable ? 'Yes' : 'No'}</td><td>{x.inPlace ? 'Yes' : 'No'}</td></tr> })}</tbody></table></section>}
      {(!q || 'searching'.includes(q.toLowerCase())) && <section className="card overflow-x-auto"><h2 className="h2">Searching algorithms</h2><table className="tbl"><thead><tr><th>Algorithm</th><th>Time</th><th>Space</th><th>Requirement</th></tr></thead><tbody>{Object.values(SEARCH_INFO).map((x) => <tr key={x.name}><td className="font-medium">{x.name}</td><td>{x.time}</td><td>{x.space}</td><td className="text-xs text-mute">{x.needs}</td></tr>)}</tbody></table></section>}
      {groups.length === 0 && <p className="text-sm text-mute">Nothing matches that filter.</p>}
      <Note>“Average” for BST and heap insertion assumes random data; “amortised” means averaged over a sequence of operations. Always check the assumption column before quoting a bound.</Note>
    </Page>
  )
}
