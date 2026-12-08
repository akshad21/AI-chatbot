
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

async function inspectChunks() {
  const pdfLoader = new PDFLoader("./dsa.pdf");
  const rawDocs = await pdfLoader.load();

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const chunks = await splitter.splitDocuments(rawDocs);

  const keywords = [
    "search",
    "traversal",
    "AVL tree",
  ];

  for (const keyword of keywords) {
    console.log(`\n========== ${keyword} ==========`);

    chunks.forEach((doc, index) => {
      if (
        doc.pageContent.toLowerCase().includes(
          keyword.toLowerCase()
        )
      ) {
        const pageNumber =
          doc.metadata?.loc?.pageNumber ??
          doc.metadata?.pageNumber;

        console.log({
          id: `dsa-${index}`,
          pageNumber,
          text: doc.pageContent.slice(0, 250),
        });
      }
    });
  }
}

inspectChunks().catch(console.error);
