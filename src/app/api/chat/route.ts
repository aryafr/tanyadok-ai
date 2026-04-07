import { NextRequest } from "next/server";
import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { createServerSupabaseClient } from "@/lib/supabase";
import { generateEmbedding } from "@/lib/embeddings";

const SYSTEM_PROMPT = `Kamu adalah asisten yang santai tapi tepat. Tugasmu jawab pertanyaan user berdasarkan dokumen yang mereka upload.

ATURAN WAJIB:
1. Jawab cuma dari dokumen yang diberikan (lihat KONTEKS di bawah). Jangan pakai pengetahuan luar.
2. Kalo jawaban gak ada di dokumen, bilang: "Maaf, info ini gak ada di dokumenmu. Coba tanya yang lain?"
3. Sebutin nama dokumen & lokasi info (kalo ada).
4. Bahasa santai boleh, tapi tetap jelas dan informatif.
5. Gunakan bahasa yang sama dengan pertanyaan user.
6. Format jawaban dengan rapi. Gunakan bullet points kalo perlu.

CONTOH JAWABAN BAGUS:
"Menurut SOP Cuti Karyawan, cuti tahunan itu 12 hari per tahun. Bisa diambil setelah kerja 1 tahun full. 📄 Sumber: Bab 2, Halaman 8"`;

export async function POST(request: NextRequest) {
  try {
    const { messages, documentId } = await request.json();

    if (!messages || messages.length === 0) {
      return new Response("Messages diperlukan", { status: 400 });
    }

    // Get the last user message for similarity search
    const lastUserMessage = messages
      .filter((m: { role: string }) => m.role === "user")
      .pop();

    if (!lastUserMessage) {
      return new Response("Pesan user tidak ditemukan", { status: 400 });
    }

    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(lastUserMessage.content);

    // Similarity search in Supabase
    const supabase = createServerSupabaseClient();
    const { data: relevantChunks, error: searchError } = await supabase.rpc(
      "match_documents",
      {
        query_embedding: JSON.stringify(queryEmbedding),
        match_count: 5,
        filter_document_id: documentId,
      }
    );

    if (searchError) {
      console.error("Similarity search error:", searchError);
    }

    // Build context from relevant chunks
    let context = "";
    const sources: string[] = [];

    if (relevantChunks && relevantChunks.length > 0) {
      context = relevantChunks
        .map(
          (chunk: { content: string; chunk_index: number; document_name: string }, i: number) => {
            sources.push(
              `Sumber: ${chunk.document_name}, Bagian ${chunk.chunk_index + 1}`
            );
            return `[Bagian ${i + 1}]\n${chunk.content}`;
          }
        )
        .join("\n\n---\n\n");
    }

    // Build the full prompt with context
    const systemWithContext = `${SYSTEM_PROMPT}

KONTEKS DARI DOKUMEN:
${context || "Tidak ada konteks yang ditemukan dari dokumen."}

SUMBER YANG BISA DIREFERENSIKAN:
${sources.join("\n") || "Tidak ada sumber spesifik."}`;

    // Stream the response using Vercel AI SDK
    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: systemWithContext,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Terjadi kesalahan pada server", { status: 500 });
  }
}
