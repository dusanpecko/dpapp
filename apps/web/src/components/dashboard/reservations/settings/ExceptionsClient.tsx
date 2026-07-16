'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { createException, deleteException } from '@/actions/reservations'
import { Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ExceptionsClient({ priests, exceptions }: { priests: any[], exceptions: any[] }) {
    const { toast } = useToast()
    const [selectedPriestId, setSelectedPriestId] = useState<string>('')
    const [date, setDate] = useState<Date>()
    const [allDay, setAllDay] = useState(true)
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')
    const [reason, setReason] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const filteredExceptions = selectedPriestId
        ? exceptions.filter(e => e.priest_id === selectedPriestId)
        : exceptions

    const handleCreate = async () => {
        if (!selectedPriestId || !date) {
            toast({ variant: 'destructive', title: 'Chýbajúce údaje', description: 'Vyberte kňaza a dátum.' })
            return
        }

        setIsSubmitting(true)
        try {
            const res = await createException({
                priest_id: selectedPriestId,
                exception_date: format(date, 'yyyy-MM-dd'),
                all_day: allDay,
                start_time: !allDay ? startTime : undefined,
                end_time: !allDay ? endTime : undefined,
                reason
            })
            if (res.error) throw new Error(res.error)

            toast({ title: 'Výnimka pridaná' })
            // Reset form
            setDate(undefined)
            setAllDay(true)
            setStartTime('')
            setEndTime('')
            setReason('')
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj vymazať?')) return
        try {
            const res = await deleteException(id)
            if (res.error) throw new Error(res.error)
            toast({ title: 'Výnimka odstránená' })
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        }
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Pridať výnimku</CardTitle>
                    <CardDescription>Zadajte nedostupnosť pre konkrétneho kňaza.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label>Kňaz / Vysluhovateľ</Label>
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

                    <div className="grid gap-2">
                        <Label>Dátum</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? format(date, "PPP", { locale: sk }) : <span>Vyberte dátum</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div className="flex items-center justify-between border p-3 rounded-lg">
                        <div className="space-y-0.5">
                            <Label>Celý deň</Label>
                            <div className="text-xs text-muted-foreground">Osoba nebude v tento deň dostupná vôbec.</div>
                        </div>
                        <Switch checked={allDay} onCheckedChange={setAllDay} />
                    </div>

                    {!allDay && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Od</Label>
                                <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Do</Label>
                                <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                            </div>
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label>Dôvod (nepovinné)</Label>
                        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Dovolenka, Sviatok..." />
                    </div>

                    <Button onClick={handleCreate} disabled={isSubmitting || !selectedPriestId || !date} className="w-full">
                        {isSubmitting ? 'Ukladám...' : 'Pridať výnimku'}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Zoznam výnimiek</CardTitle>
                    <CardDescription>
                        {selectedPriestId
                            ? `Výnimky pre: ${priests.find(p => p.id === selectedPriestId)?.name}`
                            : 'Všetky výnimky (vyberte kňaza pre filtrovanie)'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {filteredExceptions.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">Žiadne výnimky.</div>
                        ) : (
                            filteredExceptions.map((ex) => (
                                <div key={ex.id} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900/50">
                                    <div>
                                        <div className="font-medium">
                                            {format(new Date(ex.exception_date), "PPP", { locale: sk })}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {!selectedPriestId && <span className="mr-2 font-medium text-slate-700 dark:text-slate-300">{ex.reservation_priests?.name}</span>}
                                            {ex.all_day ? (
                                                <span className="text-orange-600">Celý deň</span>
                                            ) : (
                                                <span>{ex.start_time?.substring(0, 5)} - {ex.end_time?.substring(0, 5)}</span>
                                            )}
                                            {ex.reason && <span className="ml-2 italic">({ex.reason})</span>}
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(ex.id)} className="text-muted-foreground hover:text-red-600">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
