
import "dotenv/config";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const response = await openai.embeddings.create({
  model: "text-embedding-3-small",
  input: "An AVL tree is a self-balancing binary search tree.",
  dimensions: 1536,
});

const embedding = response.data[0].embedding;

console.log("Embedding generated successfully!");
console.log("Vector dimensions:", embedding.length);
console.log("First 10 values:", embedding.slice(0, 10));
