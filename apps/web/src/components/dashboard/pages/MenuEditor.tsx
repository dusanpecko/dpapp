'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, GripVertical, Save, ExternalLink } from 'lucide-react'
import { type MenuItem, saveParishMenu } from '@/app/dashboard/pages/menu/actions'
import { toast } from 'sonner'

interface MenuEditorProps {
    initialItems: MenuItem[]
    parishId: string
}

export function MenuEditor({ initialItems, parishId }: MenuEditorProps) {
    const [items, setItems] = useState<MenuItem[]>(initialItems)
    const [isSaving, setIsSaving] = useState(false)

    const addItem = () => {
        const id = typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : Math.random().toString(36).substring(2, 11)

        const newItem: MenuItem = {
            id,
            label: 'Nová položka',
            href: '/',
            isExternal: false
        }
        setItems([...items, newItem])
    }

    const removeItem = (id: string) => {
        setItems(items.filter(item => item.id !== id))
    }

    const updateItem = (id: string, updates: Partial<MenuItem>) => {
        setItems(items.map(item => item.id === id ? { ...item, ...updates } : item))
    }

    const onSave = async () => {
        setIsSaving(true)
        try {
            const res = await saveParishMenu(items)
            if (res.error) {
                toast.error('Chyba pri ukladaní menu: ' + res.error)
            } else {
                toast.success('Menu bolo úspešne uložené')
            }
        } catch (err) {
            toast.error('Nastala neočakávaná chyba')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <Card className="max-w-3xl mx-auto">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Hlavné navigačné menu</CardTitle>
                    <CardDescription>
                        Definujte poradie a názvy odkazov v hlavičke vašej stránky.
                    </CardDescription>
                </div>
                <Button onClick={addItem} size="sm" variant="outline" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" /> Pridať položku
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {items.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                        Žiadne položky v menu. Pridajte prvú položku.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {items.map((item, index) => (
                            <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 group animate-in slide-in-from-left-2 duration-200" style={{ animationDelay: `${index * 50}ms` }}>
                                <div className="cursor-grab text-slate-400 group-hover:text-slate-600 transition-colors">
                                    <GripVertical className="h-5 w-5" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] uppercase font-bold text-slate-500">Názov</Label>
                                        <Input
                                            value={item.label}
                                            onChange={(e) => updateItem(item.id, { label: e.target.value })}
                                            placeholder="napr. O nás"
                                            className="h-9 bg-white dark:bg-slate-950"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Cesta / URL</Label>
                                            <button
                                                onClick={() => updateItem(item.id, { isExternal: !item.isExternal })}
                                                className={`text-[10px] uppercase font-bold px-1.5 rounded ${item.isExternal ? 'text-amber-600 bg-amber-50' : 'text-blue-600 bg-blue-50'}`}
                                            >
                                                {item.isExternal ? 'Externá' : 'Interná'}
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <Input
                                                value={item.href}
                                                onChange={(e) => updateItem(item.id, { href: e.target.value })}
                                                placeholder={item.isExternal ? 'https://...' : '/historia'}
                                                className="h-9 bg-white dark:bg-slate-950 pr-8"
                                            />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                                                {item.isExternal ? <ExternalLink className="h-3 w-3" /> : <span className="text-[10px]">/</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => removeItem(item.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex justify-between border-t bg-slate-50/50 dark:bg-slate-950/20 py-4 px-6 rounded-b-xl">
                <p className="text-xs text-muted-foreground">
                    Tip: Zmeny sa prejavia na verejnej stránke až po kliknutí na Uložiť.
                </p>
                <Button onClick={onSave} disabled={isSaving} className="bg-primary hover:bg-primary-dark shadow-md">
                    {isSaving ? 'Ukladám...' : <><Save className="mr-2 h-4 w-4" /> Uložiť menu</>}
                </Button>
            </CardFooter>
        </Card>
    )
}
