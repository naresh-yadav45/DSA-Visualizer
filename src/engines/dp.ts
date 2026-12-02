export interface DStep { table: (number | null)[][]; r: number; c: number; deps: [number, number][]; msg: string }
export type DpId = 'fib' | 'stairs' | 'knapsack' | 'coin' | 'lcs' | 'lis' | 'edit'
export interface DpRun { rows: string[]; cols: string[]; steps: DStep[]; answer: string; error?: string; formula: string; time: string; space: string }
export const DP_INFO: Record<DpId, { name: string; hint: string; def: string; formula: string; time: string; space: string }> = {
  fib: { name: 'Fibonacci (tabulation)', hint: 'n (0–30)', def: '10', formula: 'dp[i] = dp[i−1] + dp[i−2]', time: 'O(n)', space: 'O(n), reducible to O(1)' },
  stairs: { name: 'Climbing Stairs (1 or 2 steps)', hint: 'n (1–30)', def: '8', formula: 'ways[i] = ways[i−1] + ways[i−2]', time: 'O(n)', space: 'O(n)' },
  knapsack: { name: '0/1 Knapsack', hint: 'weights ; values ; capacity — e.g. 1,3,4,5 ; 1,4,5,7 ; 7', def: '1,3,4,5 ; 1,4,5,7 ; 7', formula: 'dp[i][w] = max(dp[i−1][w], value[i] + dp[i−1][w − weight[i]])', time: 'O(n·W)', space: 'O(n·W), reducible to O(W)' },
  coin: { name: 'Coin Change (fewest coins)', hint: 'coins ; amount — e.g. 1,3,4 ; 6', def: '1,3,4 ; 6', formula: 'dp[a] = 1 + min(dp[a − coin]) over coins ≤ a', time: 'O(amount·coins)', space: 'O(amount)' },
  lcs: { name: 'Longest Common Subsequence', hint: 'two strings — e.g. ABCBDAB ; BDCABA', def: 'ABCBDAB ; BDCABA', formula: 'equal: dp[i][j] = dp[i−1][j−1] + 1, else max(dp[i−1][j], dp[i][j−1])', time: 'O(m·n)', space: 'O(m·n)' },
  lis: { name: 'Longest Increasing Subsequence (O(n²))', hint: 'numbers — e.g. 10,9,2,5,3,7,101,18', def: '10,9,2,5,3,7,101,18', formula: 'dp[i] = 1 + max(dp[j]) for j < i with a[j] < a[i]', time: 'O(n²) (O(n log n) possible)', space: 'O(n)' },
  edit: { name: 'Edit Distance (Levenshtein)', hint: 'two strings — e.g. kitten ; sitting', def: 'kitten ; sitting', formula: 'equal: dp[i−1][j−1]; else 1 + min(insert, delete, replace)', time: 'O(m·n)', space: 'O(m·n)' },
}
const nums = (s: string) => s.split(/[\s,]+/).filter(Boolean).map(Number)
const clone = (t: (number | null)[][]) => t.map((r) => [...r])
export function runDp(id: DpId, input: string): DpRun {
  const info = DP_INFO[id]; const base = { formula: info.formula, time: info.time, space: info.space }; const err = (e: string): DpRun => ({ rows: [], cols: [], steps: [], answer: '', error: e, ...base })
  const parts = input.split(';').map((x) => x.trim()); const st: DStep[] = []
  if (id === 'fib' || id === 'stairs') {
    const n = Number(parts[0]); if (!Number.isInteger(n) || n < (id === 'fib' ? 0 : 1) || n > 30) return err(`Enter a whole number ${id === 'fib' ? '0' : '1'}–30.`)
    const t: (number | null)[][] = [Array(n + 1).fill(null)]; const cols = Array.from({ length: n + 1 }, (_, i) => String(i))
    const fillInit = (i: number, v: number, m: string) => { t[0][i] = v; st.push({ table: clone(t), r: 0, c: i, deps: [], msg: m }) }
    if (id === 'fib') { fillInit(0, 0, 'Base case: F(0) = 0.'); if (n >= 1) fillInit(1, 1, 'Base case: F(1) = 1.') } else { fillInit(0, 1, 'Base case: 1 way to stand at the bottom (do nothing).'); if (n >= 1) fillInit(1, 1, 'Base case: 1 way to reach step 1.') }
    for (let i = 2; i <= n; i++) { t[0][i] = t[0][i - 1]! + t[0][i - 2]!; st.push({ table: clone(t), r: 0, c: i, deps: [[0, i - 1], [0, i - 2]], msg: `${id === 'fib' ? 'F' : 'ways'}(${i}) = ${t[0][i - 1]} + ${t[0][i - 2]} = ${t[0][i]}.` }) }
    return { rows: [id === 'fib' ? 'F(i)' : 'ways(i)'], cols, steps: st, answer: `${t[0][n]}`, ...base }
  }
  if (id === 'knapsack') {
    const w = nums(parts[0] ?? ''), v = nums(parts[1] ?? ''), W = Number(parts[2]); if (!w.length || w.length !== v.length || w.length > 6) return err('Give 1–6 weights and the same number of values: w ; v ; capacity.'); if (![...w, ...v].every((x) => Number.isInteger(x) && x >= 0) || w.some((x) => x === 0) || !Number.isInteger(W) || W < 0 || W > 15) return err('Weights must be positive integers, values non-negative, capacity 0–15.')
    const t: (number | null)[][] = Array.from({ length: w.length + 1 }, () => Array(W + 1).fill(null)); for (let c = 0; c <= W; c++) t[0][c] = 0; st.push({ table: clone(t), r: 0, c: 0, deps: [], msg: 'Row 0 = no items available → value 0 for every capacity.' })
    for (let i = 1; i <= w.length; i++) for (let c = 0; c <= W; c++) { const skip = t[i - 1][c]!; if (w[i - 1] > c) { t[i][c] = skip; st.push({ table: clone(t), r: i, c, deps: [[i - 1, c]], msg: `Item ${i} (w=${w[i - 1]}, v=${v[i - 1]}) does not fit in capacity ${c} → copy ${skip}.` }) } else { const take = v[i - 1] + t[i - 1][c - w[i - 1]]!; t[i][c] = Math.max(skip, take); st.push({ table: clone(t), r: i, c, deps: [[i - 1, c], [i - 1, c - w[i - 1]]], msg: `Capacity ${c}: skip = ${skip}, take = ${v[i - 1]} + ${t[i - 1][c - w[i - 1]]} = ${take} → max = ${t[i][c]}.` }) } }
    const chosen: number[] = []; let c = W; for (let i = w.length; i > 0; i--) if (t[i][c] !== t[i - 1][c]) { chosen.push(i); c -= w[i - 1] }
    return { rows: ['none', ...w.map((x, i) => `item ${i + 1} (w${x},v${v[i]})`)], cols: Array.from({ length: W + 1 }, (_, i) => String(i)), steps: st, answer: `${t[w.length][W]} (items ${chosen.reverse().join(', ') || 'none'})`, ...base }
  }
  if (id === 'coin') {
    const coins = nums(parts[0] ?? ''); const A = Number(parts[1]); if (!coins.length || coins.length > 5 || coins.some((x) => !Number.isInteger(x) || x <= 0) || !Number.isInteger(A) || A < 0 || A > 30) return err('Give 1–5 positive coins and an amount 0–30: coins ; amount.')
    const t: (number | null)[][] = [Array(A + 1).fill(null)]; t[0][0] = 0; st.push({ table: clone(t), r: 0, c: 0, deps: [], msg: '0 coins are needed to make amount 0.' })
    for (let a = 1; a <= A; a++) { let best: number | null = null; const deps: [number, number][] = []; for (const c of coins) if (c <= a && t[0][a - c] !== null) { deps.push([0, a - c]); if (best === null || t[0][a - c]! + 1 < best) best = t[0][a - c]! + 1 } t[0][a] = best; st.push({ table: clone(t), r: 0, c: a, deps, msg: best === null ? `Amount ${a}: no coin combination works → impossible (∞).` : `Amount ${a}: 1 + min(${deps.map((d) => t[0][d[1]]).join(', ')}) = ${best}.` }) }
    return { rows: ['min coins'], cols: Array.from({ length: A + 1 }, (_, i) => String(i)), steps: st, answer: t[0][A] === null ? 'impossible' : `${t[0][A]} coins`, ...base }
  }
  if (id === 'lcs' || id === 'edit') {
    const a = (parts[0] ?? '').slice(0, 10), b = (parts[1] ?? '').slice(0, 10); if (parts.length < 2) return err('Enter two strings separated by “;”.'); if (!a && !b) return err('Enter at least one non-empty string.')
    const t: (number | null)[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(null))
    for (let i = 0; i <= a.length; i++) { t[i][0] = id === 'lcs' ? 0 : i } for (let j = 0; j <= b.length; j++) { t[0][j] = id === 'lcs' ? 0 : j }
    st.push({ table: clone(t), r: 0, c: 0, deps: [], msg: id === 'lcs' ? 'First row and column: an empty string has LCS 0.' : 'First row/column: turning a string into an empty string (or back) costs its length.' })
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) { t[i][j] = id === 'lcs' ? t[i - 1][j - 1]! + 1 : t[i - 1][j - 1]; st.push({ table: clone(t), r: i, c: j, deps: [[i - 1, j - 1]], msg: `'${a[i - 1]}' = '${b[j - 1]}' → ${id === 'lcs' ? `diagonal + 1 = ${t[i][j]}` : `no edit needed, copy diagonal ${t[i][j]}`}.` }) }
      else if (id === 'lcs') { t[i][j] = Math.max(t[i - 1][j]!, t[i][j - 1]!); st.push({ table: clone(t), r: i, c: j, deps: [[i - 1, j], [i, j - 1]], msg: `'${a[i - 1]}' ≠ '${b[j - 1]}' → max(up ${t[i - 1][j]}, left ${t[i][j - 1]}) = ${t[i][j]}.` }) }
      else { t[i][j] = 1 + Math.min(t[i - 1][j]!, t[i][j - 1]!, t[i - 1][j - 1]!); st.push({ table: clone(t), r: i, c: j, deps: [[i - 1, j], [i, j - 1], [i - 1, j - 1]], msg: `'${a[i - 1]}' ≠ '${b[j - 1]}' → 1 + min(delete ${t[i - 1][j]}, insert ${t[i][j - 1]}, replace ${t[i - 1][j - 1]}) = ${t[i][j]}.` }) }
    }
    let ans = `${t[a.length][b.length]}`
    if (id === 'lcs') { let i = a.length, j = b.length; let s = ''; while (i > 0 && j > 0) { if (a[i - 1] === b[j - 1]) { s = a[i - 1] + s; i--; j-- } else if (t[i - 1][j]! >= t[i][j - 1]!) i--; else j-- } ans = `length ${t[a.length][b.length]}, e.g. "${s}"` } else ans = `${ans} edits`
    return { rows: ['', ...a.split('')], cols: ['', ...b.split('')], steps: st, answer: ans, ...base }
  }
  const a = nums(parts[0] ?? ''); if (!a.length || a.length > 12 || a.some((x) => !Number.isInteger(x))) return err('Give 1–12 whole numbers.')
  const t: (number | null)[][] = [Array(a.length).fill(null)]
  for (let i = 0; i < a.length; i++) { let best = 1; const deps: [number, number][] = []; for (let j = 0; j < i; j++) if (a[j] < a[i]) { deps.push([0, j]); best = Math.max(best, t[0][j]! + 1) } t[0][i] = best; st.push({ table: clone(t), r: 0, c: i, deps, msg: deps.length ? `a[${i}]=${a[i]} can extend subsequences ending at ${deps.map((d) => `a[${d[1]}]=${a[d[1]]}`).join(', ')} → dp = ${best}.` : `a[${i}]=${a[i]}: nothing smaller before it → dp = 1.` }) }
  return { rows: ['LIS ending here'], cols: a.map(String), steps: st, answer: `length ${Math.max(...(t[0] as number[]))}`, ...base }
}
