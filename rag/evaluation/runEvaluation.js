
import { evaluationDataset } from "./testDataset.js";

import {
  calculateRetrievalMetrics,
  calculateMRR,
} from "./metrics.js";

import {
  evaluateFaithfulness,
  evaluateAnswerRelevance,
} from "./answerEvaluator.js";

import {
  calculateContextPrecision,
} from "./contextPrecision.js";

import {
  evaluateContextRecall,
} from "./contextRecall.js";

import { ragPipeline } from "../ragPipeline.js";

// Calculate average of an array
function calculateAverage(values) {
  if (!values || values.length === 0) {
    throw new Error("Values are required to calculate average");
  }

  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  return total / values.length;
}

async function runEvaluation() {
  const allResults = [];

  // Store MRR values
  const hybridRRValues = [];
  const rerankedRRValues = [];

  // Store Context Precision values
  const hybridContextPrecisionValues = [];
  const rerankedContextPrecisionValues = [];

  // Store Context Recall values
  const hybridContextRecallValues = [];
  const rerankedContextRecallValues = [];

  for (const testCase of evaluationDataset) {
    console.log("\n================================");
    console.log("Question:", testCase.question);
    console.log("================================");

    // Step 1: Execute RAG pipeline
    const ragResult = await ragPipeline(testCase.question);

    // Step 2: Calculate Context Precision

    const hybridContextPrecision =
      calculateContextPrecision(
        ragResult.retrievedDocuments,
        testCase.relevantDocIds
      );

    const rerankedContextPrecision =
      calculateContextPrecision(
        ragResult.rerankedDocuments,
        testCase.relevantDocIds
      );

    hybridContextPrecisionValues.push(
      hybridContextPrecision
    );

    rerankedContextPrecisionValues.push(
      rerankedContextPrecision
    );

    // Step 3: Prepare contexts for Context Recall

    const hybridContext = ragResult.retrievedDocuments
      .map((doc) => doc.text)
      .join("\n\n");

    const rerankedContext = ragResult.rerankedDocuments
      .map((doc) => doc.text)
      .join("\n\n");

    // Step 4: Evaluate Context Recall

    const hybridRecallResult = await evaluateContextRecall(
      testCase.question,
      testCase.referenceAnswer,
      hybridContext
    );

    const rerankedRecallResult = await evaluateContextRecall(
      testCase.question,
      testCase.referenceAnswer,
      rerankedContext
    );

    const hybridContextRecall =
      hybridRecallResult.contextRecallScore;

    const rerankedContextRecall =
      rerankedRecallResult.contextRecallScore;

    hybridContextRecallValues.push(
      hybridContextRecall
    );

    rerankedContextRecallValues.push(
      rerankedContextRecall
    );

    // Step 5: Evaluate retrieval metrics

    const hybridMetrics = calculateRetrievalMetrics(
      ragResult.retrievedDocuments,
      testCase.relevantDocIds
    );

    hybridRRValues.push(
      hybridMetrics.reciprocalRank
    );

    const rerankedMetrics = calculateRetrievalMetrics(
      ragResult.rerankedDocuments,
      testCase.relevantDocIds
    );

    rerankedRRValues.push(
      rerankedMetrics.reciprocalRank
    );

    // Step 6: Evaluate Faithfulness

    const faithfulness = await evaluateFaithfulness(
      ragResult.context,
      ragResult.answer
    );

    // Step 7: Evaluate Answer Relevance

    const answerRelevance = await evaluateAnswerRelevance(
      testCase.question,
      ragResult.answer
    );

    // Step 8: Display generated answer

    console.log("\nGenerated Answer:");
    console.log(ragResult.answer);

    // Step 9: Prepare evaluation report

    const result = {
      question: testCase.question,

      // Hybrid Search
      hybridPrecision: hybridMetrics.precision,
      hybridRecall: hybridMetrics.recall,
      hybridRR: hybridMetrics.reciprocalRank,
      hybridContextPrecision,
      hybridContextRecall,

      // Reranked Search
      rerankedPrecision: rerankedMetrics.precision,
      rerankedRecall: rerankedMetrics.recall,
      rerankedRR: rerankedMetrics.reciprocalRank,
      rerankedContextPrecision,
      rerankedContextRecall,

      // Answer Quality
      faithfulness: faithfulness.faithfulnessScore,
      answerRelevance: answerRelevance.relevanceScore,
    };

    allResults.push(result);

    console.log("\nEvaluation Report:");
    console.table(result);
  }

  // Step 10: Calculate MRR

  const hybridMRR = calculateMRR(hybridRRValues);

  const rerankedMRR = calculateMRR(rerankedRRValues);

  // Step 11: Calculate Average Context Precision

  const hybridAverageContextPrecision =
    calculateAverage(hybridContextPrecisionValues);

  const rerankedAverageContextPrecision =
    calculateAverage(rerankedContextPrecisionValues);

  // Step 12: Calculate Average Context Recall

  const hybridAverageContextRecall =
    calculateAverage(hybridContextRecallValues);

  const rerankedAverageContextRecall =
    calculateAverage(rerankedContextRecallValues);

  // Step 13: Final Evaluation Report

  console.log("\n========== FINAL EVALUATION REPORT ==========");

  console.log(
    "Hybrid Search MRR:",
    hybridMRR.toFixed(3)
  );

  console.log(
    "Reranked Search MRR:",
    rerankedMRR.toFixed(3)
  );

  console.log(
    "Hybrid Average Context Precision:",
    hybridAverageContextPrecision.toFixed(3)
  );

  console.log(
    "Reranked Average Context Precision:",
    rerankedAverageContextPrecision.toFixed(3)
  );

  console.log(
    "Hybrid Average Context Recall:",
    hybridAverageContextRecall.toFixed(3)
  );

  console.log(
    "Reranked Average Context Recall:",
    rerankedAverageContextRecall.toFixed(3)
  );

  return allResults;
}

runEvaluation().catch(console.error);
