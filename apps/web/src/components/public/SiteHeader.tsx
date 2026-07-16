import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

interface SiteHeaderProps {
    parish: {
        id: string
        name: string
        settings: any
    }
}

export async function SiteHeader({ parish }: SiteHeaderProps) {
    const supabase = await createClient()

    // Fetch the Main Menu
    const { data: menu } = await (supabase as any)
        .from('parish_menus')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('is_active', true)
        .eq('name', 'Main Menu')
        .single()

    const menuItems = (menu as any)?.items || [
        { id: '1', label: 'Domov', href: '/' },
        { id: '2', label: 'Oznamy', href: '/announcements' },
        { id: '3', label: 'Udalosti', href: '/events' },
    ]

    const theme = parish.settings?.theme || {
        primaryColor: '#7b2b3a',
        primaryFont: 'Inter'
    }

    return (
        <header className="border-b py-4 bg-white/80 backdrop-blur sticky top-0 z-50">
            <div className="container mx-auto px-4 flex justify-between items-center">
                <Link href="/" className="flex items-center gap-3 group">
                    {theme.logoUrl ? (
                        <img
                            src={theme.logoUrl}
                            alt={parish.name}
                            className="h-10 w-auto object-contain group-hover:scale-105 transition-transform"
                        />
                    ) : (
                        <span className="text-2xl group-hover:scale-110 transition-transform">⛪</span>
                    )}
                    <h1 className="text-xl font-bold text-slate-900 group-hover:text-[var(--color-primary)] transition-colors" style={{ fontFamily: theme.primaryFont, color: theme.primaryColor }}>
                        {parish.name}
                    </h1>
                </Link>

                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    {menuItems.map((item: any) => (
                        <Link
                            key={item.id}
                            href={item.href}
                            className="text-slate-600 hover:text-[var(--color-primary)] transition-colors"
                            style={{ color: 'inherit' }}
                            target={item.isExternal ? '_blank' : undefined}
                            rel={item.isExternal ? 'noopener noreferrer' : undefined}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {/* Mobile Menu Button (simplified for now) */}
                <button className="md:hidden p-2 text-slate-500">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="4 6h16M4 12h16m-7 6h7" />
                    </svg>
                </button>
            </div>
        </header>
    )
}
