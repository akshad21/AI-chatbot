import "dotenv/config";
import { index } from "./ingestion/indexer.js";

const stats = await index.describeIndexStats();

console.log("Pinecone connection successful!");
console.log("Index statistics:");
console.log(stats);