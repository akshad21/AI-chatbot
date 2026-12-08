
import { queryRewriteDataset } from "./queryRewriteDataset.js";

import {
  calculateRetrievalMetrics,
  calculateMRR,
} from "./metrics.js";

import {
  calculateContextPrecision,
} from "./contextPrecision.js";

import { ragPipeline } from "../ragPipeline.js";

function calculateAverage(values) {
  if (!values.length) {
    throw new Error("Values are required");
  }

  return values.reduce((sum, value) => sum + value, 0)
    / values.length;
}


async function runQueryRewriteEvaluation() {
  const results = [];

  const withoutRewriteRR = [];
  const withRewriteRR = [];

  const withoutRewritePrecision = [];
  const withRewritePrecision = [];

  const withoutRewriteRecall = [];
  const withRewriteRecall = [];

  const withoutRewriteContextPrecision = [];
  const withRewriteContextPrecision = [];

  for (const testCase of queryRewriteDataset) {
    console.log("\n====================================");
    console.log("Test Case:", testCase.id);
    console.log("Question:", testCase.question);
    console.log("====================================");

    // Pipeline A: Without Query Rewriting
    const originalResult = await ragPipeline(
      testCase.question,
      testCase.chatHistory,
      { useQueryRewriting: false }
    );

    // Pipeline B: With Query Rewriting
    const rewrittenResult = await ragPipeline(
      testCase.question,
      testCase.chatHistory,
      { useQueryRewriting: true }
    );

    // Retrieval metrics without rewriting
    const originalMetrics = calculateRetrievalMetrics(
      originalResult.retrievedDocuments,
      testCase.relevantDocIds
    );

    // Retrieval metrics with rewriting
    const rewrittenMetrics = calculateRetrievalMetrics(
      rewrittenResult.retrievedDocuments,
      testCase.relevantDocIds
    );

    // Context precision without rewriting
    const originalCP = calculateContextPrecision(
      originalResult.retrievedDocuments,
      testCase.relevantDocIds
    );

    // Context precision with rewriting
    const rewrittenCP = calculateContextPrecision(
      rewrittenResult.retrievedDocuments,
      testCase.relevantDocIds
    );

    // Store RR values
    withoutRewriteRR.push(originalMetrics.reciprocalRank);
    withRewriteRR.push(rewrittenMetrics.reciprocalRank);

    // Store precision
    withoutRewritePrecision.push(originalMetrics.precision);
    withRewritePrecision.push(rewrittenMetrics.precision);

    // Store recall
    withoutRewriteRecall.push(originalMetrics.recall);
    withRewriteRecall.push(rewrittenMetrics.recall);

    // Store context precision
    withoutRewriteContextPrecision.push(originalCP);
    withRewriteContextPrecision.push(rewrittenCP);

    const result = {
      testCase: testCase.id,

      originalQuery: testCase.question,
      rewrittenQuery: rewrittenResult.rewrittenQuery,

      originalPrecision: originalMetrics.precision,
      rewrittenPrecision: rewrittenMetrics.precision,

      originalRecall: originalMetrics.recall,
      rewrittenRecall: rewrittenMetrics.recall,

      originalRR: originalMetrics.reciprocalRank,
      rewrittenRR: rewrittenMetrics.reciprocalRank,

      originalContextPrecision: originalCP,
      rewrittenContextPrecision: rewrittenCP,
    };

    results.push(result);

    console.log("\nA/B Evaluation:");
    console.table(result);
  }

  // Calculate final averages
  const summary = {
    originalMRR: calculateMRR(withoutRewriteRR),
    rewrittenMRR: calculateMRR(withRewriteRR),

    originalPrecision: calculateAverage(withoutRewritePrecision),
    rewrittenPrecision: calculateAverage(withRewritePrecision),

    originalRecall: calculateAverage(withoutRewriteRecall),
    rewrittenRecall: calculateAverage(withRewriteRecall),

    originalContextPrecision: calculateAverage(
      withoutRewriteContextPrecision
    ),

    rewrittenContextPrecision: calculateAverage(
      withRewriteContextPrecision
    ),
  };

  console.log("\n========== FINAL A/B EVALUATION ==========");
  console.table(summary);

  return {
    results,
    summary,
  };
}

runQueryRewriteEvaluation().catch(console.error);

