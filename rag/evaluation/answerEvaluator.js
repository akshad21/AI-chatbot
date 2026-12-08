
import OpenAI from "openai";
import "dotenv/config";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function evaluateFaithfulness(context, answer) {
  if (!context || !answer) {
    throw new Error("Context and answer are required");
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `
          You are a RAG evaluation judge.

          Evaluate whether the answer is supported by the provided context.

          Break the answer into factual claims.
          For each claim, determine whether it is supported by the context.

          Return JSON in this format:
          {
            "totalClaims": 3,
            "supportedClaims": 2,
            "unsupportedClaims": 1,
            "faithfulnessScore": 0.67,
            "reason": "One claim is not supported by the context."
          }

          faithfulnessScore = supportedClaims / totalClaims.

          If there are no factual claims, return a score of 1.
          Do not use outside knowledge.
        `,
      },
      {
        role: "user",
        content: `
          Context:
          ${context}

          Generated Answer:
          ${answer}
        `,
      },
    ],
  });

  return JSON.parse(response.choices[0].message.content);
}


export async function evaluateAnswerRelevance(question, answer) {
  if (!question || !answer) {
    throw new Error("Question and answer are required");
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `
          You are a RAG answer relevance evaluator.

          Evaluate how well the generated answer addresses
          the user's original question.

          Consider whether the answer directly and sufficiently
          answers what the user asked.

          Return JSON in this format:
          {
            "relevanceScore": 0.9,
            "reason": "The answer directly addresses the question."
          }

          Score must be between 0 and 1.
          1 means completely relevant.
          0 means completely irrelevant.
        `,
      },
      {
        role: "user",
        content: `
          Question: ${question}

          Generated Answer: ${answer}
        `,
      },
    ],
  });

  return JSON.parse(response.choices[0].message.content);
}

