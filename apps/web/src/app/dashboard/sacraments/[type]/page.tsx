import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SacramentEditor } from '@/components/dashboard/sacraments/SacramentEditor'
import { TIER_CONFIG } from '@/lib/config/subscriptions'

// Map types to Labels (reused config, maybe move to shared file later)
const SACRAMENT_LABELS: Record<string, string> = {
    baptism: 'Krst',
    confirmation: 'Birmovanie',
    eucharist: 'Eucharistia',
    penance: 'Spoveď',
    anointing: 'Pomazanie chorých',
    orders: 'Posvätný stav',
    matrimony: 'Manželstvo',
}

export default async function SacramentEditPage({ params }: { params: Promise<{ type: string }> }) {
    const { type } = await params
    const label = SACRAMENT_LABELS[type as string]

    if (!label) {
        redirect('/dashboard/sacraments')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    // Fetch profile to get parish_id
    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parishId = (profile as any)?.parish_id

    if (!parishId) redirect('/dashboard')

    // Fetch existing sacrament data
    const { data: sacrament } = await supabase
        .from('sacraments')
        .select('*')
        .eq('parish_id', parishId)
        .eq('type', type as any)
        .single() as any

    // Verify AI access
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subscriptionTier = (sacrament?.parish as any)?.subscription_tier || 'free'
    // Note: We need to fetch parish to get subscription_tier if generic join is tricky
    // Let's optimize: fetch parish data separately or use join if capable.
    // Given the current query only selects *, it implies no join.
    // Better: fetch parish details since we need it for permissions.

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
        <SacramentEditor
            parishId={parishId}
            sacramentType={type}
            title={sacrament?.title || label}
            initialContent={sacrament?.content}
            initialDescription={sacrament?.description}
            initialImageUrl={sacrament?.image_url}
            initialAudioUrl={sacrament?.audio_url}
            initialIcon={sacrament?.icon}
            isActive={sacrament?.is_active}
            initialCtaLabel={sacrament?.cta_label}
            initialCtaLink={sacrament?.cta_link}
            initialCtaTitle={sacrament?.cta_title || ''}
            initialCtaDescription={sacrament?.cta_description || ''}
            initialTranslations={sacrament?.translations || {}}
            initialFaq={sacrament?.faq || []}
            initialMetaTitle={sacrament?.meta_title || ''}
            initialMetaDescription={sacrament?.meta_description || ''}
            maxFaqItems={TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.maxFaqItems ?? 3}
            supportedLanguages={supportedLanguages}
            primaryLanguage={primaryLanguage}
            canUseAI={canUseAI}
            canUploadDocuments={TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.documentUpload ?? false}
        />
    )
}
