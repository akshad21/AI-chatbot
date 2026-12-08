
import "dotenv/config";
import OpenAI from "openai";
import { index } from "../ingestion/indexer.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function vectorSearch(
  question,
  topK = 3,
  threshold = 0,
  metadataFilter = null
) {
  if (!question || !question.trim()) {
    throw new Error("Search question is required");
  }

  // 1. Generate query embedding
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: question,
    dimensions: 1536,
  });

  const queryVector = embeddingResponse.data[0].embedding;

  // 2. Prepare Pinecone search request
  const searchOptions = {
    scoreBy: [
      {
        type: "dense_vector",
        field: "rag-pipleline-implementation",
        values: queryVector,
      },
    ],
    topK,
    includeFields: [
      "text",
      "source",
      "pageNumber",
      "topic",
    ],
  };

  // 3. Apply metadata filter if provided
  if (metadataFilter) {
    searchOptions.filter = metadataFilter;
  }

  // 4. Search Pinecone
  const searchResponse = await index
    .namespace("dsa-learning")
    .documents.search(searchOptions);

  // 5. Apply similarity threshold and return results
  return (searchResponse.matches ?? [])
    .filter((match) => match._score >= threshold)
    .map((match) => ({
      id: match._id,
      score: match._score,
      text: match.text,
      source: match.source,
      pageNumber: match.pageNumber,
      topic: match.topic,
    }));
}
