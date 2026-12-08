
import { OpenAIEmbeddings } from "@langchain/openai";
import OpenAI from "openai";
import { Pinecone } from "@pinecone-database/pinecone";

import { getCache, setCache } from "@/utils/cache";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function dsaRagTool({ question }) {
  if (!question) {
    throw new Error("DSA question is required");
  }

  console.log("\n========== DSA RAG TOOL ==========");

  console.log("User question:", question);

  // -----------------------------------------
  // 1. Generate cache key
  // -----------------------------------------

  const cacheKey = `openai-v1:${question
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")}`;

  // -----------------------------------------
  // 2. Check cache
  // -----------------------------------------

  const cachedAnswer = getCache(cacheKey);

  if (cachedAnswer) {
    console.log("Returning cached DSA answer.");

    return {
      source: "cache",
      answer: cachedAnswer,
    };
  }

  // -----------------------------------------
  // 3. Generate OpenAI embedding
  // -----------------------------------------

  const embeddings = new OpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY,
    model: "text-embedding-3-small",
  });

  const queryVector = await embeddings.embedQuery(question);

  console.log(
    "OpenAI embedding generated. Dimensions:",
    queryVector.length
  );

  // -----------------------------------------
  // 4. Connect to Pinecone
  // -----------------------------------------

  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const pineconeIndex = pinecone.Index(
    process.env.PINECONE_INDEX_NAME
  );

  // -----------------------------------------
  // 5. Search relevant documents
  // -----------------------------------------

  const searchResults = await pineconeIndex.query({
    topK: 4,
    vector: queryVector,
    includeMetadata: true,
  });

  console.log(
    "Pinecone matches:",
    searchResults.matches?.length || 0
  );

  // -----------------------------------------
  // 6. Build context
  // -----------------------------------------

  const context = searchResults.matches
    ?.map((match) => match?.metadata?.text || "")
    .filter(Boolean)
    .join("\n\n---\n\n");

  // -----------------------------------------
  // 7. Generate answer using OpenAI
  // -----------------------------------------

  const response = await ai.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",

        content: `
You are a Data Structures and Algorithms Expert.

You will be given:

1. A user question.
2. Relevant information retrieved from a Pinecone knowledge base.

Your responsibilities:

- Answer using ONLY the provided context.
- Do not invent information.
- Explain concepts clearly and educationally.
- Use examples when the context supports them.
- Keep answers structured and easy to understand.
- If the answer is unavailable in the context, respond exactly:

"I could not find the answer in the provided document."

Retrieved Context:

${context || "No relevant context found."}
        `,
      },

      {
        role: "user",
        content: question,
      },
    ],

    temperature: 0.2,
  });

  const answer =
    response.choices[0]?.message?.content || "";

  if (!answer) {
    throw new Error(
      "OpenAI failed to generate a DSA answer."
    );
  }

  console.log("DSA answer generated successfully.");

  // -----------------------------------------
  // 8. Save answer to cache
  // -----------------------------------------

  setCache(cacheKey, answer);

  // -----------------------------------------
  // 9. Return result
  // -----------------------------------------

  return {
    source: "pinecone",
    answer,
    documentsFound: searchResults.matches?.length || 0,
  };
}
