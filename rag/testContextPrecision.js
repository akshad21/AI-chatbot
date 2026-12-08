
import {
  calculateContextPrecision,
} from "./evaluation/contextPrecision.js";

const retrievedDocs = [
  { id: "dsa-66" },
  { id: "dsa-67" },
  { id: "dsa-90" },
  { id: "dsa-69" },
  { id: "dsa-100" },
];

const relevantDocIds = [
  "dsa-66",
  "dsa-67",
  "dsa-69",
];

const result = calculateContextPrecision(
  retrievedDocs,
  relevantDocIds
);

console.log("Context Precision:", result);
