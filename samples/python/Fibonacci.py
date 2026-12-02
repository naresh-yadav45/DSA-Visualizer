from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n):
    """Top-down (memoized): O(n) time, O(n) space. Naive recursion would be O(2^n)."""
    if n < 2:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)   # solved subproblems are reused from the cache

def fib_iter(n):
    """Bottom-up with two variables: O(n) time, O(1) space."""
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
# ---- tests ----
if __name__ == "__main__":
    assert fib_memo(10) == 55 and fib_iter(10) == 55 and fib_iter(0) == 0 and fib_iter(1) == 1
    assert fib_iter(50) == 12586269025 == fib_memo(50)
    print("OK")
