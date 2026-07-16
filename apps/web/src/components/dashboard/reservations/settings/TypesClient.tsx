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
import { createType, updateType, deleteType } from '@/actions/reservations'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function TypesClient({ types, parishId }: { types: any[], parishId: string }) {
    const { toast } = useToast()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editingType, setEditingType] = useState<any>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    // Form State
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [duration, setDuration] = useState('30')
    const [buffer, setBuffer] = useState('5')
    const [color, setColor] = useState('#3b82f6')
    const [requiresApproval, setRequiresApproval] = useState(false)
    const [isActive, setIsActive] = useState(true)

    const COLORS = [
        { name: 'Modrá', value: '#3b82f6' },
        { name: 'Zelená', value: '#22c55e' },
        { name: 'Červená', value: '#ef4444' },
        { name: 'Fialová', value: '#a855f7' },
        { name: 'Oranžová', value: '#f97316' },
        { name: 'Sivá', value: '#64748b' },
    ]

    const handleOpen = (type?: any) => {
        if (type) {
            setEditingType(type)
            setName(type.name)
            setDescription(type.description || '')
            setDuration(type.duration_minutes.toString())
            setBuffer(type.buffer_minutes?.toString() || '0')
            setColor(type.color || '#3b82f6')
            setRequiresApproval(type.requires_approval)
            setIsActive(type.is_active)
        } else {
            setEditingType(null)
            setName('')
            setDescription('')
            setDuration('30')
            setBuffer('5')
            setColor('#3b82f6')
            setRequiresApproval(false)
            setIsActive(true)
        }
        setIsDialogOpen(true)
    }

    const handleSave = async () => {
        if (!name) return

        setIsLoading(true)
        try {
            if (editingType) {
                const res = await updateType(editingType.id, {
                    name,
                    description,
                    duration_minutes: parseInt(duration),
                    buffer_minutes: parseInt(buffer),
                    color,
                    requires_approval: requiresApproval,
                    is_active: isActive
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Typ aktualizovaný' })
            } else {
                const res = await createType({
                    parish_id: parishId,
                    name,
                    description,
                    duration_minutes: parseInt(duration),
                    buffer_minutes: parseInt(buffer),
                    color,
                    requires_approval: requiresApproval
                })
                if (res.error) throw new Error(res.error)
                toast({ title: 'Typ vytvorený' })
            }
            setIsDialogOpen(false)
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj chcete vymazať tento typ?')) return
        try {
            const res = await deleteType(id)
            if (res.error) throw new Error(res.error)
            toast({ title: 'Typ vymazaný' })
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Chyba', description: error.message })
        }
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Typy rezervácií</CardTitle>
                    <CardDescription>Druhy služieb alebo udalostí (napr. Spoveď, Rozhovor, Krst).</CardDescription>
                </div>
                <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Pridať typ
                </Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Názov</TableHead>
                            <TableHead>Trvanie</TableHead>
                            <TableHead>Stav</TableHead>
                            <TableHead className="text-right">Akcie</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {types.map((type) => (
                            <TableRow key={type.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color || '#ccc' }} />
                                        <span>{type.name}</span>
                                    </div>
                                    {type.description && <div className="text-xs text-muted-foreground ml-5">{type.description}</div>}
                                </TableCell>
                                <TableCell>
                                    {type.duration_minutes} min
                                    {type.buffer_minutes > 0 && <span className="text-muted-foreground text-xs ml-1">(+ {type.buffer_minutes} buffer)</span>}
                                </TableCell>
                                <TableCell>
                                    <div className="space-y-1">
                                        {type.is_active ?
                                            <div className="flex items-center text-green-600 text-xs"><CheckCircle2 className="w-3 h-3 mr-1" /> Aktívny</div> :
                                            <div className="flex items-center text-slate-400 text-xs"><XCircle className="w-3 h-3 mr-1" /> Neaktívny</div>
                                        }
                                        {type.requires_approval && <div className="text-amber-600 text-xs font-medium">Vyžaduje schválenie</div>}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpen(type)}>
                                        <Pencil className="w-4 h-4 text-slate-500 hover:text-blue-600" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(type.id)}>
                                        <Trash2 className="w-4 h-4 text-slate-500 hover:text-red-600" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {types.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                    Zatiaľ žiadne typy rezervácií.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingType ? 'Upraviť typ' : 'Nový typ'}</DialogTitle>
                        <DialogDescription>Konfigurácia pre typ rezervácie.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Názov</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Napr. Sviatosť zmierenia" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Popis (verejný)</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="duration">Trvanie (min)</Label>
                                <Input id="duration" type="number" min="5" step="5" value={duration} onChange={(e) => setDuration(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="buffer">Buffer (min)</Label>
                                <Input id="buffer" type="number" min="0" step="5" value={buffer} onChange={(e) => setBuffer(e.target.value)} title="Čas na prestávku po rezervácii" />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label>Farba</Label>
                            <div className="flex gap-2">
                                {COLORS.map(c => (
                                    <div
                                        key={c.value}
                                        className={`w-6 h-6 rounded-full cursor-pointer border-2 ${color === c.value ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                                        style={{ backgroundColor: c.value }}
                                        onClick={() => setColor(c.value)}
                                        title={c.name}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center justify-between border p-3 rounded-lg">
                            <div className="space-y-0.5">
                                <Label>Vyžadovať schválenie</Label>
                                <div className="text-xs text-muted-foreground">
                                    Rezervácia musí byť potvrdená kňazom.
                                </div>
                            </div>
                            <Switch checked={requiresApproval} onCheckedChange={setRequiresApproval} />
                        </div>
                        {editingType && (
                            <div className="flex items-center justify-between border p-3 rounded-lg">
                                <div className="space-y-0.5">
                                    <Label>Aktívny</Label>
                                    <div className="text-xs text-muted-foreground">
                                        Zobraziť na verejnej stránke.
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
