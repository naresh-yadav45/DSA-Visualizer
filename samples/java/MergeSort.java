import java.util.*;
public class MergeSort {
    // O(n log n) time (all cases), O(n) extra space, stable
    static void mergeSort(int[] a, int lo, int hi) {      // sorts a[lo..hi]
        if (lo >= hi) return;                              // base case
        int mid = lo + (hi - lo) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        int[] tmp = new int[hi - lo + 1];
        int i = lo, j = mid + 1, k = 0;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];  // <= keeps it stable
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, 0, a, lo, tmp.length);
    }
    // ---- tests ----
    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 5, 6, 0}; mergeSort(a, 0, a.length - 1);
        if (!Arrays.equals(a, new int[]{0, 1, 2, 5, 5, 6, 9})) throw new AssertionError();
        mergeSort(new int[0], 0, -1); System.out.println("OK");
    }
}
