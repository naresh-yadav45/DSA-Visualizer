class DSU:
    """Union by size + path compression => almost O(1) per operation."""
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path compression (halving)
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                 # already connected (this edge would close a cycle)
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a               # attach the smaller tree under the larger
        self.size[a] += self.size[b]
        return True
# ---- tests ----
if __name__ == "__main__":
    d = DSU(6)
    assert d.union(0, 1) and d.union(1, 2) and not d.union(0, 2) and d.find(0) == d.find(2) and d.find(3) != d.find(0)
    print("OK")
