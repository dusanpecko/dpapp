'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface AdminSidebarProps {
    userRole: string
}

export function AdminSidebar({ userRole }: AdminSidebarProps) {
    const pathname = usePathname()

    const isActive = (path: string) => {
        if (path === '/admin') {
            return pathname === '/admin'
        }
        return pathname.startsWith(path)
    }

    return (
        <aside className="w-64 bg-slate-900 text-white flex flex-col">
            <div className="h-16 flex items-center px-6 border-b border-slate-800">
                <Link href="/admin" className="font-bold text-lg flex items-center gap-2">
                    <span>🛡️</span>
                    <span>Super Admin</span>
                </Link>
            </div>

            <nav className="flex-1 py-4 px-3">
                <ul className="space-y-1">
                    {(userRole === 'superadmin' || userRole === 'admin') && (
                        <>
                            {userRole === 'superadmin' && (
                                <li>
                                    <Link
                                        href="/admin"
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                            pathname === '/admin'
                                                ? "bg-slate-800 text-white"
                                                : "hover:bg-slate-800 text-slate-300"
                                        )}
                                    >
                                        <span>📊</span> Prehľad
                                    </Link>
                                </li>
                            )}
                            <li>
                                <Link
                                    href="/admin/leads"
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                        isActive('/admin/leads') && !pathname.startsWith('/admin/leads/work') && !pathname.startsWith('/admin/leads/stats')
                                            ? "bg-slate-800 text-white"
                                            : "hover:bg-slate-800 text-slate-300"
                                    )}
                                >
                                    <span>🎯</span> Leads (Farnosti)
                                </Link>
                            </li>
                            {userRole === 'superadmin' && (
                                <li>
                                    <Link
                                        href="/admin/leads/stats"
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                            isActive('/admin/leads/stats')
                                                ? "bg-slate-800 text-white"
                                                : "hover:bg-slate-800 text-slate-300"
                                        )}
                                    >
                                        <span>📈</span> Štatistiky práce
                                    </Link>
                                </li>
                            )}
                            <li className="pt-2 border-t border-slate-800 mt-2 mb-2"></li>
                            <li>
                                <Link
                                    href="/admin/parishes"
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                        isActive('/admin/parishes')
                                            ? "bg-slate-800 text-white"
                                            : "hover:bg-slate-800 text-slate-300"
                                    )}
                                >
                                    <span>⛪</span> Farnosti (Aktívne)
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/admin/users"
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                        isActive('/admin/users')
                                            ? "bg-slate-800 text-white"
                                            : "hover:bg-slate-800 text-slate-300"
                                    )}
                                >
                                    <span>👥</span> Používatelia
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/admin/settings"
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                        isActive('/admin/settings')
                                            ? "bg-slate-800 text-white"
                                            : "hover:bg-slate-800 text-slate-300"
                                    )}
                                >
                                    <span>⚙️</span> Nastavenia
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/admin/leads/work"
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg transition",
                                        isActive('/admin/leads/work')
                                            ? "bg-indigo-900/50 text-indigo-100 border border-indigo-700/50"
                                            : "hover:bg-slate-800 text-slate-300"
                                    )}
                                >
                                    <span>⏱️</span> Moja práca
                                </Link>
                            </li>
                        </>
                    )}
                </ul>
            </nav>

            <div className="p-4 border-t border-slate-800">
                <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white flex items-center gap-2">
                    <span>←</span> Späť na Dashboard
                </Link>
            </div>
        </aside>
    )
}
