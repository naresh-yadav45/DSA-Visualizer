public class BinarySearch {
    // Sorted input. O(log n) time, O(1) space. Returns index or -1.
    static int binarySearch(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;  // avoids overflow of (lo + hi)
            if (a[mid] == target) return mid;
            if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
    // ---- tests ----
    public static void main(String[] args) {
        int[] a = {1, 3, 5, 7, 9, 11};
        if (binarySearch(a, 7) != 3 || binarySearch(a, 1) != 0 || binarySearch(a, 11) != 5 || binarySearch(a, 4) != -1 || binarySearch(new int[0], 1) != -1) throw new AssertionError();
        System.out.println("OK");
    }
}
