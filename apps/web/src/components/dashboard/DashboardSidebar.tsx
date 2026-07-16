'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, ChevronRight, LayoutDashboard, FileText, Settings, Layers, Box, Church, Calendar, Image as ImageIcon, Video, Mail, Component } from 'lucide-react'
import { TIER_CONFIG } from '@/lib/config/subscriptions'
import { Lock } from 'lucide-react'

// Define sidebar configuration
// Using Lucide icons for consistency if available, falling back to emojis if preferred or mixed.
// User used emojis in layout.tsx, but Lucide icons are more standard in shadcn apps. 
// I will stick to emojis for now to match previous style, or mix?
// Actually, let's stick to valid JSX elements or strings. 
// The previous code used strings like '📊'. I will keep that for now to avoid needing extra deps/imports if not verified, 
// BUT standardizing on Lucide icons (which are likely installed with shadcn) is better for a premium look.
// I will try to use the emojis from the previous file to be safe, but wrap them in spans.

type SidebarItem = {
    href: string
    icon: string
    label: string
    locked?: boolean
}

type SidebarGroup = {
    label: string
    items: SidebarItem[]
    collapsible?: boolean
    defaultOpen?: boolean
}



interface DashboardSidebarProps {
    userEmail: string | undefined
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    profile: any
    parishName: string | undefined
    parishId: string | undefined
    subscriptionTier: string
}

const getSidebarConfig = (parishId: string | undefined, subscriptionTier: string = 'free'): SidebarGroup[] => {
    const isNewsletterEnabled = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG]?.features?.newsletter ?? false


    return [
        {
            label: 'Hlavné',
            items: [
                { href: '/dashboard', icon: '🏠', label: 'Prehľad' },
                { href: '/dashboard/analytics', icon: '📊', label: 'Analytika' },
                { href: '/dashboard/posts', icon: '📝', label: 'Príspevky' },
                { href: '/dashboard/pages', icon: '📄', label: 'Stránky' },
                { href: '/dashboard/pages/menu', icon: '🗺️', label: 'Navigačné Menu' },
            ],
            collapsible: false
        },
        {
            label: 'AI Magisterium',
            items: [
                { href: '/dashboard/ai-builder/assistants/sermon', icon: '✨', label: 'Kazateľský asistent' },
                { href: '/dashboard/ai-builder/library', icon: '📚', label: 'AI Knižnica' },
            ],
            collapsible: false
        },
        {
            label: 'Komponenty',
            items: [
                { href: '/dashboard/widgets', icon: '🧩', label: 'Pätička & Widgety' },
                { href: '/dashboard/reservations', icon: '📆', label: 'Rezervácie' },
                { href: '/dashboard/adoration', icon: '🙏', label: 'Adorácie' },
                { href: '/dashboard/sacraments', icon: '🕊️', label: 'Sviatosti' },
                { href: '/dashboard/schedules', icon: '📅', label: 'Farský rozvrh' },
                { href: '/dashboard/announcements', icon: '📢', label: 'Farské oznamy' },
                { href: '/dashboard/events', icon: '📅', label: 'Udalosti' },
                { href: '/dashboard/gallery', icon: '📸', label: 'Galéria' },
                { href: '/dashboard/intentions', icon: '🙏', label: 'Modlitebná stena' },
                { href: '/dashboard/media', icon: '🖼️', label: 'Médiá' },
                {
                    href: '/dashboard/newsletter',
                    icon: '📧',
                    label: 'Newsletter',
                    locked: !isNewsletterEnabled
                },
                { href: '/dashboard/privacy', icon: '🛡️', label: 'Ochrana os. údajov' },
            ],
            collapsible: true, // This one should be collapsible
            defaultOpen: false // Sídce user said "schovávali", maybe collapsed by default?
        },
        {
            label: 'Nastavenia',
            items: [
                { href: '/dashboard/settings', icon: '⚙️', label: 'Nastavenia' },
            ],
            collapsible: false
        }
    ]
}

export function DashboardSidebar({ userEmail, profile, parishName, parishId, subscriptionTier = 'free' }: DashboardSidebarProps) {
    const pathname = usePathname()
    const sidebarConfig = getSidebarConfig(parishId, subscriptionTier)

    // State to track open groups. Map group label to boolean.
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {}
        sidebarConfig.forEach(g => {
            if (g.collapsible) {
                // Check if any child is active, if so, keep it open
                const hasActiveChild = g.items.some(item => pathname === item.href)
                initial[g.label] = hasActiveChild || g.defaultOpen || false
            } else {
                initial[g.label] = true
            }
        })
        return initial
    })

    const toggleGroup = (label: string) => {
        setOpenGroups(prev => ({
            ...prev,
            [label]: !prev[label]
        }))
    }

    return (
        <aside className="w-64 bg-transparent border-r border-[var(--color-border)] flex flex-col fixed inset-y-0 z-50">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-[var(--color-border)] shrink-0">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <span className="text-2xl">⛪</span>
                    <span className="font-bold text-lg">Parochia</span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 overflow-y-auto">
                <div className="space-y-4">
                    {sidebarConfig.map((group, i) => {
                        const isOpen = openGroups[group.label] !== false
                        const isCollapsible = group.collapsible

                        return (
                            <div key={i}>
                                {group.label !== 'Hlavné' && (
                                    <button
                                        onClick={isCollapsible ? () => toggleGroup(group.label) : undefined}
                                        className={`w-full flex items-center justify-between px-3 mb-2 text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider ${isCollapsible ? 'cursor-pointer hover:text-[var(--color-foreground)] transition-colors' : ''}`}
                                    >
                                        <span>{group.label}</span>
                                        {isCollapsible && (
                                            isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
                                        )}
                                    </button>
                                )}

                                {isOpen && (
                                    <ul className="space-y-1 animate-in slide-in-from-top-1 duration-200">
                                        {group.items.map((item) => {
                                            const isActive = pathname === item.href

                                            const ItemContent = (
                                                <>
                                                    <span>{item.icon}</span>
                                                    <span className="flex-1">{item.label}</span>
                                                    {item.locked && <Lock className="w-3 h-3 text-muted-foreground" />}
                                                </>
                                            )

                                            const commonClasses = `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${isActive
                                                ? 'bg-[var(--color-secondary)]/10 text-[var(--color-secondary)]'
                                                : 'text-[var(--color-muted)] hover:bg-[var(--color-border)] hover:text-[var(--color-foreground)]'
                                                }`

                                            if (item.locked) {
                                                return (
                                                    <li key={item.href}>
                                                        <div className={`${commonClasses} opacity-50 cursor-not-allowed`} title="Vyžaduje vyšší balík">
                                                            {ItemContent}
                                                        </div>
                                                    </li>
                                                )
                                            }

                                            return (
                                                <li key={item.href}>
                                                    <Link
                                                        href={item.href}
                                                        className={commonClasses}
                                                    >
                                                        {ItemContent}
                                                    </Link>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                )}
                            </div>
                        )
                    })}
                </div>
            </nav>

            {/* Parish info */}
            {parishName && (
                <div className="p-4 border-t border-[var(--color-border)] shrink-0">
                    <p className="text-xs text-[var(--color-muted)] mb-1">Farnosť</p>
                    <p className="font-medium text-sm truncate">
                        {parishName}
                    </p>
                </div>
            )}

            {/* User */}
            <div className="p-4 border-t border-[var(--color-border)] shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {profile?.first_name?.[0] || userEmail?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                            {profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}` : userEmail}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] capitalize">
                            {profile?.role || 'viewer'}
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    )
}
