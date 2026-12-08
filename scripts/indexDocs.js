
import "dotenv/config";
import OpenAI from "openai";
import { index } from "../rag/ingestion/indexer.js";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const NAMESPACE = "dsa-learning";
const BATCH_SIZE = 50;

// Keep true until the first document is successfully verified.
const TEST_MODE = false;

console.log("Indexing script started");

async function indexDocument() {
  try {
    // 1. Load PDF
    const pdfLoader = new PDFLoader("./dsa.pdf");
    const rawDocs = await pdfLoader.load();

    // 2. Split PDF into chunks
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const chunkedDocs = await textSplitter.splitDocuments(rawDocs);

    console.log("Raw Docs:", rawDocs.length);
    console.log("Chunks:", chunkedDocs.length);

    if (chunkedDocs.length === 0) {
      throw new Error("No chunks generated from PDF");
    }

    // 3. Select documents for indexing
    const docsToIndex = TEST_MODE
      ? chunkedDocs.slice(0, 1)
      : chunkedDocs;

    console.log(
      TEST_MODE
        ? "TEST MODE: Indexing only the first chunk"
        : "FULL MODE: Indexing all chunks"
    );

    // 4. Process chunks in batches
    for (let i = 0; i < docsToIndex.length; i += BATCH_SIZE) {
      const batch = docsToIndex.slice(i, i + BATCH_SIZE);

      // 5. Generate embeddings
      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: batch.map((doc) => doc.pageContent),
        dimensions: 1536,
      });

      // 6. Validate embeddings
      if (
        embeddingResponse.data.length !== batch.length ||
        embeddingResponse.data.some(
          (item) => item.embedding.length !== 1536
        )
      ) {
        throw new Error("Embedding count or dimension mismatch");
      }

      // 7. Prepare Pinecone documents
      const documents = batch.map((doc, batchIndex) => {
        const globalIndex = i + batchIndex;

        const pageNumber =
          doc.metadata?.loc?.pageNumber ??
          doc.metadata?.pageNumber;

        return {
          _id: `dsa-${globalIndex}`,

          // Must match the dense_vector field in your Pinecone schema.
          "rag-pipleline-implementation":
            embeddingResponse.data[batchIndex].embedding,

          // Document metadata
          text: doc.pageContent,
          source: "dsa.pdf",

          // Avoid sending null metadata values.
          ...(pageNumber !== undefined && pageNumber !== null
            ? { pageNumber }
            : {}),

          topic: doc.metadata?.topic ?? "DSA",
          chunkIndex: globalIndex,
        };
      });

      // 8. Store documents using Pinecone Documents API
      const upsertResponse = await index
        .namespace(NAMESPACE)
        .documents.upsert({
          documents,
        });

      console.log(
        `Indexed ${Math.min(
          i + batch.length,
          docsToIndex.length
        )} / ${docsToIndex.length} chunks`
      );

      console.log("Pinecone upsert response:", upsertResponse);
    }

    console.log("Indexing complete!");
  } catch (error) {
    console.error("Indexing failed:", error);
    process.exitCode = 1;
  }
}

indexDocument();
