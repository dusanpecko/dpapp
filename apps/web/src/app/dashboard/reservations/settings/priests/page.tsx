import { createClient } from '@/lib/supabase/server'
import { getPriests } from '@/actions/reservations'
import PriestsClient from '@/components/dashboard/reservations/settings/PriestsClient'

export default async function PriestsSettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const priests = await getPriests(profile.parish_id)

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Kňazi a vysluhovatelia</h3>
                <p className="text-sm text-muted-foreground">
                    Zoznam osôb, ktoré sú dostupné pre rezervácie. Tu môžete nastaviť aj ich kontaktné údaje.
                </p>
            </div>
            <PriestsClient priests={priests} parishId={profile.parish_id} />
        </div>
    )
}
