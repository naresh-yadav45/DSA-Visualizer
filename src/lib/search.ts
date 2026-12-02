import { ALL_TOPICS } from '../data/roadmap'
import { VIDEOS, BOOKS, PLATFORMS } from '../data/resources'
import { PATHS, PROJECTS, PROBLEMS } from '../data/learn'
import { CODE } from '../data/code'
import { SORTS, SORT_IDS } from '../engines/sorting'
export interface Hit { type: string; title: string; text: string; to: string }
const tools: [string, string, string][] = [
  ['Sorting Lab', 'bubble selection insertion merge quick heap counting radix bucket shell visualizer animation stable in-place', '/sorting'], ['Sorting Race', 'compare algorithms race comparisons swaps benchmark', '/race'],
  ['Big O Analyzer', 'complexity growth chart loops nested logarithmic exponential factorial', '/complexity'], ['Recursion Visualizer', 'call stack recursion tree factorial fibonacci hanoi merge sort n-queens', '/recursion'],
  ['Graph Laboratory', 'bfs dfs dijkstra bellman-ford floyd prim kruskal topological sort cycle components dsu graph editor', '/graph-lab'], ['Video & Books Library', 'youtube playlists books notes resources', '/library'],
  ['Array Visualizer', 'kadane prefix sum two pointers sliding window reverse rotate', '/arrays'], ['Linked List Visualizer', 'reverse middle cycle merge insert delete', '/linked-list'], ['Stack & Queue', 'balanced parentheses postfix next greater circular queue deque priority', '/stack-queue'],
  ['Searching Visualizer', 'binary search linear lower bound upper bound rotated matrix', '/searching'], ['Tree Visualizer', 'bst avl heap traversal inorder preorder postorder level order rotation', '/trees'], ['Hash Table Visualizer', 'chaining linear probing quadratic double hashing load factor rehash', '/hashing'],
  ['DP Visualizer', 'fibonacci knapsack coin change lcs lis edit distance table', '/dp'], ['Code Playground', 'c++ java python code examples compare', '/playground'], ['Complexity Cheat Sheet', 'array linked list stack queue hash heap bst graph complexity', '/cheatsheet'],
]
export const INDEX: Hit[] = [
  ...tools.map(([title, text, to]) => ({ type: 'Visualizer', title, text, to })),
  ...ALL_TOPICS.map((t) => ({ type: 'Topic', title: t.title, text: `${t.what} ${t.covers ?? ''}`, to: `/roadmap/${t.level.n}#${t.id}` })),
  ...SORT_IDS.map((id) => ({ type: 'Algorithm', title: SORTS[id].info.name, text: `${SORTS[id].info.note} ${SORTS[id].info.avg}`, to: '/sorting' })),
  ...Object.entries(CODE).map(([k, c]) => ({ type: 'Code', title: c.title, text: c.pseudo.join(' '), to: `/playground?go=${k}` })),
  ...VIDEOS.map((v) => ({ type: 'Video', title: v.title, text: `${v.channel} ${v.topics.join(' ')} ${v.language}`, to: '/library' })),
  ...BOOKS.map((b) => ({ type: 'Book', title: b.title, text: `${b.author} ${b.why}`, to: '/library' })),
  ...PLATFORMS.map((p) => ({ type: 'Platform', title: p.name, text: p.use, to: '/problems' })),
  ...PATHS.map((p) => ({ type: 'Path', title: p.title, text: p.who, to: `/paths#${p.id}` })),
  ...PROJECTS.map((p) => ({ type: 'Project', title: p.title, text: p.objective, to: `/projects#${p.id}` })),
  ...PROBLEMS.map((p) => ({ type: 'Problems', title: p.title, text: `${p.practice} ${p.patterns.join(' ')}`, to: `/problems#${p.id}` })),
]
export const TYPES = ['Visualizer', 'Topic', 'Algorithm', 'Code', 'Video', 'Book', 'Platform', 'Path', 'Project', 'Problems']
export function search(q: string, type?: string, limit = 30): Hit[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean); if (!terms.length) return []
  return INDEX.filter((h) => !type || h.type === type).map((h) => { const ti = h.title.toLowerCase(), tx = h.text.toLowerCase(); let s = h.type === 'Visualizer' ? 12 : 0; for (const t of terms) { if (ti.includes(t)) s += ti.startsWith(t) ? 12 : 8; else if (tx.includes(t)) s += 2; else return { h, s: -1 } } return { h, s } }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.h)
}
