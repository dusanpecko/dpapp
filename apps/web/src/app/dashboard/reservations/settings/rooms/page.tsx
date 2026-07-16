import { createClient } from '@/lib/supabase/server'
import { getRooms } from '@/actions/reservations'
import RoomsClient from '@/components/dashboard/reservations/settings/RoomsClient'

export default async function RoomsSettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    // Assume parish_id is available in metadata or fetch from profile
    // For now, simplify: fetch profile to get parish_id
    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const rooms = await getRooms(profile.parish_id)

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Miestnosti a priestory</h3>
                <p className="text-sm text-muted-foreground">
                    Definujte, kde sa môžu konať rezervácie (napr. Farský úrad, Kostol, Pastoračná miestnosť).
                </p>
            </div>
            <RoomsClient rooms={rooms} parishId={profile.parish_id} />
        </div>
    )
}
