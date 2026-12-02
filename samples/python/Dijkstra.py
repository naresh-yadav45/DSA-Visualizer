import heapq

def dijkstra(adj, src):
    """Non-negative weights only. O((V + E) log V) time, O(V) space. inf = unreachable."""
    dist = [float('inf')] * len(adj)
    dist[src] = 0
    pq = [(0, src)]                          # (distance, node)
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue                         # stale entry
        for v, w in adj[u]:
            if d + w < dist[v]:              # relax
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist
# ---- tests ----
if __name__ == "__main__":
    g = [[] for _ in range(5)]
    for a, b, w in [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 5)]:
        g[a].append((b, w)); g[b].append((a, w))
    d = dijkstra(g, 0)
    assert d[:4] == [0, 3, 1, 8] and d[4] == float('inf')
    print("OK")
