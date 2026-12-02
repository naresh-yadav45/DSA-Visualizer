#include <vector>
#include <numeric>
#include <utility>
// Disjoint Set Union: union by size + path compression => almost O(1) per operation.
struct DSU {
    std::vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) { std::iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }   // path compression
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;              // already connected (this edge would close a cycle)
        if (sz[a] < sz[b]) std::swap(a, b);
        parent[b] = a; sz[a] += sz[b];         // attach the smaller tree under the larger
        return true;
    }
};
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { DSU d(6); assert(d.unite(0, 1)); assert(d.unite(1, 2)); assert(!d.unite(0, 2)); assert(d.find(0) == d.find(2)); assert(d.find(3) != d.find(0)); std::cout << "OK\n"; }
