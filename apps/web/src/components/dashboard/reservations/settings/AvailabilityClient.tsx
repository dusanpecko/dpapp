'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { getAvailability, saveAvailability } from '@/actions/reservations'
import { Plus, Trash2, Clock, Save } from 'lucide-react'
import { Input } from '@/components/ui/input'

const DAYS = [
    'Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function AvailabilityClient({ priests }: { priests: any[] }) {
    const { toast } = useToast()
    const [selectedPriestId, setSelectedPriestId] = useState<string>(priests.length > 0 ? priests[0].id : '')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [schedule, setSchedule] = useState<{ [day: number]: { start: string, end: string }[] }>({})
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!selectedPriestId) return

        let isActive = true

        async function fetchData() {
            setLoading(true)
            try {
                console.log('Fetching availability for', selectedPriestId)
                const data = await getAvailability(selectedPriestId)
                if (!isActive) return
                console.log('Availability data:', data)

                const newSchedule: { [day: number]: { start: string, end: string }[] } = {}
                for (let i = 0; i <= 6; i++) newSchedule[i] = []

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data.forEach((item: any) => {
                    if (!newSchedule[item.day_of_week]) newSchedule[item.day_of_week] = []
                    const start = item.start_time.substring(0, 5)
                    const end = item.end_time.substring(0, 5)
                    newSchedule[item.day_of_week].push({ start, end })
                })
                setSchedule(newSchedule)
            } catch (error) {
                if (!isActive) return
                console.error('Error loading availability:', error)
            } finally {
                if (isActive) setLoading(false)
            }
        }

        fetchData()

        return () => { isActive = false }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedPriestId])

    // ... handlers ...

    const handleAddTime = (day: number) => {
        const current = schedule[day] || []
        const newSchedule = { ...schedule }
        newSchedule[day] = [...current, { start: '09:00', end: '12:00' }]
        setSchedule(newSchedule)
    }

    const handleRemoveTime = (day: number, index: number) => {
        const current = schedule[day] || []
        const newSchedule = { ...schedule }
        newSchedule[day] = current.filter((_, i) => i !== index)
        setSchedule(newSchedule)
    }

    const handleTimeChange = (day: number, index: number, field: 'start' | 'end', value: string) => {
        const current = schedule[day] || []
        const newSchedule = { ...schedule }
        const newRanges = [...current]
        newRanges[index] = { ...newRanges[index], [field]: value }
        newSchedule[day] = newRanges
        setSchedule(newSchedule)
    }

    const handleSave = async () => {
        if (!selectedPriestId) return
        setSaving(true)
        try {
            // Save each day
            for (let i = 0; i <= 6; i++) {
                const ranges = schedule[i] || []
                const res = await saveAvailability(selectedPriestId, i, ranges)
                if (res.error) throw new Error(`Chyba pri ukladaní dňa ${DAYS[i]}: ${res.error}`)
            }
            toast({ title: 'Dostupnosť uložená' })
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setSaving(false)
        }
    }

    if (!mounted) return null // Prevent hydration mismatch

    if (priests.length === 0) {
        return <div className="text-center py-10 text-muted-foreground">Najskôr pridajte kňazov alebo vysluhovateľov.</div>
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Nastavenie dostupnosti</CardTitle>
                    <CardDescription>Vyberte osobu a nastavte jej týždenný rozvrh.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-end mb-8">
                        <div className="w-full md:w-64">
                            <Label htmlFor="priest">Vyberte osobu</Label>
                            <Select value={selectedPriestId} onValueChange={setSelectedPriestId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Vyberte kňaza" />
                                </SelectTrigger>
                                <SelectContent>
                                    {priests.map((p) => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button
                            onClick={handleSave}
                            disabled={saving || loading}
                            className="bg-blue-600 text-white hover:bg-blue-700"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {saving ? 'Ukladám...' : 'Uložiť zmeny'}
                        </Button>
                    </div>

                    {loading ? (
                        <div className="text-center py-10">Načítavam...</div>
                    ) : (
                        <div className="grid gap-6">
                            {[1, 2, 3, 4, 5, 6, 0].map((dayCode) => ( // Order: Mon-Sun
                                <div key={dayCode} className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg bg-slate-50 dark:bg-slate-900/50">
                                    <div className="w-32 font-medium flex items-center gap-2 pt-2 sm:pt-0">
                                        {DAYS[dayCode]}
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        {(schedule[dayCode] || []).map((range, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        type="time"
                                                        value={range.start}
                                                        onChange={(e) => handleTimeChange(dayCode, idx, 'start', e.target.value)}
                                                        className="w-24"
                                                    />
                                                    <span>-</span>
                                                    <Input
                                                        type="time"
                                                        value={range.end}
                                                        onChange={(e) => handleTimeChange(dayCode, idx, 'end', e.target.value)}
                                                        className="w-24"
                                                    />
                                                </div>
                                                <Button variant="ghost" size="icon" onClick={() => handleRemoveTime(dayCode, idx)} className="text-muted-foreground hover:text-red-500">
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Button variant="outline" size="sm" onClick={() => handleAddTime(dayCode)} className="text-xs">
                                            <Plus className="w-3 h-3 mr-1" /> Pridať čas
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
