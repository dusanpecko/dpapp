import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Calendar, Clock, HeartHandshake } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default async function SchedulesPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    if (!profile?.parish_id) redirect('/dashboard')

    // Fetch existing status
    const { data: schedules } = await supabase
        .from('parish_schedules')
        .select('type, is_active, updated_at')
        .eq('parish_id', profile.parish_id)

    const scheduleMap = new Map((schedules || []).map(s => [s.type, s]))

    const SCHEDULE_TYPES = [
        {
            id: 'mass',
            title: 'Sväté omše',
            description: 'Týždenný rozpis svätých omší a úmyslov.',
            icon: Calendar,
            color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30',
        },
        {
            id: 'office',
            title: 'Úradné hodiny',
            description: 'Kedy vás môžu farníci zastihnúť v kancelárii.',
            icon: Clock,
            color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30',
        },
        {
            id: 'confession',
            title: 'Spovedanie',
            description: 'Časy vysluhovania sviatosti zmierenia.',
            icon: HeartHandshake, // Or MessageCircle? Or Ear? HeartHandshake seems friendly.
            color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30',
        }
    ]

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Farský rozvrh</h1>
                <p className="text-muted-foreground">Spravujte časy svätých omší, úradných hodín a spovedania.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SCHEDULE_TYPES.map((type) => {
                    const status = scheduleMap.get(type.id)
                    const isActive = status?.is_active ?? true // Default to true if not found? Or false? Let's say user needs to init.
                    // But editor defaults to active=true. 

                    return (
                        <Link
                            key={type.id}
                            href={`/dashboard/schedules/${type.id}`}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white dark:bg-slate-900 p-6 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-blue-500/50"
                        >
                            <div className="space-y-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${type.color} mb-2`}>
                                    <type.icon className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-bold text-xl group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{type.title}</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {type.description}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                                <div className="flex items-center gap-2">
                                    {status ? (
                                        <Badge variant={status.is_active ? 'default' : 'secondary'} className={status.is_active ? 'bg-green-500 hover:bg-green-600' : ''}>
                                            {status.is_active ? 'Zverejnené' : 'Skryté'}
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="text-muted-foreground border-dashed">
                                            Nenastavené
                                        </Badge>
                                    )}
                                </div>
                                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                                </div>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
