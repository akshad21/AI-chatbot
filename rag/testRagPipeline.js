
import { ragPipeline } from "./ragPipeline.js";

const question = "Explain the insertion algorithm in a Binary Search Tree";

try {
  const result = await ragPipeline(question);

  console.log("\nFinal Answer:\n");
  console.log(result.answer);

  console.log("\nSources:\n");
  console.log(result.sources);

} catch (error) {
  console.error("RAG Pipeline Error:", error);
}
