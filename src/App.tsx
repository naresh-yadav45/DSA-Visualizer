import { Suspense, lazy, Component, ReactNode } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
const L = (f: () => Promise<{ default: React.ComponentType }>) => lazy(f)
const P = { Lab: L(() => import('./pages/Lab')), Roadmap: L(() => import('./pages/Roadmap')), Paths: L(() => import('./pages/Paths')), Sorting: L(() => import('./pages/Sorting')), Race: L(() => import('./pages/Race')), Complexity: L(() => import('./pages/Complexity')), Recursion: L(() => import('./pages/Recursion')), GraphLab: L(() => import('./pages/GraphLab')), Library: L(() => import('./pages/Library')), Arrays: L(() => import('./pages/Arrays')), LinkedList: L(() => import('./pages/LinkedList')), StackQueue: L(() => import('./pages/StackQueue')), Searching: L(() => import('./pages/Searching')), Trees: L(() => import('./pages/Trees')), Hashing: L(() => import('./pages/Hashing')), Dp: L(() => import('./pages/Dp')), Playground: L(() => import('./pages/Playground')), Problems: L(() => import('./pages/Problems')), Projects: L(() => import('./pages/Projects')), CheatSheet: L(() => import('./pages/CheatSheet')), Dashboard: L(() => import('./pages/Dashboard')), About: L(() => import('./pages/About')) }
class Boundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) { return { err } }
  render() { if (this.state.err) return <div className="mx-auto max-w-xl p-8"><h1 className="h2">Something went wrong on this page</h1><p className="mt-2 text-sm text-mute">{this.state.err.message}</p><button className="btn-primary mt-4" onClick={() => { this.setState({ err: null }); location.hash = '#/' }}>Back to home</button></div>; return this.props.children }
}
export default function App() {
  return (
    <Boundary><Suspense fallback={<div className="p-8 text-sm text-mute" role="status">Loading…</div>}>
      <Routes><Route element={<Layout />}>
        <Route index element={<Home />} /><Route path="lab" element={<P.Lab />} /><Route path="roadmap" element={<P.Roadmap />} /><Route path="roadmap/:n" element={<P.Roadmap />} /><Route path="paths" element={<P.Paths />} />
        <Route path="sorting" element={<P.Sorting />} /><Route path="race" element={<P.Race />} /><Route path="complexity" element={<P.Complexity />} /><Route path="recursion" element={<P.Recursion />} /><Route path="graph-lab" element={<P.GraphLab />} /><Route path="library" element={<P.Library />} />
        <Route path="arrays" element={<P.Arrays />} /><Route path="linked-list" element={<P.LinkedList />} /><Route path="stack-queue" element={<P.StackQueue />} /><Route path="searching" element={<P.Searching />} /><Route path="trees" element={<P.Trees />} /><Route path="hashing" element={<P.Hashing />} /><Route path="dp" element={<P.Dp />} />
        <Route path="playground" element={<P.Playground />} /><Route path="problems" element={<P.Problems />} /><Route path="projects" element={<P.Projects />} /><Route path="cheatsheet" element={<P.CheatSheet />} /><Route path="dashboard" element={<P.Dashboard />} /><Route path="about" element={<P.About />} />
        <Route path="*" element={<div className="p-8"><h1 className="h1">Page not found</h1><p className="mt-2 text-mute">Use the menu to find what you need.</p></div>} />
      </Route></Routes>
    </Suspense></Boundary>
  )
}
