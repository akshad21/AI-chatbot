
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { PDFParse } from "pdf-parse";

import {
  createCanvas,
  Path2D,
  DOMMatrix,
  ImageData,
} from "@napi-rs/canvas";

// Register Canvas APIs before importing PDF.js
globalThis.Path2D = Path2D;
globalThis.DOMMatrix = DOMMatrix;
globalThis.ImageData = ImageData;

// Import PDF.js after registering globals
const pdfjsLib = await import(
  "pdfjs-dist/legacy/build/pdf.mjs"
);

// ============================================================
// PDF LOADER
// ============================================================

export async function loadPdf(
  filePath,
  options = {}
) {
  const {
    renderPages = [],
    outputDir = "./rag",
    scale = 2,
  } = options;

  const buffer = await readFile(filePath);

  // ----------------------------------------------------------
  // 1. Extract text using pdf-parse
  // ----------------------------------------------------------

  const parser = new PDFParse({
    data: buffer,
  });

  let textResult;

  try {
    textResult = await parser.getText();
  } finally {
    await parser.destroy();
  }

  // ----------------------------------------------------------
  // 2. Load PDF using PDF.js
  // ----------------------------------------------------------

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
  });

  const pdf = await loadingTask.promise;

  try {
    const pages = [];

    // --------------------------------------------------------
    // 3. Render selected pages
    // --------------------------------------------------------

    for (const pageNumber of renderPages) {
      if (
        pageNumber < 1 ||
        pageNumber > pdf.numPages
      ) {
        throw new Error(
          `Invalid PDF page number: ${pageNumber}`
        );
      }

      const page = await pdf.getPage(pageNumber);

      const viewport = page.getViewport({
        scale,
      });

      const canvas = createCanvas(
        Math.ceil(viewport.width),
        Math.ceil(viewport.height)
      );

      const context = canvas.getContext("2d");

      context.fillStyle = "#ffffff";

      context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      const imageBuffer = canvas.toBuffer("image/png");

      const imagePath = join(
        outputDir,
        `page-${pageNumber}.png`
      );

      // Save rendered page
      await writeFile(
        imagePath,
        imageBuffer
      );

      pages.push({
        pageNumber,
        imagePath,
      });

      console.log(
        `Rendered PDF page ${pageNumber}`
      );
    }

    // --------------------------------------------------------
    // 4. Combine extracted text and image references
    // --------------------------------------------------------

    const imageMap = new Map(
      pages.map((page) => [
        page.pageNumber,
        page.imagePath,
      ])
    );

    const combinedPages = textResult.pages.map(
      (page) => ({
        pageNumber: page.num,
        text: page.text,
        imagePath:
          imageMap.get(page.num) || null,
      })
    );

    return {
      pageCount: textResult.total,
      pages: combinedPages,
    };

  } finally {
    await pdf.destroy();
  }
}
