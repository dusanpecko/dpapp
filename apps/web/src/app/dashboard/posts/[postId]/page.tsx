import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { PostEditor } from '@/components/dashboard/posts/PostEditor'
import { TIER_CONFIG } from '@/lib/config/subscriptions'

export default async function EditPostPage({ params }: { params: Promise<{ postId: string }> }) {
    const { postId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parishId = (profile as any)?.parish_id

    if (!parishId) redirect('/dashboard')

    // Fetch post data
    const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .eq('parish_id', parishId)
        .single()

    if (!post) notFound()

    // Fetch config
    const { data: parish } = await supabase
        .from('parishes')
        .select('subscription_tier, supported_languages, language')
        .eq('id', parishId)
        .single()

    const tier = (parish as any)?.subscription_tier || 'free'
    const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supportedLanguages = (parish as any)?.supported_languages || ['sk']
    const primaryLanguage = (parish as any)?.language || 'sk'

    return (
        <PostEditor
            parishId={parishId}
            postType="news"
            postId={post.id}
            initialTitle={post.title}
            initialSlug={post.slug}
            initialExcerpt={post.excerpt ?? undefined}
            initialContent={(post.content as any[])}
            initialStatus={post.status ?? undefined}
            initialFeaturedImage={post.featured_image ?? undefined}
            initialIcon={post.icon ?? undefined}
            initialAudioUrl={post.audio_url ?? undefined}
            initialTranslations={(post.translations as Record<string, any>)}
            initialMetaTitle={post.meta_title ?? undefined}
            initialMetaDescription={post.meta_description ?? undefined}
            canUseAI={canUseAI}
            supportedLanguages={supportedLanguages}
            primaryLanguage={primaryLanguage}
            redirectUrl="/dashboard/posts"
        />
    )
}
