
export function calculateRetrievalMetrics(retrievedDocs, relevantDocIds) {
  const relevantSet = new Set(relevantDocIds);

  if (relevantSet.size === 0) {
    throw new Error("Ground-truth relevant document IDs are required");
  }

  // Extract unique retrieved document IDs
  const retrievedIds = [
    ...new Set(retrievedDocs.map((doc) => doc.id)),
  ];

  // Count relevant documents that were retrieved
  const truePositives = retrievedIds.filter((id) =>
    relevantSet.has(id)
  ).length;

  const falsePositives = retrievedIds.length - truePositives;
  const falseNegatives = relevantSet.size - truePositives;

  // Precision = relevant retrieved / total retrieved
  const precision =
    retrievedIds.length === 0
      ? 0
      : truePositives / retrievedIds.length;

  // Recall = relevant retrieved / total relevant
  const recall = truePositives / relevantSet.size;

  // Find the position of the first relevant document
  const firstRelevantRank = retrievedIds.findIndex((id) =>
    relevantSet.has(id)
  );

  // Reciprocal Rank = 1 / position of first relevant result
  const reciprocalRank =
    firstRelevantRank === -1
      ? 0
      : 1 / (firstRelevantRank + 1);

  return {
    precision,
    recall,
    reciprocalRank,
    truePositives,
    falsePositives,
    falseNegatives,
  };
}



export function calculateMRR(reciprocalRanks) {
  if (!reciprocalRanks || reciprocalRanks.length === 0) {
    throw new Error("Reciprocal ranks are required");
  }

  const totalRR = reciprocalRanks.reduce(
    (total, rr) => total + rr,
    0
  );

  return totalRR / reciprocalRanks.length;
}

