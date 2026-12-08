
import { executeTool } from "../tools/toolExecutor";

export async function toolNode(state) {
  console.log("\n========== TOOL NODE ==========");

  const pendingToolCalls = state.pendingToolCalls || [];

  if (pendingToolCalls.length === 0) {
    console.log("No pending tool calls found.");
    return {};
  }

  console.log(
    "Pending tool calls:",
    JSON.stringify(pendingToolCalls, null, 2)
  );

  /*
   * Keep track of failed tools.
   */
  const failedToolCalls = [];

  /*
   * Copy existing retry counts.
   */
  const toolRetryCounts = {
    ...(state.toolRetryCounts || {}),
  };

  /*
   * =========================================================
   * EXECUTE ALL TOOLS CONCURRENTLY
   * =========================================================
   */

  const toolResults = await Promise.all(
    pendingToolCalls.map(async (toolCall) => {
      console.log("\n--------------------------------");
      console.log("Starting tool:", toolCall.name);
      console.log("Tool ID:", toolCall.id);
      console.log("Arguments:", toolCall.args);

      try {
        const result = await executeTool(
          toolCall.name,
          toolCall.args || {}
        );

        console.log(
          "Tool result:",
          JSON.stringify(result, null, 2)
        );

        /*
         * Check whether the tool returned an error.
         */
        if (result?.error) {
          console.log(
            "Tool returned an error:",
            toolCall.name
          );

          toolRetryCounts[toolCall.name] =
            (toolRetryCounts[toolCall.name] || 0) + 1;

          return {
            id: toolCall.id,
            name: toolCall.name,
            args: toolCall.args || {},
            result,
            retryCount: toolRetryCounts[toolCall.name],
            failed: true,
          };
        }

        /*
         * Tool execution successful.
         */
        console.log("Tool completed:", toolCall.name);

        return {
          id: toolCall.id,
          name: toolCall.name,
          args: toolCall.args || {},
          result,
          retryCount:
            toolRetryCounts[toolCall.name] || 0,
          failed: false,
        };

      } catch (error) {
        console.error(
          `Tool ${toolCall.name} failed:`,
          error
        );

        toolRetryCounts[toolCall.name] =
          (toolRetryCounts[toolCall.name] || 0) + 1;

        return {
          id: toolCall.id,
          name: toolCall.name,
          args: toolCall.args || {},
          result: {
            error:
              error?.message ||
              "Tool execution failed",
          },
          retryCount: toolRetryCounts[toolCall.name],
          failed: true,
        };
      }
    })
  );

  /*
   * =========================================================
   * COLLECT FAILED TOOL CALLS
   * =========================================================
   */

  const failedResults = toolResults.filter(
    (toolResult) => toolResult.failed
  );

  failedToolCalls.push(...failedResults);

  const lastToolFailed = failedToolCalls.length > 0;

  console.log("\n========== TOOL EXECUTION COMPLETE ==========");

  console.log(
    "Tool results:",
    JSON.stringify(toolResults, null, 2)
  );

  console.log(
    "Failed tools:",
    JSON.stringify(failedToolCalls, null, 2)
  );

  console.log(
    "Tool retry counts:",
    JSON.stringify(toolRetryCounts, null, 2)
  );

  /*
   * =========================================================
   * CURRENT STEP LOGIC
   * =========================================================
   */

  let nextCurrentStep = state.currentStep;

  if (!lastToolFailed) {
    nextCurrentStep =
      state.currentStep + pendingToolCalls.length;

    console.log(
      "All tools succeeded. Advancing currentStep to:",
      nextCurrentStep
    );
  } else {
    console.log(
      "Tool failure detected. currentStep remains:",
      state.currentStep
    );
  }

  /*
   * =========================================================
   * OPENAI TOOL RESPONSE MESSAGES
   * =========================================================
   *
   * Gemini format:
   *
   * {
   *   role: "user",
   *   parts: [
   *     {
   *       functionResponse: {
   *         name: "searchProducts",
   *         response: {}
   *       }
   *     }
   *   ]
   * }
   *
   * OpenAI format:
   *
   * {
   *   role: "tool",
   *   tool_call_id: "call_123",
   *   content: "{}"
   * }
   *
   */

  const toolMessages = toolResults.map((toolResult) => {
    if (!toolResult.id) {
      throw new Error(
        `Missing OpenAI tool_call_id for tool: ${toolResult.name}`
      );
    }

    return {
      role: "tool",

      tool_call_id: toolResult.id,

      content: JSON.stringify(
        toolResult.result ?? null
      ),
    };
  });

  console.log(
    "OpenAI tool messages:",
    JSON.stringify(toolMessages, null, 2)
  );

  /*
   * =========================================================
   * RETURN UPDATED STATE
   * =========================================================
   */

  return {
    /*
     * Store execution results.
     */
    toolResults,

    /*
     * Store failed calls.
     */
    failedToolCalls,

    /*
     * Failure status.
     */
    lastToolFailed,

    /*
     * Retry counts.
     */
    toolRetryCounts,

    /*
     * Clear pending calls.
     */
    pendingToolCalls: [],

    /*
     * Update current plan step.
     */
    currentStep: nextCurrentStep,

    /*
     * Append OpenAI-compatible tool messages.
     */
    messages: toolMessages,
  };
}
