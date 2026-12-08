
import "dotenv/config";
import OpenAI from "openai";
import { index } from "./ingestion/indexer.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 1. Generate embedding
const response = await openai.embeddings.create({
  model: "text-embedding-3-small",
  input: "An AVL tree is a self-balancing binary search tree.",
  dimensions: 1536,
});

const embedding = response.data[0].embedding;


// 3. Store record in Pinecone
await index.namespace("dsa-learning").documents.upsert({
  documents: [
    {
      _id: "avl-tree-001",
      embedding: embedding,
      text: "An AVL tree is a self-balancing binary search tree.",
      source: "dsa.pdf",
      pageNumber: 66,
      topic: "AVL Tree",
    },
  ],
});

console.log("Vector successfully stored in Pinecone!");
