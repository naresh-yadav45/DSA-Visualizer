public class Kadane {
    // Maximum subarray sum (array must be non-empty). O(n) time, O(1) space.
    static int kadane(int[] a) {
        int cur = a[0], best = a[0];
        for (int i = 1; i < a.length; i++) {
            cur = Math.max(a[i], cur + a[i]);   // extend the subarray or restart at a[i]
            best = Math.max(best, cur);
        }
        return best;
    }
    // ---- tests ----
    public static void main(String[] args) {
        if (kadane(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}) != 6 || kadane(new int[]{-3, -1, -2}) != -1 || kadane(new int[]{5}) != 5) throw new AssertionError();
        System.out.println("OK");
    }
}
