'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { saveMailerLiteSettings } from '@/actions/newsletter'
import { Loader2, CheckCircle2, Lock } from 'lucide-react'

import { TIER_CONFIG, SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'
import { Sparkles } from 'lucide-react'

interface NewsletterTabProps {
    parishId: string
    isConnected: boolean
    hasKey: boolean
    fromEmail?: string | null
    subscriptionTier?: string
}

export function NewsletterTab({ parishId, isConnected, hasKey, fromEmail, subscriptionTier = 'free' }: NewsletterTabProps) {
    const featureEnabled = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG]?.features?.newsletter ?? false

    if (!featureEnabled) {
        return (
            <Card className="border-dashed">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        Newsletter / MailerLite
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-500">Premium</span>
                    </CardTitle>
                    <CardDescription>
                        Posielajte farské novinky priamo do emailových schránok vašich farníkov.
                    </CardDescription>
                </CardHeader>
                <CardContent className="py-8 text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div className="max-w-md mx-auto space-y-2">
                        <h3 className="font-semibold text-lg">Dostupné v balíku Priateľ</h3>
                        <p className="text-sm text-muted-foreground">
                            Prepojenie s MailerLite a odosielanie noviniek je dostupné pre farnosti s predplatným Priateľ alebo Patrón.
                        </p>
                    </div>
                    <Button asChild className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white border-0">
                        <a href="/dashboard/settings?tab=billing">Prejsť na cenník</a>
                    </Button>
                </CardContent>
            </Card>
        )
    }

    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        formData.append('parishId', parishId)

        try {
            const res = await saveMailerLiteSettings(formData)
            if (res.error) {
                setError(res.error)
            } else {
                setSuccess(true)
            }
        } catch (err) {
            setError('Nastala neočakávaná chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Newsletter / MailerLite</CardTitle>
                <CardDescription>
                    Pripojte vašu farnosť k MailerLite pre odosielanie noviniek farníkom.
                    API kľúč nájdete v nastaveniach MailerLite v sekcii Integrations / API.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="apiKey">MailerLite API Token</Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="apiKey"
                                name="apiKey"
                                type="password"
                                placeholder={hasKey ? "••••••••••••••••••••••••" : "Zadajte API kľúč"}
                                className="pl-9"
                                required={!hasKey}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Váš kľúč je bezpečne zašifrovaný.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="fromEmail">Email odosielateľa</Label>
                        <Input
                            id="fromEmail"
                            name="fromEmail"
                            type="email"
                            placeholder="napr. info@farnost.sk"
                            defaultValue={fromEmail || ''}
                        />
                        <p className="text-xs text-muted-foreground">
                            Tento email musí byť <strong>overený</strong> vo vašom MailerLite účte.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg border">
                        {isConnected ? (
                            <>
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <div>
                                    <p className="text-sm font-medium">Pripojené k MailerLite</p>
                                    <p className="text-xs text-muted-foreground">Synchronizácia je aktívna</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="h-2 w-2 rounded-full bg-yellow-500" />
                                <p className="text-sm text-muted-foreground">Zatiaľ nepripojené</p>
                            </>
                        )}
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm font-medium">{error}</p>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between">
                    {success ? (
                        <span className="text-green-600 text-sm flex items-center gap-2">✅ Uložené a overené</span>
                    ) : (
                        <span></span>
                    )}
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isLoading ? 'Overujem...' : 'Uložiť a pripojiť'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
