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
        .select('parish_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parishId = (profile as any)?.parish_id

    if (!parishId) redirect('/dashboard')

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
            canUseAI={canUseAI}
            supportedLanguages={supportedLanguages}
            primaryLanguage={primaryLanguage}
            redirectUrl="/dashboard/posts"
        />
    )
}
