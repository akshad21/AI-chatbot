import { GoogleGenAI } from "@google/genai";
import { toolDefinitions } from "../tools/toolDefinitions";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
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

  if (state.replanCount >= MAX_REPLANS) {
    console.log(
      "❌ Maximum replanning attempts reached."
    );

    return {
      finalAnswer:
        "I was unable to fully complete the request after multiple attempts.",
      replanAction: "end",
    };
  }

  // =========================================================
  // 2. GET FAILED TOOLS
  // =========================================================

  const failedToolCalls =
    state.failedToolCalls || [];

  const toolRetryCounts =
    state.toolRetryCounts || {};

  /*
   * Find tools that are still allowed to retry.
   */

  const retryableToolCalls =
    failedToolCalls.filter((toolCall) => {
      const retryCount =
        toolRetryCounts[toolCall.name] || 0;

      return retryCount < MAX_TOOL_RETRIES;
    });

  console.log(
    "Retryable tools:",
    JSON.stringify(
      retryableToolCalls,
      null,
      2
    )
  );

  // =========================================================
  // 3. IF TOOL CAN BE RETRIED
  // =========================================================

  if (retryableToolCalls.length > 0) {
    console.log(
      "🔄 Failed tool can be retried."
    );

    /*
     * We don't need Gemini to invent a retry plan.
     *
     * We already KNOW exactly which operation failed.
     *
     * So we explicitly create a retry step.
     */

    const retryPlan = retryableToolCalls.map(
      (toolCall, index) => ({
        step: index + 1,

        task: `Retry the ${toolCall.name} tool because the previous execution failed.`,

        tool: toolCall.name,
      })
    );

    /*
     * After retrying the failed tools, preserve the
     * remaining original work.
     */

    const remainingPlan =
      state.plan
        .slice(state.currentStep)
        .filter((step) => {
          /*
           * Don't duplicate the same failed tool step.
           *
           * The retryPlan already contains it.
           */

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
      "🔄 Retry plan:",
      JSON.stringify(
        newPlan,
        null,
        2
      )
    );

    return {
      plan: newPlan,

      /*
       * Start from the retry step.
       */
      currentStep: 0,

      /*
       * Clear the previous reflection because
       * we are starting another execution cycle.
       */
      reflection: null,

      /*
       * Increase replan count.
       */
      replanCount:
        state.replanCount + 1,

      /*
       * Tell the graph to continue.
       */
      replanAction: "continue",

      /*
       * IMPORTANT:
       *
       * The previous failed tool call remains in
       * toolResults for debugging/history.
       *
       * But we clear failedToolCalls so that after
       * the retry succeeds, Reflection doesn't
       * continue thinking the OLD failure is active.
       */
      failedToolCalls: [],

      lastToolFailed: false,
    };
  }

  // =========================================================
  // 4. NO RETRY AVAILABLE
  // =========================================================

  console.log(
    "⚠️ No retryable tools found."
  );

  /*
   * At this point either:
   *
   * 1. The failed tool reached MAX_TOOL_RETRIES
   *
   * OR
   *
   * 2. Reflection identified missing work that
   *    requires a completely new plan.
   */

  const reflection =
    state.reflection || {};

  const hasMissingSteps =
    Array.isArray(
      reflection.missingSteps
    ) &&
    reflection.missingSteps.length > 0;

  // =========================================================
  // 5. IF THERE ARE MISSING STEPS, ASK GEMINI TO REPLAN
  // =========================================================

  if (hasMissingSteps) {
    console.log(
      "🧠 Missing steps detected. Asking Gemini to create a new plan."
    );

    const nextReplanCount =
      state.replanCount + 1;

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",

        contents: [
          {
            role: "user",

            parts: [
              {
                text: `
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

${JSON.stringify(
  state.plan,
  null,
  2
)}

==================================================
CURRENT STEP
==================================================

${state.currentStep}

==================================================
REFLECTION
==================================================

${JSON.stringify(
  state.reflection,
  null,
  2
)}

==================================================
PREVIOUS TOOL RESULTS
==================================================

${JSON.stringify(
  state.toolResults,
  null,
  2
)}

==================================================
AVAILABLE TOOLS
==================================================

${JSON.stringify(
  toolDefinitions,
  null,
  2
)}

==================================================
RULES
==================================================

1. Preserve successfully completed work.

2. Do not repeat successful tool calls unnecessarily.

3. Include every missing step required to
   complete the user's original request.

4. Use an available tool whenever a tool is
   required.

5. Do not execute tools.

6. Do not provide the final answer.

7. Return ONLY valid JSON.

Each step must contain:

- step
- task
- tool

If a step does not require a tool, use null.

Return:

[
  {
    "step": 1,
    "task": "description",
    "tool": "tool_name"
  }
]
`,
              },
            ],
          },
        ],
      });

    console.log(
      "Replanner raw response:",
      response.text
    );

    let newPlan;

    try {
      const cleanedResponse =
        response.text
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim();

      newPlan =
        JSON.parse(
          cleanedResponse
        );
    } catch (error) {
      console.error(
        "❌ Replanner JSON parsing failed:",
        error
      );

      return {
        errors: [
          {
            node: "replanner",
            message:
              "Replanner returned invalid JSON",
          },
        ],

        replanAction: "end",

        finalAnswer:
          "I was unable to create a valid recovery plan for this request.",
      };
    }

    console.log(
      "New execution plan:",
      JSON.stringify(
        newPlan,
        null,
        2
      )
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

  console.log(
    "❌ Tool retry limit reached."
  );

  const failedToolNames =
    Object.keys(toolRetryCounts).filter(
      (toolName) =>
        toolRetryCounts[toolName] >=
        MAX_TOOL_RETRIES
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