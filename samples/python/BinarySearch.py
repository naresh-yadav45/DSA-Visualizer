def binary_search(a, target):
    """Sorted input. O(log n) time, O(1) space. Returns index or -1."""
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
# ---- tests ----
if __name__ == "__main__":
    a = [1, 3, 5, 7, 9, 11]
    assert binary_search(a, 7) == 3 and binary_search(a, 1) == 0 and binary_search(a, 11) == 5
    assert binary_search(a, 4) == -1 and binary_search([], 1) == -1
    print("OK")
