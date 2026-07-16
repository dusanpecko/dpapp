import { createClient } from '@/lib/supabase/server'
import { getPriests, getExceptions } from '@/actions/reservations'
import ExceptionsClient from '@/components/dashboard/reservations/settings/ExceptionsClient'

export default async function ExceptionsSettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const priests = await getPriests(profile.parish_id)
    const exceptions = await getExceptions(profile.parish_id)

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Výnimky z dostupnosti</h3>
                <p className="text-sm text-muted-foreground">
                    Nastavte dni voľna, dovolenky alebo iné výnimky, kedy kňazi nie sú dostupní napriek bežnému rozvrhu.
                </p>
            </div>
            <ExceptionsClient priests={priests} exceptions={exceptions} />
        </div>
    )
}
