
export function calculateContextPrecision(
  retrievedDocs,
  relevantDocIds
) {
  const relevantSet = new Set(relevantDocIds);

  if (relevantSet.size === 0) {
    throw new Error("Relevant document IDs are required");
  }

  let relevantCount = 0;
  let precisionSum = 0;

  retrievedDocs.forEach((doc, index) => {
    if (relevantSet.has(doc.id)) {
      relevantCount++;

      const precisionAtRank =
        relevantCount / (index + 1);

      precisionSum += precisionAtRank;
    }
  });

  return relevantCount === 0
    ? 0
    : precisionSum / relevantCount;
}
