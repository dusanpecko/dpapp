import { createClient } from '@/lib/supabase/server'
import { getTypes } from '@/actions/reservations'
import TypesClient from '@/components/dashboard/reservations/settings/TypesClient'

export default async function TypesSettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const types = await getTypes(profile.parish_id)

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Typy rezervácií</h3>
                <p className="text-sm text-muted-foreground">
                    Druhy služieb, ktoré ponúkate (napr. Duchovný rozhovor, Spoveď). Pre každý typ môžete nastaviť trvanie a či vyžaduje schválenie.
                </p>
            </div>
            <TypesClient types={types} parishId={profile.parish_id} />
        </div>
    )
}
