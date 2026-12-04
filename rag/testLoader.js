import { loadPdf } from "./ingestion/loader.js";

const result = await loadPdf("./dsa.pdf");

console.log("========== PDF LOADER ==========");

console.log("Page count:", result.pageCount);

console.log("\n========== FIRST 3 PAGES ==========\n");

console.log(
  JSON.stringify(
    result.pages.slice(0, 3),
    null,
    2
  )
);


console.log("\n========== PAGE CONTENT ANALYSIS ==========");

for (const page of result.pages) {
  console.log(
    `Page ${page.pageNumber}: ${page.text.length} characters`
  );
}


console.log("\n========== TABLE PAGE EXTRACTION ==========");

const page = result.pages.find(
  (item) => item.pageNumber === 84
);

console.log(
  JSON.stringify(page?.text, null, 2)
);

