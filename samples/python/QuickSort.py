def quick_sort(a, lo=0, hi=None):
    """Average O(n log n), worst O(n^2), in place, not stable."""
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return
    pivot, i = a[hi], lo                 # Lomuto partition: last element is the pivot
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]            # pivot lands in its final position
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)
# ---- tests ----
if __name__ == "__main__":
    a = [5, 2, 9, 1, 5, 6, 0]; quick_sort(a); assert a == [0, 1, 2, 5, 5, 6, 9]
    b = [1, 2, 3, 4, 5]; quick_sort(b); assert b == [1, 2, 3, 4, 5]
    print("OK")
