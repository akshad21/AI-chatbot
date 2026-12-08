
import { evaluateAnswerRelevance } from "./answerEvaluator.js";

const question = "Explain the insertion algorithm in a Binary Search Tree.";

const testCases = [
  {
    name: "Relevant answer",
    answer:
      "Start at the root. Compare the new value with the current node. Move left if it is smaller, right if it is larger, and insert it at the first empty position.",
  },
  {
    name: "Partially relevant answer",
    answer:
      "A Binary Search Tree stores smaller values on the left and larger values on the right.",
  },
  {
    name: "Irrelevant answer",
    answer:
      "An AVL tree uses rotations to maintain balance after insertion and deletion.",
  },
];

async function runTests() {
  for (const testCase of testCases) {
    console.log("\nTest:", testCase.name);

    const result = await evaluateAnswerRelevance(
      question,
      testCase.answer
    );

    console.log(result);
  }
}

runTests().catch(console.error);
