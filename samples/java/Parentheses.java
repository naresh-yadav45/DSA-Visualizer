import java.util.*;
public class Parentheses {
    // O(n) time, O(n) space
    static boolean isBalanced(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else if (c == ')' || c == ']' || c == '}') {
                if (st.isEmpty()) return false;                 // underflow
                char o = st.pop();
                if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
            }
        }
        return st.isEmpty();                                    // leftovers = unmatched openers
    }
    // ---- tests ----
    public static void main(String[] args) {
        if (!isBalanced("{[()]}") || isBalanced("([)]") || isBalanced("((") || isBalanced(")(") || !isBalanced("")) throw new AssertionError();
        System.out.println("OK");
    }
}
