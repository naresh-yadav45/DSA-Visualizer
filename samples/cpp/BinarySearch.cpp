#include <vector>
// Sorted input. O(log n) time, O(1) space. Returns index or -1.
int binarySearch(const std::vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;      // avoids overflow of (lo + hi)
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<int> a = {1, 3, 5, 7, 9, 11}; assert(binarySearch(a, 7) == 3); assert(binarySearch(a, 1) == 0); assert(binarySearch(a, 11) == 5); assert(binarySearch(a, 4) == -1); assert(binarySearch({}, 1) == -1); std::cout << "OK\n"; }
