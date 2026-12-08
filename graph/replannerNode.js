
import OpenAI from "openai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MAX_REPLANS = 3;
const MAX_TOOL_RETRIES = 2;

export async function replannerNode(state) {
  console.log("\n========== REPLANNER NODE ==========");

  console.log("Current replan count:", state.replanCount);

  console.log(
    "Current retry counts:",
    JSON.stringify(state.toolRetryCounts, null, 2)
  );

  console.log(
    "Failed tool calls:",
    JSON.stringify(state.failedToolCalls, null, 2)
  );

  console.log(
    "Reflection:",
    JSON.stringify(state.reflection, null, 2)
  );

  // =========================================================
  // 1. CHECK MAX REPLANS
  // =========================================================

  if ((state.replanCount || 0) >= MAX_REPLANS) {
    console.log("Maximum replanning attempts reached.");

    return {
      finalAnswer:
        "I was unable to fully complete the request after multiple attempts.",
      replanAction: "end",
    };
  }

  // =========================================================
  // 2. GET FAILED TOOLS
  // =========================================================

  const failedToolCalls = state.failedToolCalls || [];

  const toolRetryCounts = state.toolRetryCounts || {};

  /*
   * Find tools that are still allowed to retry.
   */

  const retryableToolCalls = failedToolCalls.filter(
    (toolCall) => {
      const retryCount =
        toolRetryCounts[toolCall.name] || 0;

      return retryCount < MAX_TOOL_RETRIES;
    }
  );

  console.log(
    "Retryable tools:",
    JSON.stringify(retryableToolCalls, null, 2)
  );

  // =========================================================
  // 3. IF TOOL CAN BE RETRIED
  // =========================================================

  if (retryableToolCalls.length > 0) {
    console.log("Failed tool can be retried.");

    /*
     * Create retry steps directly.
     * No LLM call is required here.
     */

    const retryPlan = retryableToolCalls.map(
      (toolCall, index) => ({
        step: index + 1,

        task: `Retry the ${toolCall.name} tool because the previous execution failed.`,

        tool: toolCall.name,
      })
    );

    /*
     * Preserve remaining original work.
     */

    const remainingPlan = state.plan
      .slice(state.currentStep)
      .filter((step) => {
        return !retryableToolCalls.some(
          (failedTool) =>
            step.tool === failedTool.name
        );
      });

    const newPlan = [
      ...retryPlan,
      ...remainingPlan,
    ].map((step, index) => ({
      ...step,
      step: index + 1,
    }));

    console.log(
      "Retry plan:",
      JSON.stringify(newPlan, null, 2)
    );

    return {
      plan: newPlan,

      currentStep: 0,

      reflection: null,

      replanCount:
        (state.replanCount || 0) + 1,

      replanAction: "continue",

      failedToolCalls: [],

      lastToolFailed: false,
    };
  }

  // =========================================================
  // 4. NO RETRY AVAILABLE
  // =========================================================

  console.log("No retryable tools found.");

  const reflection = state.reflection || {};

  const hasMissingSteps =
    Array.isArray(reflection.missingSteps) &&
    reflection.missingSteps.length > 0;

  // =========================================================
  // 5. IF THERE ARE MISSING STEPS, ASK OPENAI TO REPLAN
  // =========================================================

  if (hasMissingSteps) {
    console.log(
      "Missing steps detected. Asking OpenAI to create a new plan."
    );

    const nextReplanCount =
      (state.replanCount || 0) + 1;

    const response = await ai.chat.completions.create({
      model: "gpt-4.1-mini",

      messages: [
        {
          role: "system",

          content: `
You are a replanning agent.

The original execution plan was not sufficient to
complete the user's request.

Your job is to create an updated execution plan.

==================================================
USER REQUEST
==================================================

${state.userMessage}

==================================================
ORIGINAL PLAN
==================================================

${JSON.stringify(state.plan, null, 2)}

==================================================
CURRENT STEP
==================================================

${state.currentStep}

==================================================
REFLECTION
==================================================

${JSON.stringify(state.reflection, null, 2)}

==================================================
PREVIOUS TOOL RESULTS
==================================================

${JSON.stringify(state.toolResults, null, 2)}

==================================================
AVAILABLE TOOLS
==================================================

${JSON.stringify(toolDefinitions, null, 2)}

==================================================
RULES
==================================================

1. Preserve successfully completed work.

2. Do not repeat successful tool calls unnecessarily.

3. Include every missing step required to
   complete the user's original request.

4. Use an available tool whenever a tool is required.

5. Do not execute tools.

6. Do not provide the final answer.

7. Return ONLY valid JSON.

Each step must contain:

- step
- task
- tool

The tool field must contain the exact name
of an available tool or null.

If a step does not require a tool, use null.

Return an object in this format:

{
  "plan": [
    {
      "step": 1,
      "task": "description",
      "tool": "tool_name"
    }
  ]
}
          `,
        },

        {
          role: "user",

          content:
            "Create an updated execution plan based on the missing steps.",
        },
      ],

      response_format: {
        type: "json_object",
      },

      temperature: 0.2,
    });

    const rawResponse =
      response.choices[0].message.content;

    console.log(
      "Replanner raw response:",
      rawResponse
    );

    let newPlan;

    try {
      const parsedResponse = JSON.parse(rawResponse);

      newPlan = Array.isArray(parsedResponse)
        ? parsedResponse
        : parsedResponse.plan;

      if (!Array.isArray(newPlan)) {
        throw new Error(
          "Replanner response does not contain a valid plan array."
        );
      }

      // Validate tool names and plan structure
      newPlan.forEach((step, index) => {
        if (
          typeof step.step !== "number" ||
          typeof step.task !== "string" ||
          !(
            step.tool === null ||
            toolDefinitions.some(
              (tool) => tool.name === step.tool
            )
          )
        ) {
          throw new Error(
            `Invalid replanner step at index ${index}`
          );
        }
      });

      newPlan = newPlan.map((step, index) => ({
        ...step,
        step: index + 1,
      }));

    } catch (error) {
      console.error(
        "Replanner JSON parsing failed:",
        error
      );

      return {
        errors: [
          {
            node: "replanner",
            message: "Replanner returned invalid JSON",
          },
        ],

        replanAction: "end",

        finalAnswer:
          "I was unable to create a valid recovery plan for this request.",
      };
    }

    console.log(
      "New execution plan:",
      JSON.stringify(newPlan, null, 2)
    );

    return {
      plan: newPlan,

      currentStep: 0,

      reflection: null,

      replanCount: nextReplanCount,

      replanAction: "continue",

      lastToolFailed: false,

      failedToolCalls: [],
    };
  }

  // =========================================================
  // 6. RETRY LIMIT REACHED
  // =========================================================

  console.log("Tool retry limit reached.");

  const failedToolNames = Object.keys(
    toolRetryCounts
  ).filter(
    (toolName) =>
      toolRetryCounts[toolName] >= MAX_TOOL_RETRIES
  );

  return {
    finalAnswer:
      failedToolNames.length > 0
        ? `I couldn't complete the request because ${failedToolNames.join(
            ", "
          )} failed after ${MAX_TOOL_RETRIES} attempts.`
        : "I couldn't fully complete the request.",

    replanAction: "end",
  };
}
