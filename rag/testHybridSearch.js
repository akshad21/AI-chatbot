
import "dotenv/config";
import { hybridSearch } from "./retrieval/hybridSearch.js";

async function testHybridSearch() {
  try {
    const question = "Binary Search Tree insertion";

    console.log("Question:", question);
    console.log("\nHybrid Search Results:\n");

    const results = await hybridSearch(question, 5);

    console.log(JSON.stringify(results, null, 2));
  } catch (error) {
    console.error("Hybrid search failed:", error);
  }
}

testHybridSearch();
