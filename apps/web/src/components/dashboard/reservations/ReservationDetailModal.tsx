'use client'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { updateReservationStatus } from '@/actions/reservations'
import { useToast } from '@/components/ui/use-toast'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, MapPin, User, Mail, Phone, FileText } from 'lucide-react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ReservationDetailModal({ reservation, open, onOpenChange }: { reservation: any, open: boolean, onOpenChange: (open: boolean) => void }) {
    const { toast } = useToast()
    const [isLoading, setIsLoading] = useState(false)

    if (!reservation) return null

    const handleStatusChange = async (status: 'confirmed' | 'rejected' | 'cancelled' | 'completed') => {
        if (!confirm(`Zmeniť stav na ${status}?`)) return

        setIsLoading(true)
        try {
            const res = await updateReservationStatus(reservation.id, status)
            if (res.error) throw new Error(res.error)
            toast({ title: 'Stav aktualizovaný' })
            onOpenChange(false)
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Detail rezervácie</DialogTitle>
                        <Badge variant={
                            reservation.status === 'confirmed' ? 'default' :
                                reservation.status === 'pending' ? 'secondary' :
                                    'outline'
                        }>
                            {reservation.status === 'confirmed' ? 'Potvrdené' :
                                reservation.status === 'pending' ? 'Čaká na schválenie' :
                                    reservation.status === 'cancelled' ? 'Zrušené' :
                                        reservation.status}
                        </Badge>
                    </div>
                    <DialogDescription>ID: {reservation.id.substring(0, 8)}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Time & Place */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{format(new Date(reservation.reservation_date), 'd. MMMM yyyy', { locale: sk })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{reservation.start_time.substring(0, 5)} - {reservation.end_time.substring(0, 5)}</span>
                        </div>
                        <div className="flex items-center gap-2 col-span-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>{reservation.reservation_rooms?.name || 'Bez miestnosti'}</span>
                        </div>
                    </div>

                    <hr />

                    {/* Client Info */}
                    <div className="space-y-2 text-sm">
                        <div className="font-medium flex items-center gap-2">
                            <User className="w-4 h-4" /> {reservation.client_name}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="w-4 h-4" /> {reservation.client_email}
                        </div>
                        {reservation.client_phone && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="w-4 h-4" /> {reservation.client_phone}
                            </div>
                        )}
                    </div>

                    {reservation.client_note && (
                        <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded text-sm italic border">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                                <FileText className="w-3 h-3" /> Poznámka klienta:
                            </div>
                            {reservation.client_note}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 justify-end pt-2">
                        {reservation.status === 'pending' && (
                            <>
                                <Button variant="destructive" size="sm" onClick={() => handleStatusChange('rejected')} disabled={isLoading}>
                                    Zamietnuť
                                </Button>
                                <Button size="sm" onClick={() => handleStatusChange('confirmed')} disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white">
                                    Potvrdiť
                                </Button>
                            </>
                        )}
                        {reservation.status === 'confirmed' && (
                            <Button variant="outline" size="sm" onClick={() => handleStatusChange('cancelled')} disabled={isLoading}>
                                Zrušiť rezerváciu
                            </Button>
                        )}
                        {reservation.status === 'cancelled' && (
                            <div className="text-sm text-red-500 italic">Rezervácia bola zrušená.</div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
