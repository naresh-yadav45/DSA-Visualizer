def is_balanced(s):
    """O(n) time, O(n) space."""
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:   # underflow or mismatch
                return False
    return not stack                                   # leftovers = unmatched openers
# ---- tests ----
if __name__ == "__main__":
    assert is_balanced("{[()]}") and not is_balanced("([)]") and not is_balanced("((") and not is_balanced(")(") and is_balanced("")
    print("OK")
