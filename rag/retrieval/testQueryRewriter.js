
import { rewriteQuery } from "./queryRewriter.js";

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

async function testQueryRewriter() {
  const question = "How do rotations work in it?";

  const rewrittenQuery = await rewriteQuery(
    question,
    chatHistory
  );

  console.log("Original Query:", question);
  console.log("Rewritten Query:", rewrittenQuery);
}

testQueryRewriter().catch(console.error);
