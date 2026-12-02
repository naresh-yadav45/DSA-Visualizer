public class BubbleSort {
    // O(n^2) time, O(1) space, stable
    static void bubbleSort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - i; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }
            if (!swapped) break;  // already sorted: best case O(n)
        }
    }
    // ---- tests ----
    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 5, 6}; bubbleSort(a);
        if (!java.util.Arrays.equals(a, new int[]{1, 2, 5, 5, 6, 9})) throw new AssertionError();
        bubbleSort(new int[0]); System.out.println("OK");
    }
}
