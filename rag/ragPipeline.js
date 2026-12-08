
import "dotenv/config";
import OpenAI from "openai";

import { hybridSearch } from "./retrieval/hybridSearch.js";
import { rerankDocuments } from "./retrieval/reranker.js";
import { rewriteQuery } from "./retrieval/queryRewriter.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

console.log("RAG Pipeline initialized");

export async function ragPipeline(question, chatHistory = [], { useQueryRewriting = true } = {}) {
  // Step 1: Validate the question
  if (!question || !question.trim()) {
    throw new Error("Question is required");
  }

  // Step 2: Rewrite the query
const rewrittenQuery = useQueryRewriting
  ? await rewriteQuery(question, chatHistory)
  : question;

console.log("Original Query:", question);
console.log("Query Used for Retrieval:", rewrittenQuery);
console.log("Query Rewriting Enabled:", useQueryRewriting);

  // Step 3: Retrieve candidate documents
  const candidates = await hybridSearch(rewrittenQuery, 10);

  console.log("Retrieved documents:", candidates.length);

  // Step 4: Handle empty results
  if (candidates.length === 0) {
    return {
      answer: "I couldn't find relevant information in the available documents.",
      originalQuery: question,
      rewrittenQuery,
      context: "",
      retrievedDocuments: [],
      rerankedDocuments: [],
      sources: [],
    };
  }

  // Step 5: Rerank the documents
  const rerankedDocuments = await rerankDocuments(
    rewrittenQuery,
    candidates,
    3
  );

  console.log("Reranked documents:", rerankedDocuments.length);

  // Step 6: Construct context
  const context = rerankedDocuments
    .map((doc) => doc.text)
    .join("\n\n");

  // Step 7: Generate the final answer
  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `
          You are a helpful DSA tutor.

          Answer the user's question using only the
          information provided in the context.

          If the context does not contain enough information,
          clearly say that you don't have enough information.

          Do not make up facts.
        `,
      },
      {
        role: "user",
        content: `
          Question: ${question}

          Context:
          ${context}
        `,
      },
    ],
  });

  // Step 8: Extract the answer
  const answer = response.choices[0].message.content;

  // Step 9: Return answer and evaluation data
  return {
    answer,
    originalQuery: question,
    rewrittenQuery,
    context,
    retrievedDocuments: candidates,
    rerankedDocuments,
    sources: rerankedDocuments.map((doc) => ({
      id: doc.id,
      pageNumber: doc.pageNumber,
      relevanceScore: doc.relevanceScore,
    })),
  };
}
