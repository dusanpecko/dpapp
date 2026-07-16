'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Clock, X, Calendar, MapPin } from 'lucide-react'
import { useState } from 'react'

interface MassTimesButtonProps {
    parishId: string
    show: boolean
    masses?: any[] // Optional masses to show in a quick popup
}

export function MassTimesButton({ parishId, show, masses }: MassTimesButtonProps) {
    const [isOpen, setIsOpen] = useState(false)

    if (!show) return null

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="absolute bottom-16 right-0 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[var(--color-border)] overflow-hidden"
                    >
                        <div className="bg-[var(--color-primary)] p-4 text-white">
                            <h4 className="font-bold flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Bohoslužby
                            </h4>
                        </div>
                        <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                            {masses && masses.length > 0 ? (
                                masses.map((m, i) => (
                                    <div key={i} className="flex gap-3 items-start border-b border-dashed last:border-0 pb-2 last:pb-0">
                                        <div className="text-sm font-bold text-[var(--color-primary)] shrink-0 w-12">
                                            {m.time}
                                        </div>
                                        <div className="text-xs">
                                            <p className="font-semibold">{m.note || 'Sv. omša'}</p>
                                            <p className="text-muted-foreground flex items-center gap-1">
                                                <MapPin className="w-3 h-3" /> {m.place || 'Farský kostol'}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 space-y-2">
                                    <p className="text-sm text-muted-foreground">Aktuálne informácie o sv. omšiach nájdete v programe.</p>
                                    <a
                                        href="/schedule"
                                        className="text-xs font-bold text-[var(--color-primary)] hover:underline"
                                    >
                                        Zobraziť celý program →
                                    </a>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="bg-slate-900 dark:bg-[var(--color-primary)] text-white h-14 pr-6 pl-5 rounded-full shadow-2xl flex items-center gap-3 group transition-colors"
                style={{
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                }}
            >
                <div className="bg-white/20 p-2 rounded-full group-hover:rotate-12 transition-transform">
                    {isOpen ? <X className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <span className="font-bold text-sm tracking-wide uppercase">Sv. omše</span>
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                )}
            </motion.button>
        </div>
    )
}
