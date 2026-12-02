import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, X, ChevronDown, Binary } from 'lucide-react'
import { NAV, toRoute } from '../lib/nav'
import { search, TYPES as SEARCH_TYPES, INDEX } from '../lib/search'
import { useStore } from '../lib/store'
import { Highlight } from './ui'

function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState(''); const [type, setType] = useState<string | undefined>()
  const [recent, setRecent] = useStore<string[]>('searches', [])
  const nav = useNavigate(); const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { ref.current?.focus() }, [])
  const hits = search(q, type)
  const go = (to: string) => { if (q.trim()) setRecent((r) => [q.trim(), ...r.filter((x) => x !== q.trim())].slice(0, 6)); nav(toRoute(to)); onClose() }
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/30 p-3 pt-16 sm:pt-24" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Search">
      <div className="w-full max-w-2xl rounded-lg border border-line bg-white shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search size={18} className="text-mute" aria-hidden />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); if (e.key === 'Enter' && hits[0]) go(hits[0].to) }} placeholder="Search topics, algorithms, visualizers, videos, books…" className="h-12 w-full bg-transparent text-sm outline-none" aria-label="Search query" />
          <button onClick={onClose} className="rounded p-1 text-mute hover:bg-brand-soft" aria-label="Close search"><X size={18} /></button>
        </div>
        <div className="flex flex-wrap gap-1.5 border-b border-line px-3 py-2">
          <button onClick={() => setType(undefined)} className={`badge ${!type ? '!bg-brand !text-white' : ''}`}>All</button>
          {SEARCH_TYPES.map((t) => <button key={t} onClick={() => setType(t === type ? undefined : t)} className={`badge ${type === t ? '!bg-brand !text-white' : ''}`}>{t}</button>)}
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {!q && (<div className="p-2 text-sm">
            {recent.length > 0 && <><div className="label">Recent searches</div><div className="mb-3 flex flex-wrap gap-2">{recent.map((r) => <button key={r} className="badge" onClick={() => setQ(r)}>{r}</button>)}</div></>}
            <div className="label">Suggestions</div>
            <div className="flex flex-wrap gap-2">{['quick sort', 'binary search', 'Dijkstra', 'recursion', 'linked list', 'dynamic programming', 'heap', 'hash table'].map((s) => <button key={s} className="badge" onClick={() => setQ(s)}>{s}</button>)}</div>
            <p className="mt-3 text-xs text-mute">{INDEX.length} searchable items. Press <span className="kbd">Enter</span> to open the top result, <span className="kbd">Esc</span> to close.</p>
          </div>)}
          {q && hits.length === 0 && <p className="p-4 text-sm text-mute">No results for “{q}”. Try a shorter or different term.</p>}
          <ul>{hits.map((h, i) => (
            <li key={i}><button onClick={() => go(h.to)} className="block w-full rounded px-3 py-2 text-left hover:bg-brand-soft">
              <div className="flex items-center gap-2"><span className="badge">{h.type}</span><span className="text-sm font-medium"><Highlight text={h.title} q={q} /></span></div>
              <div className="mt-0.5 line-clamp-2 text-xs text-mute"><Highlight text={h.text.slice(0, 160)} q={q} /></div>
            </button></li>))}</ul>
        </div>
      </div>
    </div>
  )
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useStore<Record<string, boolean>>('nav-open', {})
  return (
    <nav aria-label="Main navigation" className="space-y-1 p-3">
      {NAV.map((g) => {
        const isOpen = open[g.group] !== false
        return (
          <div key={g.group}>
            <button onClick={() => setOpen({ ...open, [g.group]: !isOpen })} className="flex w-full items-center justify-between rounded px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-mute hover:bg-brand-soft" aria-expanded={isOpen}>
              {g.group}<ChevronDown size={14} className={`transition-transform ${isOpen ? '' : '-rotate-90'}`} aria-hidden />
            </button>
            {isOpen && <ul className="mb-2">{g.items.map((it) => (
              <li key={it.to}><NavLink to={it.to} end={it.to === '/' || it.to === '/lab' || it.to === '/roadmap'} onClick={onNavigate} className={({ isActive }) => `block rounded px-3 py-1.5 text-sm ${isActive ? 'bg-brand-soft font-semibold text-brand-dark' : 'text-ink hover:bg-slate-50'}`}>{it.label}</NavLink></li>))}</ul>}
          </div>
        )
      })}
    </nav>
  )
}

export default function Layout() {
  const [drawer, setDrawer] = useState(false); const [searching, setSearching] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearching(true) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])
  useEffect(() => {
    const go = new URLSearchParams(loc.search).get('go')
    if (go) setTimeout(() => document.getElementById(go)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    else window.scrollTo(0, 0)
    setDrawer(false)
  }, [loc.pathname, loc.search])
  return (
    <div className="min-h-screen bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-brand focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-white px-3 sm:px-5">
        <button className="rounded p-2 hover:bg-brand-soft lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={20} /></button>
        <Link to="/" className="flex items-center gap-2 font-semibold text-ink"><span className="flex h-8 w-8 items-center justify-center rounded bg-brand text-white"><Binary size={18} aria-hidden /></span><span className="hidden sm:inline">DSA Visualizer</span><span className="sm:hidden">DSA</span></Link>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setSearching(true)} className="btn-ghost !px-3" aria-label="Search (Ctrl+K)"><Search size={16} aria-hidden /><span className="hidden sm:inline text-mute">Search</span><span className="kbd hidden sm:inline">Ctrl K</span></button>
          <Link to="/dashboard" className="btn-primary hidden sm:inline-flex">My Dashboard</Link>
        </div>
      </header>
      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-line bg-white lg:block"><Sidebar /></aside>
        {drawer && <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true"><div className="absolute inset-0 bg-slate-900/30" onClick={() => setDrawer(false)} /><div className="absolute left-0 top-0 h-full w-72 overflow-y-auto bg-white shadow-xl"><div className="flex h-14 items-center justify-between border-b border-line px-3"><span className="font-semibold">Menu</span><button onClick={() => setDrawer(false)} className="rounded p-2 hover:bg-brand-soft" aria-label="Close menu"><X size={18} /></button></div><Sidebar onNavigate={() => setDrawer(false)} /></div></div>}
        <main id="main" className="min-w-0 flex-1"><Outlet />
          <footer className="mt-16 border-t border-line px-4 py-8 text-sm text-mute sm:px-6">
            <div className="mx-auto max-w-5xl"><div className="font-semibold text-ink">DSA Visualizer — Master Data Structures &amp; Algorithms</div>
              <p className="mt-3">Designed &amp; Developed by Naresh Yadav · <a className="text-brand hover:underline" href="https://github.com/naresh-yadav45" target="_blank" rel="noopener noreferrer">GitHub</a></p>
              <p className="mt-2 text-xs">Visualizers run the real algorithms locally in your browser. Progress is stored only in this browser (localStorage). Code samples were compiled and run with tests; measured timings depend on your device.</p></div>
          </footer>
        </main>
      </div>
      {searching && <SearchModal onClose={() => setSearching(false)} />}
    </div>
  )
}
