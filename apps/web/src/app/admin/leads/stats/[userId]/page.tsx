import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronLeft } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge'

export default async function UserStatsPage(props: {
    params: Promise<{ userId: string }>
    searchParams: Promise<{ month?: string }>
}) {
    const params = await props.params
    const searchParams = await props.searchParams
    const supabase = await createClient()

    // 1. Get User Profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', params.userId)
        .single()

    if (!profile) {
        return <div>User not found</div>
    }

    // 2. Get All Sessions
    const { data: sessions } = await supabase
        .from('work_sessions')
        .select('*')
        .eq('user_id', params.userId)
        .order('started_at', { ascending: false })

    // 3. Aggregate Monthly Stats
    const monthlyStats: Record<string, { minutes: number, count: number, sessions: any[] }> = {}

    sessions?.forEach(session => {
        const date = new Date(session.started_at)
        const key = format(date, 'yyyy-MM') // 2024-02

        if (!monthlyStats[key]) {
            monthlyStats[key] = { minutes: 0, count: 0, sessions: [] }
        }
        monthlyStats[key].minutes += (session.duration_minutes || 0)
        monthlyStats[key].count += 1
        monthlyStats[key].sessions.push(session)
    })

    // Sort months descending
    const sortedMonths = Object.keys(monthlyStats).sort((a, b) => b.localeCompare(a))

    // Helper
    function formatDuration(minutes: number) {
        if (minutes < 60) return `${minutes}m`
        return `${(minutes / 60).toFixed(1)}h`
    }

    const activeMonth = searchParams.month || sortedMonths[0]
    const activeSessions = monthlyStats[activeMonth]?.sessions || []

    return (
        <div className="space-y-6 max-w-5xl mx-auto py-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/leads/stats">
                        <ChevronLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">
                        {profile.first_name} {profile.last_name || ''}
                    </h1>
                    <p className="text-muted-foreground">{profile.email}</p>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Monthly Overview Table */}
                <Card className="md:col-span-1 h-fit">
                    <CardHeader>
                        <CardTitle>Mesačný prehľad</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mesiac</TableHead>
                                    <TableHead className="text-right">Hodiny</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedMonths.map(month => {
                                    const stats = monthlyStats[month]
                                    const [year, monthNum] = month.split('-')
                                    const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleString('sk', { month: 'long' })
                                    const isSelected = month === activeMonth

                                    return (
                                        <TableRow key={month} className={isSelected ? 'bg-muted/50' : ''}>
                                            <TableCell>
                                                <Link href={`/admin/leads/stats/${params.userId}?month=${month}`} className="block w-full h-full font-medium capitalize hover:underline">
                                                    {monthName} {year}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatDuration(stats.minutes)}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                                {sortedMonths.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-center text-muted-foreground py-4">
                                            Žiadne dáta
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Detailed Sessions List */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="capitalize">
                            Detail: {activeMonth ? new Date(activeMonth).toLocaleString('sk', { month: 'long', year: 'numeric' }) : 'Vyberte mesiac'}
                        </CardTitle>
                        <CardDescription>
                            Celkovo {activeSessions.length} sessions, {formatDuration(monthlyStats[activeMonth]?.minutes || 0)}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {activeSessions.map((session: any, i) => (
                                <div key={i} className="flex flex-col gap-2 p-4 border rounded-lg bg-slate-50/50">
                                    <div className="flex items-center justify-between">
                                        <div className="font-medium text-slate-900">
                                            {format(new Date(session.started_at), 'd. MMMM, HH:mm', { locale: sk })}
                                            <span className="mx-2 text-slate-300">|</span>
                                            <span className="font-mono text-sm">{formatDuration(session.duration_minutes || 0)}</span>
                                        </div>
                                    </div>

                                    {/* Activities Tags */}
                                    {session.activities && Array.isArray(session.activities) && session.activities.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {session.activities.map((act: string, idx: number) => (
                                                <Badge key={idx} variant="secondary" className="px-2 py-0.5 text-xs font-normal">
                                                    {act}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}

                                    {/* Notes */}
                                    {session.notes && (
                                        <p className="text-sm text-muted-foreground bg-white p-2 rounded border border-slate-100">
                                            {session.notes}
                                        </p>
                                    )}
                                </div>
                            ))}
                            {activeSessions.length === 0 && (
                                <p className="text-center text-muted-foreground py-8">
                                    V tomto mesiaci nie sú žiadne záznamy.
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
