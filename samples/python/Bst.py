class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def insert(root, key):
    """BST insert: O(h) (O(log n) balanced, O(n) degenerate). Duplicates ignored."""
    if root is None:
        return Node(key)                  # empty spot found
    if key < root.key:
        root.left = insert(root.left, key)
    elif key > root.key:
        root.right = insert(root.right, key)
    return root

def inorder(root, out):
    """Inorder traversal of a BST yields sorted order."""
    if root:
        inorder(root.left, out); out.append(root.key); inorder(root.right, out)
# ---- tests ----
if __name__ == "__main__":
    r = None
    for k in [50, 30, 70, 20, 40, 60, 80, 40]:
        r = insert(r, k)
    out = []; inorder(r, out); assert out == [20, 30, 40, 50, 60, 70, 80]
    print("OK")
