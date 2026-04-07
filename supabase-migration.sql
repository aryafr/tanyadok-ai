-- ============================================
-- TanyaDok - Supabase Database Migration
-- ============================================
-- Jalankan SQL ini di Supabase Dashboard > SQL Editor
-- 

-- Step 1: Enable vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 2: Create document_chunks table
CREATE TABLE IF NOT EXISTS document_chunks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    document_id UUID NOT NULL,
    document_name TEXT NOT NULL,
    document_path TEXT,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    chunk_index INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Step 3: Create HNSW index for fast similarity search
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
ON document_chunks 
USING hnsw (embedding vector_cosine_ops);

-- Step 4: Create index on document_id for filtering
CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id 
ON document_chunks (document_id);

-- Step 5: Create similarity search function
CREATE OR REPLACE FUNCTION match_documents(
    query_embedding VECTOR(1536),
    match_count INT DEFAULT 5,
    filter_document_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    content TEXT,
    document_name TEXT,
    chunk_index INTEGER,
    metadata JSONB,
    similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        dc.id,
        dc.content,
        dc.document_name,
        dc.chunk_index,
        dc.metadata,
        1 - (dc.embedding <=> query_embedding) AS similarity
    FROM document_chunks dc
    WHERE (filter_document_id IS NULL OR dc.document_id = filter_document_id)
    ORDER BY dc.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- Step 6: Create Storage bucket (run this in Supabase Dashboard > Storage)
-- Buat bucket bernama "tanyadok-files" dengan setting:
-- - Public: false
-- - File size limit: 5MB
-- - Allowed MIME types: application/pdf
