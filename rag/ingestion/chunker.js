// rag/ingestion/chunker.js

// ============================================================
// FIXED SIZE CHUNKING
// ============================================================

export function fixedChunking(
  text,
  chunkSize = 1000,
  overlap = 100
) {
  if (!text || typeof text !== "string") {
    return [];
  }

  const chunks = [];

  let start = 0;

  while (start < text.length) {
    const end = start + chunkSize;

    const chunk = text.slice(start, end);

    if (chunk.trim()) {
      chunks.push(chunk.trim());
    }

    start += chunkSize - overlap;
  }

  return chunks;
}


// ============================================================
// RECURSIVE CHUNKING
// ============================================================

export function recursiveChunking(
  text,
  chunkSize = 1000,
  overlap = 100
) {
  if (!text || typeof text !== "string") {
    return [];
  }

  if (chunkSize <= 0) {
    throw new Error(
      "chunkSize must be greater than 0"
    );
  }

  if (overlap < 0 || overlap >= chunkSize) {
    throw new Error(
      "overlap must be >= 0 and smaller than chunkSize"
    );
  }

  const separators = [
    "\n\n",
    "\n",
    ". ",
    " ",
  ];

  // ----------------------------------------------------------
  // Recursively split text into natural pieces
  // ----------------------------------------------------------

  function splitText(
    currentText,
    separatorIndex = 0
  ) {
    const cleanedText =
      currentText.trim();

    // Base case:
    // If the text already fits inside the chunk,
    // there is no reason to split it further.
    if (cleanedText.length <= chunkSize) {
      return cleanedText
        ? [cleanedText]
        : [];
    }

    // If we have exhausted all separators,
    // use fixed-size character splitting as
    // the final fallback.
    if (
      separatorIndex >=
      separators.length
    ) {
      return splitByCharacters(
        cleanedText
      );
    }

    const separator =
      separators[separatorIndex];

    const parts =
      cleanedText.split(separator);

    const chunks = [];

    let currentChunk = "";

    for (const part of parts) {
      const cleanedPart =
        part.trim();

      if (!cleanedPart) {
        continue;
      }

      const candidate =
        currentChunk
          ? `${currentChunk}${separator}${cleanedPart}`
          : cleanedPart;

      // ------------------------------------------------------
      // Candidate fits
      // ------------------------------------------------------

      if (
        candidate.length <= chunkSize
      ) {
        currentChunk = candidate;
        continue;
      }

      // ------------------------------------------------------
      // Candidate does not fit
      // ------------------------------------------------------

      // Save the chunk we already built.
      if (currentChunk) {
        chunks.push(
          currentChunk.trim()
        );

        currentChunk = "";
      }

      // ------------------------------------------------------
      // Current part itself is too large
      // ------------------------------------------------------

      if (
        cleanedPart.length >
        chunkSize
      ) {
        const smallerChunks =
          splitText(
            cleanedPart,
            separatorIndex + 1
          );

        chunks.push(
          ...smallerChunks
        );
      } else {
        // Part fits by itself.
        // Start a new chunk with it.
        currentChunk =
          cleanedPart;
      }
    }

    // Add final chunk.
    if (currentChunk) {
      chunks.push(
        currentChunk.trim()
      );
    }

    return chunks;
  }

  // ----------------------------------------------------------
  // Character-level fallback
  // ----------------------------------------------------------

  function splitByCharacters(
    currentText
  ) {
    const chunks = [];

    let start = 0;

    while (
      start < currentText.length
    ) {
      let end =
        Math.min(
          start + chunkSize,
          currentText.length
        );

      // Try to avoid cutting a word.
      if (
        end < currentText.length
      ) {
        const lastSpace =
          currentText.lastIndexOf(
            " ",
            end
          );

        if (
          lastSpace > start
        ) {
          end = lastSpace;
        }
      }

      const chunk =
        currentText
          .slice(start, end)
          .trim();

      if (chunk) {
        chunks.push(chunk);
      }

      start = end;
    }

    return chunks;
  }

  // ----------------------------------------------------------
  // First create natural chunks
  // ----------------------------------------------------------

  const rawChunks =
    splitText(text);

  // ----------------------------------------------------------
  // Add overlap
  // ----------------------------------------------------------

  const finalChunks = [];

  for (
    let i = 0;
    i < rawChunks.length;
    i++
  ) {
    const currentChunk =
      rawChunks[i];

    // First chunk has no previous context.
    if (i === 0) {
      finalChunks.push(
        currentChunk
      );
      continue;
    }

    const previousChunk =
      rawChunks[i - 1];

    // Get the end of the previous chunk.
    let overlapText =
      previousChunk.slice(
        Math.max(
          0,
          previousChunk.length -
            overlap
        )
      );

    // Avoid starting the overlap
    // in the middle of a word.
    const firstSpace =
      overlapText.indexOf(" ");

    if (firstSpace !== -1) {
      overlapText =
        overlapText.slice(
          firstSpace + 1
        );
    }

    const combinedChunk =
      `${overlapText} ${currentChunk}`
        .trim();

    finalChunks.push(
      combinedChunk
    );
  }

  return finalChunks;
}


// ============================================================
// MAIN CHUNKER
// ============================================================

export function chunkDocument(
  text,
  strategy = "recursive",
  options = {}
) {
  const {
    chunkSize = 1000,
    overlap = 100,
  } = options;

  switch (strategy) {
    case "fixed":
      return fixedChunking(
        text,
        chunkSize,
        overlap
      );

    case "recursive":
      return recursiveChunking(
        text,
        chunkSize,
        overlap
      );

    default:
      throw new Error(
        `Unknown chunking strategy: ${strategy}`
      );
  }
}


// ============================================================
// PAGE-BASED CHUNKING WITH METADATA
// ============================================================

export function chunkPages(
  pages,
  chunkSize = 1000,
  overlap = 100
) {
  const allChunks = [];

  for (const page of pages) {
    const chunks = recursiveChunking(
      page.text,
      chunkSize,
      overlap
    );

    chunks.forEach((chunk, index) => {
      allChunks.push({
        id: `page-${page.pageNumber}-chunk-${index + 1}`,

        text: chunk,

        metadata: {
          pageNumber: page.pageNumber,
          chunkIndex: index + 1,
          totalChunksOnPage: chunks.length,
          source: "dsa.pdf",
          type: "text",
        },
      });
    });
  }

  return allChunks;
}