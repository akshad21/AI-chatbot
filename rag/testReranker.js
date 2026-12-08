
// rag/testReranker.js

import { hybridSearch } from "./retrieval/hybridSearch.js";
import { rerankDocuments } from "./retrieval/reranker.js";

const question = "Explain the insertion algorithm in a Binary Search Tree";

try {
  // Step 1: Retrieve 10 candidate documents
  const candidates = await hybridSearch(question, 10);

  console.log("\nHybrid Search Results:");
  console.log("Total candidates:", candidates.length);

  // Step 2: Rerank candidates and select top 3
  const rerankedResults = await rerankDocuments(
    question,
    candidates,
    3
  );

  // Step 3: Display final results
  console.log("\nReranked Results:");

  rerankedResults.forEach((doc, index) => {
    console.log(`\nRank: ${index + 1}`);
    console.log("ID:", doc.id);
    console.log("Relevance Score:", doc.relevanceScore);
    console.log("Reason:", doc.relevanceReason);
    console.log("Page:", doc.pageNumber);
    console.log("Text:", doc.text);
  });

} catch (error) {
  console.error("Reranking failed:", error.message);
}
