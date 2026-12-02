class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def reverse_list(head):
    """O(n) time, O(1) space: re-point every next pointer."""
    prev = None
    while head:
        nxt = head.next      # 1. remember the rest
        head.next = prev     # 2. flip the pointer
        prev, head = head, nxt   # 3-4. advance
    return prev              # new head
# ---- tests ----
if __name__ == "__main__":
    h = reverse_list(Node(1, Node(2, Node(3))))
    assert h.val == 3 and h.next.val == 2 and h.next.next.val == 1 and h.next.next.next is None
    assert reverse_list(None) is None
    print("OK")
