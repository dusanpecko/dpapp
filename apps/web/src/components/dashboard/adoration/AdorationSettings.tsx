"use client"

import { useState } from 'react'
import { updateParishAdorationSchedule } from '@/actions/adoration'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, Save, Calendar, Clock } from 'lucide-react'

interface AdorationSettingsProps {
    parishId: string
    initialSlots: any[]
    onUpdate?: () => void
}

const DAYS = [
    { id: 1, label: 'Pondelok' },
    { id: 2, label: 'Utorok' },
    { id: 3, label: 'Streda' },
    { id: 4, label: 'Štvrtok' },
    { id: 5, label: 'Piatok' },
    { id: 6, label: 'Sobota' },
    { id: 0, label: 'Nedeľa' },
]

export function AdorationSettings({ parishId, initialSlots, onUpdate }: AdorationSettingsProps) {
    const [isSaving, setIsSaving] = useState(false)

    // Calculate initial state from existing active slots
    const activeSlots = initialSlots.filter(s => s.is_active)
    const initialDays = Array.from(new Set(activeSlots.map(s => s.day_of_week)))
    const initialStart = activeSlots.length > 0 ? Math.min(...activeSlots.map(s => s.hour)) : 0
    const initialEnd = activeSlots.length > 0 ? Math.max(...activeSlots.map(s => s.hour)) : 23

    const [config, setConfig] = useState({
        activeDays: initialDays.length > 0 ? initialDays : [1, 2, 3, 4, 5, 6, 0],
        startHour: initialStart,
        endHour: initialEnd
    })

    const handleToggleDay = (dayId: number) => {
        setConfig(prev => ({
            ...prev,
            activeDays: prev.activeDays.includes(dayId)
                ? prev.activeDays.filter(id => id !== dayId)
                : [...prev.activeDays, dayId]
        }))
    }

    const handleSave = async () => {
        if (config.activeDays.length === 0) {
            toast.error('Vyberte aspoň jeden deň')
            return
        }

        setIsSaving(true)
        const res = await updateParishAdorationSchedule(parishId, config)
        if (res.success) {
            toast.success('Rozvrh bol úspešne aktualizovaný')
            onUpdate?.()
        } else {
            toast.error('Chyba pri ukladaní: ' + res.error)
        }
        setIsSaving(false)
    }

    return (
        <Card className="border-none shadow-sm bg-white dark:bg-slate-950">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[var(--color-primary)]" />
                    Konfigurácia rozvrhu
                </CardTitle>
                <CardDescription>
                    Tu môžete hromadne nastaviť dni a hodiny, kedy bude prebiehať adorácia.
                    Ostatné sloty budú automaticky deaktivované.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                {/* Days Selection */}
                <div className="space-y-4">
                    <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                        Aktívne dni
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        {DAYS.map((day) => (
                            <div
                                key={day.id}
                                className={`
                                    flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all cursor-pointer shadow-sm
                                    ${config.activeDays.includes(day.id)
                                        ? 'bg-[var(--color-primary)]/5 border-[var(--color-primary)]/20 ring-1 ring-[var(--color-primary)]/10'
                                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'}
                                `}
                                onClick={() => handleToggleDay(day.id)}
                            >
                                <Checkbox
                                    checked={config.activeDays.includes(day.id)}
                                    onCheckedChange={() => handleToggleDay(day.id)}
                                    className="data-[state=checked]:bg-[var(--color-primary)] border-slate-300"
                                />
                                <span className={`text-sm font-medium ${config.activeDays.includes(day.id) ? 'text-[var(--color-primary)]' : 'text-slate-600'}`}>
                                    {day.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Hours Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t">
                    <div className="space-y-3">
                        <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Začiatok (od)
                        </Label>
                        <Select
                            value={config.startHour.toString()}
                            onValueChange={(val) => setConfig({ ...config, startHour: parseInt(val) })}
                        >
                            <SelectTrigger className="rounded-xl h-12">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({ length: 24 }).map((_, i) => (
                                    <SelectItem key={i} value={i.toString()}>{i}:00</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Koniec (do)
                        </Label>
                        <Select
                            value={config.endHour.toString()}
                            onValueChange={(val) => setConfig({ ...config, endHour: parseInt(val) })}
                        >
                            <SelectTrigger className="rounded-xl h-12">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({ length: 24 }).map((_, i) => (
                                    <SelectItem key={i} value={i.toString()}>{i}:59</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="pt-6 border-t flex justify-end">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-[var(--color-primary)] text-white gap-2 px-8 h-12 rounded-xl shadow-lg shadow-primary/20"
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Uložiť nastavenia rozvrhu
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
