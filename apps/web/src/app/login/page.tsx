'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(event.currentTarget)

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Prihlásenie zlyhalo')
            }

            const data = await response.json()
            router.push(data.redirectTo || '/dashboard')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Nastala chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2">
                        <span className="text-3xl">⛪</span>
                        <span className="font-bold text-2xl">Parochia.one</span>
                    </Link>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-[#1A1A1A] p-8 rounded-2xl shadow-lg border border-[var(--color-border)]">
                    <h1 className="text-2xl font-bold mb-6 text-center">Prihlásenie</h1>

                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={onSubmit} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium mb-2">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                placeholder="vas@email.sk"
                                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="password" className="block text-sm font-medium">
                                    Heslo
                                </label>
                                <Link href="/forgot-password" className="text-sm text-[var(--color-primary)] hover:underline">
                                    Zabudnuté heslo?
                                </Link>
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                            />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Prihlasujem...' : 'Prihlásiť sa'}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[var(--color-border)]"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-[#1A1A1A] text-[var(--color-muted)]">
                                alebo
                            </span>
                        </div>
                    </div>

                    {/* Register link */}
                    <p className="text-center text-[var(--color-muted)]">
                        Nemáte účet?{' '}
                        <Link href="/register" className="text-[var(--color-primary)] font-medium hover:underline">
                            Zaregistrujte sa
                        </Link>
                    </p>
                </div>

                {/* Back to home */}
                <p className="text-center mt-6">
                    <Link href="/" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] text-sm">
                        ← Späť na hlavnú stránku
                    </Link>
                </p>
            </div>
        </div>
    )
}
