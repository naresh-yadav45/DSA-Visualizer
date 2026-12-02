#include <vector>
// O(n log n) time (all cases), O(n) extra space, stable
void mergeSort(std::vector<int>& a, int lo, int hi) {   // sorts a[lo..hi]
    if (lo >= hi) return;                                // base case
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    std::vector<int> tmp;
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);  // <= keeps it stable
    while (i <= mid) tmp.push_back(a[i++]);
    while (j <= hi) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); k++) a[lo + k] = tmp[k];
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<int> a = {5, 2, 9, 1, 5, 6, 0}; mergeSort(a, 0, (int)a.size() - 1); assert((a == std::vector<int>{0, 1, 2, 5, 5, 6, 9})); std::vector<int> e; mergeSort(e, 0, -1); std::cout << "OK\n"; }
