import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Section, Ext, Pill, CheckBadge, Note } from '../components/ui'
import { VIDEOS, VIDEO_TOPICS, PENDING_CHANNELS, ytSearch, BOOKS, PLATFORMS, VERIFIED_ON } from '../data/resources'
import { PATHS } from '../data/learn'
import { CODE } from '../data/code'
import { useSaved, toggle } from '../lib/store'
import { useRecentViz } from '../lib/recent'

const ytId = (u: string) => { try { return new URL(u).searchParams.get('v') } catch { return null } }
function Videos() {
  const [q, setQ] = useState(''); const [lang, setLang] = useState(''); const [lv, setLv] = useState(''); const [kind, setKind] = useState(''); const [topic, setTopic] = useState(''); const [path, setPath] = useState(''); const [saved, setSaved] = useSaved()
  const list = useMemo(() => VIDEOS.filter((v) => (!lang || v.language === lang) && (!lv || v.level === lv) && (!kind || v.kind === kind) && (!topic || v.topics.includes(topic)) && (!path || v.paths?.includes(path)) && (v.title + v.channel + v.topics.join(' ')).toLowerCase().includes(q.toLowerCase())), [q, lang, lv, kind, topic, path])
  const sel = (v: string, set: (x: string) => void, label: string, opts: string[]) => <label className="block"><span className="label">{label}</span><select className="input" value={v} onChange={(e) => set(e.target.value)}><option value="">All</option>{opts.map((o) => <option key={o}>{o}</option>)}</select></label>
  return (
    <div className="space-y-6">
      <Note>Every playlist/video below was returned (URL and title) by a live web search on {VERIFIED_ON}; no ID was guessed. Links open on YouTube in a new tab and never autoplay. Language labels follow each channel’s own teaching language (and your brief where I could not verify it). Edit the catalogue in <code>src/data/resources.ts</code>.</Note>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><label className="block sm:col-span-2 lg:col-span-4"><span className="label">Search</span><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, channel or topic…" /></label>
        {sel(lang, setLang, 'Language', ['English', 'Hindi'])}{sel(lv, setLv, 'Difficulty', ['Beginner', 'Intermediate', 'Advanced'])}{sel(kind, setKind, 'Format', ['Playlist', 'Video', 'Channel'])}{sel(topic, setTopic, 'Topic', [...VIDEO_TOPICS])}
        <label className="block"><span className="label">Roadmap / path</span><select className="input" value={path} onChange={(e) => setPath(e.target.value)}><option value="">All</option>{PATHS.map((p) => <option key={p.id} value={p.id}>{p.title.replace(/^\d · /, '')}</option>)}</select></label></div>
      <p className="text-sm text-mute" aria-live="polite">{list.length} resource(s)</p>
      <div className="grid gap-4 md:grid-cols-2">{list.map((v) => { const id = ytId(v.url); return (
        <article key={v.id} className="card flex flex-col gap-2"><div className="flex gap-3">{id ? <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" className="h-16 w-28 shrink-0 rounded border border-line object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} /> : <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded border border-line bg-brand-soft text-xs font-semibold text-brand">{v.kind}</div>}<div className="min-w-0"><h3 className="text-sm font-semibold leading-5">{v.title}</h3><div className="text-xs text-mute">{v.channel}</div></div></div>
          <div className="flex flex-wrap gap-1.5"><Pill>{v.kind}</Pill><Pill>{v.language}</Pill><Pill>{v.level}</Pill><CheckBadge c={v.check} /></div><div className="text-xs text-mute">Topics: {v.topics.slice(0, 4).join(' · ')}{v.topics.length > 4 ? ' …' : ''}</div>{v.note && <p className="text-xs leading-5 text-mute">{v.note}</p>}
          <div className="mt-auto flex items-center gap-2 pt-1"><a className="btn-primary" href={v.url} target="_blank" rel="noopener noreferrer">Watch on YouTube</a><button className="btn-ghost" aria-pressed={saved.includes('video:' + v.id)} onClick={() => setSaved(toggle(saved, 'video:' + v.id))}>{saved.includes('video:' + v.id) ? 'Bookmarked' : 'Bookmark'}</button></div></article>) })}</div>
      {list.length === 0 && <p className="text-sm text-mute">No verified resource matches — loosen the filters or use the search links below.</p>}
      <section><h2 className="h2 mb-2">Browse by collection (18 topics)</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{VIDEO_TOPICS.map((t) => { const n = VIDEOS.filter((v) => v.topics.includes(t)).length; return <div key={t} className="flex items-center justify-between rounded border border-line px-3 py-2 text-sm"><button className="text-left font-medium hover:text-brand" onClick={() => { setTopic(t); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{t}</button><span className="flex items-center gap-2"><span className="badge">{n}</span>{n === 0 && <Ext href={ytSearch(t + ' DSA tutorial')}>search</Ext>}</span></div> })}</div></section>
      <section><h2 className="h2 mb-2">More educators (search links, not verified playlists)</h2><p className="mb-3 text-sm text-mute">Requested channels where I could not confirm a specific playlist in this session. These are plain YouTube searches — add the exact playlist once you have opened and checked it.</p><ul className="grid gap-2 sm:grid-cols-2">{PENDING_CHANNELS.map((c) => <li key={c.channel} className="flex items-center justify-between rounded border border-line px-3 py-2 text-sm"><span><b>{c.channel}</b><span className="block text-xs text-mute">{c.topic}</span></span><Ext href={ytSearch(c.q)}>Search</Ext></li>)}</ul></section>
    </div>
  )
}
function Books() {
  const [saved, setSaved] = useSaved()
  return <div className="space-y-6"><Note>Only legally accessible resources are linked. Paid books are labelled <b>Paid</b> and have no download link; borrow them from a library or buy from the publisher. “Re-confirm” links are well-known pages I could not re-open in this session.</Note>
    <div className="grid gap-4 md:grid-cols-2">{BOOKS.map((b) => <article key={b.id} className="card space-y-2"><h3 className="font-semibold leading-5">{b.title}</h3><div className="text-xs text-mute">{b.author} · {b.source}</div><p className="text-sm leading-6">{b.why}</p><div className="flex flex-wrap gap-1.5"><Pill>{b.level}</Pill><Pill>{b.format}</Pill><span className={b.access === 'Paid' ? 'badge-warn' : 'badge-ok'}>{b.access}</span>{b.url && <CheckBadge c={b.check} />}</div><div className="text-xs text-mute">Topics: {b.topics.join(', ')}</div>{b.note && <p className="text-xs text-mute">{b.note}</p>}
      <div className="flex items-center gap-2">{b.url ? <a className="btn-primary" href={b.url} target="_blank" rel="noopener noreferrer">Open resource</a> : <span className="text-xs text-amber-700">No link: official publisher URL not verified.</span>}<button className="btn-ghost" aria-pressed={saved.includes('book:' + b.id)} onClick={() => setSaved(toggle(saved, 'book:' + b.id))}>{saved.includes('book:' + b.id) ? 'Saved' : 'Save'}</button></div></article>)}</div></div>
}
function download(name: string, text: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click() }
function Notes() {
  const [seed, setSeed] = useState(1)
  const worksheet = () => {
    const qs = [
      'For each loop, state the Big O time: (a) for i in 0..n-1 { work } (b) for i in 0..n-1 { for j in 0..n-1 { work } } (c) for i=1; i<n; i*=2 { work } (d) for i in 0..n-1 { for j in 0..i-1 { work } }',
      'Sort [7, 3, 9, 1, 5] with bubble sort by hand. Write the array after each pass and count the swaps.',
      'Binary search for 11 in [1, 3, 5, 7, 9, 11, 13]. List lo, mid, hi at every step.',
      'Is {[()]}( balanced? Show the stack after each character.',
      'Evaluate the postfix expression 5 1 2 + 4 * + 3 - using a stack.',
      'Insert 8, 3, 10, 1, 6, 14 into an empty BST. Draw it and write its inorder, preorder and postorder traversals.',
      'Run BFS from A on edges A-B, A-C, B-D, C-D, D-E. Give the visit order and the distance of E.',
      'Compute the LCS length of "AGGTAB" and "GXTXAYB" with a DP table.',
      'Coins {1, 3, 4}, amount 6: build dp[0..6] for the fewest coins. Why does greedy fail here?',
      'Write the recurrence and Big O for: T(n) = 2T(n/2) + n.',
    ]
    const ans = ['(a) O(n) (b) O(n²) (c) O(log n) (d) O(n²) — n(n−1)/2', 'Pass 1: [3,7,1,5,9] (3 swaps); pass 2: [3,1,5,7,9] (2 swaps); pass 3: [1,3,5,7,9] (1 swap); pass 4: no swaps → stop. Total 6 swaps = the number of inversions', 'lo=0,hi=6,mid=3 (7<11) → lo=4,hi=6,mid=5 (11 found)', 'Not balanced: one opener "(" remains on the stack at the end.', '5 1 2 + 4 * + 3 − = 14', 'Inorder 1 3 6 8 10 14; preorder 8 3 1 6 10 14; postorder 1 6 3 14 10 8', 'Order A B C D E; distance of E = 3', 'LCS length 4 ("GTAB")', 'dp = [0,1,2,1,1,2,2] → 2 coins (3+3); greedy takes 4+1+1 = 3 coins', 'T(n) = O(n log n)']
    const body = `DSA PRACTICE WORKSHEET (generated ${new Date().toDateString()})\n${'='.repeat(50)}\n\n` + qs.map((q, i) => `Q${i + 1}. ${q}\n`).join('\n') + `\n\nANSWER KEY\n${'-'.repeat(50)}\n` + ans.map((a, i) => `A${i + 1}. ${a}`).join('\n') + '\n'
    download(`dsa-worksheet-${seed}.txt`, body); setSeed(seed + 1)
  }
  const pseudo = () => download('dsa-pseudocode-sheet.txt', 'DSA PSEUDOCODE SHEET\n\n' + Object.values(CODE).map((c) => `${c.title}\n  time: ${c.time}   space: ${c.space}\n${c.pseudo.map((p, i) => `  ${i + 1}. ${p}`).join('\n')}\n`).join('\n'))
  return (
    <div className="space-y-6"><Note>The files below are genuinely generated by this app when you click — nothing is a placeholder, and no copyrighted material is included.</Note>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-2"><h3 className="font-semibold">Complexity cheat sheets</h3><p className="text-sm text-mute">Arrays, linked lists, stacks, queues, hash tables, BST, heaps, graphs, sorting, searching — with assumptions.</p><Link className="btn-primary" to="/cheatsheet">Open (printable)</Link></div>
        <div className="card space-y-2"><h3 className="font-semibold">Algorithm pseudocode sheet</h3><p className="text-sm text-mute">Pseudocode and complexity for the {Object.keys(CODE).length} algorithms with tested code.</p><button className="btn-primary" onClick={pseudo}>Download .txt</button></div>
        <div className="card space-y-2"><h3 className="font-semibold">Practice worksheet with answer key</h3><p className="text-sm text-mute">10 pencil-and-paper questions on complexity, sorting, searching, stacks, trees, graphs and DP.</p><button className="btn-primary" onClick={worksheet}>Download worksheet .txt</button></div>
        <div className="card space-y-2"><h3 className="font-semibold">Printable learning roadmap</h3><p className="text-sm text-mute">The 15-level roadmap with every topic’s explanation — use “Print / save as PDF” in your browser.</p><Link className="btn-primary" to="/roadmap">Open roadmap</Link></div>
        <div className="card space-y-2"><h3 className="font-semibold">Topic-wise notes & revision checklist</h3><p className="text-sm text-mute">Write notes under any roadmap topic; your Dashboard builds a revision checklist and exports your notes.</p><Link className="btn-primary" to="/dashboard">Open dashboard</Link></div>
        <div className="card space-y-2"><h3 className="font-semibold">Open-access lecture notes</h3><ul className="space-y-1 text-sm"><li><Ext href="https://ocw.mit.edu/6-006S20">MIT OCW 6.006 notes, problem sets</Ext> <span className="text-xs text-mute">(CC BY-NC-SA)</span></li><li><Ext href="https://jeffe.cs.illinois.edu/teaching/algorithms/">Jeff Erickson — Algorithms</Ext> <span className="text-xs text-mute">(CC BY 4.0)</span></li><li><Ext href="http://opendatastructures.org/">Open Data Structures</Ext></li></ul></div></div></div>
  )
}
export default function Library() {
  useRecentViz('library', 'Video & Books Library', '/library'); const [tab, setTab] = useState<'videos' | 'books' | 'notes' | 'platforms'>('videos')
  return (
    <Page title="Video, Books & Learning Resource Center" badge="Core feature 5" lead="Verified YouTube lectures, legitimate books, generated notes and worksheets, and practice platforms — organised by topic and learning path.">
      <div className="flex flex-wrap gap-1 border-b border-line" role="tablist">{([['videos', `Videos & playlists (${VIDEOS.length})`], ['books', `Books (${BOOKS.length})`], ['notes', 'Notes & worksheets'], ['platforms', 'Practice platforms']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === k ? 'border-brand text-brand-dark' : 'border-transparent text-mute hover:text-ink'}`}>{l}</button>)}</div>
      {tab === 'videos' && <Videos />}{tab === 'books' && <Books />}{tab === 'notes' && <Notes />}
      {tab === 'platforms' && <Section title="Practice platforms"><div className="grid gap-3 sm:grid-cols-2">{PLATFORMS.map((p) => <div key={p.id} className="card"><div className="flex justify-between"><b>{p.name}</b><CheckBadge c={p.check} /></div><p className="mt-1 text-sm text-mute">{p.use}</p><div className="mt-2"><Ext href={p.url}>Open</Ext></div></div>)}</div></Section>}
    </Page>
  )
}
