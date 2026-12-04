import { readFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";

export async function loadPdf(filePath) {
  const buffer = await readFile(filePath);

  const parser = new PDFParse({
    data: buffer,
  });

  try {
    const result = await parser.getText();

    return {
      pageCount: result.total,

      pages: result.pages.map((page) => ({
        pageNumber: page.num,
        text: page.text,
      })),
    };
  } finally {
    await parser.destroy();
  }
}