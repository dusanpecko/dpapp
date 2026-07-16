import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PostEditor } from '@/components/dashboard/posts/PostEditor'
import { TIER_CONFIG } from '@/lib/config/subscriptions'

export default async function NewPostPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const siteId = (profile as any)?.site_id

    if (!siteId) redirect('/dashboard')

    // Fetch config
    const { data: site } = await supabase
        .from('sites')
        .select('subscription_tier, supported_languages, language')
        .eq('id', siteId)
        .single()

    const tier = (site as any)?.subscription_tier || 'free'
    const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supportedLanguages = (site as any)?.supported_languages || ['sk']
    const primaryLanguage = (site as any)?.language || 'sk'

    return (
        <PostEditor
            siteId={siteId}
            postType="news"
            canUseAI={canUseAI}
            supportedLanguages={supportedLanguages}
            primaryLanguage={primaryLanguage}
            redirectUrl="/dashboard/posts"
        />
    )
}
