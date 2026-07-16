import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PrivacyEditor } from '@/components/dashboard/privacy/PrivacyEditor'
import { ShieldCheck } from 'lucide-react'

export default async function PrivacyPage() {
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

    // Fetch existing Privacy Policy
    // Strategy: Look for postType='page' AND slug='privacy-policy'
    const { data: existingPost } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parishId)
        .eq('type', 'article')
        .eq('slug', 'privacy-policy')
        .single()

    // Fetch parish config for AI features
    const { data: parish } = await supabase
        .from('parishes')
        .select('subscription_tier, supported_languages, language')
        .eq('id', parishId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tier = (parish as any)?.subscription_tier || 'free'
    const canUseAI = tier !== 'free' // Simplified check
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supportedLanguages = (parish as any)?.supported_languages || ['sk']
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const primaryLanguage = (parish as any)?.language || 'sk'

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
                    <ShieldCheck className="w-8 h-8 text-blue-500" />
                    Ochrana osobných údajov
                </h1>
                <p className="text-muted-foreground">
                    Spravujte informácie o ochrane súkromia pre vašich farníkov. Táto stránka bude verejne dostupná na <code>/privacy-policy</code>.
                </p>
            </div>

            <PrivacyEditor
                parishId={parishId}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                postId={existingPost?.id}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                initialContent={(existingPost as any)?.content}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                initialStatus={(existingPost as any)?.status || 'draft'}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                initialTranslations={(existingPost as any)?.translations || {}}
                canUseAI={canUseAI}
                supportedLanguages={supportedLanguages}
                primaryLanguage={primaryLanguage}
            />
        </div>
    )
}
