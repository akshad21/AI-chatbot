import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function inspectSchema() {
  try {
    const description = await pinecone.indexes.describe(
      process.env.PINECONE_INDEX_NAME
    );

    console.log(
      "Index schema:",
      JSON.stringify(description.schema, null, 2)
    );
  } catch (error) {
    console.error(error);
  }
}

inspectSchema();