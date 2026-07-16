import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, Calendar, MapPin, Clock, MoreVertical, Edit, Trash2, Copy, Globe } from 'lucide-react'
import { formatTime } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { EventRowActions } from '@/components/dashboard/events/EventRowActions'

import type { Event } from '@/types/database'

export default async function EventsPage({
    searchParams
}: {
    searchParams: Promise<{ filter?: string }>
}) {
    const { filter: rawFilter } = await searchParams
    const filter = rawFilter || 'upcoming'

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: rawProfile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (rawProfile as { parish_id: string })?.parish_id
    if (!parishId) redirect('/dashboard')

    const now = new Date().toISOString()

    let query = supabase
        .from('events')
        .select('*')
        .eq('parish_id', parishId)

    if (filter === 'upcoming') {
        query = query.gte('start_datetime', now).order('start_datetime', { ascending: true })
    } else if (filter === 'past') {
        query = query.lt('start_datetime', now).order('start_datetime', { ascending: false })
    } else {
        query = query.order('start_datetime', { ascending: false })
    }

    const { data: rawEvents, error } = await query
    const events = rawEvents as Event[]

    if (error) {
        console.error(error)
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
                        <Calendar className="w-8 h-8 text-blue-500" />
                        Udalosti
                    </h1>
                    <p className="text-muted-foreground">Správa kalendára a spoločenských akcií farnosti.</p>
                </div>
                <Link href="/dashboard/events/new">
                    <Button className="rounded-xl shadow-lg shadow-blue-500/20">
                        <Plus className="w-4 h-4 mr-2" />
                        Nová udalosť
                    </Button>
                </Link>
            </div>

            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-px">
                <Link
                    href="/dashboard/events?filter=upcoming"
                    className={`px-4 py-2 text-sm font-medium transition-colors relative ${filter === 'upcoming' ? 'text-blue-600' : 'text-muted-foreground hover:text-slate-900 dark:hover:text-slate-100'}`}
                >
                    Nadchádzajúce
                    {filter === 'upcoming' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                </Link>
                <Link
                    href="/dashboard/events?filter=past"
                    className={`px-4 py-2 text-sm font-medium transition-colors relative ${filter === 'past' ? 'text-blue-600' : 'text-muted-foreground hover:text-slate-900 dark:hover:text-slate-100'}`}
                >
                    Minulé
                    {filter === 'past' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                </Link>
                <Link
                    href="/dashboard/events?filter=all"
                    className={`px-4 py-2 text-sm font-medium transition-colors relative ${filter === 'all' ? 'text-blue-600' : 'text-muted-foreground hover:text-slate-900 dark:hover:text-slate-100'}`}
                >
                    Všetky
                    {filter === 'all' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {(events || []).map((event) => (
                    <div
                        key={event.id}
                        className="group bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 transition-all hover:shadow-md hover:border-blue-500/30 flex items-center gap-6"
                    >
                        {/* Date indicator */}
                        <div className="flex-shrink-0 w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 transition-colors group-hover:bg-blue-50 group-hover:border-blue-100 dark:group-hover:bg-blue-900/20 dark:group-hover:border-blue-800/50">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-tight">
                                {new Date(event.start_datetime).toLocaleDateString('sk-SK', { month: 'short' })}
                            </span>
                            <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                                {new Date(event.start_datetime).getDate()}
                            </span>
                        </div>

                        <div className="flex-grow min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold text-lg truncate text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {event.title}
                                </h3>
                                {!event.published && (
                                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-[10px] h-4">Draft</Badge>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {event.all_day ? 'Celý deň' : formatTime(event.start_datetime)}
                                </div>
                                {event.location && (
                                    <div className="flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[200px]">{event.location}</span>
                                    </div>
                                )}
                                {event.recurrence_rule && (
                                    <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                                        <span className="text-xs font-bold uppercase tracking-wider">Pravidelne</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {(event.linked_article_id || event.linked_component_id || event.external_link) && (
                                <div className="flex -space-x-1 pr-2">
                                    <Globe className="w-5 h-5 text-slate-300 dark:text-slate-700" />
                                </div>
                            )}

                            <EventRowActions event={event} />
                        </div>
                    </div>
                ))}

                {(!events || events.length === 0) && (
                    <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
                        <div className="bg-white dark:bg-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100 dark:border-slate-700">
                            <Calendar className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Žiadne udalosti nenájdené</h3>
                        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                            {filter === 'upcoming'
                                ? 'V najbližšej dobe nie sú naplánované žiadne udalosti.'
                                : 'V histórii sa nenachádzajú žiadne udalosti.'}
                        </p>
                        <Link href="/dashboard/events/new">
                            <Button className="rounded-xl px-8 py-6 h-auto text-base">
                                <Plus className="w-5 h-5 mr-3" />
                                Vytvoriť prvú udalosť
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
