
import OpenAI from "openai";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function emailTool({ event }) {
  if (!event) {
    throw new Error("Event is required");
  }

  console.log("\n========== EMAIL GENERATION TOOL ==========");

  console.log("Generating email for:", event);

  const response = await ai.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",
        content: `
You are a professional email marketing designer and HTML developer.

Your task is to generate attractive, professional HTML marketing emails.

Requirements:

1. Create a unique and visually appealing design.
2. Use mobile-responsive layouts.
3. Include an attractive hero banner section.
4. Include a prominent CTA button.
5. Write engaging professional marketing copy.
6. Company Name: Futurism Technologies.
7. Use modern typography and attractive colors.
8. Use email-client-friendly HTML.
9. Prefer table-based layouts and inline CSS for compatibility.
10. Include appropriate spacing, sections and visual hierarchy.
11. Make the design relevant to the given event.
12. Avoid JavaScript.
13. Do not use external CSS files.
14. Do not include markdown code fences.
15. Return ONLY valid HTML.

Generate a complete HTML document with:
- HTML structure
- Head section
- Responsive meta viewport
- Inline styles
- Email body
- Hero section
- Marketing content
- CTA button
- Footer with company branding
        `,
      },

      {
        role: "user",
        content: `
Generate a professional HTML marketing email.

Event:
${event}

Create a unique design suitable for this occasion.
        `,
      },
    ],

    temperature: 0.8,
  });

  const generatedHTML =
    response.choices[0]?.message?.content;

  if (!generatedHTML) {
    throw new Error(
      "OpenAI failed to generate the marketing email."
    );
  }

  console.log("Email generated successfully.");

  return {
    event,
    html: generatedHTML.trim(),
  };
}
