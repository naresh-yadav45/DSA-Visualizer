// Data-structure engines: each operation really mutates the structure and records steps.
export interface LStep { cells: string[]; marks: Record<number, string>; msg: string; extra?: string }

// ---------- array techniques ----------
export type ArrId = 'kadane' | 'prefix' | 'twopointer' | 'window' | 'reverse' | 'rotate'
export const ARR_INFO: Record<ArrId, { name: string; time: string; space: string; hint: string; def: string }> = {
  kadane: { name: "Kadane's maximum subarray", time: 'O(n)', space: 'O(1)', hint: 'numbers (may be negative)', def: '-2,1,-3,4,-1,2,1,-5,4' },
  prefix: { name: 'Prefix sums + range query', time: 'O(n) build, O(1) per query', space: 'O(n)', hint: 'numbers ; l ; r (range sum of a[l..r])', def: '3,1,4,1,5,9,2,6 ; 2 ; 5' },
  twopointer: { name: 'Two pointers: pair with target sum (sorted array)', time: 'O(n)', space: 'O(1)', hint: 'sorted numbers ; target', def: '1,2,4,7,11,15 ; 15' },
  window: { name: 'Sliding window: max sum of k elements', time: 'O(n)', space: 'O(1)', hint: 'numbers ; k', def: '2,1,5,1,3,2 ; 3' },
  reverse: { name: 'Reverse in place', time: 'O(n)', space: 'O(1)', hint: 'numbers', def: '1,2,3,4,5,6' },
  rotate: { name: 'Rotate left by k (reversal algorithm)', time: 'O(n)', space: 'O(1)', hint: 'numbers ; k', def: '1,2,3,4,5,6,7 ; 3' },
}
export function runArray(id: ArrId, input: string): { steps: LStep[]; answer: string } | { error: string } {
  const parts = input.split(';').map((s) => s.trim()); const a = parts[0].split(/[\s,]+/).filter(Boolean).map(Number)
  if (!a.length || a.length > 14 || a.some((x) => !Number.isInteger(x))) return { error: 'Enter 1–14 whole numbers separated by commas.' }
  const cells = () => a.map(String); const st: LStep[] = []; const P = (marks: Record<number, string>, msg: string, extra?: string) => st.push({ cells: a.map(String), marks, msg, extra })
  if (id === 'kadane') { let cur = a[0], best = a[0], bs = 0, s = 0, be = 0; P({ 0: 'cur' }, `Start: cur = best = ${a[0]}.`, `cur=${cur} best=${best}`); for (let i = 1; i < a.length; i++) { if (cur < 0) { cur = a[i]; s = i; P({ [i]: 'restart' }, `cur was negative (${cur === a[i] ? 'dropped' : ''}) → restart a new subarray at index ${i}: cur = ${a[i]}.`, `cur=${cur} best=${best}`) } else { cur += a[i]; P({ [i]: 'extend' }, `Extend the subarray with a[${i}]=${a[i]}: cur = ${cur}.`, `cur=${cur} best=${best}`) }; if (cur > best) { best = cur; bs = s; be = i; P({ [i]: 'best' }, `New best = ${best} (indices ${bs}..${be}).`, `cur=${cur} best=${best}`) } }; const mk: Record<number, string> = {}; for (let i = bs; i <= be; i++) mk[i] = 'best'; P(mk, `Maximum subarray sum = ${best}, indices ${bs}..${be}.`); return { steps: st, answer: `${best} (a[${bs}..${be}])` } }
  if (id === 'prefix') { const l = Number(parts[1]), r = Number(parts[2]); if (!Number.isInteger(l) || !Number.isInteger(r) || l < 0 || r >= a.length || l > r) return { error: `Give l and r with 0 ≤ l ≤ r < ${a.length}.` }; const pre = [0]; for (let i = 0; i < a.length; i++) { pre.push(pre[i] + a[i]); P({ [i]: 'add' }, `prefix[${i + 1}] = prefix[${i}] + a[${i}] = ${pre[i + 1]}.`, `prefix = [${pre.join(', ')}]`) }; const mk: Record<number, string> = {}; for (let i = l; i <= r; i++) mk[i] = 'best'; P(mk, `sum(${l}..${r}) = prefix[${r + 1}] − prefix[${l}] = ${pre[r + 1]} − ${pre[l]} = ${pre[r + 1] - pre[l]}. One subtraction, O(1).`, `prefix = [${pre.join(', ')}]`); return { steps: st, answer: String(pre[r + 1] - pre[l]) } }
  if (id === 'twopointer') { const t = Number(parts[1]); if (!Number.isInteger(t)) return { error: 'Give a whole-number target after “;”.' }; if (a.some((x, i) => i && a[i - 1] > x)) return { error: 'The array must be sorted ascending for two pointers.' }; let i = 0, j = a.length - 1; while (i < j) { const s = a[i] + a[j]; if (s === t) { P({ [i]: 'best', [j]: 'best' }, `a[${i}] + a[${j}] = ${s} = target → found.`); return { steps: st, answer: `${a[i]} + ${a[j]}` } }; if (s < t) { P({ [i]: 'L', [j]: 'R' }, `${a[i]} + ${a[j]} = ${s} < ${t} → sum too small, move left pointer right.`); i++ } else { P({ [i]: 'L', [j]: 'R' }, `${a[i]} + ${a[j]} = ${s} > ${t} → sum too big, move right pointer left.`); j-- } }; P({}, 'Pointers met → no pair.'); return { steps: st, answer: 'no pair' } }
  if (id === 'window') { const k = Number(parts[1]); if (!Number.isInteger(k) || k < 1 || k > a.length) return { error: `k must be between 1 and ${a.length}.` }; let s = 0; for (let i = 0; i < k; i++) s += a[i]; let best = s, bi = 0; const win = (lo: number, c: string) => { const m: Record<number, string> = {}; for (let i = lo; i < lo + k; i++) m[i] = c; return m }; P(win(0, 'extend'), `First window sum = ${s}.`); for (let i = k; i < a.length; i++) { s += a[i] - a[i - k]; P(win(i - k + 1, 'extend'), `Slide: add a[${i}]=${a[i]}, remove a[${i - k}]=${a[i - k]} → sum ${s}.`); if (s > best) { best = s; bi = i - k + 1 } }; P(win(bi, 'best'), `Maximum window sum = ${best} starting at index ${bi}.`); return { steps: st, answer: `${best} (start ${bi})` } }
  if (id === 'reverse') { const b = [...a]; let i = 0, j = b.length - 1; const S = (mk: Record<number, string>, m: string) => st.push({ cells: b.map(String), marks: mk, msg: m }); S({}, 'Start.'); while (i < j) { [b[i], b[j]] = [b[j], b[i]]; S({ [i]: 'add', [j]: 'add' }, `Swap a[${i}] and a[${j}].`); i++; j-- }; S({}, 'Reversed.'); return { steps: st, answer: `[${b.join(', ')}]` } }
  const k = Number(parts[1]); if (!Number.isInteger(k) || k < 0) return { error: 'Give k ≥ 0 after “;”.' }
  const b = [...a]; const n = b.length; const kk = k % n; const S = (m: string) => st.push({ cells: b.map(String), marks: {}, msg: m }); const rev = (l: number, r: number) => { while (l < r) { [b[l], b[r]] = [b[r], b[l]]; l++; r-- } }
  S(`Rotate left by ${kk} using three reversals.`); rev(0, kk - 1); S(`Reverse the first ${kk} elements.`); rev(kk, n - 1); S(`Reverse the remaining ${n - kk} elements.`); rev(0, n - 1); S('Reverse everything → rotated.'); return { steps: st, answer: `[${b.join(', ')}]` }
}

// ---------- linked list ----------
export type LlOp = 'insertHead' | 'insertTail' | 'insertAt' | 'delete' | 'reverse' | 'middle' | 'cycle' | 'merge'
export function runList(op: LlOp, list: number[], val: number, pos: number, list2: number[] = []): { steps: LStep[]; list: number[]; answer: string } | { error: string } {
  const st: LStep[] = []; const L = [...list]; const S = (marks: Record<number, string>, msg: string, cells = L.map(String)) => st.push({ cells, marks, msg })
  if (op === 'insertHead') { S({}, `Insert ${val} at the head.`); L.unshift(val); S({ 0: 'head' }, `New node ${val} points to the old head; head now = new node. O(1).`); return { steps: st, list: L, answer: `[${L.join('→')}]` } }
  if (op === 'insertTail') { for (let i = 0; i < L.length; i++) S({ [i]: 'curr' }, `Walk: curr = node ${L[i]}${i === L.length - 1 ? ' (last, next is null)' : ''}.`); L.push(val); S({ [L.length - 1]: 'new' }, `Link last node to new node ${val}. O(n) without a tail pointer.`); return { steps: st, list: L, answer: `[${L.join('→')}]` } }
  if (op === 'insertAt') { if (pos < 0 || pos > L.length) return { error: `Position must be between 0 and ${L.length}.` }; for (let i = 0; i < pos; i++) S({ [i]: 'curr' }, `Move to index ${i}.`); L.splice(pos, 0, val); S({ [pos]: 'new' }, `Insert ${val} at index ${pos}: new.next = curr.next; curr.next = new.`); return { steps: st, list: L, answer: `[${L.join('→')}]` } }
  if (op === 'delete') { const idx = L.indexOf(val); for (let i = 0; i <= Math.max(idx, 0) && i < L.length; i++) S({ [i]: 'curr' }, `Check node ${L[i]}${L[i] === val ? ' → match' : ''}.`); if (idx < 0) { S({}, `${val} is not in the list — nothing deleted.`); return { steps: st, list: L, answer: 'not found' } } L.splice(idx, 1); S({}, `Unlink the node: prev.next = prev.next.next. List is now [${L.join('→')}].`); return { steps: st, list: L, answer: `[${L.join('→')}]` } }
  if (op === 'reverse') { const n = L.length; if (!n) return { error: 'The list is empty.' }; let prev = -1, curr = 0; S({ 0: 'curr' }, 'prev = null, curr = head.'); const dirs: boolean[] = Array(n).fill(false); while (curr < n) { const nxt = curr + 1; dirs[curr] = true; const m: Record<number, string> = { [curr]: 'curr' }; if (prev >= 0) m[prev] = 'prev'; if (nxt < n) m[nxt] = 'next'; st.push({ cells: L.map(String), marks: m, msg: `Save next = ${nxt < n ? L[nxt] : 'null'}; point ${L[curr]} back to ${prev >= 0 ? L[prev] : 'null'}; advance prev and curr.`, extra: `reversed links: ${dirs.map((d, i) => (d ? i : -1)).filter((x) => x >= 0).map((i) => L[i]).join(', ')}` }); prev = curr; curr = nxt }; const R = [...L].reverse(); S({ 0: 'head' }, `prev is the new head. Reversed list: [${R.join('→')}].`, R.map(String)); return { steps: st, list: R, answer: `[${R.join('→')}]` } }
  if (op === 'middle') { if (!L.length) return { error: 'The list is empty.' }; let s = 0, f = 0; S({ 0: 'slow+fast' }, 'slow and fast both start at the head.'); while (f + 1 < L.length) { f += 2; s += 1; S({ [s]: 'slow', [Math.min(f, L.length - 1)]: 'fast' }, `slow moves 1, fast moves 2${f >= L.length - 1 ? ' → fast reached the end' : ''}.`) }; S({ [s]: 'best' }, `Middle node = ${L[s]} (index ${s}).`); return { steps: st, list: L, answer: `${L[s]}` } }
  if (op === 'cycle') { if (L.length < 2) return { error: 'Use at least 2 nodes.' }; const tailTo = pos; if (tailTo < -1 || tailTo >= L.length) return { error: `Cycle target must be −1 (no cycle) or 0..${L.length - 1}.` }; const next = (i: number) => (i === L.length - 1 ? tailTo : i + 1); let s = 0, f = 0; S({ 0: 'slow+fast' }, `The tail is linked back to ${tailTo < 0 ? 'null (no cycle)' : `index ${tailTo}`}. Floyd: slow moves 1, fast moves 2.`); for (let g = 0; g < L.length * 3 + 2; g++) { f = f < 0 ? -1 : next(f); if (f >= 0) f = next(f); s = next(s); if (f < 0 || s < 0) { S({}, 'Fast reached null → no cycle.'); return { steps: st, list: L, answer: 'no cycle' } }; S({ [s]: 'slow', [f]: 'fast' }, `slow at ${L[s]}, fast at ${L[f]}.`); if (s === f) { S({ [s]: 'best' }, `slow and fast met at ${L[s]} → CYCLE detected.`); return { steps: st, list: L, answer: 'cycle detected' } } }; S({}, 'No cycle.'); return { steps: st, list: L, answer: 'no cycle' } }
  const A = [...L], B = [...list2]; if (A.some((x, i) => i && A[i - 1] > x) || B.some((x, i) => i && B[i - 1] > x)) return { error: 'Both lists must be sorted for the merge.' }
  const out: number[] = []; let i = 0, j = 0; st.push({ cells: [...A.map(String), '|', ...B.map(String)], marks: {}, msg: 'Merge two sorted lists with two pointers.' })
  while (i < A.length && j < B.length) { if (A[i] <= B[j]) { out.push(A[i]); st.push({ cells: out.map(String), marks: { [out.length - 1]: 'new' }, msg: `${A[i]} ≤ ${B[j]} → take ${A[i]} from list 1.` }); i++ } else { out.push(B[j]); st.push({ cells: out.map(String), marks: { [out.length - 1]: 'new' }, msg: `${A[i]} > ${B[j]} → take ${B[j]} from list 2.` }); j++ } }
  out.push(...A.slice(i), ...B.slice(j)); st.push({ cells: out.map(String), marks: {}, msg: 'Append the leftover nodes. Merged list is sorted.' }); return { steps: st, list: out, answer: `[${out.join('→')}]` }
}

// ---------- stack applications ----------
export function balanced(s: string): { steps: LStep[]; ok: boolean } | { error: string } {
  if (s.length > 30) return { error: 'Use at most 30 characters.' }; const st: LStep[] = []; const stack: string[] = []; const pair: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
  for (let i = 0; i < s.length; i++) { const ch = s[i]; const cells = s.split(''); if ('([{'.includes(ch)) { stack.push(ch); st.push({ cells, marks: { [i]: 'curr' }, msg: `'${ch}' is an opener → push.`, extra: `stack: ${stack.join(' ') || '(empty)'}` }) } else if (pair[ch]) { if (!stack.length) { st.push({ cells, marks: { [i]: 'restart' }, msg: `'${ch}' closes nothing: stack is empty (underflow) → NOT balanced.`, extra: 'stack: (empty)' }); return { steps: st, ok: false } }; const top = stack.pop()!; if (top !== pair[ch]) { st.push({ cells, marks: { [i]: 'restart' }, msg: `'${ch}' does not match the top '${top}' → NOT balanced.`, extra: `stack: ${stack.join(' ') || '(empty)'}` }); return { steps: st, ok: false } } st.push({ cells, marks: { [i]: 'best' }, msg: `'${ch}' matches '${top}' → pop.`, extra: `stack: ${stack.join(' ') || '(empty)'}` }) } else st.push({ cells, marks: { [i]: 'prev' }, msg: `'${ch}' is not a bracket → ignore.`, extra: `stack: ${stack.join(' ') || '(empty)'}` }) }
  const ok = stack.length === 0; st.push({ cells: s.split(''), marks: {}, msg: ok ? 'End of input and the stack is empty → balanced.' : `End of input but ${stack.length} opener(s) remain unmatched → NOT balanced.`, extra: `stack: ${stack.join(' ') || '(empty)'}` }); return { steps: st, ok }
}
export function postfixEval(expr: string): { steps: LStep[]; value: number } | { error: string } {
  const tk = expr.trim().split(/\s+/).filter(Boolean); if (!tk.length || tk.length > 15) return { error: 'Enter 1–15 space-separated tokens, e.g. 2 3 1 * + 9 -' }; const st: LStep[] = []; const stack: number[] = []
  for (let i = 0; i < tk.length; i++) { const t = tk[i]; const cells = tk; if (/^-?\d+(\.\d+)?$/.test(t)) { stack.push(Number(t)); st.push({ cells, marks: { [i]: 'curr' }, msg: `Operand ${t} → push.`, extra: `stack: ${stack.join(' ')}` }) } else if ('+-*/'.includes(t) && t.length === 1) { if (stack.length < 2) return { error: `Operator "${t}" needs two operands but the stack has ${stack.length} (invalid expression).` }; const b = stack.pop()!, a = stack.pop()!; if (t === '/' && b === 0) return { error: 'Division by zero.' }; const v = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : a / b; stack.push(v); st.push({ cells, marks: { [i]: 'best' }, msg: `Operator ${t}: pop ${b} then ${a}; push ${a} ${t} ${b} = ${v}.`, extra: `stack: ${stack.join(' ')}` }) } else return { error: `Unknown token "${t}". Use numbers and + - * /.` } }
  if (stack.length !== 1) return { error: `Invalid expression: ${stack.length} values left on the stack (expected exactly 1).` }; st.push({ cells: tk, marks: {}, msg: `Result = ${stack[0]}.`, extra: `stack: ${stack[0]}` }); return { steps: st, value: stack[0] }
}
export function nextGreater(a: number[]): { steps: LStep[]; res: number[] } {
  const res = Array(a.length).fill(-1); const stack: number[] = []; const st: LStep[] = []; const cells = a.map(String)
  for (let i = 0; i < a.length; i++) { while (stack.length && a[stack[stack.length - 1]] < a[i]) { const j = stack.pop()!; res[j] = a[i]; st.push({ cells, marks: { [i]: 'curr', [j]: 'best' }, msg: `a[${i}]=${a[i]} > a[${j}]=${a[j]} → next greater of ${a[j]} is ${a[i]}; pop index ${j}.`, extra: `stack(indices): [${stack.join(', ')}]  result: [${res.join(', ')}]` }) } stack.push(i); st.push({ cells, marks: { [i]: 'curr' }, msg: `Push index ${i} (monotonic stack stays decreasing).`, extra: `stack(indices): [${stack.join(', ')}]  result: [${res.join(', ')}]` }) }
  st.push({ cells, marks: {}, msg: `Indices left on the stack have no greater element (−1). Result: [${res.join(', ')}]. Each index is pushed and popped once → O(n).`, extra: `result: [${res.join(', ')}]` }); return { steps: st, res }
}

// ---------- hash table ----------
export type Probe = 'chaining' | 'linear' | 'quadratic' | 'double'
export interface HState { cap: number; slots: (number | null | 'DEL')[]; chains: number[][]; size: number }
export class HashTable {
  cap: number; slots: (number | null | 'DEL')[]; chains: number[][]; size = 0
  constructor(public mode: Probe, cap = 7) { this.cap = cap; this.slots = Array(cap).fill(null); this.chains = Array.from({ length: cap }, () => []) }
  h1 = (k: number) => ((k % this.cap) + this.cap) % this.cap
  h2 = (k: number) => 5 - (((k % 5) + 5) % 5) // 1..5
  idx(k: number, i: number) { return this.mode === 'linear' ? (this.h1(k) + i) % this.cap : this.mode === 'quadratic' ? (this.h1(k) + i * i) % this.cap : (this.h1(k) + i * this.h2(k)) % this.cap }
  load() { return this.size / this.cap }
  snap(): HState { return { cap: this.cap, slots: [...this.slots], chains: this.chains.map((c) => [...c]), size: this.size } }
  insert(k: number): { log: string[]; slot: number | null } {
    const log: string[] = []
    if (this.mode !== 'chaining' && this.size >= this.cap) return { log: ['Table is full — rehash needed.'], slot: null }
    if (this.has(k)) return { log: [`${k} is already stored — keys are unique, nothing inserted.`], slot: null }
    if (this.mode === 'chaining') { const s = this.h1(k); log.push(`h(${k}) = ${k} mod ${this.cap} = ${s}`); if (this.chains[s].length) log.push(`Collision: bucket ${s} already holds [${this.chains[s].join(', ')}] → append to the chain.`); this.chains[s].push(k); this.size++; log.push(`Stored ${k} in bucket ${s}.`); return { log, slot: s } }
    log.push(`h(${k}) = ${k} mod ${this.cap} = ${this.h1(k)}` + (this.mode === 'double' ? `; step h2 = 5 − (${k} mod 5) = ${this.h2(k)}` : ''))
    for (let i = 0; i < this.cap; i++) { const s = this.idx(k, i); const cur = this.slots[s]
      if (cur === null || cur === 'DEL') { this.slots[s] = k; this.size++; log.push(`Probe ${i}: slot ${s} is ${cur === 'DEL' ? 'a deleted marker (reusable)' : 'empty'} → store ${k}.`); return { log, slot: s } }
      log.push(`Probe ${i}: slot ${s} holds ${cur} → collision, ${this.mode === 'linear' ? 'try next slot (+1)' : this.mode === 'quadratic' ? `next offset i² = ${(i + 1) ** 2}` : `jump by h2 = ${this.h2(k)}`}.`) }
    log.push(`Probe sequence (${this.mode}) visited no free slot even though the table is not full — a known limitation of ${this.mode} probing.`); return { log, slot: null }
  }
  has(k: number) { return this.find(k, []).slot !== null }
  find(k: number, log: string[]): { slot: number | null } {
    if (this.mode === 'chaining') { const s = this.h1(k); log.push(`h(${k}) = ${s}; scan chain [${this.chains[s].join(', ')}].`); return { slot: this.chains[s].includes(k) ? s : null } }
    for (let i = 0; i < this.cap; i++) { const s = this.idx(k, i); const cur = this.slots[s]; if (cur === null) { log.push(`Probe ${i}: slot ${s} is empty → ${k} is not in the table.`); return { slot: null } }; if (cur === k) { log.push(`Probe ${i}: slot ${s} holds ${k} → found.`); return { slot: s } } log.push(`Probe ${i}: slot ${s} holds ${cur === 'DEL' ? 'a deleted marker' : cur} → keep probing.`) }
    return { slot: null }
  }
  search(k: number) { const log: string[] = []; const r = this.find(k, log); if (r.slot === null && this.mode === 'chaining') log.push(`${k} not found.`); if (r.slot !== null && this.mode === 'chaining') log.push(`Found ${k}.`); return { log, slot: r.slot } }
  remove(k: number) { const log: string[] = []; const r = this.find(k, log); if (r.slot === null) { log.push(`${k} not present — nothing to delete.`); return { log, slot: null } }; if (this.mode === 'chaining') { this.chains[r.slot] = this.chains[r.slot].filter((x) => x !== k); log.push(`Removed ${k} from the chain.`) } else { this.slots[r.slot] = 'DEL'; log.push(`Slot ${r.slot} marked DELETED (a tombstone) so later probes do not stop early.`) } this.size--; return { log, slot: r.slot } }
  rehash() { const keys = this.mode === 'chaining' ? this.chains.flat() : (this.slots.filter((x) => x !== null && x !== 'DEL') as number[]); let nc = this.cap * 2 + 1; const isP = (n: number) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1 }; while (!isP(nc)) nc++; const old = this.cap; this.cap = nc; this.slots = Array(nc).fill(null); this.chains = Array.from({ length: nc }, () => []); this.size = 0; for (const k of keys) this.insert(k); return `Rehashed ${keys.length} keys: capacity ${old} → ${nc} (next prime), every key re-inserted with the new modulus. Load factor now ${this.load().toFixed(2)}.` }
}

// ---------- trees ----------
export interface TNode { v: number; l: TNode | null; r: TNode | null; h?: number }
export const cloneT = (n: TNode | null): TNode | null => (n ? { v: n.v, l: cloneT(n.l), r: cloneT(n.r), h: n.h } : null)
export const height = (n: TNode | null): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0)
export function bstInsert(root: TNode | null, v: number): { root: TNode; path: number[]; dup: boolean } {
  const path: number[] = []; if (!root) return { root: { v, l: null, r: null }, path, dup: false }
  const nr = cloneT(root)!; let c = nr; for (;;) { path.push(c.v); if (v === c.v) return { root: nr, path, dup: true }; if (v < c.v) { if (c.l) c = c.l; else { c.l = { v, l: null, r: null }; break } } else { if (c.r) c = c.r; else { c.r = { v, l: null, r: null }; break } } }; return { root: nr, path, dup: false }
}
export function bstDelete(root: TNode | null, v: number): { root: TNode | null; found: boolean; kind: string } {
  let kind = 'not found'; let found = false
  const del = (n: TNode | null, k: number): TNode | null => { if (!n) return null; if (k < n.v) { n.l = del(n.l, k); return n }; if (k > n.v) { n.r = del(n.r, k); return n } found = true
    if (!n.l && !n.r) { kind = 'leaf: simply remove it'; return null }; if (!n.l) { kind = 'one child (right): replace the node by its child'; return n.r }; if (!n.r) { kind = 'one child (left): replace the node by its child'; return n.l }
    let s = n.r; while (s.l) s = s.l; kind = `two children: copy the inorder successor ${s.v} (smallest in right subtree) here, then delete the successor`; n.v = s.v; n.r = del(n.r, s.v); return n }
  const r = del(cloneT(root), v); return { root: r, found, kind }
}
export const traversal = (n: TNode | null, kind: 'in' | 'pre' | 'post' | 'level'): number[] => {
  if (kind === 'level') { const out: number[] = []; const q = n ? [n] : []; while (q.length) { const x = q.shift()!; out.push(x.v); if (x.l) q.push(x.l); if (x.r) q.push(x.r) }; return out }
  const o: number[] = []; const f = (x: TNode | null) => { if (!x) return; if (kind === 'pre') o.push(x.v); f(x.l); if (kind === 'in') o.push(x.v); f(x.r); if (kind === 'post') o.push(x.v) }; f(n); return o
}
export const diameter = (n: TNode | null): number => { let best = 0; const f = (x: TNode | null): number => { if (!x) return 0; const l = f(x.l), r = f(x.r); best = Math.max(best, l + r); return 1 + Math.max(l, r) }; f(n); return best }
export const isBalanced = (n: TNode | null): boolean => (n ? Math.abs(height(n.l) - height(n.r)) <= 1 && isBalanced(n.l) && isBalanced(n.r) : true)
export function avlInsert(root: TNode | null, v: number): { root: TNode; log: string[]; dup: boolean } {
  const log: string[] = []; let dup = false
  const H = (n: TNode | null) => (n ? n.h! : 0); const up = (n: TNode) => { n.h = 1 + Math.max(H(n.l), H(n.r)) }; const bf = (n: TNode) => H(n.l) - H(n.r)
  const rotR = (y: TNode): TNode => { const x = y.l!; y.l = x.r; x.r = y; up(y); up(x); return x }; const rotL = (x: TNode): TNode => { const y = x.r!; x.r = y.l; y.l = x; up(x); up(y); return y }
  const ins = (n: TNode | null): TNode => { if (!n) { log.push(`Insert ${v} as a new leaf.`); return { v, l: null, r: null, h: 1 } }; if (v === n.v) { dup = true; return n }; if (v < n.v) n.l = ins(n.l); else n.r = ins(n.r); up(n); const b = bf(n)
    if (b > 1 && v < n.l!.v) { log.push(`Node ${n.v} is unbalanced (balance ${b}): LEFT-LEFT case → rotate right at ${n.v}.`); return rotR(n) }
    if (b < -1 && v > n.r!.v) { log.push(`Node ${n.v} is unbalanced (balance ${b}): RIGHT-RIGHT case → rotate left at ${n.v}.`); return rotL(n) }
    if (b > 1 && v > n.l!.v) { log.push(`Node ${n.v} is unbalanced (balance ${b}): LEFT-RIGHT case → rotate left at ${n.l!.v}, then right at ${n.v}.`); n.l = rotL(n.l!); return rotR(n) }
    if (b < -1 && v < n.r!.v) { log.push(`Node ${n.v} is unbalanced (balance ${b}): RIGHT-LEFT case → rotate right at ${n.r!.v}, then left at ${n.v}.`); n.r = rotR(n.r!); return rotL(n) }
    return n }
  const base = cloneT(root); const fix = (n: TNode | null): void => { if (n) { fix(n.l); fix(n.r); up(n) } }; fix(base)
  const nr = ins(base); if (dup) log.push(`${v} already exists — no change.`); else if (log.length === 1) log.push('No rotation needed: all balance factors stay within −1..1.'); return { root: nr, log, dup }
}
export interface HeapStep { arr: number[]; hi: number[]; msg: string }
export function heapOp(arr: number[], op: 'insert' | 'extract' | 'build', v: number, min: boolean): { arr: number[]; steps: HeapStep[]; value?: number } {
  const a = [...arr]; const st: HeapStep[] = []; const better = (x: number, y: number) => (min ? x < y : x > y); const P = (hi: number[], msg: string) => st.push({ arr: [...a], hi, msg })
  const up = (i: number) => { while (i > 0) { const p = (i - 1) >> 1; if (better(a[i], a[p])) { P([i, p], `${a[i]} ${min ? '<' : '>'} parent ${a[p]} → swap up.`); [a[i], a[p]] = [a[p], a[i]]; i = p; P([i], 'Swapped.') } else { P([i, p], `${a[i]} is not ${min ? 'smaller' : 'larger'} than parent ${a[p]} → heap property holds, stop.`); return } } }
  const down = (i: number, n: number) => { for (;;) { let m = i; const l = 2 * i + 1, r = 2 * i + 2; if (l < n && better(a[l], a[m])) m = l; if (r < n && better(a[r], a[m])) m = r; if (m === i) { P([i], `Node ${a[i]} is in the right place.`); return }; P([i, m], `Swap ${a[i]} with its ${min ? 'smaller' : 'larger'} child ${a[m]}.`);[a[i], a[m]] = [a[m], a[i]]; i = m; P([i], 'Swapped.') } }
  if (op === 'insert') { a.push(v); P([a.length - 1], `Append ${v} at the end (keeps the tree complete), then sift up.`); up(a.length - 1); return { arr: a, steps: st } }
  if (op === 'extract') { if (!a.length) return { arr: a, steps: [{ arr: [], hi: [], msg: 'The heap is empty.' }] }; const top = a[0]; const last = a.pop()!; if (a.length) { a[0] = last; P([0], `Remove root ${top}; move last element ${last} to the root, then sift down.`); down(0, a.length) } else P([], `Removed ${top}; heap is now empty.`); return { arr: a, steps: st, value: top } }
  P([], `Heapify bottom-up from index ${(a.length >> 1) - 1} to 0 — O(n) total.`); for (let i = (a.length >> 1) - 1; i >= 0; i--) { P([i], `Sift down node at index ${i} (${a[i]}).`); down(i, a.length) }; return { arr: a, steps: st }
}
export const isHeap = (a: number[], min: boolean) => a.every((x, i) => i === 0 || (min ? a[(i - 1) >> 1] <= x : a[(i - 1) >> 1] >= x))
