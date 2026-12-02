import java.util.*;
public class Fibonacci {
    // Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n).
    static long fibMemo(int n, long[] memo) {
        if (n < 2) return n;
        if (memo[n] != -1) return memo[n];               // reuse a solved subproblem
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }
    // Bottom-up with two variables: O(n) time, O(1) space.
    static long fibIter(int n) {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
        return a;
    }
    // ---- tests ----
    public static void main(String[] args) {
        long[] m = new long[51]; Arrays.fill(m, -1);
        if (fibMemo(10, m) != 55 || fibIter(10) != 55 || fibIter(0) != 0 || fibIter(1) != 1 || fibIter(50) != 12586269025L) throw new AssertionError();
        System.out.println("OK");
    }
}
