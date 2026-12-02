def merge_sort(a):
    """O(n log n) time (all cases), O(n) extra space, stable. Returns a new list."""
    if len(a) <= 1:                      # base case
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:          # <= keeps it stable
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]
# ---- tests ----
if __name__ == "__main__":
    assert merge_sort([5, 2, 9, 1, 5, 6, 0]) == [0, 1, 2, 5, 5, 6, 9] and merge_sort([]) == []
    print("OK")
