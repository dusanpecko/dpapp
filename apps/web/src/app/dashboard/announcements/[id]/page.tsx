import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { PostEditor } from '@/components/dashboard/posts/PostEditor'
import { TIER_CONFIG } from '@/lib/config/subscriptions'

import type { Post, Site } from '@/types/database'

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: rawProfile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const profile = rawProfile as any
    const siteId = profile?.site_id

    if (!siteId) redirect('/dashboard')

    // Fetch existing post
    const { data: rawPost, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .eq('site_id', siteId)
        .single()

    if (error || !rawPost) {
        notFound()
    }

    const post = rawPost as Post

    // Fetch config
    const { data: rawSite } = await supabase
        .from('sites')
        .select('subscription_tier, supported_languages, language')
        .eq('id', siteId)
        .single()

    const site = rawSite as Site | null

    const tier = site?.subscription_tier || 'free'
    const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false


    return (
        <PostEditor
            siteId={siteId}
            postType="announcement"

            // Post Data
            postId={post.id}
            initialTitle={post.title}
            initialSlug={post.slug}
            initialExcerpt={post.excerpt || ''}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            initialContent={post.content as any[]}
            initialStatus={post.status ?? undefined}
            initialFeaturedImage={post.featured_image || ''}
            initialIcon={post.icon || ''}
            initialAudioUrl={post.audio_url || ''}

            // New Fields
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            initialTranslations={(post.translations as Record<string, any>) || {}}
            initialMetaTitle={post.meta_title || ''}
            initialMetaDescription={post.meta_description || ''}

            canUseAI={canUseAI}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            supportedLanguages={(site as any)?.supported_languages || ['sk']}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            primaryLanguage={site?.language || 'sk'}
        />
    )
}
