import { z } from "zod";

// Offline Book Translation Schemas
export const chapterSchema = z.object({
  chapter_number: z.number().optional(),
  title: z.string().optional(),
  content: z.string().optional(),
});

export const bookJsonSchema = z.object({
  new_title: z.string().optional(),
  new_author: z.string().optional(),
  genre: z.string().optional(),
  themes: z.array(z.string()).optional(),
  foreword: z.string().optional(),
  preface: z.string().optional(),
  acknowledgements: z.string().optional(),
  chapters: z.array(chapterSchema).optional(),
});

export type Chapter = z.infer<typeof chapterSchema>;
export type BookJson = z.infer<typeof bookJsonSchema>;

export const chunkSchema = z.object({
  id: z.string(),
  section: z.string(),
  sectionTitle: z.string(),
  originalText: z.string(),
  translatedText: z.string(),
  chunkIndex: z.number(),
  totalChunks: z.number(),
});

export type Chunk = z.infer<typeof chunkSchema>;
