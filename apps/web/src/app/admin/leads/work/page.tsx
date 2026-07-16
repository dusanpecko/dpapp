import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { WorkTimer } from '@/components/admin/leads/WorkTimer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { StatusBadge } from '@/components/admin/leads/StatusBadge'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'

export default async function WorkDashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // 1. Get active session
    const { data: activeSession } = await supabase
        .from('work_sessions')
        .select('*')
        .eq('user_id', user.id)
        .is('ended_at', null)
        .single()

    // 2. Get today's stats
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayIso = today.toISOString()

    // Sessions today
    const { data: todaySessions } = await supabase
        .from('work_sessions')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', todayIso)

    const totalMinutes = todaySessions?.reduce((acc, sess) => acc + (sess.duration_minutes || 0), 0) || 0
    // Add current session minutes roughly if active? 
    // Usually backend calculates finalized duration. 
    // We display finished minutes + timer is separate.

    // Leads added today
    const { count: leadsCount } = await supabase
        .from('parish_leads')
        .select('id', { count: 'exact', head: true })
        .eq('added_by', user.id)
        .gte('created_at', todayIso)

    // My recent leads
    const { data: recentLeads } = await supabase
        .from('parish_leads')
        .select('*')
        .eq('added_by', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

    const stats = {
        totalMinutes: totalMinutes,
        leadsAdded: leadsCount || 0,
        sessionsCount: todaySessions?.length || 0
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto py-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Moja práca</h1>
                    <p className="text-muted-foreground mt-1">
                        Vitaj, {user.email}. Nezabudni si zapnúť časovač.
                    </p>
                </div>
            </div>

            <WorkTimer
                activeSessionId={activeSession?.id}
                startedAt={activeSession?.started_at}
                todayStats={stats}
            />

            <div className="grid gap-6 md:grid-cols-2 mt-8">
                <Card className="h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg font-medium">Naposledy pridané</CardTitle>
                        <Button asChild size="sm">
                            <Link href="/admin/leads/new">
                                <Plus className="w-4 h-4 mr-2" />
                                Pridať farnosť
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentLeads?.length === 0 && (
                                <p className="text-sm text-muted-foreground">Zatiaľ žiadne pridané farnosti.</p>
                            )}
                            {recentLeads?.map(lead => (
                                <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900/50">
                                    <div className="min-w-0">
                                        <div className="font-medium truncate">{lead.name}</div>
                                        <div className="text-xs text-muted-foreground truncate">{lead.city}</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={lead.status} />
                                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                            <Link href={`/admin/leads/${lead.id}`}>
                                                <span className="sr-only">Upraviť</span>
                                                ✏️
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-medium">História sessions (Dnes)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {todaySessions?.length === 0 && (
                                <p className="text-sm text-muted-foreground">Zatiaľ žiadne ukončené sessions dnes.</p>
                            )}
                            {todaySessions?.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()).map(session => (
                                <div key={session.id} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                                    <div>
                                        <span className="font-medium text-blue-600">
                                            {format(new Date(session.started_at), 'HH:mm')}
                                        </span>
                                        <span className="mx-2 text-muted-foreground">→</span>
                                        <span className="font-medium text-slate-600">
                                            {session.ended_at ? format(new Date(session.ended_at), 'HH:mm') : 'Prebieha'}
                                        </span>
                                    </div>
                                    <div className="font-mono">
                                        {session.duration_minutes ? `${session.duration_minutes} min` : '-'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
