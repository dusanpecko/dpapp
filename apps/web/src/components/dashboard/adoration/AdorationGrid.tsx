"use client"

import { AdorationSlot } from '@/actions/adoration'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Info, Lock, Unlock } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface AdorationGridProps {
    slots: AdorationSlot[]
    onToggleSlot?: (id: string, currentState: boolean) => void
    isPublic?: boolean
    onSelectSlot?: (slot: AdorationSlot) => void
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] // Internal index mapping to 1-7 (Mon-Sun) or 0-6 (Sun-Sat)
// Migration says 0=Sunday. Let's align.
const DAY_LABELS = ['Ned', 'Pon', 'Uto', 'Str', 'Štv', 'Pia', 'Sob']
const HOURS = Array.from({ length: 24 }, (_, i) => i)

export function AdorationGrid({ slots, onToggleSlot, isPublic = false, onSelectSlot }: AdorationGridProps) {
    // Organize slots by day and hour for quick access
    const slotMap = new Map<string, AdorationSlot>()
    slots.forEach(s => slotMap.set(`${s.day_of_week}-${s.hour}`, s))

    // Calculate visible days and hours for public view
    const activeSlots = slots.filter(s => s.is_active)
    const activeDays = Array.from(new Set(activeSlots.map(s => s.day_of_week))).sort((a, b) => {
        // Sort Mon to Sun (1-6, 0)
        const aVal = a === 0 ? 7 : a
        const bVal = b === 0 ? 7 : b
        return aVal - bVal
    })

    const minHour = activeSlots.length > 0 ? Math.min(...activeSlots.map(s => s.hour)) : 0
    const maxHour = activeSlots.length > 0 ? Math.max(...activeSlots.map(s => s.hour)) : 23

    const visibleDays = isPublic && activeDays.length > 0 ? activeDays : [1, 2, 3, 4, 5, 6, 0]
    const visibleHours = isPublic && activeSlots.length > 0
        ? Array.from({ length: maxHour - minHour + 1 }, (_, i) => i + minHour)
        : Array.from({ length: 24 }, (_, i) => i)

    return (
        <TooltipProvider>
            <div className="w-full overflow-x-auto">
                <div className="min-w-[800px] border-collapse bg-white dark:bg-slate-950">
                    {/* Header: Days */}
                    <div
                        className="grid border-b bg-slate-50/80 dark:bg-slate-900/80 sticky top-0 z-10"
                        style={{ gridTemplateColumns: `80px repeat(${visibleDays.length}, 1fr)` }}
                    >
                        <div className="p-3 border-r"></div>
                        {visibleDays.map((dayIdx) => (
                            <div key={dayIdx} className="p-3 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground border-r last:border-0">
                                {DAY_LABELS[dayIdx]}
                            </div>
                        ))}
                    </div>

                    {/* Body: Hours */}
                    {visibleHours.map(hour => (
                        <div
                            key={hour}
                            className="grid border-b last:border-0 h-16"
                            style={{ gridTemplateColumns: `80px repeat(${visibleDays.length}, 1fr)` }}
                        >
                            <div className="p-2 border-r bg-slate-50/30 dark:bg-slate-100/30 flex items-center justify-center text-xs font-semibold text-muted-foreground">
                                {hour}:00
                            </div>
                            {visibleDays.map((day) => {
                                const slot = slotMap.get(`${day}-${hour}`)
                                if (!slot) return <div key={day} className="border-r last:border-0 bg-slate-100/50 dark:bg-slate-900/50" />

                                const registrationCount = slot.registrations?.length || 0
                                const isActive = slot.is_active
                                const target = slot.target_people || 2

                                // Color logic
                                let statusColor = "bg-white dark:bg-slate-950"
                                if (!isActive) {
                                    statusColor = "bg-slate-100 dark:bg-slate-900 opacity-40 cursor-not-allowed"
                                } else if (registrationCount >= target) {
                                    statusColor = "bg-emerald-50 dark:bg-emerald-950/20"
                                } else if (registrationCount > 0) {
                                    statusColor = "bg-amber-50 dark:bg-amber-950/20"
                                } else {
                                    statusColor = "bg-rose-50/50 dark:bg-rose-950/10"
                                }

                                return (
                                    <div
                                        key={day}
                                        className={cn(
                                            "relative border-r last:border-0 p-1 transition-all group",
                                            statusColor,
                                            isActive && !isPublic && "hover:border-[var(--color-primary)] cursor-pointer z-0 hover:z-10 hover:shadow-lg",
                                            isActive && isPublic && "hover:bg-primary/5 cursor-pointer"
                                        )}
                                        onClick={() => {
                                            if (!isActive) return
                                            if (isPublic) onSelectSlot?.(slot)
                                        }}
                                    >
                                        <div className="h-full w-full flex flex-col items-center justify-center">
                                            {isActive ? (
                                                <>
                                                    <div className="flex gap-0.5 justify-center mb-1">
                                                        {Array.from({ length: Math.max(registrationCount, target) }).map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className={cn(
                                                                    "w-1.5 h-1.5 rounded-full",
                                                                    i < registrationCount
                                                                        ? "bg-[var(--color-primary)]"
                                                                        : "bg-slate-200 dark:bg-slate-800"
                                                                )}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-[10px] font-medium text-muted-foreground">
                                                        {registrationCount}/{target}
                                                    </span>
                                                </>
                                            ) : (
                                                <Lock className="w-3 h-3 text-slate-300" />
                                            )}
                                        </div>

                                        {/* Admin Toggle Action */}
                                        {!isPublic && (
                                            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        onToggleSlot?.(slot.id, isActive)
                                                    }}
                                                    className="p-1 rounded bg-white border shadow-sm hover:text-[var(--color-primary)]"
                                                >
                                                    {isActive ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                                </button>
                                            </div>
                                        )}

                                        {/* Indicator for Even/Odd week regs if any */}
                                        {isActive && slot.registrations?.some(r => r.frequency !== 'weekly') && (
                                            <div className="absolute bottom-1 right-1">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Info className="w-2.5 h-2.5 text-slate-400" />
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p className="text-[10px]">Obsahuje nepravidelné registrácie</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </TooltipProvider>
    )
}
