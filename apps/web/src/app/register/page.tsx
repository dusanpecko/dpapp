'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RegisterPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(event.currentTarget)

        // Validácia
        const password = String(formData.get('password'))
        if (password.length < 8) {
            setError('Heslo musí mať minimálne 8 znakov')
            setIsLoading(false)
            return
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Registrácia zlyhala')
            }

            setSuccess(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Nastala chyba')
        } finally {
            setIsLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-4">
                <div className="w-full max-w-md bg-white dark:bg-[#1A1A1A] p-8 rounded-2xl shadow-lg border border-[var(--color-border)] text-center">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">✉️</span>
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Skontrolujte si email</h1>
                    <p className="text-[var(--color-muted)] mb-6">
                        Poslali sme vám potvrdzovací link na váš email. Po kliknutí naň sa budete môcť prihlásiť.
                    </p>
                    <Link
                        href="/login"
                        className="inline-block px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition"
                    >
                        Prejsť na prihlásenie
                    </Link>
                </div>
            </div>
        )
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
                    <h1 className="text-2xl font-bold mb-2 text-center">Vytvorte si účet</h1>
                    <p className="text-[var(--color-muted)] text-center mb-6">
                        Začnite budovať webstránku pre vašu farnosť
                    </p>

                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={onSubmit} className="space-y-4">
                        {/* Name fields */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="firstName" className="block text-sm font-medium mb-2">
                                    Meno
                                </label>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    required
                                    placeholder="Ján"
                                    className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                                />
                            </div>
                            <div>
                                <label htmlFor="lastName" className="block text-sm font-medium mb-2">
                                    Priezvisko
                                </label>
                                <input
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    required
                                    placeholder="Novák"
                                    className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                                />
                            </div>
                        </div>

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
                            <label htmlFor="password" className="block text-sm font-medium mb-2">
                                Heslo
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                minLength={8}
                                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                            />
                            <p className="text-xs text-[var(--color-muted)] mt-1">
                                Minimálne 8 znakov
                            </p>
                        </div>

                        {/* Parish name */}
                        <div>
                            <label htmlFor="parishName" className="block text-sm font-medium mb-2">
                                Názov farnosti <span className="text-[var(--color-muted)]">(voliteľné)</span>
                            </label>
                            <input
                                id="parishName"
                                name="parishName"
                                type="text"
                                placeholder="Farnosť sv. Martina"
                                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition"
                            />
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-2">
                            <input
                                id="terms"
                                type="checkbox"
                                required
                                className="mt-1 rounded border-[var(--color-border)]"
                            />
                            <label htmlFor="terms" className="text-sm text-[var(--color-muted)]">
                                Súhlasím s{' '}
                                <Link href="/terms" className="text-[var(--color-primary)] hover:underline">
                                    podmienkami používania
                                </Link>
                                {' '}a{' '}
                                <Link href="/privacy" className="text-[var(--color-primary)] hover:underline">
                                    ochranou súkromia
                                </Link>
                            </label>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Registrujem...' : 'Vytvoriť účet'}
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

                    {/* Login link */}
                    <p className="text-center text-[var(--color-muted)]">
                        Už máte účet?{' '}
                        <Link href="/login" className="text-[var(--color-primary)] font-medium hover:underline">
                            Prihláste sa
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
