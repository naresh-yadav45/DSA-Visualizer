import { Page, CardLink, SimNote } from '../components/ui'
import { BarChart3, Binary, GitFork, Hash, Layers, Search, Table2, TreePine, Repeat, Gauge, Network, Boxes } from 'lucide-react'
const L: [string, string, string, React.ReactNode][] = [
  ['/arrays', 'Array Visualizer', 'Kadane, prefix sums, two pointers, sliding window, reverse, rotate.', <Layers size={20} />], ['/linked-list', 'Linked List Visualizer', 'Insert, delete, reverse, middle, cycle detection, merge — with pointer labels.', <GitFork size={20} />],
  ['/stack-queue', 'Stack & Queue Visualizers', 'Push/pop/peek, circular queue, deque, priority queue, parentheses, postfix, next greater.', <Boxes size={20} />], ['/searching', 'Searching Visualizer', 'Linear, binary (iterative & recursive), bounds, rotated array, matrix, answer search.', <Search size={20} />],
  ['/sorting', 'Sorting Visualizer', 'Ten algorithms with bars, counters and pseudocode.', <BarChart3 size={20} />], ['/race', 'Sorting Race', 'Compare algorithms side by side on identical data.', <BarChart3 size={20} />],
  ['/recursion', 'Recursion Visualizer', 'Call tree, stack frames, returns, N-Queens backtracking.', <Repeat size={20} />], ['/trees', 'Tree & Heap Visualizer', 'BST, AVL rotations, min/max heap, traversals.', <TreePine size={20} />],
  ['/graph-lab', 'Graph Laboratory', 'Editable graph with 11 algorithms.', <Network size={20} />], ['/hashing', 'Hash Table Visualizer', 'Chaining, linear/quadratic probing, double hashing, rehash.', <Hash size={20} />],
  ['/dp', 'Dynamic Programming Visualizer', 'Fibonacci, stairs, knapsack, coin change, LCS, LIS, edit distance tables.', <Table2 size={20} />], ['/complexity', 'Big O Analyzer', 'Growth chart and code complexity lab.', <Gauge size={20} />],
  ['/playground', 'Code Playground', 'C++/Java/Python for 13 tested algorithms.', <Binary size={20} />],
]
export default function Lab() {
  return <Page title="Visualizer Lab" lead="Pick a data structure or algorithm and experiment. Every visualizer has play, pause, step, reset, speed control, an explanation of the current operation, and clear errors for invalid input."><SimNote /><div className="grid gap-4 sm:grid-cols-2">{L.map(([to, t, x, i]) => <CardLink key={to} to={to} title={t} text={x} icon={i} />)}</div></Page>
}
