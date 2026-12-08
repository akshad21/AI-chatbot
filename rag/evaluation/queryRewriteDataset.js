
export const queryRewriteDataset = [
  {
    id: "avl-rotation-01",

    chatHistory: [
      {
        role: "user",
        content: "Explain AVL trees.",
      },
      {
        role: "assistant",
        content:
          "An AVL tree is a self-balancing binary search tree that maintains a height difference of at most one between its left and right subtrees.",
      },
    ],

    question: "How do rotations work in it?",

    expectedQuery:
      "Explain how rotations maintain balance in an AVL tree.",

    relevantDocIds: ["dsa-138", "dsa-139", "dsa-141"],
  },

  {
    id: "avl-balance-01",

    chatHistory: [
      {
        role: "user",
        content: "What is an AVL tree?",
      },
      {
        role: "assistant",
        content:
          "An AVL tree is a self-balancing binary search tree.",
      },
    ],

    question: "How is its balance maintained?",

    expectedQuery:
      "Explain how balance is maintained in an AVL tree.",

    relevantDocIds: ["dsa-135", "dsa-136", "dsa-138"],
  },

  {
    id: "bst-insertion-01",

    chatHistory: [
      {
        role: "user",
        content: "Explain Binary Search Trees.",
      },
      {
        role: "assistant",
        content:
          "A Binary Search Tree stores smaller values in the left subtree and greater than or equal values in the right subtree.",
      },
    ],

    question: "How do I insert a new value into it?",

    expectedQuery:
      "Explain the insertion algorithm in a Binary Search Tree.",

    relevantDocIds: ["dsa-67", "dsa-68"],
  },

  {
    id: "bst-search-01",

    chatHistory: [
      {
        role: "user",
        content: "Explain Binary Search Trees.",
      },
      {
        role: "assistant",
        content:
          "A Binary Search Tree is a tree structure that organizes values using left and right subtrees.",
      },
    ],

    question: "How can I find a particular value in it?",

    expectedQuery:
      "Explain how to search for a value in a Binary Search Tree.",

    relevantDocIds: ["dsa-69"],
  },

  {
    id: "tree-traversal-01",

    chatHistory: [
      {
        role: "user",
        content: "Explain tree data structures.",
      },
      {
        role: "assistant",
        content:
          "A tree is a hierarchical data structure consisting of nodes connected through edges.",
      },
    ],

    question: "What are the different ways to visit its nodes?",

    expectedQuery:
      "Explain the different tree traversal techniques.",

    relevantDocIds: ["dsa-80", "dsa-83", "dsa-84", "dsa-85"],
  },
];
