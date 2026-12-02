def kadane(a):
    """Maximum subarray sum (list must be non-empty). O(n) time, O(1) space."""
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)    # extend the subarray or restart at x
        best = max(best, cur)
    return best
# ---- tests ----
if __name__ == "__main__":
    assert kadane([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6 and kadane([-3, -1, -2]) == -1 and kadane([5]) == 5
    print("OK")
