import java.util.*;
public class QuickSort {
    // Average O(n log n), worst O(n^2) (e.g. sorted input with this pivot), not stable
    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int pivot = a[hi], i = lo;                   // Lomuto partition: last element is the pivot
        for (int j = lo; j < hi; j++)
            if (a[j] < pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
        int t = a[i]; a[i] = a[hi]; a[hi] = t;       // pivot lands in its final position
        quickSort(a, lo, i - 1);
        quickSort(a, i + 1, hi);
    }
    // ---- tests ----
    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 5, 6, 0}; quickSort(a, 0, a.length - 1);
        int[] b = {1, 2, 3, 4, 5}; quickSort(b, 0, 4);
        if (!Arrays.equals(a, new int[]{0, 1, 2, 5, 5, 6, 9}) || !Arrays.equals(b, new int[]{1, 2, 3, 4, 5})) throw new AssertionError();
        System.out.println("OK");
    }
}
