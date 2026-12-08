
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function createHybridIndex() {
  try {
    const indexName = "rag-hybrid";

    console.log(`Creating index: ${indexName}`);

    await pinecone.indexes.create({
      name: indexName,
      schema: {
        fields: {
          "rag-pipleline-implementation": {
            type: "dense_vector",
            dimension: 1536,
            metric: "cosine",
          },
          text: {
            type: "string",
            fullTextSearch: {
              language: "en",
            },
          },
        },
      },
      waitUntilReady: true,
    });

    console.log("Hybrid index created successfully!");
    console.log("Index name:", indexName);
  } catch (error) {
    console.error("Index creation failed:", error.message);
  }
}

createHybridIndex();
