-- Fix RLS policy for ai_documents to include superadmin (without underscore)

DROP POLICY IF EXISTS "Parish admins can manage their own documents" ON ai_documents;

CREATE POLICY "Parish admins can manage their own documents"
ON ai_documents
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = ai_documents.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner', 'superadmin', 'super_admin'))
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.parish_id = ai_documents.parish_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner', 'superadmin', 'super_admin'))
    )
);
