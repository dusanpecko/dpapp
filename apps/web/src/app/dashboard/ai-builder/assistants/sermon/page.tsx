import { createClient } from '@/lib/supabase/server'
import { SermonEditor } from '@/components/dashboard/ai/SermonEditor'
import { redirect } from 'next/navigation'

export default async function SermonAssistantPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id, parish:parishes(name, subscription_tier)')
        .eq('id', user.id)
        .single()

    if (!profile?.parish_id) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold mb-2">Farnosť nebola nájdená</h1>
                <p className="text-muted-foreground">Nie ste priradený k žiadnej farnosti.</p>
            </div>
        )
    }

    return (
        <div className="h-[calc(100vh-8rem)]">
            {/* Header is handled inside editor layout or we can add it here if needed */}
            <div className="mb-4">
                <h1 className="text-2xl font-bold tracking-tight">Príprava Kázne</h1>
                <p className="text-muted-foreground">Váš AI asistent je pripravený.</p>
            </div>

            <SermonEditor
                parishId={profile.parish_id}
                parishName={(profile.parish as any)?.name || 'Vaša farnosť'}
                subscriptionTier={(profile.parish as any)?.subscription_tier || 'free'}
            />
        </div>
    )
}
