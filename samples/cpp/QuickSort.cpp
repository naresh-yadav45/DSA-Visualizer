#include <vector>
#include <utility>
// Average O(n log n), worst O(n^2) (e.g. sorted input with this pivot), O(log n) average stack, not stable
void quickSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;                       // Lomuto partition: last element is the pivot
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) std::swap(a[i++], a[j]);
    std::swap(a[i], a[hi]);                          // pivot lands in its final position
    quickSort(a, lo, i - 1);
    quickSort(a, i + 1, hi);
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<int> a = {5, 2, 9, 1, 5, 6, 0}; quickSort(a, 0, (int)a.size() - 1); assert((a == std::vector<int>{0, 1, 2, 5, 5, 6, 9})); std::vector<int> b = {1, 2, 3, 4, 5}; quickSort(b, 0, 4); assert((b == std::vector<int>{1, 2, 3, 4, 5})); std::cout << "OK\n"; }
