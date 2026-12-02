# DSA Visualizer — Master Data Structures & Algorithms
Designed & Developed by Naresh Yadav — https://github.com/naresh-yadav45

React 18 + TypeScript + Vite + Tailwind CSS + React Router (HashRouter: `dist/` works on any static host). Pure white (#FFFFFF) theme, royal-blue accent.

```
npm install
npm run dev       # development
npm run build     # type-check + production build -> dist/
npm test          # 31 engine test groups (sorting, searching, graphs, recursion, DP, data structures)
bash samples/run_all.sh   # compiles/runs the 13 algorithms x 3 languages (needs g++, JDK 11+, python3)
```

## The five core features
| Feature | Route | Engine |
|---|---|---|
| Sorting Algorithm Race (+ Sorting Lab) | /race, /sorting | src/engines/sorting.ts |
| Big O Complexity Analyzer + Code Complexity Lab | /complexity | src/pages/Complexity.tsx |
| Recursion Tree & Call Stack Visualizer (+ N-Queens) | /recursion | src/engines/recursion.ts |
| Interactive Graph Algorithm Laboratory (11 algorithms) | /graph-lab | src/engines/graph.ts |
| Video, Books & Learning Resource Center | /library | src/data/resources.ts |

Plus: 15-level roadmap (/roadmap), 7 learning paths, array / linked list / stack & queue / searching / tree & heap (BST, AVL, heap) / hash table / DP visualizers, code playground (C++/Java/Python), problem roadmap, 12 projects, complexity cheat sheet, local dashboard, Ctrl+K search.

## How "real" is each visualizer?
Every animation is a recorded trace of the actual algorithm running on your input (see `src/engines`). Nothing is pre-scripted. Measured runtimes (Sorting Race benchmark) are taken live in your browser and are never stored.

## Updating resources
All links live in `src/data/resources.ts`. Each has `check`: `verified` (URL + title returned by a live search on 2026-11-28), `brief` (platform named in the project brief), `standard` (well-known page, re-confirm), `search` (search link/pending).

## Honest limitations
- Verified YouTube coverage: 28 entries (Abdul Bari, William Fiset, freeCodeCamp, MIT OCW, Jenny's Lectures, mycodeschool, Neso Academy, Striver, CodeHelp, Apna College + channels). Not verified: Back To Back SWE, Knowledge Gate / Gate Smashers DSA playlists, NeetCode playlists, Python-specific courses — shown as clearly labelled *search* links. Some of the 18 video collections therefore have 0 direct entries.
- Neso Academy and Jenny's Lectures are labelled English (Neso teaches in English although your brief listed it under Hindi). Striver's language label follows your brief.
- Paid books (CLRS, Weiss, Skiena, Grokking, Sedgewick) have no link except the free Sedgewick booksite, which is marked "re-confirm".
- LeetCode problem links use well-known slugs that were not individually opened.
- Code playground is a viewer + local simulation, not an online compiler.
- No interactive visualizers yet for: tries, segment trees, Fenwick trees, B-trees, Red-Black trees, Huffman, activity selection, KMP/Z/Rabin-Karp (they are explained in the roadmap).
- Progress is local (localStorage); there is no account or server, so the About page "feedback" box copies text for you to send via GitHub.
