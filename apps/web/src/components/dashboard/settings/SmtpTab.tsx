'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, Save, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { SmtpSettingsData } from '@/app/dashboard/settings/schemas'
import { updateSmtpSettings, testSmtpConnection } from '@/app/dashboard/settings/actions'

import { canAccess } from '@/lib/permissions'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Lock } from 'lucide-react'
import Link from 'next/link'

interface SmtpTabProps {
    parishId: string
    initialData: {
        host: string
        port: number
        user?: string
        password?: string
        secure: boolean
        fromEmail?: string
        fromName?: string
    }
    subscriptionTier: string
}

export function SmtpTab({ parishId, initialData, subscriptionTier }: SmtpTabProps) {
    const isLocked = !canAccess({ subscription_tier: subscriptionTier }, 'smtp')

    const [loading, setLoading] = useState(false)
    const [testing, setTesting] = useState(false)
    const [data, setData] = useState<SmtpSettingsData>({
        host: initialData.host || '',
        port: initialData.port || 465,
        user: initialData.user || '',
        password: initialData.password || '',
        secure: initialData.secure,
        fromEmail: initialData.fromEmail || '',
        fromName: initialData.fromName || ''
    })

    if (isLocked) {
        return (
            <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader>
                    <div className="flex items-center gap-2 text-amber-800 mb-2">
                        <Lock className="h-5 w-5" />
                        <CardTitle className="text-xl">Prémiová funkcia</CardTitle>
                    </div>
                    <CardDescription className="text-amber-700">
                        Používanie vlastného SMTP servera je dostupné len v balíku <strong>Premium</strong> (Patrón).
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-amber-800/80">
                        Prechodom na vyšší balík získate možnosť odosielať emaily (notifikácie, newslettre) z vlastnej domény, čo zvyšuje dôveryhodnosť a doručiteľnosť vašich správ.
                    </p>
                    <div className="pt-2">
                        <Link href="/dashboard/settings?tab=billing" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-[var(--color-primary)] text-white hover:opacity-90 h-10 px-4 py-2">
                            Prejsť na Predplatné
                        </Link>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const handleTest = async () => {
        setTesting(true)
        try {
            const formData: SmtpSettingsData = {
                ...data,
                port: Number(data.port)
            }

            const result = await testSmtpConnection(formData)
            if (result.error) {
                toast.error('Test zlyhal', {
                    description: result.error,
                })
            } else {
                toast.success('Test úspešný', {
                    description: 'Pripojenie k SMTP serveru funguje.',
                })
            }
        } catch (error) {
            toast.error('Chyba', {
                description: 'Nepodarilo sa vykonať test.',
            })
        } finally {
            setTesting(false)
        }
    }

    const handleSave = async () => {
        setLoading(true)
        try {
            const formData: SmtpSettingsData = {
                ...data,
                port: Number(data.port) // Ensure number
            }

            const result = await updateSmtpSettings(parishId, formData)
            if (result.error) {
                toast.error('Chyba', {
                    description: result.error,
                })
            } else {
                toast.success('Uložené', {
                    description: 'SMTP nastavenia boli úspešne aktualizované.',
                })
            }
        } catch (error) {
            toast.error('Chyba', {
                description: 'Nastala neočakávaná chyba.',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Emailové nastavenia (SMTP)</CardTitle>
                <CardDescription>
                    Nakonfigurujte vlastný poštový server na odosielanie emailov z vašej farnosti.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="smtp-host">Host (Server)</Label>
                        <Input
                            id="smtp-host"
                            placeholder="smtp.example.com"
                            value={data.host}
                            onChange={(e) => setData({ ...data, host: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="smtp-port">Port</Label>
                        <Input
                            id="smtp-port"
                            type="number"
                            placeholder="465"
                            value={data.port}
                            onChange={(e) => setData({ ...data, port: Number(e.target.value) })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="smtp-user">Používateľ (Login)</Label>
                        <Input
                            id="smtp-user"
                            placeholder="user@example.com"
                            value={data.user || ''}
                            onChange={(e) => setData({ ...data, user: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="smtp-password">Heslo</Label>
                        <Input
                            id="smtp-password"
                            type="password"
                            placeholder="••••••••"
                            value={data.password || ''}
                            onChange={(e) => setData({ ...data, password: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="smtp-secure"
                        checked={data.secure}
                        onCheckedChange={(checked) => setData({ ...data, secure: checked as boolean })}
                    />
                    <Label htmlFor="smtp-secure" className="font-normal cursor-pointer">
                        Použiť bezpečné pripojenie (SSL/TLS)
                    </Label>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-2">
                        <Label htmlFor="smtp-from-email">Email odosielateľa</Label>
                        <Input
                            id="smtp-from-email"
                            placeholder="fara@example.com"
                            value={data.fromEmail || ''}
                            onChange={(e) => setData({ ...data, fromEmail: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="smtp-from-name">Meno odosielateľa</Label>
                        <Input
                            id="smtp-from-name"
                            placeholder="Meno Farnosti"
                            value={data.fromName || ''}
                            onChange={(e) => setData({ ...data, fromName: e.target.value })}
                        />
                    </div>
                </div>
            </CardContent>
            <CardFooter className="justify-between">
                <Button variant="outline" onClick={handleTest} disabled={testing || !data.host}>
                    {testing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
                    Otestovať pripojenie
                </Button>
                <Button onClick={handleSave} disabled={loading || !data.host}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Uložiť nastavenia
                </Button>
            </CardFooter>
        </Card>
    )
}
