'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Loader2, Mail, CheckCircle2 } from 'lucide-react'

interface NewsletterSubscribeProps {
    parishId: string
    variant?: 'default' | 'minimal' | 'card'
    primaryColor?: string
}

export function NewsletterSubscribe({ parishId, variant = 'default', primaryColor }: NewsletterSubscribeProps) {
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [message, setMessage] = useState('')

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setStatus('idle')

        try {
            const res = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, parishId }),
            })

            const data = await res.json()

            if (!res.ok) {
                setStatus('error')
                setMessage(data.error || 'Nastala chyba pri prihlasovaní.')
            } else {
                setStatus('success')
                setMessage('Úspešne ste sa prihlásili na odber noviniek.')
                setEmail('')
            }
        } catch (err) {
            setStatus('error')
            setMessage('Nepodarilo sa pripojiť k serveru.')
        } finally {
            setIsLoading(false)
        }
    }

    if (variant === 'minimal') {
        return (
            <form onSubmit={onSubmit} className="flex gap-2 w-full max-w-sm">
                <Input
                    type="email"
                    placeholder="Váš email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-white/90"
                />
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Odoberať'}
                </Button>
            </form>
        )
    }

    return (
        <div
            className={`relative overflow-hidden p-8 md:p-12 rounded-3xl bg-white border border-gray-100 ${variant === 'card' ? 'shadow-2xl shadow-gray-200/50' : ''}`}
            style={{ '--color-primary': primaryColor } as React.CSSProperties}
        >
            {/* Decorative background blob */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-[var(--color-primary)]/5 blur-3xl invisible md:visible" />

            <div className="relative z-10 w-full">
                <div className="flex flex-col items-center text-center space-y-4 mb-8 md:mb-10">
                    <div className="p-4 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] mb-2 shadow-inner ring-4 ring-white">
                        <Mail className="h-8 w-8" />
                    </div>
                    <div>
                        <h3 className="font-bold text-2xl md:text-3xl tracking-tight text-gray-900">Farský Newsletter</h3>
                        <p className="text-base md:text-lg text-muted-foreground mt-3 max-w-lg mx-auto">
                            Získajte najnovšie oznamy a informácie o dianí vo farnosti priamo do emailu.
                        </p>
                    </div>
                </div>

                {status === 'success' ? (
                    <div className="flex flex-col items-center gap-3 text-green-700 bg-green-50 p-6 md:p-8 rounded-2xl border border-green-100 animate-in fade-in zoom-in duration-300">
                        <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-2">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <p className="font-semibold text-xl text-center">{message}</p>
                        <Button variant="ghost" size="sm" onClick={() => setStatus('idle')} className="text-green-700 hover:text-green-800 hover:bg-green-100 mt-2">
                            Prihlásiť ďalší email
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={onSubmit} className="space-y-4 max-w-xl mx-auto">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Input
                                type="email"
                                placeholder="meno@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="h-14 px-5 bg-gray-50 border-gray-200 focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] text-lg rounded-xl transition-all flex-1"
                            />
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="h-14 px-8 font-semibold rounded-xl text-white text-lg shadow-lg shadow-[var(--color-primary)]/25 hover:shadow-[var(--color-primary)]/40 active:scale-95 transition-all duration-200"
                                style={{ backgroundColor: 'var(--color-primary)' }}
                            >
                                {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Odoberať'}
                            </Button>
                        </div>

                        {status === 'error' && (
                            <p className="text-red-500 text-sm font-medium text-center animate-in slide-in-from-top-1 bg-red-50 p-2 rounded-lg">
                                {message}
                            </p>
                        )}

                        <p className="text-xs text-center text-gray-400 leading-relaxed pt-2">
                            Odoslaním súhlasíte so spracovaním osobných údajov.
                        </p>
                    </form>
                )}
            </div>
        </div>
    )
}
