import { createClient } from '@/lib/supabase/server'
import { getAllIntentions } from '@/app/actions/intentions'
import { IntentionManager } from '@/components/dashboard/intentions/IntentionManager'
import { redirect } from 'next/navigation'

export default async function IntentionsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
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

    const intentions = await getAllIntentions(profile.parish_id)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Modlitebná stena</h1>
                    <p className="text-muted-foreground mt-1">Moderovanie a správa úmyslov modlitieb.</p>
                </div>
            </div>

            <IntentionManager
                initialIntentions={intentions as any}
            />
        </div>
    )
}
