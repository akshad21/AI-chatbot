
import "dotenv/config";

import { loadPdf } from "./ingestion/loader.js";
import { chunkPages } from "./ingestion/chunker.js";
import { contextualizeChunk } from "./ingestion/contextualizer.js";

// 1. Load PDF
const pdf = await loadPdf("./dsa.pdf");

console.log("PDF pages:", pdf.pageCount);

// 2. Select a page for testing
const selectedPages = pdf.pages.filter(
  (page) => page.pageNumber === 84
);

// 3. Generate chunks
const chunks = chunkPages(selectedPages);

console.log("Generated chunks:", chunks.length);

// 4. Contextualize selected chunks
const chunksToTest = chunks.slice(0, 3);

for (const chunk of chunksToTest) {
  const originalPage = selectedPages.find(
    (page) =>
      page.pageNumber === chunk.metadata.pageNumber
  );

  const result = await contextualizeChunk(
    chunk,
    originalPage.text
  );

  // 5. Display results
  console.log("\n========== CHUNK ID ==========");
  console.log(result.id);

  console.log("\n========== ORIGINAL CHUNK ==========");
  console.log(result.text);

  console.log("\n========== GENERATED CONTEXT ==========");
  console.log(result.context);

  console.log("\n========== CONTEXTUALIZED TEXT ==========");
  console.log(result.contextualizedText);

  console.log("\n========== METADATA ==========");
  console.log(result.metadata);
}
