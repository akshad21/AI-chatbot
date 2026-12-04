import { agentGraph } from "@/graph/agentGraph";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Method not allowed",
      });
    }

    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    console.log("========== LANGGRAPH AGENT ==========");
    console.log("User message:", message);

    const result = await agentGraph.invoke({
      userMessage: message,
    });

    console.log(
      "Final graph state:",
      JSON.stringify(result, null, 2)
    );

    return res.status(200).json({
      reply: result.finalAnswer,
    });

  } catch (error) {
    console.error("LangGraph API Error:", error);

    return res.status(500).json({
      success: false,
      error: error?.message || "Internal Server Error",
    });
  }
}