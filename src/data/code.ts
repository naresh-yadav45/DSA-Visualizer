// GENERATED from samples/ by a build step. Every snippet below was compiled and run with its tests
// (g++ 13 / OpenJDK 21 / Python 3.12) — see samples/run_all.sh.
export interface CodeSample { title: string; time: string; space: string; pseudo: string[]; cpp: string; java: string; python: string }
export const CODE: Record<string, CodeSample> = {
 "bubble": {
  "title": "Bubble Sort",
  "time": "O(n²) (O(n) best with early exit)",
  "space": "O(1)",
  "pseudo": [
   "repeat n-1 passes",
   "compare neighbours, swap if out of order",
   "stop early if a pass makes no swaps"
  ],
  "cpp": "#include <vector>\n#include <utility>\n// O(n^2) time, O(1) space, stable\nvoid bubbleSort(std::vector<int>& a) {\n    int n = a.size();\n    for (int i = 0; i < n - 1; i++) {\n        bool swapped = false;\n        for (int j = 0; j < n - 1 - i; j++)\n            if (a[j] > a[j + 1]) { std::swap(a[j], a[j + 1]); swapped = true; }\n        if (!swapped) break;  // already sorted: best case O(n)\n    }\n}",
  "java": "public class BubbleSort {\n    // O(n^2) time, O(1) space, stable\n    static void bubbleSort(int[] a) {\n        int n = a.length;\n        for (int i = 0; i < n - 1; i++) {\n            boolean swapped = false;\n            for (int j = 0; j < n - 1 - i; j++)\n                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }\n            if (!swapped) break;  // already sorted: best case O(n)\n        }\n    }\n}",
  "python": "def bubble_sort(a):\n    \"\"\"O(n^2) time, O(1) space, stable.\"\"\"\n    n = len(a)\n    for i in range(n - 1):\n        swapped = False\n        for j in range(n - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n                swapped = True\n        if not swapped:\n            break  # already sorted: best case O(n)"
 },
 "binary": {
  "title": "Binary Search",
  "time": "O(log n)",
  "space": "O(1)",
  "pseudo": [
   "lo = 0, hi = n-1",
   "while lo ≤ hi: mid = (lo+hi)/2",
   "compare a[mid] with target",
   "discard the half that cannot contain it"
  ],
  "cpp": "#include <vector>\n// Sorted input. O(log n) time, O(1) space. Returns index or -1.\nint binarySearch(const std::vector<int>& a, int target) {\n    int lo = 0, hi = (int)a.size() - 1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;      // avoids overflow of (lo + hi)\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;\n    }\n    return -1;\n}",
  "java": "public class BinarySearch {\n    // Sorted input. O(log n) time, O(1) space. Returns index or -1.\n    static int binarySearch(int[] a, int target) {\n        int lo = 0, hi = a.length - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;  // avoids overflow of (lo + hi)\n            if (a[mid] == target) return mid;\n            if (a[mid] < target) lo = mid + 1; else hi = mid - 1;\n        }\n        return -1;\n    }\n}",
  "python": "def binary_search(a, target):\n    \"\"\"Sorted input. O(log n) time, O(1) space. Returns index or -1.\"\"\"\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == target:\n            return mid\n        if a[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1"
 },
 "merge": {
  "title": "Merge Sort",
  "time": "O(n log n)",
  "space": "O(n)",
  "pseudo": [
   "split into halves until size ≤ 1",
   "sort each half recursively",
   "merge the two sorted halves"
  ],
  "cpp": "#include <vector>\n// O(n log n) time (all cases), O(n) extra space, stable\nvoid mergeSort(std::vector<int>& a, int lo, int hi) {   // sorts a[lo..hi]\n    if (lo >= hi) return;                                // base case\n    int mid = lo + (hi - lo) / 2;\n    mergeSort(a, lo, mid);\n    mergeSort(a, mid + 1, hi);\n    std::vector<int> tmp;\n    int i = lo, j = mid + 1;\n    while (i <= mid && j <= hi) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);  // <= keeps it stable\n    while (i <= mid) tmp.push_back(a[i++]);\n    while (j <= hi) tmp.push_back(a[j++]);\n    for (int k = 0; k < (int)tmp.size(); k++) a[lo + k] = tmp[k];\n}",
  "java": "import java.util.*;\npublic class MergeSort {\n    // O(n log n) time (all cases), O(n) extra space, stable\n    static void mergeSort(int[] a, int lo, int hi) {      // sorts a[lo..hi]\n        if (lo >= hi) return;                              // base case\n        int mid = lo + (hi - lo) / 2;\n        mergeSort(a, lo, mid);\n        mergeSort(a, mid + 1, hi);\n        int[] tmp = new int[hi - lo + 1];\n        int i = lo, j = mid + 1, k = 0;\n        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];  // <= keeps it stable\n        while (i <= mid) tmp[k++] = a[i++];\n        while (j <= hi) tmp[k++] = a[j++];\n        System.arraycopy(tmp, 0, a, lo, tmp.length);\n    }\n}",
  "python": "def merge_sort(a):\n    \"\"\"O(n log n) time (all cases), O(n) extra space, stable. Returns a new list.\"\"\"\n    if len(a) <= 1:                      # base case\n        return a\n    mid = len(a) // 2\n    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])\n    out, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:          # <= keeps it stable\n            out.append(left[i]); i += 1\n        else:\n            out.append(right[j]); j += 1\n    return out + left[i:] + right[j:]"
 },
 "quick": {
  "title": "Quick Sort (Lomuto)",
  "time": "O(n log n) avg, O(n²) worst",
  "space": "O(log n) avg stack",
  "pseudo": [
   "choose pivot = last element",
   "move smaller elements to its left",
   "place pivot, recurse on both sides"
  ],
  "cpp": "#include <vector>\n#include <utility>\n// Average O(n log n), worst O(n^2) (e.g. sorted input with this pivot), O(log n) average stack, not stable\nvoid quickSort(std::vector<int>& a, int lo, int hi) {\n    if (lo >= hi) return;\n    int pivot = a[hi], i = lo;                       // Lomuto partition: last element is the pivot\n    for (int j = lo; j < hi; j++)\n        if (a[j] < pivot) std::swap(a[i++], a[j]);\n    std::swap(a[i], a[hi]);                          // pivot lands in its final position\n    quickSort(a, lo, i - 1);\n    quickSort(a, i + 1, hi);\n}",
  "java": "import java.util.*;\npublic class QuickSort {\n    // Average O(n log n), worst O(n^2) (e.g. sorted input with this pivot), not stable\n    static void quickSort(int[] a, int lo, int hi) {\n        if (lo >= hi) return;\n        int pivot = a[hi], i = lo;                   // Lomuto partition: last element is the pivot\n        for (int j = lo; j < hi; j++)\n            if (a[j] < pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }\n        int t = a[i]; a[i] = a[hi]; a[hi] = t;       // pivot lands in its final position\n        quickSort(a, lo, i - 1);\n        quickSort(a, i + 1, hi);\n    }\n}",
  "python": "def quick_sort(a, lo=0, hi=None):\n    \"\"\"Average O(n log n), worst O(n^2), in place, not stable.\"\"\"\n    if hi is None:\n        hi = len(a) - 1\n    if lo >= hi:\n        return\n    pivot, i = a[hi], lo                 # Lomuto partition: last element is the pivot\n    for j in range(lo, hi):\n        if a[j] < pivot:\n            a[i], a[j] = a[j], a[i]\n            i += 1\n    a[i], a[hi] = a[hi], a[i]            # pivot lands in its final position\n    quick_sort(a, lo, i - 1)\n    quick_sort(a, i + 1, hi)"
 },
 "linkedlist": {
  "title": "Reverse a Linked List",
  "time": "O(n)",
  "space": "O(1)",
  "pseudo": [
   "prev = null",
   "while head: save next, flip pointer, advance",
   "return prev"
  ],
  "cpp": "struct Node { int val; Node* next; Node(int v, Node* n = nullptr) : val(v), next(n) {} };\n// O(n) time, O(1) space: re-point every next pointer\nNode* reverseList(Node* head) {\n    Node* prev = nullptr;\n    while (head) {\n        Node* next = head->next;   // 1. remember the rest\n        head->next = prev;         // 2. flip the pointer\n        prev = head;               // 3. advance prev\n        head = next;               // 4. advance head\n    }\n    return prev;                   // new head\n}",
  "java": "public class ReverseList {\n    static class Node { int val; Node next; Node(int v, Node n) { val = v; next = n; } }\n    // O(n) time, O(1) space: re-point every next pointer\n    static Node reverseList(Node head) {\n        Node prev = null;\n        while (head != null) {\n            Node next = head.next;   // 1. remember the rest\n            head.next = prev;        // 2. flip the pointer\n            prev = head;             // 3. advance prev\n            head = next;             // 4. advance head\n        }\n        return prev;                 // new head\n    }\n}",
  "python": "class Node:\n    def __init__(self, val, next=None):\n        self.val, self.next = val, next\n\ndef reverse_list(head):\n    \"\"\"O(n) time, O(1) space: re-point every next pointer.\"\"\"\n    prev = None\n    while head:\n        nxt = head.next      # 1. remember the rest\n        head.next = prev     # 2. flip the pointer\n        prev, head = head, nxt   # 3-4. advance\n    return prev              # new head"
 },
 "parens": {
  "title": "Balanced Parentheses (stack)",
  "time": "O(n)",
  "space": "O(n)",
  "pseudo": [
   "push openers",
   "on a closer pop and compare",
   "balanced iff stack empty at the end"
  ],
  "cpp": "#include <string>\n#include <stack>\n// O(n) time, O(n) space\nbool isBalanced(const std::string& s) {\n    std::stack<char> st;\n    for (char c : s) {\n        if (c == '(' || c == '[' || c == '{') st.push(c);\n        else if (c == ')' || c == ']' || c == '}') {\n            if (st.empty()) return false;                       // underflow\n            char o = st.top(); st.pop();\n            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;\n        }\n    }\n    return st.empty();                                          // leftovers = unmatched openers\n}",
  "java": "import java.util.*;\npublic class Parentheses {\n    // O(n) time, O(n) space\n    static boolean isBalanced(String s) {\n        Deque<Character> st = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(' || c == '[' || c == '{') st.push(c);\n            else if (c == ')' || c == ']' || c == '}') {\n                if (st.isEmpty()) return false;                 // underflow\n                char o = st.pop();\n                if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;\n            }\n        }\n        return st.isEmpty();                                    // leftovers = unmatched openers\n    }\n}",
  "python": "def is_balanced(s):\n    \"\"\"O(n) time, O(n) space.\"\"\"\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for c in s:\n        if c in '([{':\n            stack.append(c)\n        elif c in pairs:\n            if not stack or stack.pop() != pairs[c]:   # underflow or mismatch\n                return False\n    return not stack                                   # leftovers = unmatched openers"
 },
 "bfs": {
  "title": "Breadth-First Search distances",
  "time": "O(V + E)",
  "space": "O(V)",
  "pseudo": [
   "dist[src]=0, enqueue src",
   "dequeue u; for each unvisited neighbour set dist and enqueue"
  ],
  "cpp": "#include <vector>\n#include <queue>\n// Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable.\nstd::vector<int> bfs(const std::vector<std::vector<int>>& adj, int src) {\n    std::vector<int> dist(adj.size(), -1);\n    std::queue<int> q;\n    dist[src] = 0; q.push(src);\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        for (int v : adj[u])\n            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }   // first visit = shortest\n    }\n    return dist;\n}",
  "java": "import java.util.*;\npublic class Bfs {\n    // Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable.\n    static int[] bfs(List<List<Integer>> adj, int src) {\n        int[] dist = new int[adj.size()];\n        Arrays.fill(dist, -1);\n        Deque<Integer> q = new ArrayDeque<>();\n        dist[src] = 0; q.add(src);\n        while (!q.isEmpty()) {\n            int u = q.poll();\n            for (int v : adj.get(u))\n                if (dist[v] == -1) { dist[v] = dist[u] + 1; q.add(v); }   // first visit = shortest\n        }\n        return dist;\n    }\n}",
  "python": "from collections import deque\n\ndef bfs(adj, src):\n    \"\"\"Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable.\"\"\"\n    dist = [-1] * len(adj)\n    dist[src] = 0\n    q = deque([src])\n    while q:\n        u = q.popleft()\n        for v in adj[u]:\n            if dist[v] == -1:        # first visit = shortest\n                dist[v] = dist[u] + 1\n                q.append(v)\n    return dist"
 },
 "dijkstra": {
  "title": "Dijkstra (priority queue)",
  "time": "O((V+E) log V)",
  "space": "O(V)",
  "pseudo": [
   "dist[src]=0; push (0,src)",
   "pop smallest; skip stale",
   "relax edges, push improvements"
  ],
  "cpp": "#include <vector>\n#include <queue>\n#include <utility>\n#include <climits>\n// Non-negative weights only. O((V + E) log V) time, O(V) space. INT_MAX = unreachable.\nstd::vector<int> dijkstra(const std::vector<std::vector<std::pair<int, int>>>& adj, int src) {\n    std::vector<int> dist(adj.size(), INT_MAX);\n    std::priority_queue<std::pair<int, int>, std::vector<std::pair<int, int>>, std::greater<>> pq;  // (dist, node)\n    dist[src] = 0; pq.push({0, src});\n    while (!pq.empty()) {\n        auto [d, u] = pq.top(); pq.pop();\n        if (d > dist[u]) continue;                         // stale entry\n        for (auto [v, w] : adj[u])\n            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }   // relax\n    }\n    return dist;\n}",
  "java": "import java.util.*;\npublic class Dijkstra {\n    // Non-negative weights only. O((V + E) log V) time, O(V) space. MAX_VALUE = unreachable.\n    static int[] dijkstra(List<List<int[]>> adj, int src) {\n        int[] dist = new int[adj.size()];\n        Arrays.fill(dist, Integer.MAX_VALUE);\n        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);   // {dist, node}\n        dist[src] = 0; pq.add(new int[]{0, src});\n        while (!pq.isEmpty()) {\n            int[] top = pq.poll(); int d = top[0], u = top[1];\n            if (d > dist[u]) continue;                     // stale entry\n            for (int[] e : adj.get(u))\n                if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; pq.add(new int[]{dist[e[0]], e[0]}); }  // relax\n        }\n        return dist;\n    }\n}",
  "python": "import heapq\n\ndef dijkstra(adj, src):\n    \"\"\"Non-negative weights only. O((V + E) log V) time, O(V) space. inf = unreachable.\"\"\"\n    dist = [float('inf')] * len(adj)\n    dist[src] = 0\n    pq = [(0, src)]                          # (distance, node)\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]:\n            continue                         # stale entry\n        for v, w in adj[u]:\n            if d + w < dist[v]:              # relax\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    return dist"
 },
 "fib": {
  "title": "Fibonacci (memoization / iteration)",
  "time": "O(n)",
  "space": "O(n) memo, O(1) iterative",
  "pseudo": [
   "if n < 2 return n",
   "return cached value if present",
   "else compute and cache"
  ],
  "cpp": "#include <vector>\n// Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n).\nlong long fibMemo(int n, std::vector<long long>& memo) {\n    if (n < 2) return n;\n    if (memo[n] != -1) return memo[n];                   // reuse a solved subproblem\n    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);\n}\n// Bottom-up with two variables: O(n) time, O(1) space.\nlong long fibIter(int n) {\n    long long a = 0, b = 1;\n    for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }\n    return a;\n}",
  "java": "import java.util.*;\npublic class Fibonacci {\n    // Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n).\n    static long fibMemo(int n, long[] memo) {\n        if (n < 2) return n;\n        if (memo[n] != -1) return memo[n];               // reuse a solved subproblem\n        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);\n    }\n    // Bottom-up with two variables: O(n) time, O(1) space.\n    static long fibIter(int n) {\n        long a = 0, b = 1;\n        for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }\n        return a;\n    }\n}",
  "python": "from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib_memo(n):\n    \"\"\"Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n).\"\"\"\n    if n < 2:\n        return n\n    return fib_memo(n - 1) + fib_memo(n - 2)   # solved subproblems are reused from the cache\n\ndef fib_iter(n):\n    \"\"\"Bottom-up with two variables: O(n) time, O(1) space.\"\"\"\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a"
 },
 "kadane": {
  "title": "Maximum Subarray (Kadane)",
  "time": "O(n)",
  "space": "O(1)",
  "pseudo": [
   "cur = best = a[0]",
   "for each x: cur = max(x, cur + x)",
   "best = max(best, cur)"
  ],
  "cpp": "#include <vector>\n#include <algorithm>\n// Maximum subarray sum (array must be non-empty). O(n) time, O(1) space.\nint kadane(const std::vector<int>& a) {\n    int cur = a[0], best = a[0];\n    for (size_t i = 1; i < a.size(); i++) {\n        cur = std::max(a[i], cur + a[i]);   // extend the subarray or restart at a[i]\n        best = std::max(best, cur);\n    }\n    return best;\n}",
  "java": "public class Kadane {\n    // Maximum subarray sum (array must be non-empty). O(n) time, O(1) space.\n    static int kadane(int[] a) {\n        int cur = a[0], best = a[0];\n        for (int i = 1; i < a.length; i++) {\n            cur = Math.max(a[i], cur + a[i]);   // extend the subarray or restart at a[i]\n            best = Math.max(best, cur);\n        }\n        return best;\n    }\n}",
  "python": "def kadane(a):\n    \"\"\"Maximum subarray sum (list must be non-empty). O(n) time, O(1) space.\"\"\"\n    cur = best = a[0]\n    for x in a[1:]:\n        cur = max(x, cur + x)    # extend the subarray or restart at x\n        best = max(best, cur)\n    return best"
 },
 "lcs": {
  "title": "Longest Common Subsequence (DP)",
  "time": "O(m·n)",
  "space": "O(m·n)",
  "pseudo": [
   "dp[0][*] = dp[*][0] = 0",
   "equal chars: dp[i][j] = dp[i-1][j-1] + 1",
   "else max(dp[i-1][j], dp[i][j-1])"
  ],
  "cpp": "#include <string>\n#include <vector>\n#include <algorithm>\n// Longest common subsequence length. O(m*n) time and space.\nint lcs(const std::string& a, const std::string& b) {\n    int m = a.size(), n = b.size();\n    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, 0));   // dp[i][j] = LCS of a[:i], b[:j]\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : std::max(dp[i - 1][j], dp[i][j - 1]);\n    return dp[m][n];\n}",
  "java": "public class Lcs {\n    // Longest common subsequence length. O(m*n) time and space.\n    static int lcs(String a, String b) {\n        int m = a.length(), n = b.length();\n        int[][] dp = new int[m + 1][n + 1];                  // dp[i][j] = LCS of a[:i], b[:j]\n        for (int i = 1; i <= m; i++)\n            for (int j = 1; j <= n; j++)\n                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);\n        return dp[m][n];\n    }\n}",
  "python": "def lcs(a, b):\n    \"\"\"Longest common subsequence length. O(m*n) time and space.\"\"\"\n    m, n = len(a), len(b)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]       # dp[i][j] = LCS of a[:i], b[:j]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    return dp[m][n]"
 },
 "dsu": {
  "title": "Disjoint Set Union (Union-Find)",
  "time": "α(n) ≈ O(1) amortised",
  "space": "O(n)",
  "pseudo": [
   "parent[i] = i",
   "find with path compression",
   "union attaches smaller tree under larger"
  ],
  "cpp": "#include <vector>\n#include <numeric>\n#include <utility>\n// Disjoint Set Union: union by size + path compression => almost O(1) per operation.\nstruct DSU {\n    std::vector<int> parent, sz;\n    DSU(int n) : parent(n), sz(n, 1) { std::iota(parent.begin(), parent.end(), 0); }\n    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }   // path compression\n    bool unite(int a, int b) {\n        a = find(a); b = find(b);\n        if (a == b) return false;              // already connected (this edge would close a cycle)\n        if (sz[a] < sz[b]) std::swap(a, b);\n        parent[b] = a; sz[a] += sz[b];         // attach the smaller tree under the larger\n        return true;\n    }\n};",
  "java": "public class Dsu {\n    // Disjoint Set Union: union by size + path compression => almost O(1) per operation.\n    static int[] parent, size;\n    static void init(int n) { parent = new int[n]; size = new int[n]; for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; } }\n    static int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }   // path compression\n    static boolean union(int a, int b) {\n        a = find(a); b = find(b);\n        if (a == b) return false;              // already connected (this edge would close a cycle)\n        if (size[a] < size[b]) { int t = a; a = b; b = t; }\n        parent[b] = a; size[a] += size[b];     // attach the smaller tree under the larger\n        return true;\n    }\n}",
  "python": "class DSU:\n    \"\"\"Union by size + path compression => almost O(1) per operation.\"\"\"\n    def __init__(self, n):\n        self.parent = list(range(n))\n        self.size = [1] * n\n\n    def find(self, x):\n        while self.parent[x] != x:\n            self.parent[x] = self.parent[self.parent[x]]   # path compression (halving)\n            x = self.parent[x]\n        return x\n\n    def union(self, a, b):\n        a, b = self.find(a), self.find(b)\n        if a == b:\n            return False                 # already connected (this edge would close a cycle)\n        if self.size[a] < self.size[b]:\n            a, b = b, a\n        self.parent[b] = a               # attach the smaller tree under the larger\n        self.size[a] += self.size[b]\n        return True"
 },
 "bst": {
  "title": "Binary Search Tree insert + inorder",
  "time": "O(h) per insert",
  "space": "O(h) recursion",
  "pseudo": [
   "compare key with node",
   "go left if smaller, right if larger",
   "create a node at the empty spot"
  ],
  "cpp": "#include <vector>\n// Binary Search Tree. insert/search: O(h) (O(log n) balanced, O(n) degenerate). Inorder = sorted order.\nstruct Node { int key; Node *left = nullptr, *right = nullptr; Node(int k) : key(k) {} };\nNode* insert(Node* root, int key) {\n    if (!root) return new Node(key);                       // empty spot found\n    if (key < root->key) root->left = insert(root->left, key);\n    else if (key > root->key) root->right = insert(root->right, key);   // duplicates ignored\n    return root;\n}\nvoid inorder(Node* root, std::vector<int>& out) {\n    if (!root) return;\n    inorder(root->left, out); out.push_back(root->key); inorder(root->right, out);   // left, node, right\n}",
  "java": "import java.util.*;\npublic class Bst {\n    // Binary Search Tree. insert/search: O(h) (O(log n) balanced, O(n) degenerate). Inorder = sorted order.\n    static class Node { int key; Node left, right; Node(int k) { key = k; } }\n    static Node insert(Node root, int key) {\n        if (root == null) return new Node(key);                // empty spot found\n        if (key < root.key) root.left = insert(root.left, key);\n        else if (key > root.key) root.right = insert(root.right, key);   // duplicates ignored\n        return root;\n    }\n    static void inorder(Node root, List<Integer> out) {\n        if (root == null) return;\n        inorder(root.left, out); out.add(root.key); inorder(root.right, out);   // left, node, right\n    }\n}",
  "python": "class Node:\n    def __init__(self, key):\n        self.key, self.left, self.right = key, None, None\n\ndef insert(root, key):\n    \"\"\"BST insert: O(h) (O(log n) balanced, O(n) degenerate). Duplicates ignored.\"\"\"\n    if root is None:\n        return Node(key)                  # empty spot found\n    if key < root.key:\n        root.left = insert(root.left, key)\n    elif key > root.key:\n        root.right = insert(root.right, key)\n    return root\n\ndef inorder(root, out):\n    \"\"\"Inorder traversal of a BST yields sorted order.\"\"\"\n    if root:\n        inorder(root.left, out); out.append(root.key); inorder(root.right, out)"
 }
}
