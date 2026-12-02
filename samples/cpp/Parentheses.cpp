#include <string>
#include <stack>
// O(n) time, O(n) space
bool isBalanced(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else if (c == ')' || c == ']' || c == '}') {
            if (st.empty()) return false;                       // underflow
            char o = st.top(); st.pop();
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
        }
    }
    return st.empty();                                          // leftovers = unmatched openers
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { assert(isBalanced("{[()]}")); assert(!isBalanced("([)]")); assert(!isBalanced("((")); assert(!isBalanced(")(")); assert(isBalanced("")); std::cout << "OK\n"; }
