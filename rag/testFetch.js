
import "dotenv/config";
import { index } from "./ingestion/indexer.js";

const response = await index
  .namespace("dsa-learning")
  .documents.fetch({
    ids: ["avl-tree-001"],
  });

const document = response.documents?.["avl-tree-001"];

if (!document) {
  console.log("Document not found!");
} else {
  console.log("Document successfully fetched!");
  console.log(document);
}
