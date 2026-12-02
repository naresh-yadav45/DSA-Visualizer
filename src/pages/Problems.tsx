import { Page, Ext, Note, Pill, CheckBadge } from '../components/ui'
import { PROBLEMS } from '../data/learn'
import { PLATFORMS } from '../data/resources'
import { leetcodeUrl } from '../data/roadmap'
import { useDone, toggle } from '../lib/store'

export default function Problems() {
  const [done, setDone] = useDone()
  const stages = ['Beginner', 'Intermediate', 'Advanced', 'Interview Preparation']
  return (
    <Page title="DSA Problem-Solving Roadmap" lead="What to practise, why, in what order, with which patterns and what complexity to expect. Problems link to the original pages — this site never copies statements.">
      <section><h2 className="h2 mb-2">Practice platforms</h2><div className="grid gap-3 sm:grid-cols-3">{PLATFORMS.map((p) => <div key={p.id} className="card"><div className="flex justify-between gap-2"><b>{p.name}</b><CheckBadge c={p.check} /></div><p className="mt-1 text-xs text-mute">{p.use}</p><div className="mt-2"><Ext href={p.url}>Open</Ext></div></div>)}</div></section>
      {stages.map((st) => <section key={st} className="space-y-3"><h2 className="h2">{st}</h2>{PROBLEMS.filter((p) => p.stage === st).map((c) => (
        <article key={c.id} id={c.id} className="card scroll-mt-20 space-y-2"><h3 className="font-semibold">{c.title}</h3><div className="grid gap-2 text-sm leading-6 md:grid-cols-2"><p><b>What to practise:</b> {c.practice}</p><p><b>Why it matters:</b> {c.why}</p><p><b>Prerequisites:</b> {c.prereq}</p><p><b>Recommended order:</b> {c.order}</p><p><b>Common patterns:</b> {c.patterns.join(', ')}</p><p><b>Complexity expectation:</b> {c.expect}</p></div>
          <ul className="grid gap-1 sm:grid-cols-2">{c.problems.map(([n, slug]) => <li key={slug} className="flex items-center gap-2 text-sm"><input type="checkbox" aria-label={`Solved ${n}`} checked={done.includes('prob:' + slug)} onChange={() => setDone(toggle(done, 'prob:' + slug))} /><Ext href={leetcodeUrl(slug)}>{n}</Ext></li>)}</ul></article>))}</section>)}
      <section className="space-y-3"><h2 className="h2">Competitive Programming</h2><div className="card space-y-2 text-sm leading-6"><p><b>What to practise:</b> classic techniques under time limits — sorting + two pointers, binary search on answer, graphs (BFS/DFS/Dijkstra/DSU), DP, number theory basics.</p><p><b>Why:</b> contests train speed, correctness under pressure and pattern recognition.</p><p><b>Prerequisites:</b> a fast language (C++/Java/Python), Levels 1–14.</p><p><b>Recommended order:</b> work through the <Ext href="https://cses.fi/problemset/">CSES Problem Set</Ext> section by section (sorting & searching → dynamic programming → graph algorithms), then join <Ext href="https://codeforces.com/">Codeforces</Ext> or <Ext href="https://atcoder.jp/">AtCoder</Ext> contests and upsolve problems you could not finish.</p><p><b>Complexity expectations:</b> typical limits allow about 10⁸ simple operations per second: n ≤ 10⁵ → O(n log n); n ≤ 5000 → O(n²); n ≤ 20 → O(2ⁿ); n ≤ 10 → O(n!).</p><div className="flex gap-1.5"><Pill>CSES</Pill><Pill>Codeforces</Pill><Pill>AtCoder</Pill></div></div></section>
      <Note>LeetCode links use well-known problem slugs and were not individually opened in this build — if one moves, search the problem name. Progress checkboxes are saved only in this browser.</Note>
    </Page>
  )
}
