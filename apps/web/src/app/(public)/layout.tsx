"use client";

import Link from 'next/link'
import { PublicFooter } from '@/components/public/PublicFooter'

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-[var(--color-background)] flex flex-col">
            {/* Header */}
            <header className="border-b border-[var(--color-border)] sticky top-0 bg-white/80 backdrop-blur-md z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link href="/" className="flex items-center gap-2">
                            <span className="text-2xl">⛪</span>
                            <span className="font-bold text-xl">Parochia.one</span>
                        </Link>
                        <nav className="hidden md:flex items-center gap-6">
                            <Link href="/#features" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition">
                                Funkcie
                            </Link>
                            <Link href="/#pricing" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition">
                                Cenník
                            </Link>
                            <Link href="/contact" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition">
                                Kontakt
                            </Link>
                            <Link href="/login" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition">
                                Prihlásiť sa
                            </Link>
                            <Link
                                href="/register"
                                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-dark)] transition shadow-lg shadow-[var(--color-primary)]/20"
                            >
                                Začať zadarmo
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {children}
            </main>

            {/* Footer */}
            <PublicFooter />
        </div>
    )
}
