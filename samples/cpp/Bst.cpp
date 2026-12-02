#include <vector>
// Binary Search Tree. insert/search: O(h) (O(log n) balanced, O(n) degenerate). Inorder = sorted order.
struct Node { int key; Node *left = nullptr, *right = nullptr; Node(int k) : key(k) {} };
Node* insert(Node* root, int key) {
    if (!root) return new Node(key);                       // empty spot found
    if (key < root->key) root->left = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);   // duplicates ignored
    return root;
}
void inorder(Node* root, std::vector<int>& out) {
    if (!root) return;
    inorder(root->left, out); out.push_back(root->key); inorder(root->right, out);   // left, node, right
}
// ---- tests ----
#include <cassert>
#include <iostream>
int main() { Node* r = nullptr; for (int k : {50, 30, 70, 20, 40, 60, 80, 40}) r = insert(r, k); std::vector<int> o; inorder(r, o); assert((o == std::vector<int>{20, 30, 40, 50, 60, 70, 80})); std::cout << "OK\n"; }
