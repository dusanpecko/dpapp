'use client'

import { useState } from 'react'
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

export default function PasswordPage() {
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            // Set cookie for 30 days
            const d = new Date()
            d.setTime(d.getTime() + (30 * 24 * 60 * 60 * 1000))
            const expires = "expires=" + d.toUTCString()

            // In a real app, you'd verify this against an API, 
            // but for a simple "staging gate" this cookie is checked in middleware
            document.cookie = `site-auth=${password}; ${expires}; path=/`

            // Refresh to let middleware check the cookie
            window.location.href = '/'
        } catch (error) {
            toast.error('Niečo sa nepodarilo')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
            <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl rotate-3">
                        <Lock className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            Súkromný prístup
                        </h1>
                        <p className="text-slate-500 font-medium">
                            Táto stránka je momentálne vo vývoji. Pre prístup zadajte kód projektu.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-8 md:p-10 rounded-[3rem] shadow-xl border border-slate-100 space-y-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-400 pl-1">
                                Prístupový kód
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="h-14 rounded-2xl border-slate-100 focus:ring-2 focus:ring-slate-900 transition-all text-lg"
                                autoFocus
                            />
                        </div>

                        <Button
                            disabled={isLoading}
                            className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                        >
                            Vstúpiť na stránku
                            <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </form>

                    <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-amber-700 leading-relaxed">
                            Ak ste správca a nemáte prístupový kód, kontaktujte technickú podporu.
                        </p>
                    </div>
                </div>

                <p className="text-center text-slate-400 text-sm font-medium">
                    &copy; 2026 Parochia.one &bull; Všetky práva vyhradené
                </p>
            </div>
        </div>
    )
}
