import java.util.*;
public class Bst {
    // Binary Search Tree. insert/search: O(h) (O(log n) balanced, O(n) degenerate). Inorder = sorted order.
    static class Node { int key; Node left, right; Node(int k) { key = k; } }
    static Node insert(Node root, int key) {
        if (root == null) return new Node(key);                // empty spot found
        if (key < root.key) root.left = insert(root.left, key);
        else if (key > root.key) root.right = insert(root.right, key);   // duplicates ignored
        return root;
    }
    static void inorder(Node root, List<Integer> out) {
        if (root == null) return;
        inorder(root.left, out); out.add(root.key); inorder(root.right, out);   // left, node, right
    }
    // ---- tests ----
    public static void main(String[] args) {
        Node r = null; for (int k : new int[]{50, 30, 70, 20, 40, 60, 80, 40}) r = insert(r, k);
        List<Integer> o = new ArrayList<>(); inorder(r, o);
        if (!o.equals(List.of(20, 30, 40, 50, 60, 70, 80))) throw new AssertionError();
        System.out.println("OK");
    }
}
