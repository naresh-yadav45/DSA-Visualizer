def bubble_sort(a):
    """O(n^2) time, O(1) space, stable."""
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break  # already sorted: best case O(n)
# ---- tests ----
if __name__ == "__main__":
    a = [5, 2, 9, 1, 5, 6]; bubble_sort(a); assert a == [1, 2, 5, 5, 6, 9]
    e = []; bubble_sort(e); assert e == []
    print("OK")
