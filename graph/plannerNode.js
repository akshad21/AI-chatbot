
import OpenAI from "openai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function plannerNode(state) {
  console.log("\n========== PLANNER NODE ==========");

  const response = await ai.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",
        content: `
You are an intelligent planning agent.

Your job is to create an execution plan to solve the user's request.

Available tools:

${JSON.stringify(toolDefinitions, null, 2)}

Instructions:

1. Break the user's request into logical execution steps.

2. Use available tools whenever external actions or information retrieval are required.

3. Each step must contain:
   - step
   - task
   - tool

4. The "tool" field must contain the exact name of an available tool.

5. If a step does not require a tool, use null.

6. Arrange steps in the correct execution order.

7. Identify dependencies between steps.

8. Independent steps should be planned separately so they can potentially execute in parallel.

9. Do not create unnecessary steps.

10. Do not execute any tools.

11. Do not provide the final answer.

12. Return ONLY valid JSON.

Expected format:

[
  {
    "step": 1,
    "task": "Description of the task",
    "tool": "tool_name"
  },
  {
    "step": 2,
    "task": "Description of the task",
    "tool": null
  }
]
        `,
      },

      {
        role: "user",
        content: state.userMessage,
      },
    ],

    response_format: {
      type: "json_object",
    },

    temperature: 0.2,
  });

  const rawResponse = response.choices[0].message.content;

  console.log("Planner raw response:", rawResponse);

  let plan;

  try {
    const parsedResponse = JSON.parse(rawResponse);

    // Support both direct array and object-wrapped array
    plan = Array.isArray(parsedResponse)
      ? parsedResponse
      : parsedResponse.plan;

    if (!Array.isArray(plan)) {
      throw new Error("Planner response does not contain a valid plan array");
    }

    // Validate generated plan
    plan.forEach((item, index) => {
      if (
        typeof item.step !== "number" ||
        typeof item.task !== "string" ||
        !(
          item.tool === null ||
          toolDefinitions.some((tool) => tool.name === item.tool)
        )
      ) {
        throw new Error(`Invalid plan step at index ${index}`);
      }
    });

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
