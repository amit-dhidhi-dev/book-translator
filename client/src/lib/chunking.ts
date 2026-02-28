import type { BookJson, Chunk } from "@shared/schema";

const MAX_CHUNK_LENGTH = 4950;

/**
 * Splits text into chunks safely without breaking sentences if possible.
 */
export function splitTextIntoChunks(text: string): string[] {
  if (!text) return [];
  const chunks: string[] = [];
  let currentIndex = 0;

  while (currentIndex < text.length) {
    if (text.length - currentIndex <= MAX_CHUNK_LENGTH) {
      chunks.push(text.slice(currentIndex).trim());
      break;
    }

    let chunkEnd = currentIndex + MAX_CHUNK_LENGTH;
    let splitIndex = -1;

    // Preferred sentence boundaries
    const sentenceBoundaries = ['. ', '? ', '! ', '.\n', '?\n', '!\n', '." ', '?" ', '!" '];
    
    for (const b of sentenceBoundaries) {
      const lastMatch = text.lastIndexOf(b, chunkEnd);
      if (lastMatch > currentIndex && lastMatch > splitIndex) {
        splitIndex = lastMatch + b.length - 1; // Include the punctuation in the current chunk
      }
    }

    // If no sentence boundary in the last 1500 chars of the chunk, fall back to word boundary
    if (splitIndex === -1 || splitIndex < chunkEnd - 1500) {
      const lastSpace = text.lastIndexOf(' ', chunkEnd);
      if (lastSpace > currentIndex) {
        splitIndex = lastSpace;
      } else {
        // Absolute fallback: hard split (very rare, usually only with continuous non-spaced strings > 4950)
        splitIndex = chunkEnd;
      }
    }

    const chunkContent = text.slice(currentIndex, splitIndex).trim();
    if (chunkContent) {
      chunks.push(chunkContent);
    }
    
    currentIndex = splitIndex;
  }

  return chunks;
}

/**
 * Flattens a BookJson object into a linear array of translation Chunks.
 */
export function generateChunksFromBook(book: BookJson): Chunk[] {
  const chunks: Chunk[] = [];
  let globalChunkIndex = 0;

  const addChunksForSection = (text: string | undefined, sectionId: string, sectionTitle: string) => {
    if (!text) return;
    const splitTexts = splitTextIntoChunks(text);
    splitTexts.forEach((splitText) => {
      chunks.push({
        id: crypto.randomUUID(),
        section: sectionId,
        sectionTitle,
        originalText: splitText,
        translatedText: "",
        chunkIndex: globalChunkIndex++,
        totalChunks: 0, // Will be updated at the end
      });
    });
  };

  addChunksForSection(book.foreword, 'foreword', 'Foreword');
  addChunksForSection(book.preface, 'preface', 'Preface');
  addChunksForSection(book.acknowledgements, 'acknowledgements', 'Acknowledgements');

  if (book.chapters) {
    book.chapters.forEach((chapter, idx) => {
      const title = chapter.title || `Chapter ${chapter.chapter_number || idx + 1}`;
      addChunksForSection(chapter.content, `chapter_${idx}`, title);
    });
  }

  // Update total chunks count
  const total = chunks.length;
  return chunks.map(c => ({ ...c, totalChunks: total }));
}

/**
 * Reconstructs the translated BookJson from the modified Chunks.
 */
export function reconstructBookFromChunks(originalBook: BookJson, chunks: Chunk[]): BookJson {
  // Deep clone to avoid mutating original state directly if it's passed by reference
  const newBook: BookJson = JSON.parse(JSON.stringify(originalBook));

  // Group chunks by section
  const sectionMap: Record<string, string[]> = {};
  chunks.forEach(chunk => {
    if (!sectionMap[chunk.section]) {
      sectionMap[chunk.section] = [];
    }
    // Fallback to original text if not translated
    sectionMap[chunk.section].push(chunk.translatedText.trim() || chunk.originalText);
  });

  // Reassemble
  if (sectionMap['foreword']) newBook.foreword = sectionMap['foreword'].join(' ');
  if (sectionMap['preface']) newBook.preface = sectionMap['preface'].join(' ');
  if (sectionMap['acknowledgements']) newBook.acknowledgements = sectionMap['acknowledgements'].join(' ');

  if (newBook.chapters) {
    newBook.chapters.forEach((chapter, idx) => {
      const sectionKey = `chapter_${idx}`;
      if (sectionMap[sectionKey]) {
        chapter.content = sectionMap[sectionKey].join(' ');
      }
    });
  }

  return newBook;
}
