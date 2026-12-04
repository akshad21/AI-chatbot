// tools/toolExecutor.js

import { tools } from "./index";

export async function executeTool(toolName, args) {
  const tool = tools[toolName];

  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }

  console.log(`🔧 Executing tool: ${toolName}`);
  console.log("Arguments:", args);

  try {

    const result = await tool(args);

    console.log(`✅ Tool completed: ${toolName}`);

    return result;
  } catch (error) {
    console.error(`❌ Tool failed: ${toolName}`, error);

    throw error;
  }
}