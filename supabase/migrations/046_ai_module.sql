-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create ai_documents table
CREATE TABLE IF NOT EXISTS ai_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parish_id UUID REFERENCES parishes(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    embedding vector(1536), -- OpenAI text-embedding-3-small dimensions
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE ai_documents ENABLE ROW LEVEL SECURITY;

-- Policies for ai_documents

-- Admins can view/insert/delete docs for their own parish
CREATE POLICY "Parish admins can manage their own documents"
ON ai_documents
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = ai_documents.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner'))
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = ai_documents.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner'))
    )
);

-- Match documents function for similarity search
CREATE OR REPLACE FUNCTION match_documents (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  filter_parish_id uuid
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    ai_documents.id,
    ai_documents.content,
    ai_documents.metadata,
    1 - (ai_documents.embedding <=> query_embedding) as similarity
  from ai_documents
  where 1 - (ai_documents.embedding <=> query_embedding) > match_threshold
  and ai_documents.parish_id = filter_parish_id
  order by ai_documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
