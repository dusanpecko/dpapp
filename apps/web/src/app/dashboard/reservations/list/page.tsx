import { createClient } from '@/lib/supabase/server'
import { getReservations } from '@/actions/reservations'
import ReservationsListClient from '@/components/dashboard/reservations/ReservationsListClient'
import { subMonths, addMonths, format, startOfMonth, endOfMonth } from 'date-fns'

export default async function ReservationsListPage(props: { searchParams: Promise<{ date?: string }> }) {
    const searchParams = await props.searchParams
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    // List view usually shows a Month or specific range. Let's do Month by default.
    const dateParam = searchParams.date || format(new Date(), 'yyyy-MM-dd')
    const date = new Date(dateParam)

    const startDate = format(startOfMonth(date), 'yyyy-MM-dd')
    const endDate = format(endOfMonth(date), 'yyyy-MM-dd')

    const reservations = await getReservations(profile.parish_id, startDate, endDate)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Zoznam rezervácií</h2>
                    <p className="text-muted-foreground">Tabuľkový prehľad pre {format(date, 'MMMM yyyy')}</p>
                </div>
                {/* Add Month Navigation Here if needed, for now just basic */}
            </div>

            <ReservationsListClient reservations={reservations} />
        </div>
    )
}
