// tools/emailTool.js

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function emailTool({ event }) {
  if (!event) {
    throw new Error("Event is required");
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",

    contents: [
      {
        role: "user",
        parts: [
          {
            text: `
Generate a professional HTML marketing email.

Event:
${event}

Requirements:

- Attractive modern design
- Mobile responsive
- Hero banner section
- CTA button
- Professional marketing copy
- Company Name: Futurism Technologies
- Different design every time
- Return ONLY HTML
`,
          },
        ],
      },
    ],
  });

  return {
    event,
    html: response.text,
  };
}