// Recursion tracer: the real functions run, instrumented so every call and return is recorded.
export interface RNode { id: number; label: string; params: string; parent: number | null; depth: number; ret?: string; base: boolean; children: number[]; note?: string }
export interface REvent { type: 'call' | 'return'; id: number }
export interface Trace { nodes: RNode[]; events: REvent[]; maxDepth: number; calls: number; result: string; error?: string }
export type RecId = 'factorial' | 'fibonacci' | 'fibmemo' | 'hanoi' | 'binsearch' | 'mergesort' | 'quicksort' | 'inorder' | 'subsets' | 'permutations'
const MAX_EVENTS = 800
class Tracer {
  nodes: RNode[] = []; events: REvent[] = []; stack: number[] = []; maxDepth = 0
  call<T>(label: string, params: string, fn: (me: number) => { v: T; base?: boolean; note?: string }, fmt: (v: T) => string): T {
    if (this.events.length > MAX_EVENTS) throw new Error('Too many calls to display — choose a smaller input.')
    const id = this.nodes.length; const parent = this.stack.length ? this.stack[this.stack.length - 1] : null; const depth = this.stack.length
    this.nodes.push({ id, label, params, parent, depth, base: false, children: [] }); if (parent !== null) this.nodes[parent].children.push(id)
    this.events.push({ type: 'call', id }); this.stack.push(id); this.maxDepth = Math.max(this.maxDepth, depth + 1)
    const r = fn(id); this.stack.pop(); this.nodes[id].ret = fmt(r.v); this.nodes[id].base = !!r.base; this.nodes[id].note = r.note; this.events.push({ type: 'return', id }); return r.v
  }
}
const arrS = (a: number[]) => '[' + a.join(',') + ']'
export const REC_INFO: Record<RecId, { name: string; time: string; space: string; text: string; iter: string; inputHint: string; defaultInput: string; max: string }> = {
  factorial: { name: 'Factorial n!', time: 'O(n)', space: 'O(n) stack', text: 'n! = n × (n−1)!, base case 0! = 1. One call per level, so the tree is a straight line.', iter: 'A for-loop multiplying 1..n needs O(1) extra space, so iteration saves the stack.', inputHint: 'n (0–12)', defaultInput: '5', max: 'n ≤ 12' },
  fibonacci: { name: 'Fibonacci (naive)', time: 'O(2ⁿ) (≈ φⁿ)', space: 'O(n) stack', text: 'fib(n) = fib(n−1) + fib(n−2). The same subproblems are recomputed again and again — look for repeated labels in the tree.', iter: 'Iteration with two variables is O(n) time and O(1) space.', inputHint: 'n (0–8)', defaultInput: '5', max: 'n ≤ 8' },
  fibmemo: { name: 'Fibonacci (memoized)', time: 'O(n)', space: 'O(n)', text: 'Same recursion, but results are cached. Repeated calls return instantly (shown as “cached”) so the tree collapses to a path plus leaves.', iter: 'Bottom-up tabulation does the same without recursion.', inputHint: 'n (0–12)', defaultInput: '6', max: 'n ≤ 12' },
  hanoi: { name: 'Tower of Hanoi', time: 'O(2ⁿ) — exactly 2ⁿ−1 moves', space: 'O(n) stack', text: 'To move n discs: move n−1 to the spare peg, move the biggest disc, then move n−1 onto it.', iter: 'Possible with a stack or the odd/even disc rule, but the recursive version is far clearer.', inputHint: 'discs (1–4)', defaultInput: '3', max: 'n ≤ 4' },
  binsearch: { name: 'Binary search (recursive)', time: 'O(log n)', space: 'O(log n) stack', text: 'Each call halves the range [lo, hi]. Base cases: range empty (not found) or middle matches.', iter: 'The iterative version uses O(1) space.', inputHint: 'sorted list ; target — e.g. 1,3,5,7,9,11,13 ; 9', defaultInput: '1,3,5,7,9,11,13 ; 9', max: '≤ 15 numbers' },
  mergesort: { name: 'Merge sort', time: 'O(n log n)', space: 'O(n)', text: 'Split in halves until size 1 (base case), then merge sorted halves on the way back up. Return values show the merged arrays.', iter: 'Bottom-up merge sort is iterative.', inputHint: 'numbers (≤ 8)', defaultInput: '5,2,9,1,7,3', max: '≤ 8 numbers' },
  quicksort: { name: 'Quick sort', time: 'O(n log n) avg, O(n²) worst', space: 'O(log n) avg stack, O(n) worst', text: 'Partition around the first element, then recursively sort the smaller and larger parts. Shape of the tree depends on the pivots.', iter: 'Can use an explicit stack.', inputHint: 'numbers (≤ 8)', defaultInput: '5,2,9,1,7,3', max: '≤ 8 numbers' },
  inorder: { name: 'BST inorder traversal', time: 'O(n)', space: 'O(h) stack (h = tree height)', text: 'inorder(node) = inorder(left), visit node, inorder(right). Null children are the base cases. Values are inserted into a BST in the order you give.', iter: 'Use an explicit stack or Morris traversal.', inputHint: 'values inserted into a BST (≤ 7)', defaultInput: '4,2,6,1,3,5,7', max: '≤ 7 numbers' },
  subsets: { name: 'Subsets (include / exclude)', time: 'O(2ⁿ)', space: 'O(n) stack', text: 'For each element decide include or exclude. Leaves of the tree are the 2ⁿ subsets.', iter: 'Bitmask enumeration from 0 to 2ⁿ−1.', inputHint: 'elements (≤ 4)', defaultInput: '1,2,3', max: '≤ 4 numbers' },
  permutations: { name: 'Permutations (backtracking)', time: 'O(n · n!)', space: 'O(n) stack', text: 'Fix one element at position k by swapping, recurse on the rest, then swap back (backtrack).', iter: 'Heap\'s algorithm or next-permutation.', inputHint: 'elements (≤ 4)', defaultInput: '1,2,3', max: '≤ 4 numbers' },
}
export function parseNums(s: string, max: number): number[] | string {
  const p = s.split(/[\s,;]+/).filter(Boolean); if (!p.length) return 'Enter at least one number.'; const a = p.map(Number)
  if (a.some((x) => !Number.isInteger(x))) return 'Use whole numbers only.'; if (a.length > max) return `Use at most ${max} numbers.`; return a
}
export function traceRec(id: RecId, input: string): Trace | { error: string } {
  const T = new Tracer(); let result = ''
  try {
    if (id === 'factorial' || id === 'fibonacci' || id === 'fibmemo' || id === 'hanoi') {
      const n = Number(input.trim()); const lim = { factorial: 12, fibonacci: 8, fibmemo: 12, hanoi: 4 }[id]
      if (!Number.isInteger(n) || n < 0 || n > lim) return { error: `Enter a whole number between ${id === 'hanoi' ? 1 : 0} and ${lim}.` }
      if (id === 'hanoi' && n < 1) return { error: 'Enter 1–4 discs.' }
      if (id === 'factorial') { const f = (k: number): number => T.call('fact', `n=${k}`, () => (k <= 1 ? { v: 1, base: true, note: 'base case' } : { v: k * f(k - 1) }), String); result = String(f(n)) }
      if (id === 'fibonacci') { const f = (k: number): number => T.call('fib', `n=${k}`, () => (k < 2 ? { v: k, base: true, note: 'base case' } : { v: f(k - 1) + f(k - 2) }), String); result = String(f(n)) }
      if (id === 'fibmemo') { const memo = new Map<number, number>(); const f = (k: number): number => T.call('fib', `n=${k}`, () => { if (memo.has(k)) return { v: memo.get(k)!, base: true, note: 'cached' }; if (k < 2) { memo.set(k, k); return { v: k, base: true, note: 'base case' } } const v = f(k - 1) + f(k - 2); memo.set(k, v); return { v } }, String); result = String(f(n)) }
      if (id === 'hanoi') { const moves: string[] = []; const h = (k: number, a: string, c: string, b: string): number => T.call('hanoi', `n=${k},${a}→${c}`, () => { if (k === 0) return { v: 0, base: true, note: 'base case' }; const x = h(k - 1, a, b, c); moves.push(`disc ${k}: ${a}→${c}`); const y = h(k - 1, b, c, a); return { v: x + y + 1 } }, (v) => `${v} moves`); const m = h(n, 'A', 'C', 'B'); result = `${m} moves: ${moves.join(', ')}` }
    } else if (id === 'binsearch') {
      const [l, t] = input.split(';'); if (t === undefined) return { error: 'Format: sorted numbers ; target — e.g. 1,3,5,7 ; 5' }
      const a = parseNums(l, 15); if (typeof a === 'string') return { error: a }; const tg = Number(t.trim()); if (!Number.isInteger(tg)) return { error: 'Target must be a whole number.' }
      if (a.some((x, i) => i && a[i - 1] > x)) return { error: 'The list must be sorted in ascending order.' }
      const f = (lo: number, hi: number): number => T.call('bs', `lo=${lo},hi=${hi}`, () => { if (lo > hi) return { v: -1, base: true, note: 'range empty → not found' }; const mid = (lo + hi) >> 1; if (a[mid] === tg) return { v: mid, base: true, note: `a[${mid}]=${a[mid]} matches` }; return { v: a[mid] < tg ? f(mid + 1, hi) : f(lo, mid - 1), note: `mid=${mid}, a[mid]=${a[mid]} ${a[mid] < tg ? '<' : '>'} ${tg}` } }, String)
      result = `index ${f(0, a.length - 1)}`
    } else if (id === 'mergesort' || id === 'quicksort') {
      const a = parseNums(input, 8); if (typeof a === 'string') return { error: a }
      if (id === 'mergesort') { const ms = (x: number[]): number[] => T.call('mergeSort', arrS(x), () => { if (x.length <= 1) return { v: x, base: true, note: 'size ≤ 1 → already sorted' }; const m = x.length >> 1; const l = ms(x.slice(0, m)), r = ms(x.slice(m)); const o: number[] = []; let i = 0, j = 0; while (i < l.length && j < r.length) o.push(l[i] <= r[j] ? l[i++] : r[j++]); return { v: o.concat(l.slice(i), r.slice(j)), note: `merge ${arrS(l)} + ${arrS(r)}` } }, arrS); result = arrS(ms(a)) }
      else { const qs = (x: number[]): number[] => T.call('quickSort', arrS(x), () => { if (x.length <= 1) return { v: x, base: true, note: 'size ≤ 1' }; const p = x[0]; const lo = x.slice(1).filter((v) => v < p), hi = x.slice(1).filter((v) => v >= p); const l = qs(lo), r = qs(hi); return { v: [...l, p, ...r], note: `pivot ${p}` } }, arrS); result = arrS(qs(a)) }
    } else if (id === 'inorder') {
      const a = parseNums(input, 7); if (typeof a === 'string') return { error: a }
      type N = { v: number; l?: N; r?: N }; let root: N | undefined; for (const v of a) { const nn: N = { v }; if (!root) { root = nn; continue } let c = root; for (;;) { if (v < c.v) { if (c.l) c = c.l; else { c.l = nn; break } } else { if (c.r) c = c.r; else { c.r = nn; break } } } }
      const out: number[] = []; const f = (n: N | undefined): void => T.call('inorder', n ? `node ${n.v}` : 'null', () => { if (!n) return { v: undefined, base: true, note: 'null → return' }; f(n.l); out.push(n.v); f(n.r); return { v: undefined, note: `visit ${n.v}` } }, () => '✓'); f(root); result = arrS(out)
    } else if (id === 'subsets') {
      const a = parseNums(input, 4); if (typeof a === 'string') return { error: a }; const out: string[] = []
      const f = (i: number, cur: number[]): number => T.call('subsets', `i=${i}, cur=${arrS(cur)}`, () => { if (i === a.length) { out.push(arrS(cur)); return { v: 1, base: true, note: 'leaf → record subset' } } return { v: f(i + 1, [...cur, a[i]]) + f(i + 1, cur) } }, (v) => `${v}`); f(0, []); result = `${out.length} subsets: ${out.join(' ')}`
    } else if (id === 'permutations') {
      const a = parseNums(input, 4); if (typeof a === 'string') return { error: a }; const out: string[] = []; const arr = [...a]
      const f = (k: number): number => T.call('perm', `k=${k}, ${arrS(arr)}`, () => { if (k === arr.length) { out.push(arrS(arr)); return { v: 1, base: true, note: 'complete → record' } } let c = 0; for (let i = k; i < arr.length; i++) { [arr[k], arr[i]] = [arr[i], arr[k]]; c += f(k + 1);[arr[k], arr[i]] = [arr[i], arr[k]] } return { v: c } }, String); f(0); result = `${out.length} permutations: ${out.join(' ')}`
    }
  } catch (e) { return { error: (e as Error).message } }
  return { nodes: T.nodes, events: T.events, maxDepth: T.maxDepth, calls: T.nodes.length, result }
}
// Replay state after `step` events (0..events.length)
export function replay(t: Trace, step: number) {
  const called = new Set<number>(), returned = new Set<number>(); const stack: number[] = []
  for (let i = 0; i < step; i++) { const e = t.events[i]; if (e.type === 'call') { called.add(e.id); stack.push(e.id) } else { returned.add(e.id); stack.pop() } }
  return { called, returned, stack, last: step > 0 ? t.events[step - 1] : null }
}
// N-Queens backtracking trace
export interface QStep { board: number[]; row: number; col: number | null; kind: 'try' | 'place' | 'conflict' | 'backtrack' | 'solution'; msg: string; solutions: number }
export function nQueens(n: number): { steps: QStep[]; solutions: number[][] } | { error: string } {
  if (!Number.isInteger(n) || n < 1 || n > 6) return { error: 'Choose n between 1 and 6 (so the trace stays short).' }
  const steps: QStep[] = []; const sols: number[][] = []; const cols: number[] = []
  const ok = (r: number, c: number) => cols.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr)
  const go = (r: number) => {
    if (r === n) { sols.push([...cols]); steps.push({ board: [...cols], row: r, col: null, kind: 'solution', msg: `Solution #${sols.length}: columns ${cols.map((c) => c + 1).join(',')}`, solutions: sols.length }); return }
    for (let c = 0; c < n; c++) {
      steps.push({ board: [...cols], row: r, col: c, kind: 'try', msg: `Row ${r + 1}: try column ${c + 1}`, solutions: sols.length })
      if (ok(r, c)) { cols.push(c); steps.push({ board: [...cols], row: r, col: c, kind: 'place', msg: `Safe → place queen at (${r + 1}, ${c + 1})`, solutions: sols.length }); go(r + 1); cols.pop(); steps.push({ board: [...cols], row: r, col: c, kind: 'backtrack', msg: `Backtrack: remove queen from (${r + 1}, ${c + 1})`, solutions: sols.length }) }
      else steps.push({ board: [...cols], row: r, col: c, kind: 'conflict', msg: `(${r + 1}, ${c + 1}) is attacked by an earlier queen`, solutions: sols.length })
    }
  }
  go(0); return { steps, solutions: sols }
}
