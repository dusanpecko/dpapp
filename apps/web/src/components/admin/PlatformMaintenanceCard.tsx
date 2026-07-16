'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { updatePlatformMaintenance } from '@/app/admin/actions'
import { ShieldAlert, Lock, Unlock, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface PlatformMaintenanceCardProps {
    initialSettings: {
        maintenance_mode: boolean
        maintenance_password: string
    }
}

export function PlatformMaintenanceCard({ initialSettings }: PlatformMaintenanceCardProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isEnabled, setIsEnabled] = useState(initialSettings.maintenance_mode)
    const [password, setPassword] = useState(initialSettings.maintenance_password)

    async function handleSave() {
        setIsLoading(true)
        try {
            const res = await updatePlatformMaintenance(isEnabled, password)
            if (res.error) {
                toast.error(res.error)
            } else {
                toast.success('Globálne nastavenia údržby boli aktualizované')
            }
        } catch (error) {
            toast.error('Nastala neočakávaná chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="border-red-100 shadow-red-50/50">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
                        <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div>
                        <CardTitle>Globálny režim údržby</CardTitle>
                        <CardDescription>
                            Tento prepínač zahesluje celú platformu Parochia.one.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all">
                    <div className="space-y-0.5">
                        <Label htmlFor="global-maintenance" className="text-base font-bold flex items-center gap-2">
                            {isEnabled ? <Lock className="w-4 h-4 text-red-600" /> : <Unlock className="w-4 h-4 text-green-600" />}
                            Aktivovať pre celú platformu
                        </Label>
                        <p className="text-sm text-muted-foreground">
                            Všetky domovske stránky aj weby farností budú vyžadovať heslo.
                        </p>
                    </div>
                    <Switch
                        id="global-maintenance"
                        checked={isEnabled}
                        onCheckedChange={setIsEnabled}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="globalPassword">Globálne prístupové heslo</Label>
                    <Input
                        id="globalPassword"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Zadajte dostatočne silné heslo"
                        disabled={!isEnabled}
                        className="font-mono"
                    />
                </div>

                {isEnabled && (
                    <div className="p-4 bg-red-50 rounded-2xl border border-red-100 text-red-800 text-sm">
                        <p className="font-bold mb-1">Pozor!</p>
                        <p>Platforma je momentálne v stave "Súkromný prístup". Bežní návštevníci sa na web nedostanú bez tohto kódu.</p>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex justify-end border-t p-6 bg-slate-50/50">
                <Button
                    onClick={handleSave}
                    disabled={isLoading}
                    className={isEnabled ? "bg-red-600 hover:bg-red-700" : "bg-slate-900"}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Ukladám...
                        </>
                    ) : (
                        'Uložiť globálne nastavenia'
                    )}
                </Button>
            </CardFooter>
        </Card>
    )
}
