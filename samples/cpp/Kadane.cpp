#include <vector>
#include <algorithm>
// Maximum subarray sum (array must be non-empty). O(n) time, O(1) space.
int kadane(const std::vector<int>& a) {
    int cur = a[0], best = a[0];
    for (size_t i = 1; i < a.size(); i++) {
        cur = std::max(a[i], cur + a[i]);   // extend the subarray or restart at a[i]
        best = std::max(best, cur);
    }
    return best;
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { assert(kadane({-2, 1, -3, 4, -1, 2, 1, -5, 4}) == 6); assert(kadane({-3, -1, -2}) == -1); assert(kadane({5}) == 5); std::cout << "OK\n"; }
