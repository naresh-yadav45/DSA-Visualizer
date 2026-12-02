public class ReverseList {
    static class Node { int val; Node next; Node(int v, Node n) { val = v; next = n; } }
    // O(n) time, O(1) space: re-point every next pointer
    static Node reverseList(Node head) {
        Node prev = null;
        while (head != null) {
            Node next = head.next;   // 1. remember the rest
            head.next = prev;        // 2. flip the pointer
            prev = head;             // 3. advance prev
            head = next;             // 4. advance head
        }
        return prev;                 // new head
    }
    // ---- tests ----
    public static void main(String[] args) {
        Node h = reverseList(new Node(1, new Node(2, new Node(3, null))));
        if (h.val != 3 || h.next.val != 2 || h.next.next.val != 1 || h.next.next.next != null || reverseList(null) != null) throw new AssertionError();
        System.out.println("OK");
    }
}
