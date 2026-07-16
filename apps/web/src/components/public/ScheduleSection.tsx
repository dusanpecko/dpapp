'use client'

import React from 'react'
import { Clock, Calendar, MapPin, User, Info, Building2, HelpingHand, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface Mass {
    day_of_week: number
    time: string
    location?: string | null
    note?: string | null
    language?: string | null
}

interface ScheduleSectionProps {
    title?: string
    masses: Mass[]
    massesNote?: string
    officeHours?: any
    officeHoursNote?: string
    confessions?: any
    confessionsNote?: string
    showMasses?: boolean
    showOffice?: boolean
    showConfessions?: boolean
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
    background?: string
}

const DAYS = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']

export function ScheduleSection({
    title,
    masses = [],
    massesNote,
    officeHours,
    officeHoursNote,
    confessions,
    confessionsNote,
    showMasses = true,
    showOffice = true,
    showConfessions = true,
    theme,
    background
}: ScheduleSectionProps) {
    // Group masses by day
    const groupedMasses = React.useMemo(() => {
        const groups: Record<number, Mass[]> = {}
        if (!Array.isArray(masses)) return groups

        masses.forEach(m => {
            const day = Number(m.day_of_week)
            if (isNaN(day)) return
            if (!groups[day]) groups[day] = []
            groups[day].push(m)
        })

        // Sort each group by time
        Object.keys(groups).forEach(dayKey => {
            const dayNum = Number(dayKey)
            groups[dayNum].sort((a, b) => (a.time || '').localeCompare(b.time || ''))
        })

        return groups
    }, [masses])

    // Slovenia/Slovakia standard: Sunday first (0) or Monday first (1)? 
    // User requested Sunday at the top.
    const dayOrder = [0, 1, 2, 3, 4, 5, 6]

    // Determine column span for masses
    const showSidebar = showOffice || showConfessions
    const massesSpan = showSidebar ? "lg:col-span-2" : "lg:col-span-3"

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

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 1. Holy Masses Widget */}
                    {showMasses && (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                            className={cn(massesSpan, "space-y-8")}
                        >
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100 flex flex-col h-full relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>

                                <div className="relative z-10 flex items-center gap-4 mb-10">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner" style={{ color: theme.primaryColor }}>
                                        <Heart className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Sväté omše</h3>
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-none mt-1">Pravidelný rozpis bohoslužieb</p>
                                    </div>
                                </div>

                                <div className="relative z-10 flex flex-col gap-8">
                                    <div className={cn(
                                        "grid gap-x-12 gap-y-10",
                                        showSidebar ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                                    )}>
                                        {dayOrder.map(dayIdx => {
                                            const dayMasses = groupedMasses[dayIdx] || []
                                            const isAnyMassAtAll = masses.length > 0

                                            // If some masses exist, only show non-empty days (plus Sunday)
                                            if (isAnyMassAtAll && dayMasses.length === 0 && dayIdx !== 0) return null

                                            return (
                                                <div key={dayIdx} className={cn(
                                                    "space-y-4 transition-all duration-300",
                                                    (dayIdx === 0 && showSidebar) && "md:col-span-2 bg-slate-50/70 p-8 rounded-[2.5rem] border border-slate-100/50 shadow-sm"
                                                )}>
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn(
                                                            "w-3 h-3 rounded-full shadow-sm",
                                                            dayIdx === 0 ? "bg-red-500 animate-pulse" : "bg-slate-300"
                                                        )}></div>
                                                        <h4 className={cn(
                                                            "text-lg font-bold tracking-tight",
                                                            dayIdx === 0 ? "text-slate-900" : "text-slate-600"
                                                        )}>
                                                            {DAYS[dayIdx]}
                                                        </h4>
                                                    </div>

                                                    <div className={cn(
                                                        "space-y-4",
                                                        (dayIdx === 0 && dayMasses.length >= 4) && "grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 space-y-0"
                                                    )}>
                                                        {dayMasses.length > 0 ? (
                                                            dayMasses.map((m, i) => (
                                                                <div key={i} className="flex items-center justify-between group cursor-default">
                                                                    <div className="flex items-center gap-5">
                                                                        <span className="text-xl font-black text-slate-900 tabular-nums tracking-tighter">
                                                                            {m.time.substring(0, 5)}
                                                                        </span>
                                                                        <div className="h-4 w-px bg-slate-200"></div>
                                                                        <div>
                                                                            <div className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors uppercase tracking-wide">{m.note || 'Sv. omša'}</div>
                                                                            {m.location && (
                                                                                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                                                                                    <MapPin className="w-3 h-3 text-slate-300 shrink-0" />
                                                                                    {m.location}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    {m.language && m.language !== 'sk' && (
                                                                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-200/50">
                                                                            {m.language}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="text-[11px] text-slate-400 italic px-5 py-3 bg-white/40 rounded-2xl border border-slate-100/50">
                                                                V tento deň nie sú v systéme nahraté žiadne pravidelné bohoslužby.
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                        {massesNote && (
                                            <div className="mt-8 flex gap-3 text-slate-400 text-[11px] italic border-t border-slate-50 pt-6">
                                                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                                                    <Info className="w-4 h-4" style={{ color: theme.primaryColor }} />
                                                </div>
                                                <div className="prose prose-slate prose-sm opacity-60 leading-tight whitespace-pre-wrap">
                                                    {massesNote}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* 2. Sidebar columns for Office Hours and Confessions */}
                    {showSidebar && (
                        <div className="space-y-8 flex flex-col h-full">
                            {/* 2. Office Hours Widget */}
                            {showOffice && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                    className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-slate-100 space-y-8 flex flex-col h-fit group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ color: theme.primaryColor }}>
                                            <Building2 className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Farská kancelária</h3>
                                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none mt-1">Úradné hodiny</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {Array.isArray(officeHours) && officeHours.length > 0 ? (
                                            <div className="space-y-3">
                                                {officeHours.map((oh: any, i: number) => (
                                                    <div key={i} className="flex justify-between items-center p-5 rounded-2xl bg-slate-50 border border-slate-100/30 hover:bg-white hover:shadow-md hover:border-slate-200 transition-all cursor-default text-slate-900">
                                                        <span className="font-bold">{oh.label || oh.day}</span>
                                                        <div className="text-right">
                                                            <div className="text-sm font-black tabular-nums">{oh.text || oh.time}</div>
                                                            {oh.note && <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{oh.note}</div>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-8 text-center bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                                                <p className="text-slate-400 text-xs font-medium px-4">Informácie doplníme čoskoro.</p>
                                            </div>
                                        )}

                                        {officeHoursNote && (
                                            <div className="pt-6 mt-6 border-t border-slate-50 flex gap-3 text-slate-400 text-[11px] italic">
                                                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                                                    <Info className="w-4 h-4" style={{ color: theme.primaryColor }} />
                                                </div>
                                                <p className="leading-tight whitespace-pre-wrap flex-1">{officeHoursNote}</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* 3. Confessions Widget - Now in sidebar */}
                            {showConfessions && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.7, delay: 0.3 }}
                                    className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-slate-800 flex flex-col gap-6 text-white relative overflow-hidden group"
                                >
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000"></div>

                                    <div className="relative z-10 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white backdrop-blur-sm shadow-xl shrink-0">
                                            <HelpingHand className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white tracking-tight">Spovedanie</h3>
                                            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest leading-none mt-1">Sviatosť zmierenia</p>
                                        </div>
                                    </div>

                                    <div className="relative z-10 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                        {Array.isArray(confessions) && confessions.length > 0 ? (
                                            <div className="space-y-4">
                                                {confessions.map((c: any, i: number) => (
                                                    <div key={i} className="flex justify-between items-center gap-4 border-b border-white/5 last:border-0 pb-3 last:pb-0">
                                                        <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{c.label || c.day}</span>
                                                        <span className="text-sm font-black text-white tabular-nums tracking-tighter">{c.text || c.time}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : typeof confessions === 'string' ? (
                                            <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">{confessions}</p>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="flex gap-3">
                                                    <div className="w-1 h-auto bg-white/20 rounded-full"></div>
                                                    <p className="text-slate-300 text-xs leading-relaxed">
                                                        Spovedáme zvyčajne **vždy pol hodiny pred každou svätou omšou**.
                                                    </p>
                                                </div>
                                                <div className="flex gap-3">
                                                    <div className="w-1 h-auto bg-white/20 rounded-full"></div>
                                                    <p className="text-slate-300 text-xs leading-relaxed font-medium italic opacity-80">
                                                        V prvopiatkovom týždni spovedáme intenzívnejšie podľa aktuálnych oznamov.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {confessionsNote && (
                                            <div className="mt-6 pt-6 border-t border-white/5 flex gap-3 text-white/40 text-[11px] italic">
                                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                                    <Info className="w-4 h-4" />
                                                </div>
                                                <p className="leading-tight whitespace-pre-wrap flex-1">{confessionsNote}</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
