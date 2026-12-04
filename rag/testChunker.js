import { loadPdf } from "./ingestion/loader.js";

import {
  chunkPages,
} from "./ingestion/chunker.js";

const document = await loadPdf("./dsa.pdf");

console.log("========== DOCUMENT LOADED ==========");

console.log("Total pages:", document.pageCount);

const chunks = chunkPages(
  document.pages,
  1000,
  100
);

console.log("\n========== CHUNKING COMPLETE ==========");

console.log("Total chunks:", chunks.length);

console.log("\n========== FIRST 3 CHUNKS ==========");

console.log(
  JSON.stringify(
    chunks.slice(0, 3),
    null,
    2
  )
);

console.log("\n========== CHUNK SIZE ANALYSIS ==========");

const chunkSizes = chunks.map(
  (chunk) => chunk.text.length
);

console.log(
  "Smallest chunk:",
  Math.min(...chunkSizes)
);

console.log(
  "Largest chunk:",
  Math.max(...chunkSizes)
);

console.log(
  "Average chunk size:",
  Math.round(
    chunkSizes.reduce((sum, size) => sum + size, 0) /
    chunkSizes.length
  )
);

console.log(
  "Unique pages:",
  new Set(chunks.map(
    (chunk) => chunk.metadata.pageNumber
  )).size
);

console.log("\n========== CHUNKS WITH MULTIPLE PARTS ==========");

console.log(
  JSON.stringify(
    chunks.filter(
      (chunk) => chunk.metadata.totalChunksOnPage > 1
    ).slice(0, 5),
    null,
    2
  )
);