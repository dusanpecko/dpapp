'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateWidgetSettings } from '@/app/dashboard/settings/actions'
import { type WidgetSettingsData } from '@/app/dashboard/settings/schemas'
import { Facebook, Instagram, Youtube, Twitter, MessageCircle, Layout, Plus, Trash2, MousePointer2, GripVertical, Layers } from 'lucide-react'

interface WidgetTabProps {
    parishId: string
    initialData: WidgetSettingsData
}

export function WidgetTab({ parishId, initialData }: WidgetTabProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [socialLinks, setSocialLinks] = useState(initialData.socialLinks)
    const [footer, setFooter] = useState(initialData.footer)

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)
        setSuccess(false)
        setError(null)

        try {
            const res = await updateWidgetSettings(parishId, { socialLinks, footer })
            if (res.error) {
                setError(res.error)
            } else {
                setSuccess(true)
                setTimeout(() => setSuccess(false), 3000)
            }
        } catch (err) {
            setError('Nastala chyba pri ukladaní')
        } finally {
            setIsLoading(false)
        }
    }

    // Column actions
    const addColumn = () => {
        if (footer.columns.length < 4) {
            setFooter({
                ...footer,
                columns: [...footer.columns, { title: 'Nová sekcia', items: [] }]
            })
        }
    }

    const removeColumn = (index: number) => {
        setFooter({
            ...footer,
            columns: footer.columns.filter((_, i) => i !== index)
        })
    }

    const updateColumnTitle = (index: number, title: string) => {
        const newCols = [...footer.columns]
        newCols[index].title = title
        setFooter({ ...footer, columns: newCols })
    }

    // Row (Item) actions
    const addItem = (columnIndex: number) => {
        const newCols = [...footer.columns]
        newCols[columnIndex].items = [
            ...newCols[columnIndex].items,
            { type: 'text', title: '', content: '', count: 3 }
        ]
        setFooter({ ...footer, columns: newCols })
    }

    const removeItem = (columnIndex: number, itemIndex: number) => {
        const newCols = [...footer.columns]
        newCols[columnIndex].items = newCols[columnIndex].items.filter((_, i) => i !== itemIndex)
        setFooter({ ...footer, columns: newCols })
    }

    const updateItem = (columnIndex: number, itemIndex: number, updates: any) => {
        const newCols = [...footer.columns]
        newCols[columnIndex].items[itemIndex] = { ...newCols[columnIndex].items[itemIndex], ...updates }
        setFooter({ ...footer, columns: newCols })
    }

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    {/* Social Media links */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageCircle className="w-5 h-5 text-blue-500" />
                                Sociálne siete
                            </CardTitle>
                            <CardDescription>Odkazy na profily vašej farnosti.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2 font-medium"><Facebook className="w-4 h-4 text-blue-600" /> Facebook</Label>
                                <Input value={socialLinks.facebook} onChange={e => setSocialLinks({ ...socialLinks, facebook: e.target.value })} placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2 font-medium"><Instagram className="w-4 h-4 text-pink-600" /> Instagram</Label>
                                <Input value={socialLinks.instagram} onChange={e => setSocialLinks({ ...socialLinks, instagram: e.target.value })} placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2 font-medium"><Youtube className="w-4 h-4 text-red-600" /> YouTube</Label>
                                <Input value={socialLinks.youtube} onChange={e => setSocialLinks({ ...socialLinks, youtube: e.target.value })} placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2 font-medium"><Twitter className="w-4 h-4 text-slate-900 dark:text-white" /> X (Twitter)</Label>
                                <Input value={socialLinks.twitter} onChange={e => setSocialLinks({ ...socialLinks, twitter: e.target.value })} placeholder="https://x.com/..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2 font-medium"><MessageCircle className="w-4 h-4 text-green-500" /> WhatsApp</Label>
                                <Input value={socialLinks.whatsapp} onChange={e => setSocialLinks({ ...socialLinks, whatsapp: e.target.value })} placeholder="+421..." />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MousePointer2 className="w-5 h-5 text-[var(--color-primary)]" />
                                Plávajúce tlačidlo
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <Label htmlFor="mass-button" className="font-medium">Zobraziť tlačidlo "Sv. omše"</Label>
                            <Switch id="mass-button" checked={footer.showMassTimesButton} onCheckedChange={checked => setFooter({ ...footer, showMassTimesButton: checked })} />
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Layout className="w-5 h-5 text-purple-500" />
                                    Pätička (Footer)
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={addColumn} disabled={footer.columns.length >= 4}>
                                    <Plus className="w-4 h-4 mr-1" /> Pridať stĺpec
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            <div className="space-y-2">
                                <Label>Rozloženie</Label>
                                <Select value={footer.layout} onValueChange={(val: any) => setFooter({ ...footer, layout: val })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="simple">Jednoduchý riadok</SelectItem>
                                        <SelectItem value="columns">Stĺpce s riadkami</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {footer.layout === 'columns' && (
                                <div className="space-y-6">
                                    {footer.columns.map((col, colIdx) => (
                                        <div key={colIdx} className="p-4 border rounded-xl bg-slate-50 dark:bg-slate-900/50 space-y-4 relative group">
                                            <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100" onClick={() => removeColumn(colIdx)}><Trash2 className="w-4 h-4" /></Button>

                                            <div className="flex items-center gap-2">
                                                <GripVertical className="w-4 h-4 text-muted-foreground" />
                                                <Input
                                                    value={col.title}
                                                    onChange={e => updateColumnTitle(colIdx, e.target.value)}
                                                    placeholder="Nadpis stĺpca"
                                                    className="bg-transparent border-dashed font-bold"
                                                />
                                            </div>

                                            <div className="pl-6 space-y-3">
                                                {col.items.map((item, itemIdx) => (
                                                    <div key={itemIdx} className="bg-white dark:bg-slate-800 p-3 rounded-lg border shadow-sm space-y-3 relative group/item">
                                                        <Button type="button" variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 text-red-400 opacity-0 group-hover/item:opacity-100" onClick={() => removeItem(colIdx, itemIdx)}><Trash2 className="w-3 h-3" /></Button>

                                                        <div className="flex items-center gap-2">
                                                            <Select value={item.type} onValueChange={val => updateItem(colIdx, itemIdx, { type: val })}>
                                                                <SelectTrigger className="h-7 text-[10px] w-32 uppercase font-bold">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="text">✍️ Text</SelectItem>
                                                                    <SelectItem value="links">🔗 Odkazy</SelectItem>
                                                                    <SelectItem value="contact">📍 Kontakt</SelectItem>
                                                                    <SelectItem value="social">📱 Social</SelectItem>
                                                                    <SelectItem value="legal">⚖️ Právne</SelectItem>
                                                                    <SelectItem value="events">📅 Udalosti</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            <Input
                                                                value={item.title || ''}
                                                                onChange={e => updateItem(colIdx, itemIdx, { title: e.target.value })}
                                                                placeholder="Podnadpis (voliteľné)"
                                                                className="h-7 text-xs"
                                                            />
                                                        </div>

                                                        {item.type === 'text' && (
                                                            <Input
                                                                value={item.content || ''}
                                                                onChange={e => updateItem(colIdx, itemIdx, { content: e.target.value })}
                                                                placeholder="Obsah textu..."
                                                                className="h-8 text-sm"
                                                            />
                                                        )}

                                                        {item.type === 'events' && (
                                                            <div className="flex items-center gap-2">
                                                                <Label className="text-[10px] uppercase font-bold text-muted-foreground whitespace-nowrap">Počet udalostí:</Label>
                                                                <Input
                                                                    type="number"
                                                                    min={1}
                                                                    max={10}
                                                                    value={item.count || 3}
                                                                    onChange={e => updateItem(colIdx, itemIdx, { count: parseInt(e.target.value) || 3 })}
                                                                    className="h-7 w-16 text-xs"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                                <Button type="button" variant="ghost" size="sm" className="w-full border-dashed border-2 hover:bg-white dark:hover:bg-slate-800 text-xs py-1 h-8" onClick={() => addItem(colIdx)}>
                                                    <Plus className="w-3 h-3 mr-1" /> Pridať riadok (obsah)
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="flex justify-end gap-4 border-t pt-6">
                            {error && <p className="text-red-500 text-sm">{error}</p>}
                            {success && <span className="text-green-600 text-sm py-2">✅ Uložené</span>}
                            <Button type="submit" disabled={isLoading}>{isLoading ? 'Ukladám...' : 'Uložiť nastavenia'}</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </form>
    )
}
