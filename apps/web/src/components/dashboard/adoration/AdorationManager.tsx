"use client"

import { useState } from 'react'
import { AdorationSlot, AdorationRegistration, initializeParishAdoration, toggleSlotActivity, updateRegistrationStatus } from '@/actions/adoration'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Check, X, Users, Calendar, Settings, Info, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { AdorationGrid } from './AdorationGrid'
import { AdorationSettings } from './AdorationSettings'

interface AdorationManagerProps {
    parishId: string
    initialSlots: AdorationSlot[]
}

export function AdorationManager({ parishId, initialSlots }: AdorationManagerProps) {
    const [slots, setSlots] = useState<AdorationSlot[]>(initialSlots)
    const [isInitializing, setIsInitializing] = useState(false)

    const handleInitialize = async () => {
        setIsInitializing(true)
        const res = await initializeParishAdoration(parishId)
        if (res.success) {
            toast.success('Mriežka bola úspešne inicializovaná')
            window.location.reload()
        } else {
            toast.error('Chyba pri inicializácii: ' + res.error)
        }
        setIsInitializing(false)
    }

    const handleToggleSlot = async (slotId: string, currentState: boolean) => {
        const res = await toggleSlotActivity(slotId, !currentState)
        if (res.success) {
            setSlots(slots.map(s => s.id === slotId ? { ...s, is_active: !currentState } : s))
            toast.success('Stav slotu upravený')
        }
    }

    const handleCancelRegistration = async (regId: string) => {
        const res = await updateRegistrationStatus(regId, 'cancelled')
        if (res.success) {
            toast.success('Registrácia zrušená')
            window.location.reload() // Or update state more gracefully
        }
    }

    if (slots.length === 0) {
        return (
            <Card className="border-dashed border-2">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mb-4">
                        <Calendar className="w-8 h-8 text-[var(--color-primary)]" />
                    </div>
                    <CardTitle className="text-xl mb-2">Adorácie ešte nie sú nastavené</CardTitle>
                    <p className="text-muted-foreground mb-6 max-w-sm">
                        Pre začatie používania modulu adorácie je potrebné vygenerovať 168-hodinovú mriežku pre vašu farnosť.
                    </p>
                    <Button onClick={handleInitialize} disabled={isInitializing} className="bg-[var(--color-primary)]">
                        {isInitializing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Inicializovať mriežku adorácií
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            <Tabs defaultValue="grid" className="w-full">
                <div className="flex justify-between items-center mb-6">
                    <TabsList className="bg-slate-100 dark:bg-slate-900 border">
                        <TabsTrigger value="grid" className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800">
                            <Calendar className="w-4 h-4 mr-2" />
                            Mriežka
                        </TabsTrigger>
                        <TabsTrigger value="registrations" className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800">
                            <Users className="w-4 h-4 mr-2" />
                            Zoznam ľudí
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800">
                            <Settings className="w-4 h-4 mr-2" />
                            Nastavenia
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex gap-2">
                        <Badge variant="outline" className="px-3 py-1 bg-white dark:bg-slate-950">
                            <Info className="w-3 h-3 mr-1 text-[var(--color-primary)]" />
                            Total Slots: {slots.length}
                        </Badge>
                    </div>
                </div>

                <TabsContent value="grid" className="mt-0 outline-none">
                    <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-slate-950">
                        <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50">
                            <CardTitle className="text-lg">Týždenný rozvrh adorácií</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <AdorationGrid slots={slots} onToggleSlot={handleToggleSlot} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="registrations" className="mt-0 outline-none">
                    <Card className="border-none shadow-sm bg-white dark:bg-slate-950">
                        <CardHeader>
                            <CardTitle className="text-lg">Aktívne registrácie</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-muted-foreground">
                                            <th className="text-left pb-4 font-medium">Meno</th>
                                            <th className="text-left pb-4 font-medium">Kontakt</th>
                                            <th className="text-left pb-4 font-medium">Slot</th>
                                            <th className="text-left pb-4 font-medium">Frekvencia</th>
                                            <th className="text-right pb-4 font-medium">Akcie</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {slots.flatMap(s => s.registrations || []).filter(r => r.status === 'active').sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(reg => {
                                            const slot = slots.find(s => s.id === reg.slot_id)
                                            return (
                                                <tr key={reg.id} className="group hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                                    <td className="py-4 font-medium">{reg.full_name}</td>
                                                    <td className="py-4">
                                                        <div className="flex flex-col">
                                                            <span>{reg.email || '-'}</span>
                                                            <span className="text-xs text-muted-foreground">{reg.phone || '-'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4">
                                                        <Badge variant="secondary" className="font-normal">
                                                            {getDayLabel(slot?.day_of_week || 0)}, {slot?.hour}:00
                                                        </Badge>
                                                    </td>
                                                    <td className="py-4 capitalize">
                                                        {reg.frequency === 'weekly' ? 'Týždenne' : reg.frequency === 'even_weeks' ? 'Párny týždeň' : 'Nepárny týždeň'}
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                            onClick={() => handleCancelRegistration(reg.id)}
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings" className="mt-0 outline-none">
                    <AdorationSettings
                        parishId={parishId}
                        initialSlots={slots}
                        onUpdate={() => window.location.reload()}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}

function getDayLabel(day: number) {
    const days = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']
    return days[day]
}
