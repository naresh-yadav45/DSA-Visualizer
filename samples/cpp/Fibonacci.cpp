#include <vector>
// Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n).
long long fibMemo(int n, std::vector<long long>& memo) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];                   // reuse a solved subproblem
    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
}
// Bottom-up with two variables: O(n) time, O(1) space.
long long fibIter(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
    return a;
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<long long> m(51, -1); assert(fibMemo(10, m) == 55); assert(fibIter(10) == 55 && fibIter(0) == 0 && fibIter(1) == 1); assert(fibIter(50) == 12586269025LL); std::vector<long long> m2(51, -1); assert(fibMemo(50, m2) == 12586269025LL); std::cout << "OK\n"; }
