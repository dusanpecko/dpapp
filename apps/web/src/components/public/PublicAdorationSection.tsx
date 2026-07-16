"use client"

import { useState } from 'react'
import { AdorationSlot, registerForAdoration } from '@/actions/adoration'
import { AdorationGrid } from '../dashboard/adoration/AdorationGrid'
import { AdorationRegisterModal } from './AdorationRegisterModal'
import { cn } from '@/lib/utils'

interface PublicAdorationSectionProps {
    parishId: string
    title?: string
    description?: string
    slots: AdorationSlot[]
    theme: any
    background?: string
}

export function PublicAdorationSection({ parishId, title, description, slots, theme, background }: PublicAdorationSectionProps) {
    const [selectedSlot, setSelectedSlot] = useState<AdorationSlot | null>(null)

    return (
        <section
            className="py-24 px-6 border-b border-slate-100 last:border-0"
            style={{ backgroundColor: background || 'white' }}
        >
            <div className="max-w-6xl mx-auto space-y-12">
                <div className="text-center space-y-4">
                    <h2
                        className="text-4xl md:text-5xl font-bold text-slate-900"
                        style={{ fontFamily: theme.primaryFont }}
                    >
                        {title || 'Eucharistická adorácia'}
                    </h2>
                    <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                    {description && (
                        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
                            {description}
                        </p>
                    )}
                </div>

                <div className="bg-white dark:bg-slate-950 rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
                    <AdorationGrid
                        slots={slots}
                        isPublic={true}
                        onSelectSlot={(slot) => setSelectedSlot(slot)}
                    />
                </div>

                <div className="flex flex-wrap justify-center gap-6 mt-8">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-emerald-50 border border-emerald-100 dark:bg-emerald-950/20"></div>
                        <span className="text-sm text-slate-500">Dostatočne obsadené</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-amber-50 border border-amber-100 dark:bg-amber-950/20"></div>
                        <span className="text-sm text-slate-500">Chýba osoba</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-rose-50 border border-rose-100 dark:bg-rose-950/20"></div>
                        <span className="text-sm text-slate-500">Prázdny slot</span>
                    </div>
                </div>
            </div>

            <AdorationRegisterModal
                isOpen={!!selectedSlot}
                onClose={() => setSelectedSlot(null)}
                slot={selectedSlot}
                parishId={parishId}
                theme={theme}
            />
        </section>
    )
}
