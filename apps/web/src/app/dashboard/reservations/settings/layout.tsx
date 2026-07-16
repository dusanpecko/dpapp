'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Calendar, Settings, Users, DoorOpen, Calculator, CalendarClock } from 'lucide-react'

const settingsTabs = [
    { name: 'Miestnosti', href: '/dashboard/reservations/settings/rooms', icon: DoorOpen },
    { name: 'Typy rezervácií', href: '/dashboard/reservations/settings/types', icon: Calculator },
    { name: 'Kňazi', href: '/dashboard/reservations/settings/priests', icon: Users },
    { name: 'Dostupnosť', href: '/dashboard/reservations/settings/availability', icon: CalendarClock },
    { name: 'Výnimky', href: '/dashboard/reservations/settings/exceptions', icon: Calendar },
]

export default function ReservationSettingsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between border-b pb-4">
                <div className="flex items-center gap-2 text-lg font-medium text-slate-900">
                    <Settings className="w-5 h-5" />
                    <h2>Nastavenia systému</h2>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                <aside className="md:w-64 shrink-0">
                    <nav className="flex flex-col gap-1">
                        {settingsTabs.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50 border-l-4 border-blue-600 rounded-l-sm"
                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-50 dark:hover:bg-slate-800"
                                    )}
                                >
                                    <Icon className={cn("w-4 h-4", isActive ? "text-blue-600" : "text-slate-400")} />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </aside>
                <div className="flex-1">
                    {children}
                </div>
            </div>
        </div>
    )
}
