'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { getAvailableSlots, createReservation } from '@/actions/reservations'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, CheckCircle2, ChevronLeft, Calendar as CalendarIcon, Clock, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ReservationWizard({ parish, types, priests, primaryColor }: { parish: any, types: any[], priests?: any[] | null, primaryColor?: string }) {
    const { toast } = useToast()
    const [step, setStep] = useState(1)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [selectedType, setSelectedType] = useState<any>(null)
    const [date, setDate] = useState<Date | undefined>(new Date())
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [slots, setSlots] = useState<any[]>([])
    const [selectedSlot, setSelectedSlot] = useState<any>(null)
    const [loadingSlots, setLoadingSlots] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isComplete, setIsComplete] = useState(false)

    // Form
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        note: ''
    })

    // Auto-select type if only one is available
    useEffect(() => {
        if (types && types.length === 1 && !selectedType) {
            const type = types[0]
            setSelectedType(type)
            setStep(2)
            if (date) {
                fetchSlots(format(date, 'yyyy-MM-dd'), type.id)
            }
        }
    }, [types])

    const fetchSlots = async (dateStr: string, typeId: string) => {
        setLoadingSlots(true)
        setSelectedSlot(null)
        try {
            // If only one priest is selected, pass their ID to filter slots
            const priestId = priests && priests.length === 1 ? priests[0].id : undefined
            const res = await getAvailableSlots(parish.id, dateStr, typeId, priestId)
            setSlots(res)
        } catch (error) {
            console.error('Error fetching slots:', error)
            toast({ variant: 'destructive', title: 'Chyba pri načítaní termínov' })
        } finally {
            setLoadingSlots(false)
        }
    }

    const handleTypeSelect = (type: any) => {
        setSelectedType(type)
        setStep(2)
        if (date) {
            fetchSlots(format(date, 'yyyy-MM-dd'), type.id)
        }
    }

    // New simpler date handler for Input
    const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        if (!val) {
            setDate(undefined)
            return
        }
        const newDate = new Date(val)
        setDate(newDate)
        if (selectedType) {
            fetchSlots(val, selectedType.id)
        }
    }

    const handleSubmit = async () => {
        if (!selectedType || !date || !selectedSlot || !formData.name || !formData.email) return

        setIsSubmitting(true)
        try {
            const result = await createReservation({
                parish_id: parish.id,
                priest_id: selectedSlot?.priestId,
                type_id: selectedType.id,
                date: format(date, 'yyyy-MM-dd'),
                time: selectedSlot?.time,
                client_name: formData.name,
                client_email: formData.email,
                client_phone: formData.phone,
                client_note: formData.note
            })

            if (result.error) throw new Error(result.error)

            setIsComplete(true)
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsSubmitting(false)
        }
    }

    // Progress Steps Component - Simplified
    const Steps = () => {
        const steps = [
            { num: 1, label: 'Služba' },
            { num: 2, label: 'Termín' },
            { num: 3, label: 'Údaje' }
        ]
        return (
            <div className="mb-6 md:mb-8 flex justify-center space-x-2 md:space-x-4">
                {steps.map((s) => (
                    <div key={s.num} className={`flex items-center space-x-1.5 md:space-x-2 ${step === s.num ? 'text-primary font-bold' : 'text-gray-400'}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-[10px] md:text-xs ${step >= s.num ? 'bg-primary text-white border-primary' : 'border-gray-300'}`}>
                            {step > s.num ? <CheckCircle2 className="w-3 h-3" /> : s.num}
                        </div>
                        <span className="text-sm md:text-base">{s.label}</span>
                    </div>
                ))}
            </div>
        )
    }

    if (isComplete) {
        return (
            <Card className="max-w-md mx-auto mt-4 md:mt-8 border-none shadow-lg">
                <CardContent className="pt-12 text-center space-y-6">
                    <div className="flex justify-center mb-6">
                        <CheckCircle2 className="w-16 h-16 text-green-600" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold tracking-tight">Rezervácia prijatá</h2>
                        <p className="text-muted-foreground">
                            Potvrdenie sme poslali na {formData.email}
                        </p>
                    </div>
                    <Button onClick={() => window.location.reload()} variant="outline" className="w-full h-12 text-lg">
                        Nová rezervácia
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <div
            className="max-w-3xl mx-auto p-3 md:p-6 bg-white rounded-xl shadow-sm border space-y-6 md:space-y-8"
            style={{ '--color-primary': primaryColor } as React.CSSProperties}
        >
            <Steps />

            {step === 1 && (
                <div className="space-y-4">
                    <h2 className="text-xl md:text-2xl font-bold text-center">Výber služby</h2>
                    <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
                        {types.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => handleTypeSelect(type)}
                                className="flex flex-col items-start p-4 rounded-xl border active:bg-gray-50 focus:ring-2 ring-primary ring-offset-1 hover:border-primary hover:bg-primary/5 transition-all text-left touch-manipulation"
                            >
                                <span className="font-semibold text-lg">{type.name}</span>
                                <span className="text-sm text-muted-foreground mt-1">{type.duration_minutes} minút</span>
                                {type.description && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{type.description}</p>}
                            </button>
                        ))}
                    </div>
                    {types.length === 0 && <div className="text-center text-gray-400">Žiadne služby</div>}
                </div>
            )}

            {step === 2 && selectedType && (
                <div className="space-y-6 max-w-xl mx-auto">
                    <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="-ml-3 text-muted-foreground">
                            <ChevronLeft className="w-4 h-4 mr-1" /> Zmeniť službu
                        </Button>
                        <span className="font-medium text-sm md:text-base truncate ml-2">{selectedType.name}</span>
                    </div>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="date-picker" className="text-base font-medium">Dátum</Label>
                            <Input
                                id="date-picker"
                                type="date"
                                min={format(new Date(), 'yyyy-MM-dd')}
                                value={date ? format(date, 'yyyy-MM-dd') : ''}
                                onChange={handleDateInput}
                                // Optimized input for mobile (larger hit area)
                                className="text-lg p-3 h-14 rounded-xl shadow-sm focus:ring-2 focus:ring-primary border-gray-300"
                            />
                        </div>

                        {date && (
                            <div className="space-y-3 pt-4 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-1">
                                    <Label className="text-base font-medium">Dostupné časy</Label>
                                    {loadingSlots && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                                </div>

                                {slots.length > 0 ? (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 md:gap-3">
                                        {slots.map((slot) => {
                                            const isSelected = selectedSlot?.time === slot.time && selectedSlot?.priestId === slot.priestId
                                            return (
                                                <Button
                                                    key={slot.time + slot.priestId}
                                                    variant={isSelected ? "default" : "outline"}
                                                    onClick={() => setSelectedSlot(slot)}
                                                    className={`
                                                        h-12 w-full text-base font-medium rounded-lg transition-all
                                                        ${isSelected ? "ring-2 ring-primary ring-offset-2 shadow-md" : "hover:border-primary active:scale-95"}
                                                     `}
                                                >
                                                    {slot.time}
                                                </Button>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-muted-foreground bg-gray-50 rounded-xl border border-dashed">
                                        {!loadingSlots && "Na tento deň nie sú voľné termíny."}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="pt-6 flex justify-end sticky bottom-0 bg-white pb-2 md:static md:pb-0 z-10 border-t md:border-t-0 border-gray-100 md:bg-transparent">
                        <Button
                            onClick={() => setStep(3)}
                            disabled={!selectedSlot}
                            size="lg"
                            className="w-full sm:w-auto h-12 text-lg shadow-lg"
                        >
                            Pokračovať
                        </Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6 max-w-xl mx-auto">
                    <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="-ml-3 text-muted-foreground">
                        <ChevronLeft className="w-4 h-4 mr-1" /> Späť
                    </Button>

                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm border border-gray-100">
                        <div className="flex justify-between"><span className="text-muted-foreground">Služba:</span> <span className="font-medium text-right">{selectedType.name}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Termín:</span> <span className="font-medium text-right">{date && format(date, 'd. M. yyyy', { locale: sk })} {selectedSlot?.time}</span></div>
                    </div>

                    <div className="space-y-4 md:space-y-5">
                        <div className="space-y-2">
                            <Label className="text-base">Meno a Priezvisko *</Label>
                            <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="h-12 text-base" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-base">Email *</Label>
                            <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="h-12 text-base" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-base">Telefón</Label>
                            <Input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="h-12 text-base" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-base">Poznámka</Label>
                            <Textarea value={formData.note} onChange={e => setFormData({ ...formData, note: e.target.value })} className="min-h-[100px] text-base" />
                        </div>
                    </div>

                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !formData.name || !formData.email}
                        className="w-full h-12 text-lg shadow-lg"
                        size="lg"
                    >
                        {isSubmitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                        Rezervovať
                    </Button>
                </div>
            )}
        </div>
    )
}
