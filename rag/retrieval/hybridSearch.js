
import { vectorSearch } from "./vectorSearch.js";
import { keywordSearch } from "./keywordSearch.js";

export async function hybridSearch(question, topK = 5) {
  const RRF_K = 60;

  // 1. Execute both searches
  const [vectorResults, keywordResults] = await Promise.all([
    vectorSearch(question, topK),
    keywordSearch(question, topK),
  ]);

  // 2. Store combined document scores
  const documentScores = new Map();

  // 3. Process vector search rankings
  vectorResults.forEach((doc, index) => {
    const rank = index + 1;
    const score = 1 / (RRF_K + rank);

    documentScores.set(doc.id, {
      ...doc,
      rrfScore: score,
    });
  });

  // 4. Process keyword search rankings
  keywordResults.forEach((doc, index) => {
    const rank = index + 1;
    const score = 1 / (RRF_K + rank);

    if (documentScores.has(doc.id)) {
      const existingDoc = documentScores.get(doc.id);

      existingDoc.rrfScore += score;
    } else {
      documentScores.set(doc.id, {
        ...doc,
        rrfScore: score,
      });
    }
  });

  // 5. Sort by combined RRF score
  const rankedResults = [...documentScores.values()]
    .sort((a, b) => b.rrfScore - a.rrfScore);


    console.log("Vector results:", vectorResults.length);
console.log("Keyword results:", keywordResults.length);
console.log("Unique combined documents:", documentScores.size);
console.log("Final results:", rankedResults.slice(0, topK).length);

  // 6. Return the top results
  return rankedResults.slice(0, topK);
}


