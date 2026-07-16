'use client'

import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Trash } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import ReservationDetailModal from './ReservationDetailModal'
import { deleteReservation } from '@/actions/reservations'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ReservationsListClient({ reservations }: { reservations: any[] }) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [selectedReservation, setSelectedReservation] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleView = (res: any) => {
        setSelectedReservation(res)
        setIsModalOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj chcete vymazať túto rezerváciu? Táto akcia je nevratná.')) return

        try {
            const result = await deleteReservation(id)
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success('Rezervácia bola vymazaná')
            }
        } catch (e) {
            toast.error('Chyba pri vymazávaní')
        }
    }

    return (
        <div className="rounded-md border">
            <ReservationDetailModal
                reservation={selectedReservation}
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
            />
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Dátum</TableHead>
                        <TableHead>Čas</TableHead>
                        <TableHead>Meno</TableHead>
                        <TableHead>Typ</TableHead>
                        <TableHead>Kňaz</TableHead>
                        <TableHead>Stav</TableHead>
                        <TableHead className="text-right">Akcie</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reservations.map((res) => (
                        <TableRow key={res.id}>
                            <TableCell>{format(new Date(res.reservation_date), 'd. M. yyyy', { locale: sk })}</TableCell>
                            <TableCell>{res.start_time.substring(0, 5)}</TableCell>
                            <TableCell>
                                <div className="font-medium">{res.client_name}</div>
                                <div className="text-xs text-muted-foreground">{res.client_email}</div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" style={{ borderColor: res.reservation_types?.color }}>
                                    {res.reservation_types?.name}
                                </Badge>
                            </TableCell>
                            <TableCell>{res.reservation_priests?.name}</TableCell>
                            <TableCell>
                                <Badge variant={
                                    res.status === 'confirmed' ? 'default' :
                                        res.status === 'pending' ? 'secondary' :
                                            'outline'
                                }>
                                    {res.status === 'confirmed' ? 'Potvrdené' :
                                        res.status === 'pending' ? 'Čaká na schválenie' :
                                            res.status === 'cancelled' ? 'Zrušené' : res.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => handleView(res)}>
                                            Detail
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => handleDelete(res.id)}
                                            className="text-red-600 focus:text-red-600"
                                        >
                                            <Trash className="w-4 h-4 mr-2" />
                                            Vymazať
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {reservations.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                Žiadne rezervácie v tomto období.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
