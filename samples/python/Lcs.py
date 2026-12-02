def lcs(a, b):
    """Longest common subsequence length. O(m*n) time and space."""
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]       # dp[i][j] = LCS of a[:i], b[:j]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
# ---- tests ----
if __name__ == "__main__":
    assert lcs("ABCBDAB", "BDCABA") == 4 and lcs("abc", "xyz") == 0 and lcs("", "abc") == 0 and lcs("abc", "abc") == 3
    print("OK")
