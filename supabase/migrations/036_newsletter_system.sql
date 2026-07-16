-- Add MailerLite columns to sites table
ALTER TABLE sites 
ADD COLUMN IF NOT EXISTS mailerlite_api_key TEXT,
ADD COLUMN IF NOT EXISTS mailerlite_group_id TEXT;

-- Create newsletter_subscribers table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    status TEXT DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed')),
    mailerlite_subscriber_id TEXT,
    subscribed_at TIMESTAMPTZ DEFAULT now(),
    unsubscribed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(site_id, email)
);

-- Ensure status column exists (in case table was created by older migration version)
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed'));

-- Create newsletter_campaigns table
CREATE TABLE IF NOT EXISTS newsletter_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    mailerlite_campaign_id TEXT,
    subject TEXT NOT NULL,
    content TEXT,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sent')),
    sent_at TIMESTAMPTZ,
    opens_count INT DEFAULT 0,
    clicks_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_site_id ON newsletter_subscribers(site_id);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email);
CREATE INDEX IF NOT EXISTS idx_newsletter_campaigns_site_id ON newsletter_campaigns(site_id);

-- Enable RLS
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;

-- RLS Policies for newsletter_subscribers

DROP POLICY IF EXISTS "Site admins can view their subscribers" ON newsletter_subscribers;
CREATE POLICY "Site admins can view their subscribers"
    ON newsletter_subscribers
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_subscribers.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can insert subscribers" ON newsletter_subscribers;
CREATE POLICY "Site admins can insert subscribers"
    ON newsletter_subscribers
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_subscribers.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can update their subscribers" ON newsletter_subscribers;
CREATE POLICY "Site admins can update their subscribers"
    ON newsletter_subscribers
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_subscribers.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can delete their subscribers" ON newsletter_subscribers;
CREATE POLICY "Site admins can delete their subscribers"
    ON newsletter_subscribers
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_subscribers.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

-- RLS Policies for newsletter_campaigns

DROP POLICY IF EXISTS "Site admins can view their campaigns" ON newsletter_campaigns;
CREATE POLICY "Site admins can view their campaigns"
    ON newsletter_campaigns
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_campaigns.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can insert campaigns" ON newsletter_campaigns;
CREATE POLICY "Site admins can insert campaigns"
    ON newsletter_campaigns
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_campaigns.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can update their campaigns" ON newsletter_campaigns;
CREATE POLICY "Site admins can update their campaigns"
    ON newsletter_campaigns
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_campaigns.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );

DROP POLICY IF EXISTS "Site admins can delete their campaigns" ON newsletter_campaigns;
CREATE POLICY "Site admins can delete their campaigns"
    ON newsletter_campaigns
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid()
            AND p.site_id = newsletter_campaigns.site_id
            AND p.role IN ('admin', 'editor')
        )
        OR 
        EXISTS (
           SELECT 1 FROM profiles u
           WHERE u.id = auth.uid()
           AND u.role = 'superadmin'
        )
    );
