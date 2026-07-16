import { createClient } from '@/lib/supabase/server'
import { Calendar, Clock, MapPin, Repeat, ChevronRight, Bell } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { formatTime } from '@/lib/utils'
import type { Event } from '@/types/database'

interface UpcomingEventsProps {
    parishId: string
    parishSlug: string
    maxEvents?: number
    showSubscribe?: boolean
    isCompact?: boolean
}

export async function UpcomingEvents({
    parishId,
    parishSlug,
    maxEvents = 5,
    showSubscribe = true,
    isCompact = false
}: UpcomingEventsProps) {
    const supabase = await createClient()

    const { data: events } = await supabase
        .from('events')
        .select('*')
        .eq('parish_id', parishId)
        .eq('published', true)
        .gte('start_datetime', new Date().toISOString())
        .order('start_datetime', { ascending: true })
        .limit(maxEvents)

    const upcomingEvents = (events as Event[]) || []

    if (upcomingEvents.length === 0) {
        return (
            <div className="py-12 text-center rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800">
                <Calendar className="w-10 h-10 text-slate-200 dark:text-slate-800 mx-auto mb-3" />
                <p className="text-slate-400 dark:text-slate-600 font-medium">Zatiaľ žiadne naplánované udalosti.</p>
            </div>
        )
    }

    if (isCompact) {
        return (
            <div className="space-y-3">
                {upcomingEvents.map((event) => {
                    const startDate = new Date(event.start_datetime)
                    const day = startDate.getDate()
                    const month = startDate.toLocaleDateString('sk-SK', { month: 'short' }).replace('.', '')

                    return (
                        <Link
                            key={event.id}
                            href={
                                event.linked_article_id ? `/news/${event.linked_article_id}` :
                                    event.linked_component_id ? `/${event.linked_component_id}` :
                                        event.external_link ? event.external_link :
                                            `/api/farnost/${parishSlug}/event/${event.id}.ics`
                            }
                            target={event.external_link ? "_blank" : "_self"}
                            className="flex items-center gap-3 group transition-colors hover:text-[var(--color-primary)]"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-lg flex flex-col items-center justify-center text-[10px] font-bold leading-tight group-hover:bg-[var(--color-primary)]/10">
                                <span className="uppercase text-muted-foreground group-hover:text-[var(--color-primary)]">{month}</span>
                                <span className="text-sm">{day}</span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">{event.title}</p>
                                <p className="text-[10px] text-muted-foreground">
                                    {event.all_day ? 'Celý deň' : formatTime(event.start_datetime)}
                                    {event.location && ` • ${event.location}`}
                                </p>
                            </div>
                        </Link>
                    )
                })}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-blue-500" />
                    Najbližšie udalosti
                </h2>
                {showSubscribe && (
                    <Link href={`/api/farnost/${parishSlug}/calendar.ics`} target="_blank">
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl font-semibold">
                            <Bell className="w-3.5 h-3.5 mr-2" />
                            Odoberať kalendár
                        </Button>
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4">
                {upcomingEvents.map((event) => {
                    const startDate = new Date(event.start_datetime)
                    const day = startDate.getDate()
                    const month = startDate.toLocaleDateString('sk-SK', { month: 'short' }).replace('.', '')

                    return (
                        <div
                            key={event.id}
                            className="group relative flex items-center gap-5 p-4 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:border-blue-500/30 overflow-hidden"
                        >
                            {/* Hover accent */}
                            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />

                            {/* Date box */}
                            <div className="flex-shrink-0 w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 transition-colors group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:border-blue-100 dark:group-hover:border-blue-800/50">
                                <span className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-widest mb-0.5">
                                    {month}
                                </span>
                                <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
                                    {day}
                                </span>
                            </div>

                            <div className="flex-grow min-w-0">
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                    {event.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1.5 font-medium">
                                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                                        {event.all_day ? 'Celý deň' : formatTime(event.start_datetime)}
                                    </div>
                                    {event.location && (
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                            <span className="truncate max-w-[150px]">{event.location}</span>
                                        </div>
                                    )}
                                    {event.recurrence_rule && (
                                        <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                                            <Repeat className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-black uppercase tracking-tight">Pravidelne</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex-shrink-0">
                                {event.linked_article_id || event.linked_component_id || event.external_link ? (
                                    <Link href={
                                        event.linked_article_id ? `/news/${event.linked_article_id}` :
                                            event.linked_component_id ? `/${event.linked_component_id}` :
                                                event.external_link || '#'
                                    }>
                                        <Button variant="ghost" size="icon" className="rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-all transform group-hover:scale-110">
                                            <ChevronRight className="w-5 h-5" />
                                        </Button>
                                    </Link>
                                ) : (
                                    <Link href={`/api/farnost/${parishSlug}/event/${event.id}.ics`} target="_blank">
                                        <Button variant="ghost" size="icon" title="Pridať do kalendára" className="rounded-full bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 transition-all transform group-hover:scale-110">
                                            <Calendar className="w-5 h-5" />
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="pt-2 text-center">
                <Button variant="ghost" className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-bold transition-colors rounded-xl">
                    ZOBRAZIŤ CELÝ KALENDÁR
                    <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
            </div>
        </div>
    )
}
