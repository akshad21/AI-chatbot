import { ragPipeline } from "./ragPipeline.js";

const chatHistory = [
  {
    role: "user",
    content: "Explain AVL trees.",
  },
  {
    role: "assistant",
    content: "An AVL tree is a self-balancing binary search tree.",
  },
];

async function test() {
  const result = await ragPipeline(
    "How do rotations work in it?",
    chatHistory
  );

  console.log("\nFinal Answer:");
  console.log(result.answer);

  console.log("\nRewritten Query:");
  console.log(result.rewrittenQuery);

  console.log("\nSources:");
  console.log(result.sources);
}

test().catch(console.error);