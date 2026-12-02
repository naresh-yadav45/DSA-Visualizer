import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Copy, Check } from 'lucide-react'
import { Page, Section, Note, Pill } from '../components/ui'
import { CODE } from '../data/code'
import { runSort } from '../engines/sorting'
import { runSearch } from '../engines/searching'
import { runList, runArray, bstInsert, traversal, balanced, TNode } from '../engines/ds'
import { runDp } from '../engines/dp'
import { runGraph, Graph } from '../engines/graph'
import { useRecentViz } from '../lib/recent'

const nums = (s: string) => s.split(/[\s,]+/).filter(Boolean).map(Number)
const edgesGraph = (s: string, directed: boolean, weighted: boolean): Graph | string => {
  const es = s.split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(\d+)-(\d+)(?::(-?\d+))?$/); return m ? [Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : 1] : null })
  if (!es.length || es.some((e) => !e)) return 'Edges look like 0-1,0-2,1-3 (add :weight for weighted, e.g. 0-1:4).'
  const n = Math.max(...es.map((e) => Math.max(e![0], e![1]))) + 1; if (n > 12) return 'Use node numbers 0–11.'
  return { nodes: Array.from({ length: n }, (_, i) => ({ id: i, label: String(i), x: 0, y: 0 })), edges: es.map((e, i) => ({ id: i, u: e![0], v: e![1], w: e![2] })), directed, weighted }
}
interface Runner { hint: string; def: string; tests: [string, string][]; run: (s: string) => string }
const RUN: Record<string, Runner> = {
  bubble: { hint: 'numbers', def: '5, 2, 9, 1, 5, 6', tests: [['5, 2, 9, 1, 5, 6', '[1, 2, 5, 5, 6, 9]'], ['3, 2, 1', '[1, 2, 3]']], run: (s) => { const a = nums(s); if (!a.length || a.length > 60 || a.some((x) => !Number.isInteger(x))) return 'Enter 1–60 whole numbers.'; const r = runSort('bubble', a, false); return `[${r.result.join(', ')}]  (${r.comparisons} comparisons, ${r.swaps} swaps)` } },
  merge: { hint: 'numbers', def: '5, 2, 9, 1, 5, 6, 0', tests: [['5, 2, 9, 1, 5, 6, 0', '[0, 1, 2, 5, 5, 6, 9]']], run: (s) => { const a = nums(s); if (!a.length || a.length > 60 || a.some((x) => !Number.isInteger(x))) return 'Enter 1–60 whole numbers.'; const r = runSort('merge', a, false); return `[${r.result.join(', ')}]  (${r.comparisons} comparisons, ${r.writes} writes)` } },
  quick: { hint: 'numbers', def: '5, 2, 9, 1, 5, 6, 0', tests: [['5, 2, 9, 1, 5, 6, 0', '[0, 1, 2, 5, 5, 6, 9]'], ['1, 2, 3, 4, 5', '[1, 2, 3, 4, 5]']], run: (s) => { const a = nums(s); if (!a.length || a.length > 60 || a.some((x) => !Number.isInteger(x))) return 'Enter 1–60 whole numbers.'; const r = runSort('quick', a, false); return `[${r.result.join(', ')}]  (${r.comparisons} comparisons, ${r.swaps} swaps)` } },
  binary: { hint: 'sorted numbers ; target', def: '1, 3, 5, 7, 9, 11 ; 7', tests: [['1, 3, 5, 7, 9, 11 ; 7', 'index 3'], ['1, 3, 5, 7, 9, 11 ; 4', '-1 (not found)']], run: (s) => { const [l, t] = s.split(';'); const a = nums(l); if (t === undefined || !a.length || a.some((x, i) => !Number.isInteger(x) || (i > 0 && a[i - 1] > x))) return 'Format: sorted numbers ; target'; const r = runSearch('binary', a, Number(t)); return r.result.startsWith('found') ? `index ${r.result.split(' ')[2]}  (${r.steps[r.steps.length - 1].comparisons} comparisons)` : '-1 (not found)' } },
  linkedlist: { hint: 'list values (head first)', def: '1, 2, 3, 4', tests: [['1, 2, 3', '3 → 2 → 1']], run: (s) => { const a = nums(s); if (!a.length || a.length > 12 || a.some((x) => !Number.isInteger(x))) return 'Enter 1–12 whole numbers.'; const r = runList('reverse', a, 0, 0) as { list: number[] }; return r.list.join(' → ') } },
  parens: { hint: 'bracket string', def: '{[()]}', tests: [['{[()]}', 'true'], ['([)]', 'false'], ['((', 'false']], run: (s) => { const r = balanced(s); return 'error' in r ? r.error : String(r.ok) } },
  bfs: { hint: 'undirected edges', def: '0-1,0-2,1-3,2-3,4-5', tests: [['0-1,0-2,1-3,2-3,4-5', '[0, 1, 1, 2, -1, -1]']], run: (s) => { const g = edgesGraph(s, false, false); if (typeof g === 'string') return g; const adj: number[][] = g.nodes.map(() => []); g.edges.forEach((e) => { adj[e.u].push(e.v); adj[e.v].push(e.u) }); const d = g.nodes.map(() => -1); d[0] = 0; const q = [0]; while (q.length) { const u = q.shift()!; for (const v of adj[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v) } } return `[${d.join(', ')}]  (distance from node 0, −1 = unreachable)` } },
  dijkstra: { hint: 'weighted undirected edges u-v:w', def: '0-1:4,0-2:1,2-1:2,1-3:5', tests: [['0-1:4,0-2:1,2-1:2,1-3:5', '[0, 3, 1, 8]']], run: (s) => { const g = edgesGraph(s, false, true); if (typeof g === 'string') return g; const r = runGraph(g, 'dijkstra', 0, null); if (r.error) return r.error; const d = r.steps[r.steps.length - 1].dist!; return `[${d.map((x) => (x === null ? '∞' : x)).join(', ')}]  (shortest distance from node 0)` } },
  fib: { hint: 'n (0–90)', def: '30', tests: [['10', '55'], ['50', '12586269025']], run: (s) => { const n = Number(s); if (!Number.isInteger(n) || n < 0 || n > 90) return 'Enter a whole number 0–90.'; let a = 0n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a.toString() } },
  kadane: { hint: 'numbers', def: '-2, 1, -3, 4, -1, 2, 1, -5, 4', tests: [['-2, 1, -3, 4, -1, 2, 1, -5, 4', '6'], ['-3, -1, -2', '-1']], run: (s) => { const r = runArray('kadane', s); return 'error' in r ? r.error : r.answer } },
  lcs: { hint: 'string ; string', def: 'ABCBDAB ; BDCABA', tests: [['ABCBDAB ; BDCABA', '4'], ['abc ; xyz', '0']], run: (s) => { const r = runDp('lcs', s); return r.error ?? r.answer } },
  dsu: { hint: 'edges to union', def: '0-1,1-2,0-2,3-4', tests: [['0-1,1-2,0-2', 'union results: true, true, false']], run: (s) => { const g = edgesGraph(s, false, false); if (typeof g === 'string') return g; const p = g.nodes.map((_, i) => i); const f = (x: number): number => (p[x] === x ? x : (p[x] = f(p[x]))); return 'union results: ' + g.edges.map((e) => { const a = f(e.u), b = f(e.v); if (a === b) return 'false'; p[b] = a; return 'true' }).join(', ') } },
  bst: { hint: 'keys inserted in order', def: '50, 30, 70, 20, 40, 60, 80, 40', tests: [['50, 30, 70, 20, 40, 60, 80, 40', '[20, 30, 40, 50, 60, 70, 80]']], run: (s) => { const a = nums(s); if (!a.length || a.length > 30 || a.some((x) => !Number.isInteger(x))) return 'Enter 1–30 whole numbers.'; let r: TNode | null = null; for (const k of a) r = bstInsert(r, k).root; return `[${traversal(r, 'in').join(', ')}]  (inorder = sorted, duplicates ignored)` } },
}
export default function Playground() {
  useRecentViz('playground', 'Code Playground', '/playground')
  const [sp] = useSearchParams(); const keys = Object.keys(CODE); const [key, setKey] = useState(keys.includes(sp.get('go') ?? '') ? sp.get('go')! : 'binary'); const [lang, setLang] = useState<'cpp' | 'java' | 'python' | 'all'>('cpp'); const [copied, setCopied] = useState('')
  const c = CODE[key]; const r = RUN[key]; const [input, setInput] = useState(r.def); const out = useMemo(() => r.run(input), [key, input]) // eslint-disable-line
  const copy = async (txt: string, l: string) => { try { await navigator.clipboard.writeText(txt); setCopied(l); setTimeout(() => setCopied(''), 1500) } catch { setCopied('failed') } }
  const L = { cpp: 'C++', java: 'Java', python: 'Python' } as const
  const Block = ({ l }: { l: 'cpp' | 'java' | 'python' }) => <div className="space-y-1"><div className="flex items-center justify-between"><span className="text-sm font-semibold">{L[l]}</span><button className="btn-ghost !px-2 !py-1 text-xs" onClick={() => copy(c[l], l)}>{copied === l ? <Check size={13} /> : <Copy size={13} />}{copied === l ? 'Copied' : 'Copy'}</button></div><pre className="code max-h-[460px]" tabIndex={0} aria-label={`${L[l]} code`}>{c[l]}</pre></div>
  return (
    <Page title="Code Playground" badge="Code viewer" lead="Read, copy and compare the same algorithm in C++, Java and Python. Every sample was compiled and run with its own tests when this project was built.">
      <Note>This is a <b>code viewer with a local simulation</b>, not an online compiler. The “Try it” box runs this site’s TypeScript implementation of the same algorithm — it does not execute the C++/Java/Python text. To run the real samples yourself, use <code>samples/run_all.sh</code> from the project zip (needs g++, a JDK and Python 3).</Note>
      <div className="flex flex-wrap gap-1.5">{keys.map((k) => <button key={k} className={`badge ${k === key ? '!bg-brand !text-white' : ''}`} onClick={() => { setKey(k); setInput(RUN[k].def) }}>{CODE[k].title.split(' (')[0]}</button>)}</div>
      <div className="flex flex-wrap items-center gap-2"><h2 className="h2">{c.title}</h2><Pill>time {c.time}</Pill><Pill>space {c.space}</Pill></div>
      <div className="flex gap-1.5" role="tablist">{(['cpp', 'java', 'python', 'all'] as const).map((l) => <button key={l} role="tab" aria-selected={lang === l} className={`badge ${lang === l ? '!bg-brand !text-white' : ''}`} onClick={() => setLang(l)}>{l === 'all' ? 'Compare all three' : L[l]}</button>)}</div>
      {lang === 'all' ? <div className="grid gap-4 xl:grid-cols-3">{(['cpp', 'java', 'python'] as const).map((l) => <Block key={l} l={l} />)}</div> : <Block l={lang} />}
      <div className="grid gap-4 md:grid-cols-2"><div className="card"><div className="label">Pseudocode / explanation</div><ol className="list-decimal space-y-1 pl-5 text-sm leading-6">{c.pseudo.map((p) => <li key={p}>{p}</li>)}</ol></div>
        <div className="card space-y-2"><div className="label">Sample test cases (from the compiled tests)</div>{r.tests.map(([i, o]) => <div key={i} className="rounded bg-slate-50 p-2 font-mono text-xs"><div>input: {i}</div><div>expected: {o}</div></div>)}</div></div>
      <Section title="Try it (local simulation)"><div className="card space-y-2"><label className="label" htmlFor="pgi">Input — {r.hint}</label><input id="pgi" className="input font-mono" value={input} onChange={(e) => setInput(e.target.value)} /><div className="rounded bg-slate-50 p-3 font-mono text-sm" aria-live="polite"><span className="text-mute">output: </span>{out}</div></div></Section>
    </Page>
  )
}
