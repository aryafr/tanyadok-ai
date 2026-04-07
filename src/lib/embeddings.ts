import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

/**
 * Generate an embedding vector for a single text string.
 * Forced 768 dimensions for Supabase compatibility.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
  const result = await model.embedContent({
    content: {
      role: "user",
      parts: [{ text: text.replace(/\n/g, " ") }],
    },
    outputDimensionality: 768,
  } as any);
  return result.embedding.values;
}

/**
 * Generate embeddings for multiple texts in batch.
 * Forced 768 dimensions for Supabase compatibility.
 */
export async function generateEmbeddings(
  texts: string[]
): Promise<number[][]> {
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
  const result = await model.batchEmbedContents({
    requests: texts.map((t) => ({
      content: {
        role: "user",
        parts: [{ text: t.replace(/\n/g, " ") }],
      },
      outputDimensionality: 768,
    })),
  } as any);

  return result.embeddings.map((e) => e.values);
}
