import java.util.*;
public class Dijkstra {
    // Non-negative weights only. O((V + E) log V) time, O(V) space. MAX_VALUE = unreachable.
    static int[] dijkstra(List<List<int[]>> adj, int src) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, Integer.MAX_VALUE);
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);   // {dist, node}
        dist[src] = 0; pq.add(new int[]{0, src});
        while (!pq.isEmpty()) {
            int[] top = pq.poll(); int d = top[0], u = top[1];
            if (d > dist[u]) continue;                     // stale entry
            for (int[] e : adj.get(u))
                if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; pq.add(new int[]{dist[e[0]], e[0]}); }  // relax
        }
        return dist;
    }
    // ---- tests ----
    public static void main(String[] args) {
        List<List<int[]>> g = new ArrayList<>(); for (int i = 0; i < 5; i++) g.add(new ArrayList<>());
        int[][] es = {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 5}};
        for (int[] e : es) { g.get(e[0]).add(new int[]{e[1], e[2]}); g.get(e[1]).add(new int[]{e[0], e[2]}); }
        int[] d = dijkstra(g, 0);
        if (d[0] != 0 || d[1] != 3 || d[2] != 1 || d[3] != 8 || d[4] != Integer.MAX_VALUE) throw new AssertionError();
        System.out.println("OK");
    }
}
