"use client"

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X, ShieldCheck, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false)
    const [isConfiguring, setIsConfiguring] = useState(false)

    useEffect(() => {
        const consent = localStorage.getItem('parochia_cookie_consent')
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleAcceptAll = () => {
        localStorage.setItem('parochia_cookie_consent', 'all')
        setIsVisible(false)
    }

    const handleAcceptEssential = () => {
        localStorage.setItem('parochia_cookie_consent', 'essential')
        setIsVisible(false)
    }

    if (!isVisible) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-sm z-[100]"
            >
                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-slate-800/50 shadow-2xl rounded-3xl p-6 overflow-hidden relative group">
                    {/* Decorative Background Blob */}
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--color-primary)]/10 blur-[60px] rounded-full group-hover:bg-[var(--color-primary)]/20 transition-colors" />

                    <div className="relative space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                                <Cookie className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white">Cookies & Súkromie</h3>
                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">GDPR Compliant</p>
                            </div>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Tento web používa cookies na zabezpečenie prihlásenia a anonymnú analýzu návštevnosti. Vaše súkromie berieme vážne.
                        </p>

                        <div className="flex flex-col gap-2 pt-2">
                            <Button
                                onClick={handleAcceptAll}
                                className="w-full bg-[var(--color-primary)] hover:opacity-90 text-white rounded-xl h-11 font-semibold shadow-lg shadow-[var(--color-primary)]/20"
                            >
                                Prijať všetko
                            </Button>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    variant="outline"
                                    onClick={handleAcceptEssential}
                                    className="rounded-xl h-10 text-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                                >
                                    Len nevyhnutné
                                </Button>
                                <Button
                                    variant="ghost"
                                    asChild
                                    className="rounded-xl h-10 text-xs text-slate-500 hover:text-slate-900"
                                >
                                    <a href="/privacy-policy">Viac info</a>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
