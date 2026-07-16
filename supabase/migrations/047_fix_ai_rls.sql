-- Fix RLS policy for ai_documents to include superadmin (without underscore)

DROP POLICY IF EXISTS "Site admins can manage their own documents" ON ai_documents;

CREATE POLICY "Site admins can manage their own documents"
ON ai_documents
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.site_id = ai_documents.site_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner', 'superadmin', 'super_admin'))
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.site_id = ai_documents.site_id
        AND (profiles.role::text IN ('admin', 'editor', 'owner', 'superadmin', 'super_admin'))
    )
);
