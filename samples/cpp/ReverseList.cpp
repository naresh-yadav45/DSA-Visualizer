struct Node { int val; Node* next; Node(int v, Node* n = nullptr) : val(v), next(n) {} };
// O(n) time, O(1) space: re-point every next pointer
Node* reverseList(Node* head) {
    Node* prev = nullptr;
    while (head) {
        Node* next = head->next;   // 1. remember the rest
        head->next = prev;         // 2. flip the pointer
        prev = head;               // 3. advance prev
        head = next;               // 4. advance head
    }
    return prev;                   // new head
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { Node* h = new Node(1, new Node(2, new Node(3))); h = reverseList(h); assert(h->val == 3 && h->next->val == 2 && h->next->next->val == 1 && !h->next->next->next); assert(reverseList(nullptr) == nullptr); std::cout << "OK\n"; }
