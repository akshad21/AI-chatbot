
import { loadPdf } from "./ingestion/loader.js";

const result = await loadPdf(
  "./dsa.pdf",
  {
    renderPages: [66, 84],
    outputDir: "./rag",
    scale: 2,
  }
);

console.log("\n========== VISUAL LOADER ==========");

console.log("Total pages:", result.pageCount);

console.log("\n========== SELECTED PAGE DATA ==========");

console.log(
  JSON.stringify(
    result.pages.filter(
      (page) => [66, 84].includes(page.pageNumber)
    ),
    null,
    2
  )
);
