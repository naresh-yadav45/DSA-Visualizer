export const toRoute = (to: string) => { const [p, h] = to.split('#'); return h ? `${p}?go=${encodeURIComponent(h)}` : p }
export const NAV: { group: string; items: { to: string; label: string }[] }[] = [
  { group: 'Start', items: [{ to: '/', label: 'Home' }, { to: '/roadmap', label: 'Learning Roadmap' }, { to: '/paths', label: 'Learning Paths' }] },
  { group: '5 Core Features', items: [{ to: '/sorting', label: 'Sorting Lab' }, { to: '/race', label: 'Sorting Race' }, { to: '/complexity', label: 'Big O Analyzer' }, { to: '/recursion', label: 'Recursion Visualizer' }, { to: '/graph-lab', label: 'Graph Laboratory' }, { to: '/library', label: 'Video & Books Library' }] },
  { group: 'Visualizer Lab', items: [{ to: '/lab', label: 'All Visualizers' }, { to: '/arrays', label: 'Arrays' }, { to: '/linked-list', label: 'Linked Lists' }, { to: '/stack-queue', label: 'Stack & Queue' }, { to: '/searching', label: 'Searching' }, { to: '/trees', label: 'Trees & Heaps' }, { to: '/hashing', label: 'Hash Tables' }, { to: '/dp', label: 'Dynamic Programming' }] },
  { group: 'Practice', items: [{ to: '/playground', label: 'Code Playground' }, { to: '/problems', label: 'Problem Roadmap' }, { to: '/projects', label: 'Projects' }, { to: '/cheatsheet', label: 'Complexity Cheat Sheet' }] },
  { group: 'You', items: [{ to: '/dashboard', label: 'My Dashboard' }, { to: '/about', label: 'About & Feedback' }] },
]
