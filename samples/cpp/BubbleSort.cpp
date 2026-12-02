#include <vector>
#include <utility>
// O(n^2) time, O(1) space, stable
void bubbleSort(std::vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) { std::swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;  // already sorted: best case O(n)
    }
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { std::vector<int> a = {5, 2, 9, 1, 5, 6}; bubbleSort(a); assert((a == std::vector<int>{1, 2, 5, 5, 6, 9})); std::vector<int> e; bubbleSort(e); assert(e.empty()); std::cout << "OK\n"; }
