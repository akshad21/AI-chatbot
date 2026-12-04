import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function reflectionNode(state) {
  console.log("\n========== REFLECTION NODE ==========");

  console.log("Current plan:");
  console.log(JSON.stringify(state.plan, null, 2));

  console.log("Current step:", state.currentStep);

  console.log("Last tool failed:", state.lastToolFailed);

  console.log(
    "Failed tool calls:",
    JSON.stringify(state.failedToolCalls, null, 2)
  );

  console.log(
    "Tool retry counts:",
    JSON.stringify(state.toolRetryCounts, null, 2)
  );

  console.log(
    "Tool results:",
    JSON.stringify(state.toolResults, null, 2)
  );

  /*
   * =========================================================
   * BUILD REFLECTION CONTEXT
   * =========================================================
   */

  const failedToolCalls = state.failedToolCalls || [];

  const toolRetryCounts = state.toolRetryCounts || {};

  /*
   * =========================================================
   * ASK GEMINI TO REFLECT
   * =========================================================
   */

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",

    contents: [
      {
        role: "user",

        parts: [
          {
            text: `
You are a reflection agent in an autonomous AI system.

Your job is to determine whether the user's request has been
fully completed.

You MUST carefully distinguish between:

1. A successful tool execution.
2. A failed tool execution.
3. A plan step that has not yet been completed.
4. A task that is completely finished.

IMPORTANT RULE:

A failed tool execution MUST NOT be considered successful work.

If a required tool failed, the task is incomplete.

If a required tool failed and the tool can still be retried,
the reflection should indicate that the task is incomplete
and that the failed tool needs to be retried.

You are NOT responsible for executing tools.

You are ONLY responsible for determining whether the task
is complete and what is still missing.

==================================================
USER REQUEST
==================================================

${state.userMessage}

==================================================
CURRENT PLAN
==================================================

${JSON.stringify(state.plan, null, 2)}

==================================================
CURRENT PLAN STEP
==================================================

${state.currentStep}

==================================================
TOOL RESULTS
==================================================

${JSON.stringify(state.toolResults, null, 2)}

==================================================
FAILED TOOL CALLS
==================================================

${JSON.stringify(failedToolCalls, null, 2)}

==================================================
TOOL RETRY COUNTS
==================================================

${JSON.stringify(toolRetryCounts, null, 2)}

==================================================
LAST TOOL FAILED
==================================================

${state.lastToolFailed}

==================================================
REFLECTION RULES
==================================================

Follow these rules:

1. If all required plan steps have been completed successfully,
   return complete=true.

2. If a required tool failed, return complete=false.

3. If a failed tool is required to complete the user's request,
   include that failed operation in missingSteps.

4. Never consider an API/tool error to be successful completion.

5. If the tool result contains an "error" field, treat that
   tool execution as failed.

6. If the current plan still contains unfinished work,
   return complete=false.

7. Do not invent missing tool results.

8. Do not execute tools.

9. Do not create a new plan.

10. Only report what is still required to complete the task.

==================================================
OUTPUT FORMAT
==================================================

Return ONLY valid JSON.

If complete:

{
  "complete": true,
  "reason": "The user's request has been fully completed.",
  "missingSteps": [],
  "retryTools": []
}

If incomplete:

{
  "complete": false,
  "reason": "Explain why the request is incomplete.",
  "missingSteps": [
    "Describe the missing operation."
  ],
  "retryTools": [
    {
      "name": "tool_name",
      "args": {}
    }
  ]
}

The retryTools array must contain ONLY tools that need
to be executed again because their previous execution failed.

If no retry is required, return:

"retryTools": []

Do not include markdown.
Do not include code fences.
Do not provide a natural-language answer to the user.
Return JSON only.
            `,
          },
        ],
      },
    ],
  });

  console.log(
    "Reflection raw response:",
    response.text
  );

  /*
   * =========================================================
   * PARSE GEMINI RESPONSE
   * =========================================================
   */

  let reflection;

  try {
    const cleanedResponse = response.text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    reflection = JSON.parse(cleanedResponse);
  } catch (error) {
    console.error(
      "❌ Reflection JSON parsing failed:",
      error
    );

    return {
      errors: [
        {
          node: "reflection",
          message: "Reflection returned invalid JSON",
        },
      ],

      /*
       * If reflection itself fails, don't claim that
       * the task is complete.
       */
      reflection: {
        complete: false,
        reason:
          "Reflection failed to determine whether the task was completed.",
        missingSteps: [],
        retryTools: [],
      },
    };
  }

  /*
   * =========================================================
   * NORMALIZE REFLECTION
   * =========================================================
   */

  const normalizedReflection = {
    complete: reflection.complete === true,

    reason:
      reflection.reason ||
      "No reflection reason provided.",

    missingSteps: Array.isArray(
      reflection.missingSteps
    )
      ? reflection.missingSteps
      : [],

    retryTools: Array.isArray(
      reflection.retryTools
    )
      ? reflection.retryTools
      : [],
  };

  /*
   * =========================================================
   * SAFETY CHECK
   * =========================================================
   *
   * Even if Gemini accidentally says:
   *
   * complete=true
   *
   * while a tool has failed, we override it.
   *
   * This prevents a failed API from being treated as
   * successful completion.
   */

  if (
    state.lastToolFailed === true &&
    failedToolCalls.length > 0
  ) {
    console.log(
      "⚠️ Failed tool detected. Reflection cannot mark task as complete."
    );

    normalizedReflection.complete = false;

    if (
      normalizedReflection.missingSteps.length === 0
    ) {
      normalizedReflection.missingSteps =
        failedToolCalls.map(
          (toolCall) =>
            `Successfully execute the ${toolCall.name} tool.`
        );
    }

    /*
     * If Gemini didn't provide retryTools,
     * construct them directly from the failed calls.
     */
    if (
      normalizedReflection.retryTools.length === 0
    ) {
      normalizedReflection.retryTools =
        failedToolCalls.map((toolCall) => ({
          name: toolCall.name,
          args: toolCall.args || {},
        }));
    }
  }

  console.log(
    "Normalized reflection:",
    JSON.stringify(
      normalizedReflection,
      null,
      2
    )
  );

  /*
   * =========================================================
   * RETURN STATE
   * =========================================================
   */

  return {
    reflection: normalizedReflection,
  };
}