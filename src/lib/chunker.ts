export interface Chunk {
  content: string;
  chunkIndex: number;
  metadata: {
    startChar: number;
    endChar: number;
  };
}

/**
 * Split text into overlapping chunks, trying to preserve paragraph boundaries.
 *
 * @param text - The full text to chunk
 * @param chunkSize - Maximum characters per chunk (default 1000)
 * @param overlap - Number of characters to overlap between chunks (default 200)
 * @returns Array of Chunk objects
 */
export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 200
): Chunk[] {
  const chunks: Chunk[] = [];

  if (!text || text.trim().length === 0) {
    return chunks;
  }

  // Normalize whitespace
  const cleanText = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n");

  let start = 0;
  let chunkIndex = 0;

  while (start < cleanText.length) {
    let end = Math.min(start + chunkSize, cleanText.length);

    // Try to break at a paragraph boundary
    if (end < cleanText.length) {
      const paragraphBreak = cleanText.lastIndexOf("\n\n", end);
      if (paragraphBreak > start + chunkSize * 0.5) {
        end = paragraphBreak + 2;
      } else {
        // Try sentence boundary
        const sentenceBreak = cleanText.lastIndexOf(". ", end);
        if (sentenceBreak > start + chunkSize * 0.5) {
          end = sentenceBreak + 2;
        }
      }
    }

    const content = cleanText.slice(start, end).trim();

    if (content.length > 0) {
      chunks.push({
        content,
        chunkIndex,
        metadata: {
          startChar: start,
          endChar: end,
        },
      });
      chunkIndex++;
    }

    // Move start forward, accounting for overlap
    start = end - overlap;
    if (start >= cleanText.length) break;
    // Prevent infinite loop
    if (end === cleanText.length) break;
  }

  return chunks;
}
