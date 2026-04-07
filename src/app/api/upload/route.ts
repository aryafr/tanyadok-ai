import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { chunkText } from "@/lib/chunker";
import { generateEmbeddings } from "@/lib/embeddings";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse/lib/pdf-parse");

// Allow longer execution time on Vercel platform (up to 60s for hobby/pro)
export const maxDuration = 60;

// In-memory processing status store (in production, use Redis or DB)
// This is exported so the status endpoint can access it
const globalAny: any = global;
if (!globalAny.processingStatus) {
  globalAny.processingStatus = new Map<
    string,
    {
      status: "uploading" | "extracting" | "embedding" | "completed" | "error";
      progress: number;
      fileName: string;
      fileSize: string;
      pageCount?: number;
      error?: string;
    }
  >();
}
export const processingStatus = globalAny.processingStatus;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "File PDF harus disertakan" },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "File harus berformat PDF" },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 5MB" },
        { status: 400 }
      );
    }

    const documentId = crypto.randomUUID();
    const fileName = file.name;
    const fileSize = formatFileSize(file.size);

    // Initialize processing status
    processingStatus.set(documentId, {
      status: "uploading",
      progress: 10,
      fileName,
      fileSize,
    });

    // Await processDocument since Vercel Serverless Functions freeze background processes
    try {
      await processDocument(documentId, file, fileName, fileSize);
    } catch (error) {
      console.error("Document processing error:", error);
      processingStatus.set(documentId, {
        status: "error",
        progress: 0,
        fileName,
        fileSize,
        error: error instanceof Error ? error.message : "Unknown error",
      });
      // Optionally return error to client right away
      return NextResponse.json(
        { error: "Gagal memproses dokumen: " + (error instanceof Error ? error.message : "Unknown") },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      documentId,
      documentName: fileName,
      message: "Dokumen sedang diproses",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat upload" },
      { status: 500 }
    );
  }
}

async function processDocument(
  documentId: string,
  file: File,
  fileName: string,
  fileSize: string
) {
  const supabase = createServerSupabaseClient();

  // Step 1: Upload to Supabase Storage
  processingStatus.set(documentId, {
    status: "uploading",
    progress: 20,
    fileName,
    fileSize,
  });

  const fileBuffer = Buffer.from(await file.arrayBuffer());
  const storagePath = `documents/${documentId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("tanyadok-files")
    .upload(storagePath, fileBuffer, {
      contentType: "application/pdf",
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  // Step 2: Extract text from PDF
  processingStatus.set(documentId, {
    status: "extracting",
    progress: 40,
    fileName,
    fileSize,
  });

  const pdfData = await pdfParse(fileBuffer);
  const text = pdfData.text;
  const pageCount = pdfData.numpages;

  processingStatus.set(documentId, {
    status: "extracting",
    progress: 55,
    fileName,
    fileSize,
    pageCount,
  });

  // Step 3: Chunk the text
  const chunks = chunkText(text, 1000, 200);

  if (chunks.length === 0) {
    throw new Error(
      "Tidak ada teks yang bisa dibaca. Pastikan PDF bukan foto/scan murni (butuh teks asli)."
    );
  }

  // Step 4: Generate embeddings
  processingStatus.set(documentId, {
    status: "embedding",
    progress: 65,
    fileName,
    fileSize,
    pageCount,
  });

  // Process in batches of 50 to avoid rate limits but keep speed up
  const BATCH_SIZE = 50;
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const batchTexts = batch.map((c) => c.content);
    const batchEmbeddings = await generateEmbeddings(batchTexts);
    allEmbeddings.push(...batchEmbeddings);

    // Update progress
    const embedProgress =
      65 + Math.round((i / chunks.length) * 25);
    processingStatus.set(documentId, {
      status: "embedding",
      progress: Math.min(embedProgress, 90),
      fileName,
      fileSize,
      pageCount,
    });
    
    // Sleep 500ms to avoid exceeding Gemini free tier RPM limits while keeping fast
    if (i + BATCH_SIZE < chunks.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  // Step 5: Store chunks + embeddings in Supabase
  processingStatus.set(documentId, {
    status: "embedding",
    progress: 92,
    fileName,
    fileSize,
    pageCount,
  });

  const records = chunks.map((chunk, i) => ({
    document_id: documentId,
    document_name: fileName,
    document_path: storagePath,
    content: chunk.content,
    embedding: JSON.stringify(allEmbeddings[i]),
    chunk_index: chunk.chunkIndex,
    metadata: {
      startChar: chunk.metadata.startChar,
      endChar: chunk.metadata.endChar,
      pageCount,
    },
  }));

  // Insert in batches
  for (let i = 0; i < records.length; i += 50) {
    const batch = records.slice(i, i + 50);
    const { error: insertError } = await supabase
      .from("document_chunks")
      .insert(batch);

    if (insertError) {
      throw new Error(`Database insert failed: ${insertError.message}`);
    }
  }

  // Done!
  processingStatus.set(documentId, {
    status: "completed",
    progress: 100,
    fileName,
    fileSize,
    pageCount,
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
