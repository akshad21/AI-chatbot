
import OpenAI from "openai";
import "dotenv/config";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function evaluateContextRecall(
  question,
  referenceAnswer,
  retrievedContext
) {
  if (!question || !referenceAnswer || !retrievedContext) {
    throw new Error(
      "Question, reference answer and retrieved context are required"
    );
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",

    response_format: {
      type: "json_object",
    },

    messages: [
      {
        role: "system",
        content: `
You are a RAG evaluation expert.

Your task is to evaluate Context Recall.

Instructions:
1. Identify the important factual claims in the reference answer.
2. Check whether each claim is supported by the retrieved context.
3. Count supported and unsupported claims.
4. Calculate Context Recall.

Formula:
Context Recall = Supported Claims / Total Claims

Return only valid JSON with this structure:

{
  "totalClaims": 0,
  "supportedClaims": 0,
  "unsupportedClaims": 0,
  "contextRecallScore": 0,
  "reason": ""
}
        `,
      },
      {
        role: "user",
        content: `
Question:
${question}

Reference Answer:
${referenceAnswer}

Retrieved Context:
${retrievedContext}
        `,
      },
    ],
  });

  const result = JSON.parse(
    response.choices[0].message.content
  );

  return result;
}
