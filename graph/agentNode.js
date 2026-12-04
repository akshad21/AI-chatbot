import { GoogleGenAI } from "@google/genai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function agentNode(state) {
  console.log("\n========== AGENT NODE ==========");

  const isFirstIteration = state.messages.length === 0;

  const messages = isFirstIteration
    ? [
        {
          role: "user",
          parts: [{ text: state.userMessage }],
        },
      ]
    : state.messages;

  const iteration = state.iteration + 1;

  console.log("Agent iteration:", iteration);

  console.log(
    "Current step:",
    state.currentStep
  );

  console.log(
    "Current plan:",
    JSON.stringify(state.plan, null, 2)
  );

  console.log(
    "Previous tool results:",
    JSON.stringify(state.toolResults, null, 2)
  );


  const currentPlanStep =state.currentStep < state.plan.length ? state.plan[state.currentStep] : null;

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
  console.log("✅ All plan steps completed.");
  console.log("Generating final answer...");
}


const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: messages,

  config: {
    systemInstruction: `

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

3. Focus on the current plan step when that step is dependent on previous results.

4. Use previous tool results when a later step depends on them.

5. Do not repeat a step that has already been successfully completed.

6. If there are remaining plan steps, perform the required tool call(s).

7. If multiple remaining plan steps are independent of each other, request all required tools in the same response.

8. Independent steps are steps where the execution of one tool does not require the result of another tool.

9. If a later step depends on the result of an earlier step, execute those steps sequentially.

10. When multiple independent tools are required, do not stop after requesting only the first tool. Request all independent tools together.

11. If currentStep is equal to or greater than the number of plan steps, all planned work is complete.

12. When all planned work is complete, DO NOT call another tool.

13. Instead, provide the final answer to the user using the tool results.

14. Include all relevant results from the completed steps.

15. Do not invent any information.

16. If a previous reflection says the task is incomplete, use the missingSteps information to determine what needs to be done.

17. Do not ignore the reflection result.

18. If additional work is required based on the reflection, perform the necessary tool call(s).

19. When deciding which tools to call, consider all remaining plan steps and their dependencies.

20. Only request multiple tools together when they are independent and can be executed without the result of another tool.

    `,

    tools: [{ functionDeclarations: toolDefinitions }],
  },
});

  console.log(
    "Gemini response:",
    JSON.stringify(response, null, 2)
  );

  const candidate = response.candidates?.[0];

  const parts = candidate?.content?.parts || [];

    const functionCallParts = parts.filter(
    (part) => part.functionCall
    );

    if (functionCallParts.length === 0) {
    return {
        messages: [
        ...(isFirstIteration
            ? [
                {
                role: "user",
                parts: [{ text: state.userMessage }],
                },
            ]
            : []),
        {
            role: "model",
            parts,
        },
        ],
        iteration,
        finalAnswer: response.text,
        nextAction: "end",
    };
    }

    const functionCalls = functionCallParts.map(
    (part) => part.functionCall
    );

    console.log(
    "Agent requested tool calls:",
    JSON.stringify(functionCalls, null, 2)
    );


const newToolCalls = functionCalls.map((functionCall) => ({
  name: functionCall.name,
  args: functionCall.args || {},
}));

return {
  messages: [
    ...(isFirstIteration
      ? [
          {
            role: "user",
            parts: [{ text: state.userMessage }],
          },
        ]
      : []),

    {
      role: "model",
      parts,
    },
  ],

  toolCalls: newToolCalls,

  pendingToolCalls: newToolCalls,

  iteration,

  nextAction: "tool",
};
}