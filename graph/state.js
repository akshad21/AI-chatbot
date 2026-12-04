import { Annotation } from "@langchain/langgraph";

export const AgentState = Annotation.Root({
  // =========================================================
  // USER REQUEST
  // =========================================================

  userMessage: Annotation({
    reducer: (_, update) => update,
    default: () => "",
  }),

  // =========================================================
  // PLAN
  // =========================================================

  plan: Annotation({
    reducer: (_, update) => update,
    default: () => [],
  }),

  currentStep: Annotation({
    reducer: (_, update) => update,
    default: () => 0,
  }),

  // =========================================================
  // GEMINI / AGENT MESSAGES
  // =========================================================

  messages: Annotation({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // =========================================================
  // TOOL EXECUTION
  // =========================================================

  toolCalls: Annotation({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  pendingToolCalls: Annotation({
    reducer: (_, update) => update,
    default: () => [],
  }),

  toolResults: Annotation({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // =========================================================
  // TOOL FAILURE / RETRY STATE
  // =========================================================

  failedToolCalls: Annotation({
    reducer: (_, update) => update,
    default: () => [],
  }),

  lastToolFailed: Annotation({
    reducer: (_, update) => update,
    default: () => false,
  }),

  toolRetryCounts: Annotation({
    reducer: (_, update) => update,
    default: () => ({}),
  }),

  // =========================================================
  // ITERATION
  // =========================================================

  iteration: Annotation({
    reducer: (_, update) => update,
    default: () => 0,
  }),

  // =========================================================
  // ERRORS
  // =========================================================

  errors: Annotation({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // =========================================================
  // FINAL RESPONSE
  // =========================================================

  finalAnswer: Annotation({
    reducer: (_, update) => update,
    default: () => null,
  }),

  // =========================================================
  // AGENT ROUTING
  // =========================================================

  /*
   * Used ONLY by agentRouter.
   *
   * Possible values:
   *
   * "tool"
   * "end"
   */
  nextAction: Annotation({
    reducer: (_, update) => update,
    default: () => null,
  }),

  // =========================================================
  // REFLECTION
  // =========================================================

  reflection: Annotation({
    reducer: (_, update) => update,
    default: () => null,
  }),

  // =========================================================
  // REPLANNING
  // =========================================================

  replanCount: Annotation({
    reducer: (_, update) => update,
    default: () => 0,
  }),

  /*
   * IMPORTANT:
   *
   * Do NOT use nextAction for replanner routing.
   *
   * nextAction belongs to the Agent.
   * replanAction belongs to the Replanner.
   *
   * This prevents stale "end" values from accidentally
   * terminating the graph after a replan.
   *
   * Possible values:
   *
   * "continue"
   * "end"
   */
  replanAction: Annotation({
    reducer: (_, update) => update,
    default: () => null,
  }),
});