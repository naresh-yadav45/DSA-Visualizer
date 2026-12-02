// Real sorting algorithms instrumented with a recorder. Every step in the trace is produced by the
// algorithm itself (compare / swap / write) — nothing is pre-scripted.
export interface SortStep { arr: number[]; cmp: number[]; act: number[]; sorted: number[]; comparisons: number; swaps: number; writes: number; msg: string; line: number; aux?: number[] }
export type SortId = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap' | 'counting' | 'radix' | 'bucket' | 'shell'
export interface SortInfo { id: SortId; name: string; best: string; avg: string; worst: string; space: string; stable: boolean; inPlace: boolean; note: string; pseudo: string[]; needsNonNeg?: boolean }

export class Rec {
  a: number[]; c = 0; s = 0; w = 0; steps: SortStep[] = []; done = new Set<number>(); aux?: number[]
  constructor(arr: number[], public record = true) { this.a = [...arr] }
  snap(msg: string | (() => string), cmp: number[] = [], act: number[] = [], line = 0) {
    if (!this.record) return
    this.steps.push({ arr: [...this.a], cmp, act, sorted: [...this.done], comparisons: this.c, swaps: this.s, writes: this.w, msg: typeof msg === 'function' ? msg() : msg, line, aux: this.aux ? [...this.aux] : undefined })
  }
  // compare a[i] and a[j]; returns a[i]-a[j]
  cmp(i: number, j: number, line = 0) { this.c++; this.snap(() => `Compare a[${i}]=${this.a[i]} with a[${j}]=${this.a[j]}`, [i, j], [], line); return this.a[i] - this.a[j] }
  cmpVal(v: number, j: number, line = 0) { this.c++; this.snap(() => `Compare key ${v} with a[${j}]=${this.a[j]}`, [j], [], line); return v - this.a[j] }
  swap(i: number, j: number, line = 0) { [this.a[i], this.a[j]] = [this.a[j], this.a[i]]; this.s++; this.snap(() => `Swap a[${i}] and a[${j}] → ${this.a[i]}, ${this.a[j]}`, [], [i, j], line) }
  set(i: number, v: number, msg: string | (() => string), line = 0) { this.a[i] = v; this.w++; this.snap(msg, [], [i], line) }
  mark(...idx: number[]) { idx.forEach((i) => this.done.add(i)) }
}
const N = (r: Rec) => r.a.length

const bubble = (r: Rec) => { const n = N(r); for (let i = 0; i < n - 1; i++) { let sw = false; for (let j = 0; j < n - 1 - i; j++) { if (r.cmp(j, j + 1, 2) > 0) { r.swap(j, j + 1, 3); sw = true } } r.mark(n - 1 - i); r.snap(() => `Pass ${i + 1} done: a[${n - 1 - i}] is in its final place`, [], [], 4); if (!sw) { for (let k = 0; k < n; k++) r.mark(k); r.snap(() => 'No swaps in this pass → already sorted, stop early', [], [], 5); break } } r.mark(0); }
const selection = (r: Rec) => { const n = N(r); for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) if (r.cmp(j, m, 3) < 0) m = j; if (m !== i) r.swap(i, m, 4); r.mark(i); r.snap(() => `Position ${i} fixed`, [], [i], 5) } r.mark(n - 1) }
const insertion = (r: Rec) => { const n = N(r); r.mark(0); for (let i = 1; i < n; i++) { const key = r.a[i]; let j = i - 1; r.snap(() => `Take key = ${key}`, [], [i], 1); while (j >= 0 && r.cmpVal(key, j, 3) < 0) { r.set(j + 1, r.a[j], () => `Shift ${r.a[j]} right`, 4); j-- } r.set(j + 1, key, () => `Insert key ${key} at index ${j + 1}`, 5); for (let k = 0; k <= i; k++) r.mark(k) } }
const merge = (r: Rec) => {
  const rec = (lo: number, hi: number) => {
    if (hi - lo < 1) return
    const mid = (lo + hi) >> 1; rec(lo, mid); rec(mid + 1, hi)
    const L = r.a.slice(lo, mid + 1), R = r.a.slice(mid + 1, hi + 1); let i = 0, j = 0, k = lo
    r.snap(() => `Merge [${lo}..${mid}] and [${mid + 1}..${hi}]`, [], [], 3)
    while (i < L.length && j < R.length) { r.c++; r.snap(() => `Compare ${L[i]} (left) with ${R[j]} (right)`, [lo + i, mid + 1 + j], [], 4); if (L[i] <= R[j]) { r.set(k++, L[i++], () => `Write ${L[i - 1]} from left`, 5) } else { r.set(k++, R[j++], () => `Write ${R[j - 1]} from right`, 6) } }
    while (i < L.length) r.set(k++, L[i++], () => `Copy leftover ${L[i - 1]} from left`, 7)
    while (j < R.length) r.set(k++, R[j++], () => `Copy leftover ${R[j - 1]} from right`, 7)
    if (hi - lo + 1 === N(r)) for (let t = 0; t < N(r); t++) r.mark(t)
  }
  rec(0, N(r) - 1)
}
const quick = (r: Rec) => {
  const rec = (lo: number, hi: number) => {
    if (lo > hi) return
    if (lo === hi) { r.mark(lo); return }
    const p = r.a[hi]; r.snap(() => `Pivot = a[${hi}] = ${p} for range [${lo}..${hi}]`, [], [hi], 2); let i = lo
    for (let j = lo; j < hi; j++) { if (r.cmpVal(r.a[j], hi, 4) < 0) { if (i !== j) r.swap(i, j, 5); i++ } }
    if (i !== hi) r.swap(i, hi, 6); r.mark(i); r.snap(() => `Pivot ${p} placed at final index ${i}`, [], [i], 7)
    rec(lo, i - 1); rec(i + 1, hi)
  }
  rec(0, N(r) - 1)
}
const heap = (r: Rec) => {
  const n = N(r)
  const sift = (i: number, size: number) => { for (;;) { let m = i; const l = 2 * i + 1, rt = 2 * i + 2; if (l < size && r.cmp(l, m, 3) > 0) m = l; if (rt < size && r.cmp(rt, m, 3) > 0) m = rt; if (m === i) return; r.swap(i, m, 4); i = m } }
  r.snap(() => 'Build a max-heap (heapify from the last parent down to the root)', [], [], 1)
  for (let i = (n >> 1) - 1; i >= 0; i--) sift(i, n)
  for (let end = n - 1; end > 0; end--) { r.swap(0, end, 6); r.mark(end); r.snap(() => `Max moved to index ${end}; heap size now ${end}`, [], [end], 7); sift(0, end) }
  r.mark(0)
}
const counting = (r: Rec) => {
  const n = N(r); if (!n) return; const mx = Math.max(...r.a); const cnt = new Array(mx + 1).fill(0); r.aux = cnt
  for (let i = 0; i < n; i++) { cnt[r.a[i]]++; r.w++; r.snap(() => `Count value ${r.a[i]} → count[${r.a[i]}] = ${cnt[r.a[i]]}`, [i], [], 2) }
  const out: number[] = []; for (let v = 0; v <= mx; v++) for (let c = 0; c < cnt[v]; c++) out.push(v)
  let k = 0; for (let v = 0; v <= mx; v++) { while (cnt[v] > 0) { r.set(k, v, () => `Write ${v} to index ${k}`, 5); r.mark(k); k++; cnt[v]-- } }
  r.aux = undefined
}
const radix = (r: Rec) => {
  const n = N(r); if (!n) return; const mx = Math.max(...r.a)
  for (let exp = 1; Math.floor(mx / exp) > 0; exp *= 10) {
    r.snap(() => `Sort by digit at 10^${Math.log10(exp)} (stable counting sort on that digit)`, [], [], 2)
    const out = new Array(n); const cnt = new Array(10).fill(0)
    for (let i = 0; i < n; i++) { cnt[Math.floor(r.a[i] / exp) % 10]++; r.snap(() => `Digit of ${r.a[i]} is ${Math.floor(r.a[i] / exp) % 10}`, [i], [], 3) }
    for (let d = 1; d < 10; d++) cnt[d] += cnt[d - 1]
    for (let i = n - 1; i >= 0; i--) { const d = Math.floor(r.a[i] / exp) % 10; out[--cnt[d]] = r.a[i] }
    for (let i = 0; i < n; i++) r.set(i, out[i], () => `Place ${out[i]} at index ${i}`, 4)
  }
  for (let i = 0; i < n; i++) r.mark(i)
}
const bucket = (r: Rec) => {
  const n = N(r); if (!n) return; const mn = Math.min(...r.a), mx = Math.max(...r.a); const B = Math.max(1, Math.round(Math.sqrt(n)))
  const buckets: number[][] = Array.from({ length: B }, () => []); const span = mx - mn + 1
  for (let i = 0; i < n; i++) { const b = Math.min(B - 1, Math.floor(((r.a[i] - mn) / span) * B)); buckets[b].push(r.a[i]); r.w++; r.snap(() => `Put ${r.a[i]} into bucket ${b}`, [i], [], 2) }
  let k = 0
  for (let b = 0; b < B; b++) { const bk = buckets[b]; for (let i = 1; i < bk.length; i++) { const key = bk[i]; let j = i - 1; while (j >= 0) { r.c++; if (bk[j] > key) { bk[j + 1] = bk[j]; j-- } else break } bk[j + 1] = key } for (const v of bk) { r.set(k, v, () => `Concatenate bucket ${b}: write ${v} at ${k}`, 4); r.mark(k); k++ } }
}
const shell = (r: Rec) => {
  const n = N(r)
  for (let gap = n >> 1; gap > 0; gap >>= 1) { r.snap(() => `Gap = ${gap}: insertion-sort elements ${gap} apart`, [], [], 1)
    for (let i = gap; i < n; i++) { const key = r.a[i]; let j = i; while (j >= gap && r.cmpVal(key, j - gap, 3) < 0) { r.set(j, r.a[j - gap], () => `Shift ${r.a[j - gap]} by gap ${gap}`, 4); j -= gap } r.set(j, key, () => `Insert ${key} at ${j}`, 5) } }
  for (let i = 0; i < n; i++) r.mark(i)
}
export const SORTS: Record<SortId, { info: SortInfo; run: (r: Rec) => void }> = {
  bubble: { run: bubble, info: { id: 'bubble', name: 'Bubble Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, note: 'Best case O(n) only with the early-exit check (already sorted).', pseudo: ['repeat n-1 times', '  swapped = false', '  for j = 0 .. n-i-2: if a[j] > a[j+1]', '    swap(a[j], a[j+1]); swapped = true', '  mark a[n-i-1] sorted', '  if not swapped: stop'] } },
  selection: { run: selection, info: { id: 'selection', name: 'Selection Sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false, inPlace: true, note: 'Always n(n−1)/2 comparisons but at most n−1 swaps.', pseudo: ['for i = 0 .. n-2', '  min = i', '  for j = i+1 .. n-1: if a[j] < a[min] → min = j', '  swap(a[i], a[min])', '  a[i] is final'] } },
  insertion: { run: insertion, info: { id: 'insertion', name: 'Insertion Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true, inPlace: true, note: 'Excellent on nearly-sorted data; used inside hybrid sorts for small ranges.', pseudo: ['for i = 1 .. n-1', '  key = a[i]; j = i-1', '  while j ≥ 0 and key < a[j]', '    a[j+1] = a[j]; j--', '  a[j+1] = key'] } },
  merge: { run: merge, info: { id: 'merge', name: 'Merge Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true, inPlace: false, note: 'Predictable performance; needs an auxiliary array.', pseudo: ['mergeSort(lo, hi)', '  if lo ≥ hi return', '  mid = (lo+hi)/2; sort both halves', '  merge: while both non-empty', '    take the smaller front (≤ keeps stability)', '    write to a[k]', '  copy leftovers'] } },
  quick: { run: quick, info: { id: 'quick', name: 'Quick Sort (Lomuto, last-element pivot)', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n) average stack', stable: false, inPlace: true, note: 'With a last-element pivot, sorted or reverse-sorted input hits the O(n²) worst case.', pseudo: ['quickSort(lo, hi)', '  if lo ≥ hi return', '  pivot = a[hi]; i = lo', '  for j = lo .. hi-1', '    if a[j] < pivot: swap(a[i], a[j]); i++', '  swap(a[i], a[hi])', '  recurse left and right of i'] } },
  heap: { run: heap, info: { id: 'heap', name: 'Heap Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false, inPlace: true, note: 'Guaranteed n log n in place, but poor cache behaviour.', pseudo: ['build max-heap', 'for end = n-1 .. 1', '  swap(a[0], a[end])', '  shrink heap; sift a[0] down'] } },
  counting: { run: counting, info: { id: 'counting', name: 'Counting Sort', best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n + k)', space: 'O(k)', stable: true, inPlace: false, needsNonNeg: true, note: 'k = largest value. Non-comparison sort: 0 comparisons. (The stable prefix-sum version is shown inside Radix Sort.)', pseudo: ['k = max(a); count[0..k] = 0', 'for each x: count[x]++', 'for v = 0..k: write v count[v] times'] } },
  radix: { run: radix, info: { id: 'radix', name: 'Radix Sort (LSD, base 10)', best: 'O(d·(n + b))', avg: 'O(d·(n + b))', worst: 'O(d·(n + b))', space: 'O(n + b)', stable: true, inPlace: false, needsNonNeg: true, note: 'd = number of digits, b = base (10). Needs a stable digit sort.', pseudo: ['for each digit position (least significant first)', '  stable counting sort by that digit'] } },
  bucket: { run: bucket, info: { id: 'bucket', name: 'Bucket Sort', best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n²)', space: 'O(n + k)', stable: true, inPlace: false, note: 'Average case assumes values are spread evenly; all-in-one-bucket degrades to insertion sort O(n²).', pseudo: ['create ~√n buckets over [min,max]', 'put each element in its bucket', 'insertion-sort every bucket', 'concatenate buckets'] } },
  shell: { run: shell, info: { id: 'shell', name: 'Shell Sort (gap = n/2, n/4 … 1)', best: 'O(n log n)', avg: 'depends on gaps', worst: 'O(n²) with this gap sequence', space: 'O(1)', stable: false, inPlace: true, note: 'Complexity depends on the gap sequence; with n/2 halving the worst case is O(n²).', pseudo: ['for gap = n/2; gap > 0; gap /= 2', '  gapped insertion sort:', '  while j ≥ gap and key < a[j-gap]', '    a[j] = a[j-gap]', '  a[j] = key'] } },
}
export const SORT_IDS = Object.keys(SORTS) as SortId[]
export interface SortResult { steps: SortStep[]; result: number[]; comparisons: number; swaps: number; writes: number }
export function runSort(id: SortId, arr: number[], record = true): SortResult {
  const r = new Rec(arr, record); r.snap(() => 'Initial array', [], [], 0); SORTS[id].run(r)
  if (record) { r.done = new Set(r.a.map((_, i) => i)); r.snap(() => 'Sorted!', [], [], 0) }
  return { steps: r.steps, result: r.a, comparisons: r.c, swaps: r.s, writes: r.w }
}
export function validateInput(text: string, id?: SortId): { arr: number[] } | { error: string } {
  const parts = text.split(/[\s,;]+/).filter(Boolean); if (!parts.length) return { error: 'Enter at least one number.' }
  if (parts.length > 60) return { error: 'Please use at most 60 numbers so the animation stays readable.' }
  const arr = parts.map(Number); if (arr.some((x) => !Number.isFinite(x) || !Number.isInteger(x))) return { error: 'Use whole numbers only, separated by commas or spaces.' }
  if (arr.some((x) => Math.abs(x) > 999)) return { error: 'Values must be between -999 and 999.' }
  if (id && SORTS[id].info.needsNonNeg && arr.some((x) => x < 0)) return { error: `${SORTS[id].info.name} needs non-negative integers.` }
  return { arr }
}
export const makeInput = (kind: 'random' | 'sorted' | 'reversed' | 'nearly' | 'few', n: number, seed = Math.random()) => {
  let s = Math.floor(seed * 2 ** 31) || 1; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const base = Array.from({ length: n }, (_, i) => i + 1)
  if (kind === 'sorted') return base; if (kind === 'reversed') return base.reverse()
  if (kind === 'nearly') { const a = [...base]; for (let k = 0; k < Math.max(1, n >> 3); k++) { const i = Math.floor(rnd() * n), j = Math.floor(rnd() * n);[a[i], a[j]] = [a[j], a[i]] } return a }
  if (kind === 'few') return Array.from({ length: n }, () => 1 + Math.floor(rnd() * 4) * 10)
  const a = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 99)); return a
}
export function timeSort(id: SortId, arr: number[], reps = 5): number {
  const ts: number[] = []
  for (let k = 0; k < reps; k++) { const t0 = performance.now(); runSort(id, arr, false); ts.push(performance.now() - t0) }
  ts.sort((a, b) => a - b); return ts[reps >> 1]
}
