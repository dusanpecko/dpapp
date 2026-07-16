'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { updateMaintenanceMode } from '@/app/dashboard/settings/actions'
import { type MaintenanceData } from '@/app/dashboard/settings/schemas'
import { ShieldAlert, Lock, Unlock } from 'lucide-react'

interface MaintenanceTabProps {
    parishId: string
    initialData: MaintenanceData
}

export function MaintenanceTab({ parishId, initialData }: MaintenanceTabProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [maintenanceMode, setMaintenanceMode] = useState(initialData.maintenanceMode)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        const data: MaintenanceData = {
            maintenanceMode,
            maintenancePassword: String(formData.get('maintenancePassword')),
        }

        try {
            const res = await updateMaintenanceMode(parishId, data)
            if (res.error) {
                setError(res.error)
            } else {
                setSuccess(true)
                setTimeout(() => setSuccess(false), 3000)
            }
        } catch (err) {
            setError('Nastala neočakávaná chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="border-amber-100 shadow-amber-50/50">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                        <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div>
                        <CardTitle>Režim údržby a súkromia</CardTitle>
                        <CardDescription>
                            Zabezpečte svoju stránku pred spustením alebo počas prác.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all">
                        <div className="space-y-0.5">
                            <Label htmlFor="maintenance-mode" className="text-base font-bold flex items-center gap-2">
                                {maintenanceMode ? <Lock className="w-4 h-4 text-amber-600" /> : <Unlock className="w-4 h-4 text-green-600" />}
                                Aktivovať režim údržby
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Keď je tento režim aktívny, návštevníci uvidia výzvu na zadanie hesla.
                            </p>
                        </div>
                        <Switch
                            id="maintenance-mode"
                            checked={maintenanceMode}
                            onCheckedChange={setMaintenanceMode}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="maintenancePassword">Prístupový kód pre verejnosť</Label>
                        <Input
                            id="maintenancePassword"
                            name="maintenancePassword"
                            placeholder="Zadajte kód (napr. JkLcVz*9)"
                            defaultValue={initialData.maintenancePassword || ''}
                            disabled={!maintenanceMode}
                        />
                        <p className="text-[0.8rem] text-muted-foreground">
                            Ak je údržba zapnutá, tento kód bude musieť zadať každý návštevník.
                        </p>
                    </div>

                    {maintenanceMode && (
                        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-amber-800 text-sm">
                            <p className="font-bold mb-1">Pozor!</p>
                            <p>Vaša stránka je teraz skrytá pred verejnosťou. Uistite sa, že ste zdieľali kód s tými, ktorí k nej majú mať prístup.</p>
                        </div>
                    )}

                    {error && (
                        <p className="text-red-500 text-sm font-medium">{error}</p>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between border-t p-6 bg-slate-50/50">
                    {success ? (
                        <span className="text-green-600 text-sm font-medium flex items-center gap-2">✅ Nastavenia boli uložené</span>
                    ) : (
                        <span></span>
                    )}
                    <Button type="submit" disabled={isLoading} className={maintenanceMode ? "bg-amber-600 hover:bg-amber-700" : ""}>
                        {isLoading ? 'Ukladám...' : 'Uložiť nastavenia'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
