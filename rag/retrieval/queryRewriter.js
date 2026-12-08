
import "dotenv/config";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function rewriteQuery(question, chatHistory = []) {
  if (!question || !question.trim()) {
    throw new Error("User question is required");
  }

  const recentHistory = chatHistory
    .filter(
      (message) =>
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
    )
    .slice(-6);

  const historyText = recentHistory
    .map(
      (message) =>
        `${message.role}: ${message.content}`
    )
    .join("\n");

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",
        content: `
You are a query rewriting assistant for a RAG application.

Your task is to convert the user's latest question into a
clear, standalone search query.

Instructions:
1. Use conversation history to understand references such as
   "it", "they", "this", and "that".
2. Preserve the original meaning and intent.
3. Include relevant context from previous messages.
4. Do not answer the question.
5. Do not add unrelated information.
6. If the question is already clear and standalone, return it unchanged.
7. Return only the rewritten query. No explanations or quotation marks.
        `,
      },
      {
        role: "user",
        content: `
Conversation History:
${historyText || "No previous conversation."}

Latest Question:
${question}
        `,
      },
    ],
    temperature: 0,
  });

  const rewrittenQuery =
    response.choices[0].message.content?.trim();

  if (!rewrittenQuery) {
    throw new Error("Query rewriting returned an empty result");
  }

  return rewrittenQuery;
}
