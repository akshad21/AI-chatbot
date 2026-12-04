
import { readFile, writeFile } from "node:fs/promises";

import {
  createCanvas,
  Path2D,
  DOMMatrix,
  ImageData,
} from "@napi-rs/canvas";

// Register canvas APIs before importing PDF.js
globalThis.Path2D = Path2D;
globalThis.DOMMatrix = DOMMatrix;
globalThis.ImageData = ImageData;

// Import PDF.js only after registering the globals
const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function renderPdfPage(pdfPath, pageNumber) {
  const pdfBuffer = await readFile(pdfPath);

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
  });

  const pdf = await loadingTask.promise;

  console.log("Total PDF pages:", pdf.numPages);

  const page = await pdf.getPage(pageNumber);

  const scale = 2;
  const viewport = page.getViewport({ scale });

  const canvas = createCanvas(
    Math.ceil(viewport.width),
    Math.ceil(viewport.height)
  );

  const context = canvas.getContext("2d");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  const imageBuffer = canvas.toBuffer("image/png");

  const outputPath = `./rag/page-${pageNumber}.png`;

  await writeFile(outputPath, imageBuffer);

  console.log(`Page ${pageNumber} rendered successfully`);
  console.log("Image size:", imageBuffer.length, "bytes");

  await pdf.destroy();
}

await renderPdfPage("./dsa.pdf", 66);
await renderPdfPage("./dsa.pdf", 84);
