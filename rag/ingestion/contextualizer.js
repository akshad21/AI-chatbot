
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function contextualizeChunk(chunk, pageText) {
  if (!chunk?.text || !pageText) {
    throw new Error("Chunk text and page text are required");
  }

  const prompt = `
You are helping prepare document chunks for a RAG system.

Write a short context description explaining where
the given chunk belongs in the document.

Rules:
1. Identify the topic or subject.
2. Include relevant chapter or section information.
3. Use only information supported by the page.
4. Do not invent information.
5. Keep the context concise (1-3 sentences).
6. Return only the context description.

COMPLETE PAGE TEXT:
${pageText}

CHUNK:
${chunk.text}
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0,
    });

    const context = response.choices[0].message.content?.trim();

    if (!context) {
      throw new Error("OpenAI returned an empty context");
    }

    return {
      ...chunk,
      context,
      contextualizedText: `${context}\n\n${chunk.text}`,
    };

  } catch (error) {
    console.error(
      `Contextualization failed for ${chunk.id}:`,
      error.message
    );

    throw error;
  }
}
