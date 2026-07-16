import { createClient } from '@/lib/supabase/server'
import { getGlobalAnalytics } from '@/actions/umami'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Layout, FileText, Globe, Settings } from 'lucide-react'
import { getPlatformSettings } from './actions'
import { PlatformMaintenanceCard } from '@/components/admin/PlatformMaintenanceCard'

export default async function AdminDashboardPage() {
    const supabase = await createClient()
    const analytics = await getGlobalAnalytics()
    const platformSettingsRaw = await getPlatformSettings()
    const platformSettings = {
        maintenance_mode: !!platformSettingsRaw.maintenance_mode,
        maintenance_password: platformSettingsRaw.maintenance_password || ''
    }

    // Štatistiky platformy
    const [
        { count: parishesCount },
        { count: usersCount },
        { count: postsCount }
    ] = await Promise.all([
        supabase.from('parishes').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('posts').select('*', { count: 'exact', head: true })
    ])

    const stats = [
        { title: 'Farnosti', value: parishesCount || 0, icon: Layout },
        { title: 'Používatelia', value: usersCount || 0, icon: Users },
        { title: 'Príspevky', value: postsCount || 0, icon: FileText },
        { title: 'Návštevnosť Dnes', value: analytics.summary.today, icon: Globe },
    ]

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Prehľad platformy</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, i) => (
                    <Card key={i}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium uppercase text-[var(--color-muted)]">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-4 w-4 text-[var(--color-muted)]" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PlatformMaintenanceCard initialSettings={platformSettings} />

                <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-[var(--color-border)] shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <Settings className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold">Posledné registrácie</h3>
                    </div>
                    <p className="text-[var(--color-muted)]">Zatiaľ žiadne dáta...</p>
                </div>
            </div>
        </div>
    )
}
