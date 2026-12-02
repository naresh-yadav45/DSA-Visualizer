import java.util.*;
public class Bfs {
    // Fewest-edge distances from src. O(V + E) time, O(V) space. -1 = unreachable.
    static int[] bfs(List<List<Integer>> adj, int src) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);
        Deque<Integer> q = new ArrayDeque<>();
        dist[src] = 0; q.add(src);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u))
                if (dist[v] == -1) { dist[v] = dist[u] + 1; q.add(v); }   // first visit = shortest
        }
        return dist;
    }
    // ---- tests ----
    public static void main(String[] args) {
        List<List<Integer>> g = List.of(List.of(1, 2), List.of(0, 3), List.of(0, 3), List.of(1, 2), List.of(5), List.of(4));
        if (!Arrays.equals(bfs(g, 0), new int[]{0, 1, 1, 2, -1, -1})) throw new AssertionError();
        System.out.println("OK");
    }
}
