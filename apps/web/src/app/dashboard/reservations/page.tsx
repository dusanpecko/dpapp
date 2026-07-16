import { createClient } from '@/lib/supabase/server'
import { getReservations } from '@/actions/reservations'
import ReservationsCalendar from '@/components/dashboard/reservations/ReservationsCalendar'
import { startOfWeek, endOfWeek, format } from 'date-fns'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Settings, List } from 'lucide-react'

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()

    if (!profile?.parish_id) return <div>Parish not found</div>

    const { date: dateParamValue } = await searchParams
    // Determine date range from searchParams or default to current week
    const dateParam = dateParamValue || format(new Date(), 'yyyy-MM-dd')
    const date = new Date(dateParam)

    const startDate = format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd')
    const endDate = format(endOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd')

    const reservations = await getReservations(profile.parish_id, startDate, endDate)

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Rezervácie</h2>
                    <p className="text-muted-foreground">Prehľad a správa rezervácií.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" asChild>
                        <Link href="/dashboard/reservations/list">
                            <List className="w-4 h-4 mr-2" />
                            Zoznam
                        </Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/dashboard/reservations/settings/rooms">
                            <Settings className="w-4 h-4 mr-2" />
                            Nastavenia
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="flex-1">
                <ReservationsCalendar reservations={reservations} currentDate={date} />
            </div>
        </div>
    )
}
