import { Link } from 'react-router-dom'
import { PATHS, PROJECTS } from '../data/learn'
import { ALL_TOPICS, leetcodeUrl } from '../data/roadmap'
import { VIDEOS, BOOKS } from '../data/resources'
import { Page, Ext, Note } from '../components/ui'
import { useStore, useDone } from '../lib/store'

export default function Paths() {
  const [mine, setMine] = useStore<string>('path', ''); const [done] = useDone()
  return (
    <Page title="Structured Learning Paths" lead="Seven complete paths. Each lists prerequisites, the learning sequence (linked to roadmap topics), visualizers, videos, books, practice problems, projects and expected outcomes.">
      <div className="flex flex-wrap gap-2">{PATHS.map((p) => <a key={p.id} href={`#/paths?go=${p.id}`} className="badge" onClick={(e) => { e.preventDefault(); document.getElementById(p.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{p.title}</a>)}</div>
      {PATHS.map((p) => { const n = p.sequence.filter((id) => done.includes(id)).length; return (
        <section key={p.id} id={p.id} className="scroll-mt-20 space-y-3"><div className="flex flex-wrap items-center gap-2"><h2 className="h2">{p.title}</h2><span className="text-xs text-mute">{n}/{p.sequence.length} topics done</span><button className={mine === p.id ? 'btn-primary ml-auto' : 'btn-ghost ml-auto'} onClick={() => setMine(p.id)}>{mine === p.id ? 'My selected path' : 'Select this path'}</button></div>
          <p className="prose-p"><b>For:</b> {p.who}</p>
          <div className="grid gap-3 md:grid-cols-2"><div className="card"><div className="label">Prerequisites</div><ul className="list-disc pl-5 text-sm leading-6">{p.prereq.map((x) => <li key={x}>{x}</li>)}</ul></div><div className="card"><div className="label">Expected outcomes</div><ul className="list-disc pl-5 text-sm leading-6">{p.outcomes.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
          <div className="card"><div className="label">Learning sequence</div><ol className="grid gap-1 text-sm sm:grid-cols-2">{p.sequence.map((id, i) => { const t = ALL_TOPICS.find((x) => x.id === id); return t ? <li key={id} className="flex items-center gap-2"><span className="text-xs text-mute">{i + 1}.</span><Link className="text-brand hover:underline" to={`/roadmap/${t.level.n}?go=${t.id}`}>{t.title.length > 52 ? t.title.slice(0, 51) + '…' : t.title}</Link>{done.includes(id) && <span className="badge-ok">done</span>}</li> : null })}</ol></div>
          <div className="grid gap-3 md:grid-cols-3"><div className="card"><div className="label">Visualizers</div><ul className="space-y-1 text-sm">{p.viz.map(([to, l]) => <li key={to}><Link className="text-brand hover:underline" to={to}>{l}</Link></li>)}</ul></div>
            <div className="card"><div className="label">Videos & books</div><ul className="space-y-1 text-sm">{p.videos.map((id) => VIDEOS.find((v) => v.id === id)).filter(Boolean).map((v) => <li key={v!.id}><Ext href={v!.url}>{v!.channel}</Ext> <span className="text-xs text-mute">{v!.kind}</span></li>)}{p.books.map((id) => BOOKS.find((b) => b.id === id)).filter(Boolean).map((b) => <li key={b!.id}>📖 {b!.url ? <Ext href={b!.url}>{b!.title.split(' (')[0]}</Ext> : b!.title.split(' (')[0]} <span className="text-xs text-mute">{b!.access}</span></li>)}</ul></div>
            <div className="card"><div className="label">Practice & projects</div><ul className="space-y-1 text-sm">{p.practice.map(([n2, slug]) => <li key={n2}>{slug ? <Ext href={leetcodeUrl(slug)}>{n2}</Ext> : <Link className="text-brand hover:underline" to="/problems">{n2}</Link>}</li>)}{p.projects.map((id) => PROJECTS.find((x) => x.id === id)).filter(Boolean).map((x) => <li key={x!.id}>🛠 <Link className="text-brand hover:underline" to={`/projects?go=${x!.id}`}>{x!.title}</Link></li>)}</ul></div></div></section>) })}
      <Note>Problem links go to LeetCode pages (well-known slugs). Videos open on YouTube in a new tab.</Note>
    </Page>
  )
}
