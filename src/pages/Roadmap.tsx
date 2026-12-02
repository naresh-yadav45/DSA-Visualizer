import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Circle, Bookmark } from 'lucide-react'
import { LEVELS, leetcodeUrl, ALL_TOPICS } from '../data/roadmap'
import { VIDEOS, BOOKS } from '../data/resources'
import { CODE } from '../data/code'
import { Page, Pill, Ext, Note } from '../components/ui'
import { useDone, useSaved, toggle, pushRecent, useNotes } from '../lib/store'

export default function Roadmap() {
  const { n } = useParams(); const [done, setDone] = useDone(); const [saved, setSaved] = useSaved(); const [notes, setNotes] = useNotes()
  const level = LEVELS.find((l) => String(l.n) === n)
  useEffect(() => { if (level) pushRecent({ id: 'lvl' + level.n, title: `Level ${level.n}: ${level.title}`, to: `/roadmap/${level.n}` }) }, [level])
  if (!n) return (
    <Page title="Complete DSA Learning Roadmap" lead="Fifteen levels from programming foundations to advanced techniques. Every topic explains what it is, why it matters, where it is used, how it works internally, steps, example, complexity, mistakes, related ideas, videos, books, practice problems and code.">
      <div className="flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => window.print()}>Print / save as PDF</button></div>
      <div className="grid gap-3 sm:grid-cols-2">{LEVELS.map((l) => { const d = l.topics.filter((t) => done.includes(t.id)).length; return <Link key={l.n} to={`/roadmap/${l.n}`} className="card block hover:border-brand"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded bg-brand-soft text-sm font-bold text-brand-dark">{l.n}</span><Pill>{l.stage}</Pill><span className="ml-auto text-xs text-mute">{d}/{l.topics.length} done</span></div><div className="mt-2 font-semibold">{l.title}</div><p className="mt-1 text-sm text-mute">{l.intro}</p></Link> })}</div></Page>)
  if (!level) return <Page title="Level not found"><Link className="text-brand" to="/roadmap">Back to roadmap</Link></Page>
  const prev = LEVELS.find((l) => l.n === level.n - 1), next = LEVELS.find((l) => l.n === level.n + 1)
  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 sm:px-6">
      <aside className="sticky top-20 hidden h-fit w-56 shrink-0 md:block" aria-label="Levels"><div className="label">Levels</div><ul className="space-y-0.5">{LEVELS.map((l) => <li key={l.n}><Link to={`/roadmap/${l.n}`} className={`block rounded px-2 py-1 text-xs ${l.n === level.n ? 'bg-brand-soft font-semibold text-brand-dark' : 'text-mute hover:text-ink'}`}>{l.n}. {l.title}</Link></li>)}</ul></aside>
      <div className="min-w-0 flex-1 space-y-6">
        <nav aria-label="Breadcrumb" className="text-xs text-mute"><Link to="/roadmap" className="hover:text-brand">Roadmap</Link> › Level {level.n}</nav>
        <div><Pill>{level.stage}</Pill><h1 className="h1 mt-2">Level {level.n}: {level.title}</h1><p className="mt-2 text-mute">{level.intro}</p><label className="mt-3 block md:hidden"><span className="label">Switch level</span><select className="input" value={level.n} onChange={(e) => (location.hash = `#/roadmap/${e.target.value}`)}>{LEVELS.map((l) => <option key={l.n} value={l.n}>{l.n}. {l.title}</option>)}</select></label></div>
        {level.topics.map((t) => { const code = t.code ? CODE[t.code] : null; return (
          <article key={t.id} id={t.id} className="card scroll-mt-20 space-y-3">
            <div className="flex items-start justify-between gap-3"><div><h2 className="h2">{t.title}</h2>{t.covers && <p className="mt-1 text-xs text-mute">Covers: {t.covers}</p>}</div><div className="flex shrink-0 gap-1"><button className="btn-ghost !p-2" aria-pressed={saved.includes(t.id)} aria-label="Bookmark topic" onClick={() => setSaved(toggle(saved, t.id))}><Bookmark size={16} className={saved.includes(t.id) ? 'fill-brand text-brand' : ''} /></button><button className="btn-ghost !p-2" aria-pressed={done.includes(t.id)} aria-label="Mark topic complete" onClick={() => setDone(toggle(done, t.id))}>{done.includes(t.id) ? <CheckCircle2 size={16} className="text-green-600" /> : <Circle size={16} />}</button></div></div>
            <div className="space-y-2 text-[15px] leading-7"><p><b>1. What is it?</b> {t.what}</p><p><b>2. Why is it important?</b> {t.why}</p><p><b>3. Where is it used?</b> {t.where}</p><p><b>4. How does it work internally?</b> {t.how}</p></div>
            <div><b className="text-[15px]">5. Step by step</b><ol className="list-decimal space-y-0.5 pl-5 text-[15px] leading-7">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
            <p className="rounded bg-brand-soft p-3 text-[15px] leading-7"><b>6–7. Example / visual.</b> {t.example}{t.viz && <> <Link className="font-medium text-brand hover:underline" to={t.viz[0]}>Open: {t.viz[1]} →</Link></>}</p>
            <div className="flex flex-wrap gap-2 text-sm"><Pill>9. Time: {t.time}</Pill><Pill>10. Space: {t.space}</Pill></div>
            <div className="text-[15px] leading-7"><b>11. Common mistakes</b><ul className="list-disc pl-5">{t.mistakes.map((m) => <li key={m}>{m}</li>)}</ul></div>
            <p className="text-sm"><b>12. Related:</b> {t.related.join(' · ')}</p>
            {code && <div className="text-sm"><b>8. Code:</b> {code.title} in C++, Java and Python — <Link className="text-brand hover:underline" to={`/playground?go=${t.code}`}>open in the Code Playground</Link> (all three versions compiled and tested).</div>}
            <div className="grid gap-3 text-sm md:grid-cols-3"><div><b>13. Video lectures</b><ul className="mt-1 space-y-1">{t.videos.map((id) => VIDEOS.find((v) => v.id === id)).filter(Boolean).slice(0, 3).map((v) => <li key={v!.id}><Ext href={v!.url}>{v!.channel}</Ext><span className="block text-xs text-mute">{v!.title.length > 56 ? v!.title.slice(0, 55) + '…' : v!.title}</span></li>)}{t.videos.length === 0 && <li className="text-mute">—</li>}</ul></div>
              <div><b>14. Books & docs</b><ul className="mt-1 space-y-1">{t.books.map((id) => BOOKS.find((b) => b.id === id)).filter(Boolean).slice(0, 3).map((b) => <li key={b!.id}>{b!.url ? <Ext href={b!.url}>{b!.title.split(' (')[0]}</Ext> : <span>{b!.title.split(' (')[0]}</span>}<span className="block text-xs text-mute">{b!.access}</span></li>)}</ul></div>
              <div><b>15. Practice problems</b><ul className="mt-1 space-y-1">{t.problems.map(([name, slug]) => <li key={slug}><Ext href={leetcodeUrl(slug)}>{name}</Ext></li>)}{t.problems.length === 0 && <li className="text-mute">Practice with the visualizer</li>}</ul>{t.problems.length > 0 && <p className="mt-1 text-[11px] text-mute">LeetCode problem pages (well-known links — re-confirm if one has moved).</p>}</div></div>
            <details><summary className="cursor-pointer text-sm font-medium text-brand">My notes</summary><textarea className="input mt-2 min-h-20" value={notes[t.id] ?? ''} onChange={(e) => setNotes({ ...notes, [t.id]: e.target.value })} placeholder="Notes (saved in this browser only)…" aria-label={`Notes for ${t.title}`} /></details>
          </article>) })}
        <Note>Topic {ALL_TOPICS.findIndex((t) => t.id === level.topics[0].id) + 1}–{ALL_TOPICS.findIndex((t) => t.id === level.topics[level.topics.length - 1].id) + 1} of {ALL_TOPICS.length}. Progress is stored only in this browser.</Note>
        <div className="flex justify-between text-sm">{prev ? <Link className="text-brand" to={`/roadmap/${prev.n}`}>← Level {prev.n}: {prev.title}</Link> : <span />}{next && <Link className="text-brand" to={`/roadmap/${next.n}`}>Level {next.n}: {next.title} →</Link>}</div>
      </div></div>
  )
}
