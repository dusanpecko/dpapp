import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    // Načítaj profil a štatistiky
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, parishes(*)')
        .eq('id', user?.id || '')
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parishId = (profile as any)?.parish_id

    // Počty pre dashboard (ak má farnosť)
    let stats = { posts: 0, events: 0, masses: 0, subscribers: 0 }

    if (parishId) {
        const [postsCount, eventsCount, massesCount] = await Promise.all([
            supabase.from('posts').select('id', { count: 'exact', head: true }).eq('parish_id', parishId),
            supabase.from('events').select('id', { count: 'exact', head: true }).eq('parish_id', parishId),
            supabase.from('masses').select('id', { count: 'exact', head: true }).eq('parish_id', parishId),
        ])

        stats = {
            posts: postsCount.count || 0,
            events: eventsCount.count || 0,
            masses: massesCount.count || 0,
            subscribers: 0,
        }
    }

    return (
        <div>
            {/* Page header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-[var(--color-muted)] mt-1">
                    Vitajte späť{(profile as any)?.first_name ? `, ${(profile as any).first_name}` : ''}!
                </p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    icon="📝"
                    label="Príspevky"
                    value={stats.posts}
                    href="/dashboard/posts"
                />
                <StatCard
                    icon="📅"
                    label="Udalosti"
                    value={stats.events}
                    href="/dashboard/events"
                />
                <StatCard
                    icon="⛪"
                    label="Sv. omše"
                    value={stats.masses}
                    href="/dashboard/masses"
                />
                <StatCard
                    icon="📧"
                    label="Odberatelia"
                    value={stats.subscribers}
                    href="/dashboard/newsletter"
                />
            </div>

            {/* Quick actions */}
            <div className="mb-8">
                <h2 className="text-xl font-bold mb-4">Rýchle akcie</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <QuickAction
                        icon="📝"
                        title="Nový príspevok"
                        description="Pridať aktualitu alebo oznam"
                        href="/dashboard/posts/new"
                    />
                    <QuickAction
                        icon="📅"
                        title="Nová udalosť"
                        description="Vytvoriť farskú akciu"
                        href="/dashboard/events/new"
                    />
                    <QuickAction
                        icon="🤖"
                        title="AI Builder"
                        description="Generovať stránku pomocou AI"
                        href="/dashboard/ai-builder"
                    />
                </div>
            </div>

            {/* Empty state ak nemá farnosť */}
            {!parishId && (
                <div className="bg-[var(--color-secondary)]/10 border border-[var(--color-secondary)] rounded-xl p-6 text-center">
                    <span className="text-4xl mb-4 block">🏠</span>
                    <h3 className="text-xl font-bold mb-2">Žiadna farnosť</h3>
                    <p className="text-[var(--color-muted)] mb-4">
                        Zatiaľ nie ste priradený k žiadnej farnosti. Kontaktujte administrátora.
                    </p>
                </div>
            )}
        </div>
    )
}

// Stat Card component
function StatCard({
    icon,
    label,
    value,
    href
}: {
    icon: string
    label: string
    value: number
    href: string
}) {
    return (
        <a
            href={href}
            className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition"
        >
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">{icon}</span>
                </div>
                <div>
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="text-[var(--color-muted)] text-sm">{label}</p>
                </div>
            </div>
        </a>
    )
}

// Quick Action component
function QuickAction({
    icon,
    title,
    description,
    href
}: {
    icon: string
    title: string
    description: string
    href: string
}) {
    return (
        <a
            href={href}
            className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg hover:border-[var(--color-primary)] transition group"
        >
            <span className="text-3xl mb-3 block">{icon}</span>
            <h3 className="font-bold mb-1 group-hover:text-[var(--color-primary)] transition">
                {title}
            </h3>
            <p className="text-sm text-[var(--color-muted)]">{description}</p>
        </a>
    )
}
