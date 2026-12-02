#include <vector>
#include <queue>
#include <utility>
#include <climits>
// Non-negative weights only. O((V + E) log V) time, O(V) space. INT_MAX = unreachable.
std::vector<int> dijkstra(const std::vector<std::vector<std::pair<int, int>>>& adj, int src) {
    std::vector<int> dist(adj.size(), INT_MAX);
    std::priority_queue<std::pair<int, int>, std::vector<std::pair<int, int>>, std::greater<>> pq;  // (dist, node)
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                         // stale entry
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }   // relax
    }
    return dist;
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<std::vector<std::pair<int, int>>> g(5); auto e = [&](int a, int b, int w) { g[a].push_back({b, w}); g[b].push_back({a, w}); }; e(0, 1, 4); e(0, 2, 1); e(2, 1, 2); e(1, 3, 5); auto d = dijkstra(g, 0); assert(d[0] == 0 && d[1] == 3 && d[2] == 1 && d[3] == 8 && d[4] == INT_MAX); std::cout << "OK\n"; }
