'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Pencil, Trash2, CheckCircle2, XCircle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { createRoom, updateRoom, deleteRoom } from '@/actions/reservations'
import { Switch } from '@/components/ui/switch'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function RoomsClient({ rooms, parishId }: { rooms: any[], parishId: string }) {
    const { toast } = useToast()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editingRoom, setEditingRoom] = useState<any>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    // Form State
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [capacity, setCapacity] = useState('1')
    const [isActive, setIsActive] = useState(true)

    const handleOpen = (room?: any) => {
        if (room) {
            setEditingRoom(room)
            setName(room.name)
            setDescription(room.description || '')
            setCapacity(room.capacity.toString())
            setIsActive(room.is_active)
        } else {
            setEditingRoom(null)
            setName('')
            setDescription('')
            setCapacity('1')
            setIsActive(true)
        }
        setIsDialogOpen(true)
    }

    const handleSave = async () => {
        if (!name) return

        setIsLoading(true)
        try {
            if (editingRoom) {
                const res = await updateRoom(editingRoom.id, {
                    name,
                    description,
                    capacity: parseInt(capacity),
                    is_active: isActive
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Miestnosť aktualizovaná' })
            } else {
                const res = await createRoom({
                    parish_id: parishId,
                    name,
                    description,
                    capacity: parseInt(capacity)
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Miestnosť vytvorená' })
            }
            setIsDialogOpen(false)
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj chcete vymazať túto miestnosť?')) return
        try {
            const res = await deleteRoom(id)
            if (res.error) throw new Error(res.error)
            toast({ title: 'Miestnosť vymazaná' })
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        }
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Miestnosti</CardTitle>
                    <CardDescription>Spravujte miestnosti a priestory pre rezervácie.</CardDescription>
                </div>
                <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Pridať miestnosť
                </Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Názov</TableHead>
                            <TableHead>Kapacita</TableHead>
                            <TableHead>Stav</TableHead>
                            <TableHead className="text-right">Akcie</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rooms.map((room) => (
                            <TableRow key={room.id}>
                                <TableCell className="font-medium">
                                    {room.name}
                                    {room.description && <div className="text-xs text-muted-foreground">{room.description}</div>}
                                </TableCell>
                                <TableCell>{room.capacity}</TableCell>
                                <TableCell>
                                    {room.is_active ?
                                        <div className="flex items-center text-green-600 text-xs"><CheckCircle2 className="w-3 h-3 mr-1" /> Aktívna</div> :
                                        <div className="flex items-center text-slate-400 text-xs"><XCircle className="w-3 h-3 mr-1" /> Neaktívna</div>
                                    }
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpen(room)}>
                                        <Pencil className="w-4 h-4 text-slate-500 hover:text-blue-600" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(room.id)}>
                                        <Trash2 className="w-4 h-4 text-slate-500 hover:text-red-600" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {rooms.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                    Zatiaľ žiadne miestnosti.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingRoom ? 'Upraviť miestnosť' : 'Nová miestnosť'}</DialogTitle>
                        <DialogDescription>Zadajte detaily miestnosti alebo priestoru.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Názov</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Napr. Veľká sála" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Popis (voliteľné)</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="capacity">Kapacita</Label>
                                <Input id="capacity" type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
                            </div>
                            {editingRoom && (
                                <div className="grid gap-2">
                                    <Label>Stav</Label>
                                    <div className="flex items-center space-x-2 mt-2">
                                        <Switch checked={isActive} onCheckedChange={setIsActive} />
                                        <span className="text-sm text-muted-foreground">{isActive ? 'Aktívna' : 'Neaktívna'}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Zrušiť</Button>
                        <Button onClick={handleSave} disabled={isLoading || !name} className="bg-blue-600 text-white hover:bg-blue-700">
                            {isLoading ? 'Ukladám...' : 'Uložiť'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    )
}
