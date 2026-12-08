
import OpenAI from "openai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function agentNode(state) {
  console.log("\n========== AGENT NODE ==========");

  const isFirstIteration = state.messages.length === 0;

  const messages = isFirstIteration
    ? [
        {
          role: "user",
          content: state.userMessage,
        },
      ]
    : state.messages;

  const iteration = state.iteration + 1;

  console.log("Agent iteration:", iteration);
  console.log("Current step:", state.currentStep);

  console.log(
    "Current plan:",
    JSON.stringify(state.plan, null, 2)
  );

  console.log(
    "Previous tool results:",
    JSON.stringify(state.toolResults, null, 2)
  );

  const currentPlanStep =
    state.currentStep < state.plan.length
      ? state.plan[state.currentStep]
      : null;

  console.log(
    "Current plan step:",
    JSON.stringify(currentPlanStep, null, 2)
  );

  const remainingPlanSteps = state.plan.slice(state.currentStep);

  console.log(
    "Remaining plan steps:",
    JSON.stringify(remainingPlanSteps, null, 2)
  );

  if (state.currentStep >= state.plan.length) {
    console.log("All plan steps completed.");
    console.log("Generating final answer...");
  }

  // Convert existing tool definitions into OpenAI format
  const openAITools = toolDefinitions.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));

  const response = await ai.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",
        content: `
You are an intelligent task-solving agent.

Your job is to fully complete the user's request.

The planner created the following execution plan:

${JSON.stringify(state.plan, null, 2)}

Current step index:

${state.currentStep}

Current plan step:

${JSON.stringify(currentPlanStep, null, 2)}

Remaining plan steps:

${JSON.stringify(remainingPlanSteps, null, 2)}

Previous tool results:

${JSON.stringify(state.toolResults, null, 2)}

Previous reflection:

${JSON.stringify(state.reflection, null, 2)}

Available tools:

${JSON.stringify(toolDefinitions, null, 2)}

Rules:

1. Follow the execution plan.

2. Examine all remaining plan steps, not only the current plan step.

3. Focus on the current plan step when that step depends on previous results.

4. Use previous tool results when a later step depends on them.

5. Do not repeat a step that has already been successfully completed.

6. If remaining plan steps exist, perform the required tool calls.

7. If multiple remaining steps are independent, request all required tools in the same response.

8. If a later step depends on an earlier result, execute sequentially.

9. Do not stop after requesting only the first tool when multiple independent tools are required.

10. When currentStep is equal to or greater than the number of plan steps, all planned work is complete.

11. When all planned work is complete, DO NOT call another tool.

12. Instead, provide the final answer using the available tool results.

13. Include all relevant results from completed steps.

14. Never invent information.

15. If previous reflection says the task is incomplete, use missingSteps to determine what remains.

16. Do not ignore reflection results.

17. Perform any additional work required by reflection.

18. Consider all remaining plan steps and their dependencies when deciding which tools to call.

19. Only request multiple tools together when they are independent.

20. If all planned work is complete, return a clear final response.
        `,
      },

      ...messages,
    ],

    tools: openAITools,

    // Allow multiple independent tool calls
    tool_choice: "auto",

    parallel_tool_calls: true,

    temperature: 0.2,
  });

  console.log(
    "OpenAI response:",
    JSON.stringify(response, null, 2)
  );

  const assistantMessage = response.choices[0].message;

  const functionCalls = assistantMessage.tool_calls || [];

  // No tool calls: return final response
  if (functionCalls.length === 0) {
    return {
      messages: [
        ...messages,
        assistantMessage,
      ],

      iteration,

      finalAnswer: assistantMessage.content || "",

      nextAction: "end",
    };
  }

  console.log(
    "Agent requested tool calls:",
    JSON.stringify(functionCalls, null, 2)
  );

  // Extract tool calls
  const newToolCalls = functionCalls.map((toolCall) => ({
    id: toolCall.id,
    name: toolCall.function.name,
    args: JSON.parse(toolCall.function.arguments || "{}"),
  }));

  return {
    messages: [
      ...messages,
      assistantMessage,
    ],

    toolCalls: newToolCalls,

    pendingToolCalls: newToolCalls,

    iteration,

    nextAction: "tool",
  };
}
