import {
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import { AgentState } from "./state";
import { plannerNode } from "./plannerNode";
import { replannerNode } from "./replannerNode";
import { agentNode } from "./agentNode";
import { toolNode } from "./toolNode";
import { reflectionNode } from "./reflectionNode";

// =========================================================
// AGENT ROUTER
// =========================================================

function agentRouter(state) {
  console.log("\n========== AGENT ROUTER ==========");

  console.log(
    "Agent nextAction:",
    state.nextAction
  );

  /*
   * Agent decides whether it needs a tool or
   * whether it has produced the final answer.
   */

  if (state.nextAction === "tool") {
    console.log("➡️ Routing to TOOL");

    return "tool";
  }

  if (state.nextAction === "end") {
    console.log("➡️ Routing to REFLECTION");

    return "end";
  }

  /*
   * Safety fallback.
   *
   * If the Agent doesn't provide a valid routing
   * decision, send it to Reflection rather than
   * creating an infinite loop.
   */

  console.log(
    "⚠️ Unknown agent action. Routing to REFLECTION."
  );

  return "end";
}

// =========================================================
// REFLECTION ROUTER
// =========================================================

function reflectionRouter(state) {
  console.log(
    "\n========== REFLECTION ROUTER =========="
  );

  console.log(
    "Reflection:",
    JSON.stringify(
      state.reflection,
      null,
      2
    )
  );

  if (state.reflection?.complete === true) {
    console.log(
      "✅ Reflection says task is complete."
    );

    return "complete";
  }

  console.log(
    "⚠️ Reflection says task is incomplete."
  );

  return "incomplete";
}

// =========================================================
// REPLANNER ROUTER
// =========================================================

function replannerRouter(state) {
  console.log(
    "\n========== REPLANNER ROUTER =========="
  );

  console.log(
    "Replan action:",
    state.replanAction
  );

  /*
   * IMPORTANT:
   *
   * Replanner routing is now based on
   * `replanAction`.
   *
   * We intentionally DO NOT use `nextAction`
   * here anymore.
   */

  if (state.replanAction === "end") {
    console.log(
      "🛑 Replanner says END."
    );

    return "end";
  }

  if (state.replanAction === "continue") {
    console.log(
      "🔄 Replanner says CONTINUE."
    );

    return "continue";
  }

  /*
   * Safety fallback.
   *
   * If replanner doesn't explicitly tell us what
   * to do, stop instead of accidentally creating
   * an infinite loop.
   */

  console.log(
    "⚠️ No valid replan action. Ending graph."
  );

  return "end";
}

// =========================================================
// CREATE GRAPH
// =========================================================

const graph = new StateGraph(AgentState);

// =========================================================
// NODES
// =========================================================

graph.addNode(
  "planner",
  plannerNode
);

graph.addNode(
  "replanner",
  replannerNode
);

graph.addNode(
  "agent",
  agentNode
);

graph.addNode(
  "tool",
  toolNode
);

graph.addNode(
  "reflect",
  reflectionNode
);

// =========================================================
// START
// =========================================================

graph.addEdge(
  START,
  "planner"
);

// =========================================================
// PLANNER → AGENT
// =========================================================

graph.addEdge(
  "planner",
  "agent"
);

// =========================================================
// AGENT → TOOL / REFLECTION
// =========================================================

graph.addConditionalEdges(
  "agent",

  agentRouter,

  {
    tool: "tool",
    end: "reflect",
  }
);

// =========================================================
// TOOL → AGENT
// =========================================================

/*
 * After a tool executes, the Agent gets another
 * opportunity to inspect the result.
 *
 * This is important for normal multi-step execution.
 */

graph.addEdge(
  "tool",
  "agent"
);

// =========================================================
// REFLECTION → END / REPLANNER
// =========================================================

graph.addConditionalEdges(
  "reflect",

  reflectionRouter,

  {
    complete: END,
    incomplete: "replanner",
  }
);

// =========================================================
// REPLANNER → AGENT / END
// =========================================================

graph.addConditionalEdges(
  "replanner",

  replannerRouter,

  {
    continue: "agent",
    end: END,
  }
);

// =========================================================
// COMPILE
// =========================================================

export const agentGraph =
  graph.compile();