import { createClient } from '@/lib/supabase/server'
import { getLibraryFiles } from '@/actions/ai-library'
import { AIKnowledgeBase } from '@/components/dashboard/ai/AIKnowledgeBase'
import { redirect } from 'next/navigation'

export default async function AILibraryPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id, parish:parishes(subscription_tier)')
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

    const files = await getLibraryFiles(profile.parish_id)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">AI Knižnica</h1>
                    <p className="text-muted-foreground mt-1">Správa vedomostí, z ktorých sa váš asistent učí.</p>
                </div>
            </div>

            <AIKnowledgeBase
                parishId={profile.parish_id}
                initialFiles={files}
                subscriptionTier={(profile.parish as any)?.subscription_tier || 'free'}
            />
        </div>
    )
}
