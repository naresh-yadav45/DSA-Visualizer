public class Lcs {
    // Longest common subsequence length. O(m*n) time and space.
    static int lcs(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];                  // dp[i][j] = LCS of a[:i], b[:j]
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
    // ---- tests ----
    public static void main(String[] args) {
        if (lcs("ABCBDAB", "BDCABA") != 4 || lcs("abc", "xyz") != 0 || lcs("", "abc") != 0 || lcs("abc", "abc") != 3) throw new AssertionError();
        System.out.println("OK");
    }
}
