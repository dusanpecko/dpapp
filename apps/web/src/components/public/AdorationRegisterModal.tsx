"use client"

import { useState } from 'react'
import { AdorationSlot, registerForAdoration } from '@/actions/adoration'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, Heart } from 'lucide-react'

interface AdorationRegisterModalProps {
    isOpen: boolean
    onClose: () => void
    slot: AdorationSlot | null
    parishId: string
    theme: any
}

export function AdorationRegisterModal({ isOpen, onClose, slot, parishId, theme }: AdorationRegisterModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        note: '',
        frequency: 'weekly' as 'weekly' | 'even_weeks' | 'odd_weeks'
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!slot) return

        setIsSubmitting(true)
        try {
            const res = await registerForAdoration({
                parish_id: parishId,
                slot_id: slot.id,
                ...formData
            })

            if (res.success) {
                toast.success('Registrácia bola úspešná. Ďakujeme!')
                onClose()
            } else {
                toast.error('Chyba pri registrácii: ' + res.error)
            }
        } catch (err) {
            toast.error('Vyskytla sa neočakávaná chyba')
        } finally {
            setIsSubmitting(false)
        }
    }

    const getDayLabel = (day: number) => {
        const days = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']
        return days[day]
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] gap-6">
                <DialogHeader>
                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-2">
                        <Heart className="w-6 h-6 fill-current" />
                    </div>
                    <DialogTitle className="text-2xl font-bold">Prihlásenie na adoráciu</DialogTitle>
                    <DialogDescription>
                        Vybrali ste si čas: <span className="font-bold text-slate-900">{getDayLabel(slot?.day_of_week || 0)} o {slot?.hour}:00</span>.
                        Prosím, vyplňte údaje nižšie.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="full_name">Meno a priezvisko</Label>
                        <Input
                            id="full_name"
                            required
                            placeholder="Ján Hrach"
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            className="rounded-xl h-12"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="jan@priklad.sk"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="rounded-xl h-12"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Telefón</Label>
                            <Input
                                id="phone"
                                placeholder="+421 9xx xxx xxx"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="rounded-xl h-12"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Frekvencia adorácie</Label>
                        <Select
                            value={formData.frequency}
                            onValueChange={(val: any) => setFormData({ ...formData, frequency: val })}
                        >
                            <SelectTrigger className="rounded-xl h-12">
                                <SelectValue placeholder="Vyberte frekvenciu" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="weekly">Každý týždeň</SelectItem>
                                <SelectItem value="even_weeks">Každý párny týždeň</SelectItem>
                                <SelectItem value="odd_weeks">Každý nepárny týždeň</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="note">Poznámka (voliteľné)</Label>
                        <Textarea
                            id="note"
                            placeholder="Napr. budem chodiť s rodinou..."
                            value={formData.note}
                            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                            className="rounded-xl min-h-[100px]"
                        />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full rounded-xl h-14 bg-[var(--color-primary)] text-white font-bold text-lg shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                            Zaviazať sa k adorácii
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
