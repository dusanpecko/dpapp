import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'

export const metadata: Metadata = {
    title: 'Dashboard',
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Načítaj profil používateľa
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, parishes(*)')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parish = (profile as any)?.parishes as { name: string, subscription_tier: string } | null
    const subscriptionTier = parish?.subscription_tier || 'free'

    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            {/* Sidebar Client Component */}
            <DashboardSidebar
                userEmail={user.email}
                profile={profile}
                parishName={parish?.name}
                parishId={(profile as any)?.parish_id}
                subscriptionTier={subscriptionTier}
            />

            {/* Main content wrapper to offset fixed sidebar */}
            <div className="flex-1 flex flex-col ml-64">
                {/* Header */}
                <header className="h-16 bg-white dark:bg-[#1A1A1A] border-b border-[var(--color-border)] flex items-center justify-between px-6">
                    <div>
                        {/* Breadcrumb alebo title */}
                    </div>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            target="_blank"
                            className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                        >
                            Zobraziť stránku →
                        </Link>
                        <form action="/api/auth/logout" method="POST">
                            <button
                                type="submit"
                                className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                            >
                                Odhlásiť sa
                            </button>
                        </form>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
