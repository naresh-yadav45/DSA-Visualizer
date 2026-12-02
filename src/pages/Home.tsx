import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Gauge, GitFork, Network, PlayCircle, Repeat, Library, Layers } from 'lucide-react'
import { CardLink } from '../components/ui'
import { LEVELS } from '../data/roadmap'
import { VIDEOS } from '../data/resources'
import { PATHS } from '../data/learn'

export default function Home() {
  const featured = VIDEOS.filter((v) => ['ab-algo', 'wf-ds', 'striver-a2z', 'mit-6006'].includes(v.id))
  return (
    <div>
      <section className="border-b border-line bg-white px-4 py-14 sm:px-6 sm:py-20"><div className="mx-auto max-w-5xl">
        <span className="badge">Master Data Structures &amp; Algorithms</span>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">See every algorithm run, step by step.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-mute">A complete DSA academy: a 15-level roadmap, visualizers that execute the real algorithms on your own input, tested code in C++, Java and Python, and verified video lectures, books and practice paths.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link to="/roadmap" className="btn-primary !px-5 !py-2.5">Start learning <ArrowRight size={16} /></Link><Link to="/lab" className="btn-ghost !px-5 !py-2.5">Open the Visualizer Lab</Link></div></div></section>
      <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
        <section><h2 className="h2 mb-1">Five core features</h2><p className="mb-4 text-sm text-mute">Each one runs real algorithm logic — no pre-recorded animations.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <CardLink to="/race" title="Sorting Algorithm Race" text="Race up to 10 sorting algorithms on identical data; exact comparison and swap counts; optional measured benchmark." icon={<BarChart3 size={20} />} />
            <CardLink to="/complexity" title="Big O Complexity Analyzer" text="Interactive growth chart, exact operation counts and a loop-by-loop Code Complexity Lab." icon={<Gauge size={20} />} />
            <CardLink to="/recursion" title="Recursion Tree & Call Stack" text="Factorial, Fibonacci, Hanoi, merge sort, quick sort, traversals, N-Queens — calls, returns, frames." icon={<Repeat size={20} />} />
            <CardLink to="/graph-lab" title="Graph Algorithm Laboratory" text="Draw a graph, run BFS, DFS, Dijkstra, Bellman-Ford, Floyd, Prim, Kruskal, topo sort, cycles, DSU." icon={<Network size={20} />} />
            <CardLink to="/library" title="Video, Books & Resource Center" text="Verified YouTube playlists in English and Hindi, legitimate books, worksheets and notes." icon={<PlayCircle size={20} />} />
            <CardLink to="/lab" title="All visualizers" text="Arrays, linked lists, stacks & queues, searching, trees & heaps, hashing, dynamic programming." icon={<Layers size={20} />} />
          </div></section>
        <section><h2 className="h2 mb-4">The roadmap</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{LEVELS.slice(0, 6).map((l) => <CardLink key={l.n} to={`/roadmap/${l.n}`} title={`Level ${l.n}: ${l.title}`} text={l.intro} />)}</div><Link to="/roadmap" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">All {LEVELS.length} levels <ArrowRight size={14} /></Link></section>
        <section><h2 className="h2 mb-4">Learning paths</h2><div className="grid gap-3 sm:grid-cols-2">{PATHS.map((p) => <CardLink key={p.id} to={`/paths?go=${p.id}`} title={p.title} text={p.who} icon={<GitFork size={18} />} />)}</div></section>
        <section><h2 className="h2 mb-4">Featured lectures</h2><div className="grid gap-3 sm:grid-cols-2">{featured.map((v) => <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="card block hover:border-brand"><div className="text-xs text-mute">{v.channel} · {v.language} · {v.level}</div><div className="mt-1 font-semibold">{v.title}</div></a>)}</div></section>
        <section className="card flex flex-wrap items-center justify-between gap-3 bg-brand-soft"><div className="flex items-center gap-3"><Library className="text-brand" /><div><div className="font-semibold">Designed &amp; Developed by Naresh Yadav</div><p className="text-sm text-mute">Progress stays in your browser. No account needed.</p></div></div><Link to="/about" className="btn-primary">About</Link></section>
      </div></div>
  )
}
