
import "dotenv/config";
import { vectorSearch } from "./retrieval/vectorSearch.js";

async function testVectorSearch() {
  try {
    const question =
      "What is a binary search tree?";

    console.log("Question:", question);

    // Test 1: Without metadata filtering
    const normalResults = await vectorSearch(
      question,
      5,
      0
    );

    console.log("\n--- WITHOUT METADATA FILTER ---");
    console.log(JSON.stringify(normalResults, null, 2));

    // Test 2: With metadata filtering
const filteredResults = await vectorSearch(
  question,
  5,
  0,
  {
    $and: [
      { topic: { $eq: "DSA" } },
      { source: { $eq: "dsa.pdf" } }
    ]
  }
);

    console.log("\n--- WITH DSA METADATA FILTER ---");
    console.log(JSON.stringify(filteredResults, null, 2));

  } catch (error) {
    console.error("Vector search failed:", error);
  }
}

testVectorSearch();
