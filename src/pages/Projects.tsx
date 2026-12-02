import { PROJECTS } from '../data/learn'
import { Page, Pill, Note } from '../components/ui'
import { useDone, toggle } from '../lib/store'
export default function Projects() {
  const [done, setDone] = useDone()
  return (
    <Page title="DSA Project Library" lead="Twelve practical projects that turn the concepts into portfolio work — each with an objective, required concepts, an implementation roadmap, expected output and extension ideas.">
      {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lv) => <section key={lv} className="space-y-3"><h2 className="h2">{lv}</h2>{PROJECTS.filter((p) => p.level === lv).map((p) => (
        <details key={p.id} id={p.id} className="card scroll-mt-20"><summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">{p.title}<Pill>{p.level}</Pill>{done.includes('proj:' + p.id) && <span className="badge-ok">completed</span>}</summary>
          <div className="mt-3 space-y-2 text-sm leading-6"><p><b>Objective.</b> {p.objective}</p><p><b>Concepts required.</b> {p.concepts.join(', ')}</p><p><b>Prerequisites.</b> {p.prereq}</p><div><b>Implementation roadmap</b><ol className="list-decimal pl-5">{p.roadmap.map((r) => <li key={r}>{r}</li>)}</ol></div><p><b>Expected output.</b> {p.output}</p><p><b>Suggested technologies.</b> {p.tech}</p><p><b>Extension ideas.</b> {p.ext}</p><button className="btn-primary" onClick={() => setDone(toggle(done, 'proj:' + p.id))}>{done.includes('proj:' + p.id) ? 'Mark not completed' : 'Mark completed'}</button></div></details>))}</section>)}
      <Note>This site itself contains working versions of several projects: a sorting visualizer, a graph/pathfinding laboratory, a data structure playground and recursion tracing — read their engines in <code>src/engines</code>.</Note>
    </Page>
  )
}
