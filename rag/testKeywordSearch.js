
import "dotenv/config";
import { keywordSearch } from "./retrieval/keywordSearch.js";

async function testKeywordSearch() {
  try {
    const question = "Binary Search Tree insertion";

    console.log("Question:", question);
    console.log("\nKeyword Search Results:\n");

    const results = await keywordSearch(question, 5);

    console.log(JSON.stringify(results, null, 2));

  } catch (error) {
    console.error("Keyword search failed:", error);
  }
}

testKeywordSearch();
