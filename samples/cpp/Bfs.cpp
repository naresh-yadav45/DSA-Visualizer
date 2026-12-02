#include <vector>
#include <queue>
// Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable.
std::vector<int> bfs(const std::vector<std::vector<int>>& adj, int src) {
    std::vector<int> dist(adj.size(), -1);
    std::queue<int> q;
    dist[src] = 0; q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }   // first visit = shortest
    }
    return dist;
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<std::vector<int>> g = {{1, 2}, {0, 3}, {0, 3}, {1, 2}, {5}, {4}}; auto d = bfs(g, 0); assert((d == std::vector<int>{0, 1, 1, 2, -1, -1})); std::cout << "OK\n"; }
