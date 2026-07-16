import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { StatusBadge } from '@/components/admin/leads/StatusBadge'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import Link from 'next/link'

export default async function StatsPage() {
    const supabase = await createClient()

    // 1. Leads by Status
    const { data: leads } = await supabase
        .from('parish_leads')
        .select('status, id, diocese, city')

    const statusCounts = leads?.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1
        return acc
    }, {} as Record<string, number>) || {}

    // 2. Leads by Diocese
    const dioceseCounts = leads?.reduce((acc, lead) => {
        const d = lead.diocese || 'Nezadaná'
        acc[d] = (acc[d] || 0) + 1
        return acc
    }, {} as Record<string, number>) || {}

    // 3. Work Sessions (Last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data: sessions, error: workSessionsError } = await supabase
        .from('work_sessions')
        .select('*, user:profiles(email, first_name, last_name)')
        .gte('started_at', thirtyDaysAgo.toISOString())
        .order('started_at', { ascending: false })

    // Agregácia podľa študenta
    const studentStats = sessions?.reduce((acc, session) => {
        const userId = session.user_id
        if (!acc[userId]) {
            acc[userId] = {
                userId: userId,
                name: session.user?.first_name ? `${session.user.first_name} ${session.user.last_name || ''}` : session.user?.email || 'Unknown',
                totalMinutes: 0,
                sessionsCount: 0,
                lastActive: session.started_at
            }
        }
        acc[userId].totalMinutes += (session.duration_minutes || 0)
        acc[userId].sessionsCount += 1
        return acc
    }, {} as Record<string, any>)

    const students = Object.values(studentStats || {}).sort((a: any, b: any) => b.totalMinutes - a.totalMinutes)

    const totalMinutes = sessions?.reduce((acc, s) => acc + (s.duration_minutes || 0), 0) || 0

    function formatDuration(minutes: number) {
        if (minutes < 60) return `${minutes}m`
        return `${(minutes / 60).toFixed(1)}h`
    }

    const totalLeads = leads?.length || 0

    return (
        <div className="space-y-6 max-w-5xl mx-auto py-6">
            <h1 className="text-3xl font-bold">Štatistiky a Prehľad</h1>

            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Celkovo farností</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{totalLeads}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Kontaktovaných</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">
                            {(statusCounts['contacted'] || 0) + (statusCounts['followup'] || 0) + (statusCounts['demo'] || 0)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {Math.round((((statusCounts['contacted'] || 0) + (statusCounts['followup'] || 0) + (statusCounts['demo'] || 0)) / totalLeads) * 100)}% z databázy
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Odpracované hodiny (30 dní)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">
                            {formatDuration(totalMinutes)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Stav oslovenia</CardTitle>
                        <CardDescription>Rozdelenie databázy podľa statusu</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {Object.entries(statusCounts).map(([status, count]) => (
                                <div key={status} className="flex items-center justify-between">
                                    <StatusBadge status={status} />
                                    <span className="font-mono font-bold">{count}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Podľa diecézy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                            {Object.entries(dioceseCounts).sort((a, b) => b[1] - a[1]).map(([diocese, count]) => (
                                <div key={diocese} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                    <span className="text-sm">{diocese}</span>
                                    <span className="font-mono text-sm">{count}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Výkonnosť tímu (Top)</CardTitle>
                    <CardDescription>Aktivita za posledných 30 dní</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        {students.map((student: any, i) => (
                            <Link key={i} href={`/admin/leads/stats/${student.userId}`} className="block hover:bg-slate-50 transition rounded-lg p-2 -mx-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <div className="font-medium">{student.name}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {student.sessionsCount} sessions, naposledy {format(new Date(student.lastActive), 'd.M.', { locale: sk })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-lg">{formatDuration(student.totalMinutes)}</div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Posledné aktivity</CardTitle>
                    <CardDescription>Detailný prehľad posledných sessions</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {sessions?.slice(0, 10).map((session: any, i) => (
                            <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg text-sm">
                                <div className="mb-2 sm:mb-0">
                                    <div className="font-medium">
                                        {session.user?.first_name ? `${session.user.first_name} ${session.user.last_name || ''}` : session.user?.email}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {format(new Date(session.started_at), 'd.M. HH:mm', { locale: sk })} ({formatDuration(session.duration_minutes || 0)})
                                    </div>
                                </div>
                                <div className="flex-1 sm:mx-4">
                                    {session.activities && Array.isArray(session.activities) && session.activities.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {session.activities.map((act: string, idx: number) => (
                                                <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">
                                                    {act}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-muted-foreground text-xs italic">- bez popisu -</span>
                                    )}
                                    {session.notes && (
                                        <div className="text-xs text-muted-foreground mt-1">
                                            Default: {session.notes}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div >
    )
}
