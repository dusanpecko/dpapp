import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ScheduleEditor } from '@/components/dashboard/schedules/ScheduleEditor'
import { TIER_CONFIG } from '@/lib/config/subscriptions'

const SCHEDULE_LABELS: Record<string, string> = {
    mass: 'Sväté omše',
    office: 'Úradné hodiny',
    confession: 'Spovedanie',
}

export default async function ScheduleEditPage({ params }: { params: Promise<{ type: string }> }) {
    const { type } = await params
    const label = SCHEDULE_LABELS[type as string]

    if (!label) {
        redirect('/dashboard/schedules')
    }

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

    // Fetch existing schedule data
    const { data: schedule } = await supabase
        .from('parish_schedules')
        .select('*')
        .eq('parish_id', parishId)
        .eq('type', type)
        .single()

    // Fetch parish config for languages and tier
    const { data: parish } = await supabase
        .from('parishes')
        .select('subscription_tier, supported_languages, language')
        .eq('id', parishId)
        .single()

    // IF type is MASS, fetch masses from the masses table
    let masses: any[] = []
    if (type === 'mass') {
        const { data: massData } = await supabase
            .from('masses')
            .select('*')
            .eq('parish_id', parishId)
            .order('day_of_week', { ascending: true })
            .order('time', { ascending: true })
        masses = massData || []
    }

    const tier = (parish as any)?.subscription_tier || 'free'
    const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supportedLanguages = (parish as any)?.supported_languages || ['sk']
    const primaryLanguage = (parish as any)?.language || 'sk'

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const activeSchedule = schedule as any | null

    return (
        <ScheduleEditor
            parishId={parishId}
            scheduleType={type}
            initialTitle={activeSchedule?.title || label}
            initialDescription={activeSchedule?.description}
            initialContent={activeSchedule?.content}
            isActive={activeSchedule?.is_active ?? true} // Default to true for new ones
            masses={masses}

            // New Props
            initialIcon={activeSchedule?.icon}
            initialImageUrl={activeSchedule?.image_url}
            initialAudioUrl={activeSchedule?.audio_url}
            initialTranslations={activeSchedule?.translations || {}}
            initialMetaTitle={activeSchedule?.meta_title || ''}
            initialMetaDescription={activeSchedule?.meta_description || ''}

            canUseAI={canUseAI}
            supportedLanguages={supportedLanguages}
            primaryLanguage={primaryLanguage}
        />
    )
}
