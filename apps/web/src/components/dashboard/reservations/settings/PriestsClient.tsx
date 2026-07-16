'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2, CheckCircle2, XCircle, User } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { createPriest, updatePriest, deletePriest } from '@/actions/reservations'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function PriestsClient({ priests, parishId }: { priests: any[], parishId: string }) {
    const { toast } = useToast()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editingPriest, setEditingPriest] = useState<any>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    // Form State
    const [name, setName] = useState('')
    const [title, setTitle] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [photoUrl, setPhotoUrl] = useState('')
    const [isActive, setIsActive] = useState(true)

    const handleOpen = (priest?: any) => {
        if (priest) {
            setEditingPriest(priest)
            setName(priest.name)
            setTitle(priest.title || '')
            setEmail(priest.email || '')
            setPhone(priest.phone || '')
            setPhotoUrl(priest.photo_url || '')
            setIsActive(priest.is_active)
        } else {
            setEditingPriest(null)
            setName('')
            setTitle('')
            setEmail('')
            setPhone('')
            setPhotoUrl('')
            setIsActive(true)
        }
        setIsDialogOpen(true)
    }

    const handleSave = async () => {
        if (!name) return

        setIsLoading(true)
        try {
            if (editingPriest) {
                const res = await updatePriest(editingPriest.id, {
                    name,
                    title,
                    email,
                    phone,
                    photo_url: photoUrl,
                    is_active: isActive
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Údaje aktualizované' })
            } else {
                const res = await createPriest({
                    parish_id: parishId,
                    name,
                    title,
                    email,
                    phone,
                    photo_url: photoUrl
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Kňaz pridaný' })
            }
            setIsDialogOpen(false)
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj chcete vymazať tohto kňaza?')) return
        try {
            const res = await deletePriest(id)
            if (res.error) throw new Error(res.error)
            toast({ title: 'Kňaz vymazaný' })
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        }
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Kňazi a vysluhovatelia</CardTitle>
                    <CardDescription>Správa osôb, ktoré poskytujú služby alebo vedú rezervácie.</CardDescription>
                </div>
                <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Pridať osobu
                </Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12"></TableHead>
                            <TableHead>Meno</TableHead>
                            <TableHead>Kontakt</TableHead>
                            <TableHead>Stav</TableHead>
                            <TableHead className="text-right">Akcie</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {priests.map((priest) => (
                            <TableRow key={priest.id}>
                                <TableCell>
                                    <Avatar>
                                        <AvatarImage src={priest.photo_url || ''} />
                                        <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                                    </Avatar>
                                </TableCell>
                                <TableCell className="font-medium">
                                    <div className="flex flex-col">
                                        <span>
                                            {priest.title && <span className="text-muted-foreground mr-1">{priest.title}</span>}
                                            {priest.name}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-sm">
                                        {priest.email && <div>{priest.email}</div>}
                                        {priest.phone && <div className="text-muted-foreground">{priest.phone}</div>}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {priest.is_active ?
                                        <div className="flex items-center text-green-600 text-xs"><CheckCircle2 className="w-3 h-3 mr-1" /> Aktívny</div> :
                                        <div className="flex items-center text-slate-400 text-xs"><XCircle className="w-3 h-3 mr-1" /> Neaktívny</div>
                                    }
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpen(priest)}>
                                        <Pencil className="w-4 h-4 text-slate-500 hover:text-blue-600" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(priest.id)}>
                                        <Trash2 className="w-4 h-4 text-slate-500 hover:text-red-600" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {priests.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    Zatiaľ žiadne záznamy.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPriest ? 'Upraviť údaje' : 'Nová osoba'}</DialogTitle>
                        <DialogDescription>Zadajte kontaktné údaje kňaza alebo vysluhovateľa.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 grid gap-2">
                                <Label htmlFor="title">Titul</Label>
                                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Mgr." />
                            </div>
                            <div className="col-span-3 grid gap-2">
                                <Label htmlFor="name">Meno a priezvisko</Label>
                                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jozef Novák" />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jozef@fara.sk" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phone">Telefón</Label>
                            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+421 9xx xxx xxx" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="photo">URL Fotografie</Label>
                            <Input id="photo" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." />
                        </div>
                        {editingPriest && (
                            <div className="flex items-center justify-between border p-3 rounded-lg">
                                <div className="space-y-0.5">
                                    <Label>Aktívny</Label>
                                    <div className="text-xs text-muted-foreground">
                                        Zobraziť v ponuke rezervácií.
                                    </div>
                                </div>
                                <Switch checked={isActive} onCheckedChange={setIsActive} />
                            </div>
                        )}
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
