import { executeTool } from "../tools/toolExecutor";

export async function toolNode(state) {
  console.log("\n========== TOOL NODE ==========");

  const pendingToolCalls = state.pendingToolCalls;

  if (!pendingToolCalls || pendingToolCalls.length === 0) {
    console.log("No pending tool calls found.");

    return {};
  }

  console.log(
    "Pending tool calls:",
    JSON.stringify(pendingToolCalls, null, 2)
  );

  /*
   * Keep track of which tools failed during this execution.
   */
  const failedToolCalls = [];

  /*
   * Copy the existing retry counts so that we don't
   * mutate the state object directly.
   */
  const toolRetryCounts = {
    ...(state.toolRetryCounts || {}),
  };

  /*
   * Execute all pending tools concurrently.
   *
   * Example:
   *
   * weather
   * currency
   * crypto
   *
   * can all execute at the same time if the Agent
   * requested them together.
   */
  const toolResults = await Promise.all(
    pendingToolCalls.map(async (toolCall) => {
      console.log("\n--------------------------------");
      console.log("🔧 Starting tool:", toolCall.name);
      console.log("🔧 Arguments:", toolCall.args);

      try {
        const result = await executeTool(
          toolCall.name,
          toolCall.args || {}
        );

        console.log("✅ Tool completed:", toolCall.name);

        console.log(
          "🔧 Tool result:",
          JSON.stringify(result, null, 2)
        );

        /*
         * IMPORTANT:
         *
         * Your toolExecutor returns an object containing
         * `error` when the underlying API fails.
         *
         * Example:
         *
         * {
         *   error: "Request failed with status code 401"
         * }
         *
         * Therefore we explicitly detect that here.
         */
        if (result?.error) {
          console.log(
            "❌ Tool returned an error:",
            toolCall.name
          );

          /*
           * Increment retry count for this specific tool.
           */
          toolRetryCounts[toolCall.name] =
            (toolRetryCounts[toolCall.name] || 0) + 1;

          const failedCall = {
            name: toolCall.name,
            args: toolCall.args || {},
            result,
            retryCount: toolRetryCounts[toolCall.name],
          };

          failedToolCalls.push(failedCall);

          return failedCall;
        }

        /*
         * Tool succeeded.
         */
        return {
          name: toolCall.name,
          args: toolCall.args || {},
          result,
          retryCount:
            toolRetryCounts[toolCall.name] || 0,
        };
      } catch (error) {
        /*
         * This catches errors thrown directly by executeTool.
         */
        console.error(
          `❌ Tool ${toolCall.name} failed:`,
          error
        );

        /*
         * Increment retry count.
         */
        toolRetryCounts[toolCall.name] =
          (toolRetryCounts[toolCall.name] || 0) + 1;

        const failedCall = {
          name: toolCall.name,
          args: toolCall.args || {},
          result: {
            error:
              error?.message ||
              "Tool execution failed",
          },
          retryCount: toolRetryCounts[toolCall.name],
        };

        failedToolCalls.push(failedCall);

        return failedCall;
      }
    })
  );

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
   * Determine whether at least one tool failed.
   */
  const lastToolFailed = failedToolCalls.length > 0;

  console.log("Last tool execution failed:", lastToolFailed);

  /*
   * =========================================================
   * IMPORTANT CURRENT STEP LOGIC
   * =========================================================
   *
   * If a tool failed:
   *
   *     DO NOT advance currentStep.
   *
   * This means the failed plan step remains incomplete
   * and the replanner can retry it.
   *
   * If all tools succeeded:
   *
   *     Advance currentStep.
   */
  let nextCurrentStep = state.currentStep;

  if (!lastToolFailed) {
    nextCurrentStep =
      state.currentStep + pendingToolCalls.length;

    console.log(
      "✅ All tools succeeded. Advancing currentStep to:",
      nextCurrentStep
    );
  } else {
    console.log(
      "⚠️ Tool failure detected. currentStep remains:",
      state.currentStep
    );
  }

  /*
   * =========================================================
   * RETURN UPDATED STATE
   * =========================================================
   */

  return {
    /*
     * Store all tool results.
     */
    toolResults,

    /*
     * Store only failed tool calls separately.
     */
    failedToolCalls,

    /*
     * Easy boolean for Reflection/Replanner.
     */
    lastToolFailed,

    /*
     * Store retry counts per tool.
     *
     * Example:
     *
     * {
     *   weather: 2
     * }
     */
    toolRetryCounts,

    /*
     * No tool calls are waiting anymore.
     */
    pendingToolCalls: [],

    /*
     * IMPORTANT:
     *
     * Failed tools don't advance the plan.
     */
    currentStep: nextCurrentStep,

    /*
     * Add the tool responses to Gemini's conversation.
     */
    messages: toolResults.map((toolResult) => ({
      role: "user",
      parts: [
        {
          functionResponse: {
            name: toolResult.name,
            response: toolResult.result,
          },
        },
      ],
    })),
  };
}