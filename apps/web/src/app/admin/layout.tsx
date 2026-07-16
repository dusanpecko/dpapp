import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Kontrola Superadmin alebo Student role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()


    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userRole = (profile as any)?.role

    if (userRole !== 'superadmin' && userRole !== 'admin') {
        redirect('/dashboard')
    }

    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            <AdminSidebar userRole={userRole} />

            {/* Main Content */}

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                <header className="h-16 bg-white dark:bg-[#1A1A1A] border-b border-[var(--color-border)] flex items-center justify-between px-6">
                    <h1 className="font-semibold">Administrácia platformy</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-[var(--color-muted)]">{user.email}</span>
                    </div>
                </header>
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div >
    )
}
