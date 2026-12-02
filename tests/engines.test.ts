import assert from 'node:assert/strict'
import { runGraph, sampleGraph, Graph } from '../src/engines/graph.ts'
import { traceRec, replay, nQueens, REC_INFO, RecId, Trace } from '../src/engines/recursion.ts'
import { runSearch, runMatrix, SearchId } from '../src/engines/searching.ts'
import { runDp } from '../src/engines/dp.ts'
import { runArray, runList, balanced, postfixEval, nextGreater, HashTable, bstInsert, bstDelete, traversal, height, diameter, avlInsert, isBalanced, heapOp, isHeap, TNode } from '../src/engines/ds.ts'
import { SORT_IDS, runSort, makeInput, validateInput } from '../src/engines/sorting.ts'
let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log('  ok', name) }
const inputs: number[][] = [[], [5], [2, 1], [3, 3, 3], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [9, 1, 8, 2, 7, 3, 6, 4, 5, 0], [10, 1, 10, 1, 5], [100, 20, 3, 999, 0, 45, 45]]
for (let k = 0; k < 40; k++) inputs.push(makeInput('random', 1 + (k % 30), (k + 1) / 41))
t('every sort sorts correctly (incl. empty/duplicates)', () => { for (const id of SORT_IDS) for (const a of inputs) { const r = runSort(id, a); assert.deepEqual(r.result, [...a].sort((x, y) => x - y), `${id} on ${a}`); if (a.length) assert.deepEqual(r.steps[r.steps.length - 1].arr, r.result) } })
t('steps are consistent: last step fully sorted', () => { for (const id of SORT_IDS) { const r = runSort(id, [4, 2, 9, 1, 7]); assert.equal(r.steps[r.steps.length - 1].sorted.length, 5, id) } })
t('known operation counts', () => {
  assert.equal(runSort('bubble', [1, 2, 3, 4, 5]).comparisons, 4); assert.equal(runSort('bubble', [1, 2, 3, 4, 5]).swaps, 0)
  assert.equal(runSort('bubble', [5, 4, 3, 2, 1]).swaps, 10); assert.equal(runSort('bubble', [5, 4, 3, 2, 1]).comparisons, 10)
  assert.equal(runSort('selection', [5, 4, 3, 2, 1]).comparisons, 10); assert.equal(runSort('selection', [1, 2, 3, 4, 5]).swaps, 0)
  assert.equal(runSort('insertion', [1, 2, 3, 4, 5]).comparisons, 4); assert.equal(runSort('insertion', [5, 4, 3, 2, 1]).comparisons, 10)
  assert.equal(runSort('counting', [3, 1, 2]).comparisons, 0)
})
t('duplicate keys sort correctly (merge/insertion/bubble)', () => {
  // encode (key*1000 + original index) and sort by comparing keys only by wrapping: use key*1000+idx ordering is not stability. Instead verify with decimals via mapping.
  const keys = [3, 1, 3, 2, 1, 3]; for (const id of ['bubble', 'insertion', 'merge'] as const) { const tagged = keys.map((k, i) => k * 100 + i); const r = runSort(id, tagged.map((x) => Math.floor(x / 100))); assert.deepEqual(r.result, [...keys].sort((a, b) => a - b)) }
})
t('input validation', () => { assert.ok('error' in validateInput('')); assert.ok('error' in validateInput('1,a')); assert.ok('error' in validateInput('1,2.5')); assert.ok('error' in validateInput('-3,4', 'counting')); assert.deepEqual((validateInput('3, 1 2') as { arr: number[] }).arr, [3, 1, 2]); assert.ok('error' in validateInput(Array(70).fill(1).join(','))) })
t('quick sort worst case on sorted input is quadratic', () => { const a = runSort('quick', makeInput('sorted', 30), false).comparisons; const b = runSort('quick', makeInput('random', 30, 0.3), false).comparisons; assert.ok(a === 30 * 29 / 2 && b < a) })
t('merge sort comparisons ≤ n⌈log2 n⌉', () => { const r = runSort('merge', makeInput('random', 32, 0.7), false); assert.ok(r.comparisons <= 32 * 5) })


// ---------- graphs ----------
const G = (nodes: number, es: [number, number, number][], directed = false): Graph => ({ nodes: Array.from({ length: nodes }, (_, i) => ({ id: i, label: String.fromCharCode(65 + i), x: 0, y: 0 })), edges: es.map((e, i) => ({ id: i, u: e[0], v: e[1], w: e[2] })), directed, weighted: true })
const last = (g: Graph, a: any, s = 0, d: number | null = null) => { const r = runGraph(g, a, s, d); return { r, st: r.steps[r.steps.length - 1] } }
t('BFS order, levels, disconnected handling', () => { const g = G(6, [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1], [4, 5, 1]]); const { st } = last(g, 'bfs', 0, 3); assert.deepEqual(st.order, [0, 1, 2, 3, 4, 5]); assert.deepEqual(st.dist!.slice(0, 4), [0, 1, 1, 2]); assert.equal(st.dist![4], 0); assert.equal(st.dist![5], 1); assert.deepEqual(st.path, [0, 1, 3]) })
t('DFS visits all incl. disconnected', () => { const g = G(5, [[0, 1, 1], [1, 2, 1], [3, 4, 1]]); const { st } = last(g, 'dfs', 0); assert.deepEqual(st.order, [0, 1, 2, 3, 4]) })
t('Dijkstra shortest paths + rejects negatives + unreachable', () => {
  const g = sampleGraph('weighted'); const { st } = last(g, 'dijkstra', 0, 4); assert.deepEqual(st.dist, [0, 7, 15, 5, 14, 11]); assert.equal(st.dist![4], 14)
  const neg = runGraph(sampleGraph('negative'), 'dijkstra', 0, null); assert.ok(neg.error && neg.error.includes('negative'))
  const d = G(3, [[0, 1, 2]], true); assert.equal(last(d, 'dijkstra', 0, 2).st.dist![2], null) })
t('Bellman-Ford negatives, cycle detection', () => {
  const { st } = last(sampleGraph('negative'), 'bellman', 0, 5); assert.deepEqual(st.dist, [0, 4, 2, 5, 8, 4])
  const cyc = G(3, [[0, 1, 1], [1, 2, -3], [2, 1, 1]], true); const r = runGraph(cyc, 'bellman', 0, null); assert.ok(r.summary.includes('Negative cycle'))
  const unreach = G(4, [[0, 1, 1], [2, 3, -5], [3, 2, 1]], true); assert.ok(!runGraph(unreach, 'bellman', 0, null).summary.includes('Negative cycle')) })
t('Floyd-Warshall', () => { const g = G(4, [[0, 1, 5], [1, 2, 3], [2, 3, 1], [0, 3, 10]], true); const m = last(g, 'floyd').st.matrix!; assert.equal(m[0][3], 9); assert.equal(m[3][0], null); const bad = G(2, [[0, 1, -1], [1, 0, -1]], true); assert.ok(runGraph(bad, 'floyd', 0, null).summary.includes('Negative cycle')) })
t('Prim = Kruskal weight; forests', () => { const g = sampleGraph('weighted'); const a = runGraph(g, 'prim', 0, null).summary, b = runGraph(g, 'kruskal', 0, null).summary; assert.equal(a, 'MST weight 30.'); assert.equal(b, 'MST weight 30.')
  const f = sampleGraph('disconnected'); assert.ok(runGraph(f, 'prim', 0, null).summary.includes('forest')); assert.equal(runGraph(f, 'kruskal', 0, null).summary, 'MST weight 9 (forest of 3 trees).') })
t('Topological sort + cycle', () => { const r = runGraph(sampleGraph('dag'), 'topo', 0, null); assert.ok(r.summary.startsWith('Order:')); const ord = last(sampleGraph('dag'), 'topo').st.order!; const pos = new Map(ord.map((x, i) => [x, i])); for (const e of sampleGraph('dag').edges) assert.ok(pos.get(e.u)! < pos.get(e.v)!)
  assert.ok(runGraph(sampleGraph('cycle'), 'topo', 0, null).summary.includes('cycle')); assert.ok(runGraph(sampleGraph('weighted'), 'topo', 0, null).error) })
t('cycle detection directed/undirected', () => { assert.equal(runGraph(sampleGraph('cycle'), 'cycle', 0, null).summary, 'Cycle found.'); assert.equal(runGraph(sampleGraph('dag'), 'cycle', 0, null).summary, 'No cycle.'); assert.equal(runGraph(G(3, [[0, 1, 1], [1, 2, 1]]), 'cycle', 0, null).summary, 'No cycle.'); assert.equal(runGraph(G(3, [[0, 1, 1], [1, 2, 1], [2, 0, 1]]), 'cycle', 0, null).summary, 'Cycle found.') })
t('components + DSU + empty graph', () => { assert.equal(runGraph(sampleGraph('disconnected'), 'components', 0, null).summary, '3 component(s).'); assert.equal(runGraph(sampleGraph('disconnected'), 'dsu', 0, null).summary, '3 set(s).'); assert.ok(runGraph({ nodes: [], edges: [], directed: false, weighted: false }, 'bfs', 0, null).error) })


// ---------- recursion ----------
const tr = (id: RecId, i: string) => { const r = traceRec(id, i); if ('error' in r) throw new Error(r.error); return r as Trace }
t('recursion traces: results, call counts, depth', () => {
  assert.equal(tr('factorial', '5').result, '120'); assert.equal(tr('factorial', '5').calls, 5); assert.equal(tr('factorial', '5').maxDepth, 5); assert.equal(tr('factorial', '0').result, '1')
  assert.equal(tr('fibonacci', '6').result, '8'); assert.equal(tr('fibonacci', '6').calls, 25); assert.equal(tr('fibonacci', '8').calls, 67)
  assert.equal(tr('fibmemo', '10').result, '55'); assert.ok(tr('fibmemo', '10').calls < 25)
  assert.ok(tr('hanoi', '3').result.startsWith('7 moves')); assert.equal(tr('hanoi', '4').result.split(' ')[0], '15'); assert.equal(tr('hanoi', '3').calls, 15) })
t('recursion: every call has a matching return, stack replay ends empty', () => { for (const [id, inp] of [['fibonacci', '5'], ['mergesort', '5,2,9,1,7,3'], ['quicksort', '5,2,9,1,7,3'], ['inorder', '4,2,6,1,3,5,7'], ['subsets', '1,2,3'], ['permutations', '1,2,3'], ['binsearch', '1,3,5,7,9 ; 7']] as [RecId, string][]) { const x = tr(id, inp); assert.equal(x.events.length, x.nodes.length * 2, id); const s = replay(x, x.events.length); assert.equal(s.stack.length, 0, id); assert.equal(s.returned.size, x.nodes.length) } })
t('recursion algorithms correct', () => { assert.equal(tr('mergesort', '5,2,9,1,7,3').result, '[1,2,3,5,7,9]'); assert.equal(tr('quicksort', '5,2,9,1,7,3').result, '[1,2,3,5,7,9]'); assert.equal(tr('inorder', '4,2,6,1,3,5,7').result, '[1,2,3,4,5,6,7]'); assert.ok(tr('subsets', '1,2,3').result.startsWith('8 subsets')); assert.ok(tr('permutations', '1,2,3').result.startsWith('6 permutations')); assert.equal(tr('binsearch', '1,3,5,7,9,11,13 ; 9').result, 'index 4'); assert.equal(tr('binsearch', '1,3,5 ; 4').result, 'index -1') })
t('recursion input validation', () => { for (const [id, i] of [['factorial', '-1'], ['factorial', 'x'], ['fibonacci', '30'], ['hanoi', '0'], ['mergesort', ''], ['mergesort', '1,2,3,4,5,6,7,8,9'], ['binsearch', '1,2,3'], ['binsearch', '3,1,2 ; 1'], ['subsets', '1,2,3,4,5']] as [RecId, string][]) assert.ok('error' in traceRec(id, i), id + i) })
t('N-Queens solution counts', () => { assert.equal((nQueens(4) as any).solutions.length, 2); assert.equal((nQueens(5) as any).solutions.length, 10); assert.equal((nQueens(6) as any).solutions.length, 4); assert.equal((nQueens(1) as any).solutions.length, 1); assert.equal((nQueens(3) as any).solutions.length, 0); assert.ok('error' in nQueens(9)) })
// ---------- searching ----------
t('searching algorithms', () => {
  const a = [1, 3, 5, 7, 9, 11, 13]; const r = (id: SearchId, arr: number[], x: number) => runSearch(id, arr, x).result
  assert.equal(r('linear', a, 9), 'found at 4'); assert.equal(r('linear', a, 4), 'not found'); assert.equal(r('binary', a, 13), 'found at 6'); assert.equal(r('binary', a, 1), 'found at 0'); assert.equal(r('binary', a, 8), 'not found'); assert.equal(r('binary', [], 1), 'not found'); assert.equal(r('binrec', a, 11), 'found at 5')
  const d = [1, 2, 2, 2, 3, 5]; assert.equal(r('lower', d, 2), 'index 1'); assert.equal(r('upper', d, 2), 'index 4'); assert.equal(r('lower', d, 6), 'index 6'); assert.equal(r('lower', d, 0), 'index 0')
  const rot = [4, 5, 6, 7, 0, 1, 2]; for (const [x, i] of [[0, 4], [4, 0], [2, 6], [6, 2]]) assert.equal(r('rotated', rot, x), `found at ${i}`); assert.equal(r('rotated', rot, 3), 'not found')
  assert.equal(r('answer', [], 17), 'floor(√17) = 4'); assert.equal(r('answer', [], 16), 'floor(√16) = 4'); assert.equal(r('answer', [], 0), 'floor(√0) = 0')
  const M = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]; assert.equal(runMatrix(M, 6).result, 'found at (2, 1)'); assert.equal(runMatrix(M, 10).result, 'not found')
  assert.ok(runSearch('binary', a, 13).steps.every((s) => s.comparisons >= 0)); assert.ok(runSearch('binary', Array.from({ length: 1000 }, (_, i) => i), 999).steps.at(-1)!.iterations <= 10) })
// ---------- dp ----------
t('dynamic programming', () => {
  const ans = (id: any, i: string) => { const r = runDp(id, i); assert.ok(!r.error, r.error); return r.answer }
  assert.equal(ans('fib', '10'), '55'); assert.equal(ans('fib', '0'), '0'); assert.equal(ans('stairs', '8'), '34'); assert.equal(ans('stairs', '1'), '1')
  assert.ok(ans('knapsack', '1,3,4,5 ; 1,4,5,7 ; 7').startsWith('9')); assert.ok(ans('knapsack', '2 ; 3 ; 1').startsWith('0'))
  assert.equal(ans('coin', '1,3,4 ; 6'), '2 coins'); assert.equal(ans('coin', '2 ; 3'), 'impossible'); assert.equal(ans('coin', '5 ; 0'), '0 coins')
  assert.ok(ans('lcs', 'ABCBDAB ; BDCABA').startsWith('length 4')); assert.ok(ans('lcs', 'abc ; xyz').startsWith('length 0'))
  assert.equal(ans('lis', '10,9,2,5,3,7,101,18'), 'length 4'); assert.equal(ans('edit', 'kitten ; sitting'), '3 edits'); assert.equal(ans('edit', 'abc ; abc'), '0 edits'); assert.equal(ans('edit', 'abc ; '), '3 edits')
  for (const [id, i] of [['fib', '99'], ['knapsack', '1,2 ; 3 ; 5'], ['coin', '0 ; 5'], ['lcs', 'abc'], ['lis', 'a,b']] as const) assert.ok(runDp(id, i).error, id) })
t('dp knapsack matches brute force', () => { const w = [2, 3, 4, 5], v = [3, 4, 5, 6], W = 8; let best = 0; for (let m = 0; m < 16; m++) { let ww = 0, vv = 0; for (let i = 0; i < 4; i++) if (m >> i & 1) { ww += w[i]; vv += v[i] } if (ww <= W) best = Math.max(best, vv) } assert.ok(runDp('knapsack', `${w} ; ${v} ; ${W}`).answer.startsWith(String(best))) })


// ---------- data structures ----------
t('array techniques', () => { const a = (id: any, i: string) => { const r: any = runArray(id, i); assert.ok(!r.error, r.error); return r.answer }
  assert.equal(a('kadane', '-2,1,-3,4,-1,2,1,-5,4'), '6 (a[3..6])'); assert.equal(a('kadane', '-3,-1,-2'), '-1 (a[1..1])'); assert.equal(a('prefix', '3,1,4,1,5,9,2,6 ; 2 ; 5'), '19'); assert.equal(a('twopointer', '1,2,4,7,11,15 ; 15'), '4 + 11'); assert.equal(a('twopointer', '1,2,3 ; 100'), 'no pair')
  assert.equal(a('window', '2,1,5,1,3,2 ; 3'), '9 (start 2)'); assert.equal(a('reverse', '1,2,3,4,5'), '[5, 4, 3, 2, 1]'); assert.equal(a('rotate', '1,2,3,4,5,6,7 ; 3'), '[4, 5, 6, 7, 1, 2, 3]'); assert.equal(a('rotate', '1,2,3 ; 7'), '[2, 3, 1]')
  for (const [id, i] of [['kadane', ''], ['kadane', 'a'], ['prefix', '1,2 ; 1 ; 9'], ['twopointer', '3,1 ; 4'], ['window', '1,2 ; 5']] as const) assert.ok('error' in (runArray(id, i) as any), id) })
t('linked list operations', () => { const r = (op: any, l: number[], v = 0, p = 0, l2: number[] = []) => runList(op, l, v, p, l2) as any
  assert.deepEqual(r('insertHead', [2, 3], 1).list, [1, 2, 3]); assert.deepEqual(r('insertTail', [1, 2], 3).list, [1, 2, 3]); assert.deepEqual(r('insertAt', [1, 3], 2, 1).list, [1, 2, 3]); assert.ok(r('insertAt', [1], 2, 5).error); assert.deepEqual(r('delete', [1, 2, 3], 2).list, [1, 3]); assert.equal(r('delete', [1], 9).answer, 'not found')
  assert.deepEqual(r('reverse', [1, 2, 3, 4]).list, [4, 3, 2, 1]); assert.ok(r('reverse', []).error); assert.equal(r('middle', [1, 2, 3, 4, 5]).answer, '3'); assert.equal(r('middle', [1, 2, 3, 4]).answer, '3'); assert.equal(r('cycle', [1, 2, 3, 4], 0, 1).answer, 'cycle detected'); assert.equal(r('cycle', [1, 2, 3, 4], 0, -1).answer, 'no cycle'); assert.deepEqual(r('merge', [1, 4, 6], 0, 0, [2, 3, 7]).list, [1, 2, 3, 4, 6, 7]) })
t('stack applications', () => { const b = (s: string) => (balanced(s) as any).ok; assert.ok(b('{[()]}')); assert.ok(!b('([)]')); assert.ok(!b('((')); assert.ok(!b(')(')); assert.ok(b('')); assert.equal((postfixEval('2 3 1 * + 9 -') as any).value, -4); assert.ok('error' in postfixEval('2 +')); assert.ok('error' in postfixEval('2 3')); assert.ok('error' in postfixEval('1 0 /')); assert.deepEqual(nextGreater([4, 5, 2, 25]).res, [5, 25, 25, -1]); assert.deepEqual(nextGreater([3, 2, 1]).res, [-1, -1, -1]) })
t('hash table: all probing strategies', () => { for (const mode of ['chaining', 'linear', 'quadratic', 'double'] as const) { const h = new HashTable(mode, 11); const keys = [5, 16, 27, 38, 49, 3, 14]; for (const k of keys) h.insert(k); for (const k of keys) assert.ok(h.search(k).slot !== null, mode + k); assert.equal(h.size, 7); h.remove(16); assert.equal(h.search(16).slot, null); for (const k of keys.filter((x) => x !== 16)) assert.ok(h.search(k).slot !== null, `${mode} after delete ${k}`); assert.equal(h.size, 6); assert.ok(h.insert(5).slot === null); const before = h.size; h.rehash(); assert.equal(h.size, before); for (const k of keys.filter((x) => x !== 16)) assert.ok(h.search(k).slot !== null) } const h = new HashTable('linear', 3); h.insert(1); h.insert(2); h.insert(3); assert.equal(h.insert(4).slot, null); assert.equal(new HashTable('linear', 7).insert(10).slot, 3) })
t('BST insert/delete/traversals/height/diameter', () => { let r: TNode | null = null; for (const v of [50, 30, 70, 20, 40, 60, 80]) r = bstInsert(r, v).root; assert.deepEqual(traversal(r, 'in'), [20, 30, 40, 50, 60, 70, 80]); assert.deepEqual(traversal(r, 'pre'), [50, 30, 20, 40, 70, 60, 80]); assert.deepEqual(traversal(r, 'post'), [20, 40, 30, 60, 80, 70, 50]); assert.deepEqual(traversal(r, 'level'), [50, 30, 70, 20, 40, 60, 80]); assert.equal(height(r), 3); assert.equal(diameter(r), 4)
  assert.ok(bstInsert(r, 40).dup); let d = bstDelete(r, 20); assert.deepEqual(traversal(d.root, 'in'), [30, 40, 50, 60, 70, 80]); d = bstDelete(d.root, 30); assert.deepEqual(traversal(d.root, 'in'), [40, 50, 60, 70, 80]); d = bstDelete(d.root, 50); assert.deepEqual(traversal(d.root, 'in'), [40, 60, 70, 80]); assert.ok(!bstDelete(r, 99).found); assert.equal(bstDelete(null, 1).root, null)
  let sk: TNode | null = null; for (let i = 1; i <= 6; i++) sk = bstInsert(sk, i).root; assert.equal(height(sk), 6) })
t('AVL stays balanced; rotations; matches sorted order', () => { let r: TNode | null = null; const vals = [10, 20, 30, 40, 50, 25, 5, 4, 3, 2, 1]; const logs: string[] = []; for (const v of vals) { const x = avlInsert(r, v); r = x.root; logs.push(...x.log); assert.ok(isBalanced(r), 'after ' + v) } assert.deepEqual(traversal(r, 'in'), [...vals].sort((a, b) => a - b)); assert.ok(logs.some((l) => l.includes('RIGHT-RIGHT'))); assert.ok(logs.some((l) => l.includes('LEFT-LEFT'))); assert.ok(logs.some((l) => l.includes('RIGHT-LEFT'))); assert.ok(height(r) <= 4)
  let s: TNode | null = null; for (let i = 1; i <= 15; i++) s = avlInsert(s, i).root; assert.equal(height(s), 4); let lr: TNode | null = null; for (const v of [30, 10, 20]) lr = avlInsert(lr, v).root; assert.equal(lr!.v, 20) })
t('heaps (min and max)', () => { for (const min of [true, false]) { let a: number[] = []; for (const v of [5, 3, 8, 1, 9, 2, 7]) a = heapOp(a, 'insert', v, min).arr; assert.ok(isHeap(a, min)); const out: number[] = []; while (a.length) { const r = heapOp(a, 'extract', 0, min); out.push(r.value!); a = r.arr; assert.ok(isHeap(a, min)) } assert.deepEqual(out, [1, 2, 3, 5, 7, 8, 9].sort((x, y) => (min ? x - y : y - x))) } assert.ok(isHeap(heapOp([9, 4, 7, 1, 8, 2, 3, 6], 'build', 0, true).arr, true)); assert.equal(heapOp([], 'extract', 0, true).arr.length, 0) })
console.log(`\n${n} test groups passed`)
