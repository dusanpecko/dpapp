import { createClient } from '@/lib/supabase/server'
import { getPriests } from '@/actions/reservations'
import AvailabilityClient from '@/components/dashboard/reservations/settings/AvailabilityClient'

export default async function AvailabilitySettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const priests = await getPriests(profile.parish_id)

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Bežná dostupnosť</h3>
                <p className="text-sm text-muted-foreground">
                    Nastavte, v ktoré dni a časy sú kňazi štandardne dostupní pre rezervácie.
                </p>
            </div>
            <AvailabilityClient priests={priests} />
        </div>
    )
}
