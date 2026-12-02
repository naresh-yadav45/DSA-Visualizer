#include <string>
#include <vector>
#include <algorithm>
// Longest common subsequence length. O(m*n) time and space.
int lcs(const std::string& a, const std::string& b) {
    int m = a.size(), n = b.size();
    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, 0));   // dp[i][j] = LCS of a[:i], b[:j]
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : std::max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { assert(lcs("ABCBDAB", "BDCABA") == 4); assert(lcs("abc", "xyz") == 0); assert(lcs("", "abc") == 0); assert(lcs("abc", "abc") == 3); std::cout << "OK\n"; }
