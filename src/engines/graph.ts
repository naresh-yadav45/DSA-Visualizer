// Graph algorithms that run on the user's graph and record every important operation.
export interface GNode { id: number; label: string; x: number; y: number }
export interface GEdge { id: number; u: number; v: number; w: number }
export interface Graph { nodes: GNode[]; edges: GEdge[]; directed: boolean; weighted: boolean }
export type GAlgo = 'bfs' | 'dfs' | 'dijkstra' | 'bellman' | 'floyd' | 'prim' | 'kruskal' | 'topo' | 'cycle' | 'components' | 'dsu'
export interface GStep {
  msg: string; current: number | null; edge: number | null; visited: number[]; tree: number[]; frontier: string; frontierName: string
  dist?: (number | null)[]; parent?: (number | null)[]; order?: number[]; matrix?: (number | null)[][]; comp?: number[]; rejected?: number[]; dsu?: number[]; path?: number[]; highlight?: number[]
}
export interface GResult { steps: GStep[]; error?: string; summary: string }
export const ALGO_INFO: Record<GAlgo, { name: string; time: string; space: string; needs: string }> = {
  bfs: { name: 'Breadth-First Search', time: 'O(V + E)', space: 'O(V)', needs: 'Any graph. Disconnected graphs: restarts from unvisited nodes.' },
  dfs: { name: 'Depth-First Search', time: 'O(V + E)', space: 'O(V) stack', needs: 'Any graph. Disconnected graphs: restarts from unvisited nodes.' },
  dijkstra: { name: "Dijkstra's Shortest Path", time: 'O((V + E) log V) with a heap; O(V²) with the simple array used here', space: 'O(V)', needs: 'Non-negative weights only (rejects negative edges).' },
  bellman: { name: 'Bellman-Ford', time: 'O(V·E)', space: 'O(V)', needs: 'Handles negative weights; detects negative cycles reachable from the source. In an undirected graph any negative edge is a negative cycle.' },
  floyd: { name: 'Floyd-Warshall (all pairs)', time: 'O(V³)', space: 'O(V²)', needs: 'Handles negative weights; detects negative cycles on the diagonal.' },
  prim: { name: "Prim's MST / minimum spanning forest", time: 'O(V²) simple array version (O(E log V) with a heap)', space: 'O(V)', needs: 'Undirected weighted graph (edge direction ignored). Disconnected → spanning forest.' },
  kruskal: { name: "Kruskal's MST / minimum spanning forest", time: 'O(E log E)', space: 'O(V)', needs: 'Undirected weighted graph (edge direction ignored). Disconnected → spanning forest.' },
  topo: { name: 'Topological Sort (Kahn)', time: 'O(V + E)', space: 'O(V)', needs: 'Directed graph; reports a cycle if no order exists.' },
  cycle: { name: 'Cycle Detection', time: 'O(V + E)', space: 'O(V)', needs: 'Undirected: DFS with parent check. Directed: DFS with colours.' },
  components: { name: 'Connected Components', time: 'O(V + E)', space: 'O(V)', needs: 'Edge direction ignored (weakly connected components).' },
  dsu: { name: 'Disjoint Set Union (union by size + path compression)', time: 'α(n) per op (near-constant)', space: 'O(V)', needs: 'Edges are processed as union operations.' },
}
const adj = (g: Graph, undirectedView = false) => {
  const a: { to: number; w: number; e: number }[][] = g.nodes.map(() => [])
  for (const e of g.edges) { a[e.u].push({ to: e.v, w: e.w, e: e.id }); if (!g.directed || undirectedView) if (e.u !== e.v) a[e.v].push({ to: e.u, w: e.w, e: e.id }) }
  return a
}
const L = (g: Graph, i: number | null) => (i === null ? '–' : g.nodes[i].label)
const arr = (g: Graph, xs: number[]) => '[' + xs.map((i) => L(g, i)).join(', ') + ']'
class B {
  steps: GStep[] = []; visited = new Set<number>(); tree: number[] = []; constructor(public g: Graph) {}
  push(msg: string, cur: number | null, edge: number | null, fr: string, frName: string, extra: Partial<GStep> = {}) { this.steps.push({ msg, current: cur, edge, visited: [...this.visited], tree: [...this.tree], frontier: fr, frontierName: frName, ...extra }) }
}
function finishPath(g: Graph, parent: (number | null)[], dst: number | null, src: number): number[] | undefined {
  if (dst === null || dst === src) return undefined; const p: number[] = []; let c: number | null = dst; let guard = 0
  while (c !== null && guard++ < g.nodes.length + 1) { p.push(c); c = parent[c] } return p[p.length - 1] === src ? p.reverse() : undefined
}
export function runGraph(g: Graph, algo: GAlgo, src: number, dst: number | null): GResult {
  const n = g.nodes.length; if (n === 0) return { steps: [], error: 'The graph is empty. Add some nodes first.', summary: '' }
  if (['bfs', 'dfs', 'dijkstra', 'bellman'].includes(algo) && (src < 0 || src >= n)) return { steps: [], error: 'Choose a valid source node.', summary: '' }
  const b = new B(g); const A = adj(g)
  if (algo === 'bfs') {
    const order: number[] = []; const par: (number | null)[] = Array(n).fill(null); const dist: (number | null)[] = Array(n).fill(null)
    const starts = [src, ...g.nodes.map((x) => x.id).filter((i) => i !== src)]
    for (const s of starts) {
      if (b.visited.has(s)) continue
      if (s !== src) b.push(`Graph is disconnected: ${L(g, s)} was not reached. Starting a new BFS from ${L(g, s)}.`, s, null, '[]', 'Queue', { dist: [...dist], parent: [...par], order: [...order] })
      const q = [s]; b.visited.add(s); dist[s] = 0; b.push(`Start at ${L(g, s)}: mark visited, enqueue.`, s, null, arr(g, q), 'Queue', { dist: [...dist], parent: [...par], order: [...order] })
      while (q.length) {
        const u = q.shift()!; order.push(u); b.push(`Dequeue ${L(g, u)} and explore its neighbours.`, u, null, arr(g, q), 'Queue', { dist: [...dist], parent: [...par], order: [...order] })
        for (const { to, e } of A[u]) {
          if (!b.visited.has(to)) { b.visited.add(to); par[to] = u; dist[to] = (dist[u] ?? 0) + 1; b.tree.push(e); q.push(to); b.push(`${L(g, to)} is new: mark visited, parent = ${L(g, u)}, level ${dist[to]}, enqueue.`, u, e, arr(g, q), 'Queue', { dist: [...dist], parent: [...par], order: [...order] }) }
          else b.push(`${L(g, to)} already visited — skip.`, u, e, arr(g, q), 'Queue', { dist: [...dist], parent: [...par], order: [...order] })
        }
      }
    }
    const path = finishPath(g, par, dst, src); b.push(`BFS finished. Visit order: ${arr(g, order)}.` + (dst !== null && dst !== src ? (path ? ` Fewest-edge path to ${L(g, dst)}: ${arr(g, path)}.` : ` ${L(g, dst)} is not reachable from ${L(g, src)}.`) : ''), null, null, '[]', 'Queue', { dist, parent: par, order, path })
    return { steps: b.steps, summary: `Visited ${order.length}/${n} nodes.` }
  }
  if (algo === 'dfs') {
    const order: number[] = []; const par: (number | null)[] = Array(n).fill(null); const stack: number[] = []
    const rec = (u: number) => {
      b.visited.add(u); order.push(u); stack.push(u); b.push(`Visit ${L(g, u)} (push on call stack).`, u, null, arr(g, stack), 'Call stack', { parent: [...par], order: [...order] })
      for (const { to, e } of A[u]) {
        if (!b.visited.has(to)) { par[to] = u; b.tree.push(e); b.push(`Go deeper: ${L(g, u)} → ${L(g, to)}.`, u, e, arr(g, stack), 'Call stack', { parent: [...par], order: [...order] }); rec(to); b.push(`Back at ${L(g, u)} after finishing ${L(g, to)}.`, u, null, arr(g, stack), 'Call stack', { parent: [...par], order: [...order] }) }
        else b.push(`${L(g, to)} already visited — skip.`, u, e, arr(g, stack), 'Call stack', { parent: [...par], order: [...order] })
      }
      stack.pop(); b.push(`${L(g, u)} fully explored → pop.`, u, null, arr(g, stack), 'Call stack', { parent: [...par], order: [...order] })
    }
    const starts = [src, ...g.nodes.map((x) => x.id).filter((i) => i !== src)]
    for (const s of starts) { if (b.visited.has(s)) continue; if (s !== src) b.push(`Graph is disconnected. Starting a new DFS from ${L(g, s)}.`, s, null, '[]', 'Call stack', { order: [...order] }); rec(s) }
    b.push(`DFS finished. Visit order: ${arr(g, order)}.`, null, null, '[]', 'Call stack', { order, parent: par })
    return { steps: b.steps, summary: `Visited ${order.length}/${n} nodes.` }
  }
  if (algo === 'dijkstra') {
    const neg = g.edges.find((e) => e.w < 0); if (neg) return { steps: [], error: `Dijkstra cannot be used: edge ${L(g, neg.u)}–${L(g, neg.v)} has negative weight ${neg.w}. Use Bellman-Ford instead.`, summary: '' }
    const dist: (number | null)[] = Array(n).fill(null); const par: (number | null)[] = Array(n).fill(null); const done = new Set<number>(); dist[src] = 0
    b.push(`Initialise: dist[${L(g, src)}] = 0, all others = ∞.`, src, null, `{${L(g, src)}:0}`, 'Priority queue', { dist: [...dist], parent: [...par] })
    const pqNow = () => `{${g.nodes.filter((x) => !done.has(x.id) && dist[x.id] !== null).sort((x, y) => dist[x.id]! - dist[y.id]!).map((x) => `${x.label}:${dist[x.id]}`).join(', ')}}`
    for (;;) {
      let u = -1; for (let i = 0; i < n; i++) if (!done.has(i) && dist[i] !== null && (u === -1 || dist[i]! < dist[u]!)) u = i
      if (u === -1) break
      done.add(u); b.visited.add(u)
      const pq = pqNow().slice(1, -1)
      b.push(`Pick the closest unfinished node: ${L(g, u)} (dist ${dist[u]}). Its distance is now final.`, u, null, `{${pq}}`, 'Priority queue', { dist: [...dist], parent: [...par] })
      for (const { to, w, e } of A[u]) {
        if (done.has(to)) continue; const nd = dist[u]! + w
        if (dist[to] === null || nd < dist[to]!) { dist[to] = nd; par[to] = u; b.push(`Relax ${L(g, u)}→${L(g, to)}: ${dist[u]} + ${w} = ${nd} improves ${L(g, to)}.`, u, e, pqNow(), 'Priority queue', { dist: [...dist], parent: [...par] }) }
        else b.push(`Relax ${L(g, u)}→${L(g, to)}: ${nd} is not better than ${dist[to]}.`, u, e, pqNow(), 'Priority queue', { dist: [...dist], parent: [...par] })
      }
    }
    for (let i = 0; i < n; i++) if (par[i] !== null) { const e = g.edges.find((x) => (x.u === par[i] && x.v === i) || (!g.directed && x.v === par[i] && x.u === i)); if (e) b.tree.push(e.id) }
    const path = finishPath(g, par, dst, src)
    b.push(`Done.` + (dst !== null && dst !== src ? (path ? ` Shortest path to ${L(g, dst)}: ${arr(g, path)} (cost ${dist[dst]}).` : ` ${L(g, dst)} is unreachable from ${L(g, src)}.`) : ''), null, null, '{}', 'Priority queue', { dist, parent: par, path })
    return { steps: b.steps, summary: `${dist.filter((d) => d !== null).length}/${n} nodes reachable.` }
  }
  if (algo === 'bellman') {
    const dist: (number | null)[] = Array(n).fill(null); const par: (number | null)[] = Array(n).fill(null); dist[src] = 0
    const E: { u: number; v: number; w: number; id: number }[] = []; for (const e of g.edges) { E.push({ u: e.u, v: e.v, w: e.w, id: e.id }); if (!g.directed) E.push({ u: e.v, v: e.u, w: e.w, id: e.id }) }
    b.push(`Initialise dist[${L(g, src)}] = 0, others ∞. Will do ${n - 1} rounds over all edges.`, src, null, '', 'Edges', { dist: [...dist], parent: [...par] })
    for (let r = 1; r <= n - 1; r++) {
      let ch = false
      for (const e of E) { if (dist[e.u] === null) continue; const nd = dist[e.u]! + e.w; if (dist[e.v] === null || nd < dist[e.v]!) { dist[e.v] = nd; par[e.v] = e.u; ch = true; b.push(`Round ${r}: relax ${L(g, e.u)}→${L(g, e.v)} (${e.w}) → dist[${L(g, e.v)}] = ${nd}.`, e.u, e.id, '', 'Edges', { dist: [...dist], parent: [...par] }) } }
      b.push(`End of round ${r}.` + (ch ? '' : ' No change → can stop early.'), null, null, '', 'Edges', { dist: [...dist], parent: [...par] }); if (!ch) break
    }
    const bad: number[] = []; for (const e of E) if (dist[e.u] !== null && dist[e.u]! + e.w < (dist[e.v] ?? Infinity)) { bad.push(e.id); b.push(`Extra check: ${L(g, e.u)}→${L(g, e.v)} can STILL be relaxed → reachable negative cycle!`, e.u, e.id, '', 'Edges', { dist: [...dist], parent: [...par], rejected: [e.id] }); break }
    if (bad.length) return { steps: b.steps, summary: 'Negative cycle reachable from the source — shortest paths are undefined (distances can decrease forever).' }
    for (let i = 0; i < n; i++) if (par[i] !== null) { const e = E.find((x) => x.u === par[i] && x.v === i); if (e) b.tree.push(e.id) }
    const path = finishPath(g, par, dst, src); b.push('No negative cycle found. Distances are final.' + (path && dst !== null ? ` Path to ${L(g, dst)}: ${arr(g, path)} (cost ${dist[dst!]}).` : ''), null, null, '', 'Edges', { dist, parent: par, path })
    return { steps: b.steps, summary: 'Finished without negative cycles.' }
  }
  if (algo === 'floyd') {
    const D: (number | null)[][] = g.nodes.map((_, i) => g.nodes.map((_, j) => (i === j ? 0 : null)))
    for (const e of g.edges) { if (D[e.u][e.v] === null || e.w < D[e.u][e.v]!) D[e.u][e.v] = e.w; if (!g.directed && (D[e.v][e.u] === null || e.w < D[e.v][e.u]!)) D[e.v][e.u] = e.w }
    const snap = () => D.map((r) => [...r]); b.push('Start: matrix of direct edge weights (0 on the diagonal, ∞ if no edge).', null, null, '', '', { matrix: snap() })
    for (let k = 0; k < n; k++) { let imp = 0
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (D[i][k] !== null && D[k][j] !== null) { const nd = D[i][k]! + D[k][j]!; if (D[i][j] === null || nd < D[i][j]!) { D[i][j] = nd; imp++; b.push(`k=${L(g, k)}: going ${L(g, i)}→${L(g, k)}→${L(g, j)} costs ${nd}, better than the old route → D[${L(g, i)}][${L(g, j)}] = ${nd}.`, k, null, '', '', { matrix: snap(), highlight: [i, j] }) } } }
      b.push(`Finished using ${L(g, k)} as an intermediate node (${imp} improvement${imp === 1 ? '' : 's'}).`, k, null, '', '', { matrix: snap() }) }
    const neg = D.findIndex((r, i) => r[i]! < 0)
    return { steps: b.steps, summary: neg >= 0 ? `Negative cycle detected (D[${L(g, neg)}][${L(g, neg)}] < 0): shortest paths through it are undefined.` : 'All-pairs shortest paths computed.' }
  }
  if (algo === 'prim') {
    const AU = adj(g, true); const inT = new Set<number>(); const best: (number | null)[] = Array(n).fill(null); const via: (number | null)[] = Array(n).fill(null); const viaE: (number | null)[] = Array(n).fill(null); let total = 0, comps = 0
    for (let s = 0; s < n; s++) {
      if (inT.has(s)) continue; comps++; best[s] = 0
      b.push(comps > 1 ? `Disconnected: starting a new tree from ${L(g, s)} (minimum spanning FOREST).` : `Start growing the tree from ${L(g, s)}.`, s, null, '', 'Keys')
      for (;;) {
        let u = -1; for (let i = 0; i < n; i++) if (!inT.has(i) && best[i] !== null && (u === -1 || best[i]! < best[u]!)) u = i
        if (u === -1) break
        inT.add(u); b.visited.add(u); if (viaE[u] !== null) { b.tree.push(viaE[u]!); total += best[u]! }
        b.push(`Add ${L(g, u)}` + (via[u] !== null ? ` via edge ${L(g, via[u])}–${L(g, u)} (weight ${best[u]})` : ' (tree root)') + '.', u, viaE[u], '', 'Keys', { dist: [...best] })
        for (const { to, w, e } of AU[u]) if (!inT.has(to) && (best[to] === null || w < best[to]!)) { best[to] = w; via[to] = u; viaE[to] = e; b.push(`Cheapest known edge to ${L(g, to)} is now ${L(g, u)}–${L(g, to)} (${w}).`, u, e, '', 'Keys', { dist: [...best] }) }
      }
    }
    b.push(`Done. Total weight = ${total}${comps > 1 ? `; the graph has ${comps} components, so this is a spanning forest.` : '.'}`, null, null, '', 'Keys', { dist: [...best] })
    return { steps: b.steps, summary: `MST weight ${total}${comps > 1 ? ` (forest of ${comps} trees)` : ''}.` }
  }
  if (algo === 'kruskal' || algo === 'dsu') {
    const p = g.nodes.map((_, i) => i); const sz = g.nodes.map(() => 1)
    const find = (x: number): number => (p[x] === x ? x : (p[x] = find(p[x])))
    const E = algo === 'kruskal' ? [...g.edges].sort((a, c) => a.w - c.w || a.id - c.id) : [...g.edges]
    if (algo === 'kruskal') b.push(`Sort edges by weight: ${E.map((e) => `${L(g, e.u)}${L(g, e.v)}(${e.w})`).join(', ') || '(no edges)'}.`, null, null, '', '', { dsu: [...p] })
    else b.push('Each node starts in its own set (parent[i] = i). Every edge becomes union(u, v).', null, null, '', '', { dsu: [...p] })
    let total = 0, used = 0; const rej: number[] = []
    for (const e of E) {
      const a = find(e.u), c = find(e.v)
      if (a === c) { rej.push(e.id); b.push(algo === 'kruskal' ? `Edge ${L(g, e.u)}–${L(g, e.v)} (${e.w}): both ends already connected (same root ${L(g, a)}) → would form a cycle, skip.` : `union(${L(g, e.u)}, ${L(g, e.v)}): already in the same set → this edge closes a cycle.`, null, e.id, '', '', { dsu: [...p], rejected: [...rej] }); continue }
      const [big, small] = sz[a] >= sz[c] ? [a, c] : [c, a]; p[small] = big; sz[big] += sz[small]; b.tree.push(e.id); total += e.w; used++
      b.push(algo === 'kruskal' ? `Edge ${L(g, e.u)}–${L(g, e.v)} (${e.w}) joins two different trees → accept. Total = ${total}.` : `union(${L(g, e.u)}, ${L(g, e.v)}): attach root ${L(g, small)} under ${L(g, big)} (union by size).`, null, e.id, '', '', { dsu: p.map((_, i) => find(i) === i ? p[i] : p[i]), rejected: [...rej] })
    }
    const roots = new Set(g.nodes.map((_, i) => find(i))).size
    b.push(algo === 'kruskal' ? `Done. Accepted ${used} edges, total weight ${total}.` + (roots > 1 ? ` ${roots} components → minimum spanning FOREST.` : '') : `Done: ${roots} disjoint set${roots === 1 ? '' : 's'}.`, null, null, '', '', { dsu: [...p], rejected: rej })
    return { steps: b.steps, summary: algo === 'kruskal' ? `MST weight ${total}${roots > 1 ? ` (forest of ${roots} trees)` : ''}.` : `${roots} set(s).` }
  }
  if (algo === 'topo') {
    if (!g.directed) return { steps: [], error: 'Topological sorting needs a directed graph. Switch the graph to Directed.', summary: '' }
    const indeg = Array(n).fill(0); for (const e of g.edges) indeg[e.v]++
    const q = g.nodes.filter((x) => indeg[x.id] === 0).map((x) => x.id); const order: number[] = []
    b.push(`In-degrees: ${g.nodes.map((x) => `${x.label}:${indeg[x.id]}`).join(', ')}. Queue starts with all nodes of in-degree 0.`, null, null, arr(g, q), 'Queue', { order: [...order] })
    while (q.length) { const u = q.shift()!; order.push(u); b.visited.add(u); b.push(`Remove ${L(g, u)} → output position ${order.length}.`, u, null, arr(g, q), 'Queue', { order: [...order] })
      for (const { to, e } of A[u]) { indeg[to]--; if (indeg[to] === 0) q.push(to); b.push(`Delete edge ${L(g, u)}→${L(g, to)}: in-degree of ${L(g, to)} = ${indeg[to]}${indeg[to] === 0 ? ' → enqueue' : ''}.`, u, e, arr(g, q), 'Queue', { order: [...order] }) } }
    if (order.length < n) { const left = g.nodes.filter((x) => !order.includes(x.id)).map((x) => x.id); b.push(`CYCLE DETECTED: ${arr(g, left)} never reached in-degree 0, so no topological order exists.`, null, null, '[]', 'Queue', { order, highlight: left }); return { steps: b.steps, summary: 'Graph has a cycle — no topological order.' } }
    b.push(`Topological order: ${arr(g, order)}.`, null, null, '[]', 'Queue', { order }); return { steps: b.steps, summary: `Order: ${order.map((i) => L(g, i)).join(' → ')}` }
  }
  if (algo === 'cycle') {
    let found: number[] | null = null
    if (g.directed) {
      const col = Array(n).fill(0); const stack: number[] = []
      const dfs = (u: number): boolean => { col[u] = 1; stack.push(u); b.visited.add(u); b.push(`Enter ${L(g, u)} (grey = on the current path).`, u, null, arr(g, stack), 'Path', {})
        for (const { to, e } of A[u]) { if (col[to] === 1) { found = [...stack.slice(stack.indexOf(to)), to]; b.push(`Back edge ${L(g, u)}→${L(g, to)}: ${L(g, to)} is already on the current path → cycle ${arr(g, found)}.`, u, e, arr(g, stack), 'Path', { highlight: found }); return true } if (col[to] === 0) { b.push(`Explore ${L(g, u)}→${L(g, to)}.`, u, e, arr(g, stack), 'Path', {}); if (dfs(to)) return true } }
        col[u] = 2; stack.pop(); b.push(`${L(g, u)} finished (black).`, u, null, arr(g, stack), 'Path', {}); return false }
      for (let s = 0; s < n && !found; s++) if (col[s] === 0) dfs(s)
    } else {
      const seen = new Set<number>(); const usedE = new Set<number>()
      const dfs = (u: number, pe: number): boolean => { seen.add(u); b.visited.add(u); b.push(`Visit ${L(g, u)}.`, u, null, '', 'Path', {})
        for (const { to, e } of A[u]) { if (e === pe) continue; if (seen.has(to)) { found = [u, to]; b.push(`${L(g, to)} is already visited and is not the edge we came from → cycle through ${L(g, u)}–${L(g, to)}.`, u, e, '', 'Path', { highlight: found }); return true } b.push(`Explore ${L(g, u)}–${L(g, to)}.`, u, e, '', 'Path', {}); usedE.add(e); if (dfs(to, e)) return true }
        return false }
      for (let s = 0; s < n && !found; s++) if (!seen.has(s)) dfs(s, -1)
    }
    if (!found) b.push('Every node explored — no cycle found.', null, null, '', 'Path', {})
    return { steps: b.steps, summary: found ? 'Cycle found.' : 'No cycle.' }
  }
  // components
  const comp: number[] = Array(n).fill(-1); const AU = adj(g, true); let c = 0
  for (let s = 0; s < n; s++) { if (comp[s] !== -1) continue; const st = [s]; comp[s] = c; b.visited.add(s); b.push(`New component #${c + 1} starts at ${L(g, s)}.`, s, null, arr(g, st), 'Stack', { comp: [...comp] })
    while (st.length) { const u = st.pop()!; for (const { to, e } of AU[u]) if (comp[to] === -1) { comp[to] = c; b.visited.add(to); st.push(to); b.tree.push(e); b.push(`${L(g, to)} joins component #${c + 1} (via ${L(g, u)}).`, u, e, arr(g, st), 'Stack', { comp: [...comp] }) } }
    c++ }
  b.push(`Done: ${c} connected component${c === 1 ? '' : 's'}.`, null, null, '', 'Stack', { comp }); return { steps: b.steps, summary: `${c} component(s).` }
}
export function sampleGraph(kind: 'weighted' | 'dag' | 'disconnected' | 'negative' | 'cycle', directed?: boolean): Graph {
  const mk = (pts: [number, number][], es: [number, number, number][], dir: boolean): Graph => ({ nodes: pts.map((p, i) => ({ id: i, label: String.fromCharCode(65 + i), x: p[0], y: p[1] })), edges: es.map((e, i) => ({ id: i, u: e[0], v: e[1], w: e[2] })), directed: dir, weighted: true })
  const P: [number, number][] = [[80, 80], [240, 40], [400, 80], [80, 240], [240, 200], [400, 240]]
  if (kind === 'dag') return mk(P, [[0, 1, 1], [0, 3, 1], [1, 2, 1], [1, 4, 1], [3, 4, 1], [4, 5, 1], [2, 5, 1]], true)
  if (kind === 'disconnected') return mk(P, [[0, 1, 4], [1, 2, 2], [0, 2, 7], [3, 4, 3]], directed ?? false)
  if (kind === 'negative') return mk(P, [[0, 1, 4], [0, 3, 5], [1, 2, -2], [3, 4, 3], [2, 5, 2], [4, 2, 1], [4, 5, 6]], true)
  if (kind === 'cycle') return mk(P.slice(0, 4), [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 1, 1]], true)
  return mk(P, [[0, 1, 7], [0, 3, 5], [1, 2, 8], [1, 3, 9], [1, 4, 7], [2, 4, 5], [3, 4, 15], [3, 5, 6], [4, 5, 8], [2, 5, 11]], directed ?? false)
}
export function randomGraph(n: number, density: number, directed: boolean, weighted: boolean, seed = Math.random()): Graph {
  let s = Math.floor(seed * 2 ** 31) || 7; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const nodes = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return { id: i, label: String.fromCharCode(65 + (i % 26)), x: 240 + 170 * Math.cos(a), y: 150 + 110 * Math.sin(a) } })
  const edges: GEdge[] = []; const seen = new Set<string>()
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (rnd() < density) { const [u, v] = directed && rnd() < 0.5 ? [j, i] : [i, j]; seen.add(`${u}-${v}`); edges.push({ id: edges.length, u, v, w: weighted ? 1 + Math.floor(rnd() * 9) : 1 }) }
  return { nodes, edges, directed, weighted }
}
