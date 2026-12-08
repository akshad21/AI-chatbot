
import "dotenv/config";
import { index } from "../ingestion/indexer.js";

export async function keywordSearch(question, topK = 3) {
  if (!question || !question.trim()) {
    throw new Error("Search question is required");
  }

  const searchResponse = await index
    .namespace("dsa-learning")
    .documents.search({
      scoreBy: [
        {
          type: "text",
          field: "text",
          query: question,
        },
      ],
      topK,
      includeFields: [
        "text",
        "source",
        "pageNumber",
        "topic",
      ],
    });

  return (searchResponse.matches ?? []).map((match) => ({
    id: match._id,
    score: match._score,
    text: match.text,
    source: match.source,
    pageNumber: match.pageNumber,
    topic: match.topic,
  }));
}
