public class Dsu {
    // Disjoint Set Union: union by size + path compression => almost O(1) per operation.
    static int[] parent, size;
    static void init(int n) { parent = new int[n]; size = new int[n]; for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; } }
    static int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }   // path compression
    static boolean union(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;              // already connected (this edge would close a cycle)
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a; size[a] += size[b];     // attach the smaller tree under the larger
        return true;
    }
    // ---- tests ----
    public static void main(String[] args) {
        init(6);
        if (!union(0, 1) || !union(1, 2) || union(0, 2) || find(0) != find(2) || find(3) == find(0)) throw new AssertionError();
        System.out.println("OK");
    }
}
