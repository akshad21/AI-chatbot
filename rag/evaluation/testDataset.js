
export const evaluationDataset = [
  {
    id: "bst-insertion-01",

    question:
      "Explain the insertion algorithm in a Binary Search Tree.",

    relevantDocIds: ["dsa-67", "dsa-68"],

    referenceAnswer: `
      If the BST is empty, create a new root node containing
      the value.

      Otherwise, start insertion from the root using the
      recursive InsertNode algorithm.

      Compare the value with the current node's value.

      If the value is smaller, move to the left subtree.
      If the left child is empty, insert the new node there.
      Otherwise, recursively continue in the left subtree.

      If the value is greater than or equal to the current
      node's value, move to the right subtree.
      If the right child is empty, insert the new node there.
      Otherwise, recursively continue in the right subtree.

      Insertion is O(log n) when the tree is moderately balanced.
    `,
  },

  {
    id: "bst-definition-01",

    question: "What is a Binary Search Tree?",

    relevantDocIds: ["dsa-66"],

    referenceAnswer: `
      A Binary Search Tree is a tree data structure that
      follows an ordering rule.

      For a node with value x, its left subtree contains
      values smaller than x, while its right subtree
      contains values greater than or equal to x.

      Every node follows the same ordering rule for its
      own left and right subtrees.

      Insertion, lookup and deletion can be performed
      in O(log n) time when the BST is reasonably balanced.
    `,
  },

  {
    id: "avl-tree-01",

    question: "What is an AVL tree?",

    relevantDocIds: ["dsa-135", "dsa-136"],

    referenceAnswer: `
      An AVL tree is a self-balancing Binary Search Tree.

      It was invented by G.M. Adelson-Velsky and
      E.M. Landis in the early 1960s.

      Its balance condition ensures that the height
      of an AVL tree containing n nodes is O(log n),
      regardless of the order in which values are inserted.

      This ensures that common operations have
      O(log n) worst-case running time.
    `,
  },

  {
    id: "bst-search-01",

    question:
      "Explain searching in a Binary Search Tree.",

    relevantDocIds: ["dsa-69"],

    referenceAnswer: `
      Searching in a BST considers four cases.

      If the root is empty, the value is not present.

      If the root's value equals the searched value,
      the value has been found.

      If the searched value is smaller than the root's
      value, inspect the left subtree.

      If the searched value is greater than the root's
      value, inspect the right subtree.

      The search continues recursively until the value
      is found or an empty subtree is reached.
    `,
  },

  {
    id: "tree-traversal-01",

    question: "Explain tree traversal techniques.",

    relevantDocIds: [
      "dsa-80",
      "dsa-83",
      "dsa-84",
      "dsa-85",
    ],

    referenceAnswer: `
      Tree traversal techniques are different methods
      of visiting nodes in a Binary Search Tree.

      Preorder traversal visits the current node first,
      followed by the left subtree and then the right subtree.

      Postorder traversal visits the left subtree,
      followed by the right subtree and then the current node.

      Inorder traversal visits the left subtree,
      then the current node, and finally the right subtree.
      In a BST, inorder traversal yields values in
      comparison order.

      Breadth First traversal visits nodes level by level,
      visiting all nodes at a particular depth before
      moving to deeper levels. It uses a queue.
    `,
  },
];
