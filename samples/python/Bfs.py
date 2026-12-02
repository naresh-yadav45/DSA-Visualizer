from collections import deque

def bfs(adj, src):
    """Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable."""
    dist = [-1] * len(adj)
    dist[src] = 0
    q = deque([src])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:        # first visit = shortest
                dist[v] = dist[u] + 1
                q.append(v)
    return dist
# ---- tests ----
if __name__ == "__main__":
    g = [[1, 2], [0, 3], [0, 3], [1, 2], [5], [4]]
    assert bfs(g, 0) == [0, 1, 1, 2, -1, -1]
    print("OK")
