// tools/dsaRagTool.js

import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenAI } from "@google/genai";

import { getCache, setCache } from "@/utils/cache";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function dsaRagTool({ question }) {
  if (!question) {
    throw new Error("DSA question is required");
  }

  // -----------------------------------------
  // 1. Generate cache key
  // -----------------------------------------

  const cacheKey = question
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  // -----------------------------------------
  // 2. Check cache
  // -----------------------------------------

  const cachedAnswer = getCache(cacheKey);

  if (cachedAnswer) {
    return {
      source: "cache",
      answer: cachedAnswer,
    };
  }

  // -----------------------------------------
  // 3. Generate embedding
  // -----------------------------------------

  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-embedding-001",
  });

  const queryVector = await embeddings.embedQuery(question);

  // -----------------------------------------
  // 4. Pinecone
  // -----------------------------------------

  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const pineconeIndex = pinecone.Index(
    process.env.PINECONE_INDEX_NAME
  );

  const searchResults = await pineconeIndex.query({
    topK: 4,
    vector: queryVector,
    includeMetadata: true,
  });

  // -----------------------------------------
  // 5. Build context
  // -----------------------------------------

  const context = searchResults.matches
    ?.map(
      (match) =>
        match?.metadata?.text || ""
    )
    .filter(Boolean)
    .join("\n\n---\n\n");

  // -----------------------------------------
  // 6. Generate answer
  // -----------------------------------------

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",

    contents: [
      {
        role: "user",
        parts: [
          {
            text: question,
          },
        ],
      },
    ],

    config: {
      systemInstruction: `
You are a Data Structure and Algorithm Expert.

You will be given:

1. A user question
2. Relevant information retrieved from a knowledge base

Answer the question ONLY using the provided context.

If the answer is not available in the context, say:

"I could not find the answer in the provided document."

Keep the answer clear, concise and educational.

Context:

${context || "No relevant context found."}
`,
    },
  });

  const answer = response.text;

  // -----------------------------------------
  // 7. Save to cache
  // -----------------------------------------

  setCache(cacheKey, answer);

  return {
    source: "pinecone",
    answer,
    documentsFound: searchResults.matches?.length || 0,
  };
}