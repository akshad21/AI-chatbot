
import { evaluateFaithfulness } from "./answerEvaluator.js";

const context = `
An AVL tree is a self-balancing Binary Search Tree.
It maintains balance using rotations after insertion and deletion.
`;

const testCases = [
  {
    name: "Fully supported answer",
    answer:
      "An AVL tree is a self-balancing BST that uses rotations to maintain balance.",
  },
  {
    name: "Partially supported answer",
    answer:
      "An AVL tree is a self-balancing BST that uses rotations and was invented in 1962.",
  },
  {
    name: "Unsupported answer",
    answer:
      "An AVL tree is a database that stores images and videos.",
  },
];

async function runTests() {
  for (const testCase of testCases) {
    console.log("\nTest:", testCase.name);

    const result = await evaluateFaithfulness(
      context,
      testCase.answer
    );

    console.log(result);
  }
}

runTests().catch(console.error);
