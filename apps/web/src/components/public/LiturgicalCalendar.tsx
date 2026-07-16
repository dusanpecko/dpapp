'use client'

import React from 'react'
import { Calendar as CalendarIcon, BookOpen, Quote, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface LiturgicalCalendarProps {
    title?: string
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
    background?: string
}

export function LiturgicalCalendar({ title, theme, background }: LiturgicalCalendarProps) {
    // In a real app, this would fetch from lc.kbs.sk or similar
    const today = new Date()
    const formattedDate = today.toLocaleDateString('sk-SK', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
    const dayName = today.toLocaleDateString('sk-SK', { weekday: 'long' })

    // Mock data for now - could be fetched or calculated
    const liturgicalInfo = {
        season: 'Cezročné obdobie',
        color: 'green',
        colorHex: '#16a34a',
        week: '4. týždeň v Cezročnom období',
        saint: 'Nedeľa 4. týždňa v Cezročnom období',
        readings: [
            { label: '1. čítanie', ref: 'Jer 1, 4-5. 17-19' },
            { label: 'Žalm', ref: 'Ž 71, 1-2. 3-4a. 5-6ab. 15ab+17' },
            { label: '2. čítanie', ref: '1 Kor 12, 31 – 13, 13' },
            { label: 'Evanjelium', ref: 'Lk 4, 21-30' }
        ]
    }

    return (
        <section
            className="py-24 px-6 overflow-hidden"
            style={{ backgroundColor: background }}
        >
            <div className="max-w-7xl mx-auto space-y-16">
                {title && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center space-y-4"
                    >
                        <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                            {title}
                        </h2>
                        <div className="w-24 h-1.5 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
                    {/* Left side: Date & Season */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-white rounded-[3rem] p-10 md:p-14 shadow-xl border border-slate-100 flex flex-col justify-between relative overflow-hidden group"
                    >
                        <div
                            className="absolute top-0 right-0 w-80 h-80 rounded-full -mr-40 -mt-40 blur-[100px] opacity-20 transition-colors duration-1000"
                            style={{ backgroundColor: liturgicalInfo.colorHex }}
                        ></div>

                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-10">
                                <div
                                    className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg text-white"
                                    style={{ backgroundColor: liturgicalInfo.colorHex }}
                                >
                                    <CalendarIcon className="w-9 h-9" />
                                </div>
                                <div>
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-none mb-1">Dnešný dátum</p>
                                    <h3 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">{dayName}</h3>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h4 className="text-5xl md:text-6xl font-black text-slate-900 leading-none tabular-nums">
                                    {formattedDate}
                                </h4>

                                <div className="inline-flex items-center gap-3 px-6 py-3 bg-slate-50 rounded-full border border-slate-100">
                                    <div
                                        className="w-4 h-4 rounded-full shadow-sm"
                                        style={{ backgroundColor: liturgicalInfo.colorHex }}
                                    ></div>
                                    <span className="font-bold text-slate-700 uppercase tracking-wider text-sm">
                                        {liturgicalInfo.season}
                                    </span>
                                </div>

                                <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-md">
                                    {liturgicalInfo.saint}
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10 mt-16 flex items-center gap-6">
                            <div className="h-16 w-1 bg-slate-100 rounded-full"></div>
                            <p className="text-slate-400 italic text-sm leading-relaxed">
                                Liturgický kalendár nám pomáha prežívať tajomstvá viery v priebehu celého roka.
                            </p>
                        </div>
                    </motion.div>

                    {/* Right side: Readings */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-slate-900 rounded-[3rem] p-10 md:p-14 shadow-2xl relative overflow-hidden text-white flex flex-col group"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>

                        <div className="relative z-10 flex items-center gap-4 mb-12">
                            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shadow-inner backdrop-blur-sm">
                                <BookOpen className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold tracking-tight">Sväté písmo</h3>
                                <p className="text-white/40 text-xs font-bold uppercase tracking-widest leading-none mt-1">Dnešné liturgické čítania</p>
                            </div>
                        </div>

                        <div className="relative z-10 space-y-4 mb-auto">
                            {liturgicalInfo.readings.map((reading, i) => (
                                <div
                                    key={i}
                                    className="flex justify-between items-center p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-default group/item"
                                >
                                    <span className="text-sm font-bold text-white/50 uppercase tracking-widest">{reading.label}</span>
                                    <span className="text-xl font-bold text-white tracking-tight group-hover/item:scale-105 transition-transform">{reading.ref}</span>
                                </div>
                            ))}
                        </div>

                        <div className="relative z-10 mt-12">
                            <a
                                href="https://lc.kbs.sk"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-3 px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Prečítať celé texty
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
