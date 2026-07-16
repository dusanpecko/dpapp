-- Add SMTP settings columns to parishes table
ALTER TABLE parishes
ADD COLUMN IF NOT EXISTS smtp_host text,
ADD COLUMN IF NOT EXISTS smtp_port integer DEFAULT 465,
ADD COLUMN IF NOT EXISTS smtp_user text,
ADD COLUMN IF NOT EXISTS smtp_password text,
ADD COLUMN IF NOT EXISTS smtp_secure boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS smtp_from_email text,
ADD COLUMN IF NOT EXISTS smtp_from_name text;

-- Add RLS policy if needed (usually implicit for update if owner/admin)
-- existing policies usually cover "update own parish"
