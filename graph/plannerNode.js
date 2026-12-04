import { GoogleGenAI } from "@google/genai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function plannerNode(state) {
  console.log("\n========== PLANNER NODE ==========");

const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",

  contents: [
    {
      role: "user",
      parts: [
        {
          text: `
                Create an execution plan to solve the following user request.

                User request:
                ${state.userMessage}

                Available tools:

                ${JSON.stringify(toolDefinitions, null, 2)}

                Create a plan using the available tools when necessary.

                Each step should contain:

                - step
                - task
                - tool

                The "tool" field must contain the name of an available tool.
                If a step does not require a tool, use null.

                Return ONLY valid JSON in this format:

                [
                {
                    "step": 1,
                    "task": "description of the task",
                    "tool": "tool_name"
                }
                ]

                Do not execute any tools.
                Do not provide the final answer.
                Only create the execution plan.
          `,
        },
      ],
    },
  ],
});

  console.log("Planner raw response:", response.text);

  let plan;

  try {
    const cleanedResponse = response.text
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

    plan = JSON.parse(cleanedResponse);
  } catch (error) {
    console.error("Planner JSON parsing failed:", error);

    return {
      errors: [
        {
          node: "planner",
          message: "Planner returned invalid JSON",
        },
      ],
    };
  }

  console.log(
    "Generated plan:",
    JSON.stringify(plan, null, 2)
  );

return {
  plan,
  currentStep: 0,
  replanCount: 0,
};
}