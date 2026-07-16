'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { updateGeneralInfo, checkAliasAvailability } from '@/app/dashboard/settings/actions'
import { type GeneralInfoData } from '@/app/dashboard/settings/schemas'
import { canAccess } from '@/lib/permissions'
import { SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'

interface GeneralTabProps {
    parishId: string
    initialData: GeneralInfoData
    subscriptionTier: string
}

export function GeneralTab({ parishId, initialData, subscriptionTier }: GeneralTabProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isCheckingAlias, setIsCheckingAlias] = useState(false)
    const [aliasStatus, setAliasStatus] = useState<'idle' | 'available' | 'taken' | 'error'>('idle')
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'parochia.one'
    const domainSuffix = `.${rootDomain}${rootDomain.includes('local') ? ':3000' : ''}`
    const [alias, setAlias] = useState(initialData.alias || '')

    // Real-time alias checking with debounce
    useEffect(() => {
        if (!alias || alias === initialData.alias) {
            setAliasStatus('idle')
            return
        }

        if (alias.length < 3) {
            setAliasStatus('idle')
            return
        }

        const timer = setTimeout(async () => {
            setIsCheckingAlias(true)
            try {
                const res = await checkAliasAvailability(alias, parishId)
                if (res.available) {
                    setAliasStatus('available')
                } else {
                    setAliasStatus('taken')
                }
            } catch (err) {
                setAliasStatus('error')
            } finally {
                setIsCheckingAlias(false)
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [alias, parishId, initialData.alias])

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        const customDomainRaw = formData.get('customDomain')
        const data: GeneralInfoData = {
            name: String(formData.get('name')),
            email: String(formData.get('email')),
            phone: String(formData.get('phone')),
            website: String(formData.get('website')),
            // Only send customDomain if it's not null (disabled input might not be in FormData)
            customDomain: customDomainRaw !== null ? String(customDomainRaw) : initialData.customDomain || '',
            alias: String(formData.get('alias')),
        }

        try {
            const res = await updateGeneralInfo(parishId, data)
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
        <Card>
            <CardHeader>
                <CardTitle>Všeobecné informácie</CardTitle>
                <CardDescription>
                    Základné informácie o vašej farnosti, ktoré sa budú zobrazovať na webstránke.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Názov farnosti</Label>
                        <Input id="name" name="name" defaultValue={initialData.name} required minLength={3} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="alias">Alias / Subdoména</Label>
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Input
                                    id="alias"
                                    name="alias"
                                    value={alias}
                                    onChange={(e) => setAlias(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                    placeholder="napr. zilina"
                                    className={cn(
                                        "font-mono pl-10",
                                        aliasStatus === 'available' && "border-green-500 focus-visible:ring-green-500",
                                        aliasStatus === 'taken' && "border-red-500 focus-visible:ring-red-500"
                                    )}
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                    {isCheckingAlias && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                                    {!isCheckingAlias && aliasStatus === 'available' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                                    {!isCheckingAlias && aliasStatus === 'taken' && <XCircle className="h-4 w-4 text-red-500" />}
                                </div>
                            </div>
                            <span className="text-sm text-muted-foreground whitespace-nowrap">{domainSuffix}</span>
                        </div>
                        <p className="text-[0.8rem] text-muted-foreground">
                            Vaša stránka bude dostupná na <code>{alias || '...'}{domainSuffix}</code>.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" name="email" type="email" defaultValue={initialData.email || ''} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Telefón</Label>
                            <Input id="phone" name="phone" type="tel" defaultValue={initialData.phone || ''} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="website">Externá webstránka</Label>
                        <Input id="website" name="website" type="url" placeholder="https://" defaultValue={initialData.website || ''} />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="customDomain">Vlastná doména</Label>
                            {!canAccess({ subscription_tier: subscriptionTier }, 'customDomain') && (
                                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                    Vyžaduje Standard
                                </span>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                id="customDomain"
                                name="customDomain"
                                placeholder="napriklad.sk"
                                defaultValue={initialData.customDomain || ''}
                                disabled={!canAccess({ subscription_tier: subscriptionTier }, 'customDomain')}
                            />
                        </div>
                        <p className="text-[0.8rem] text-muted-foreground">
                            Doména, na ktorej bude vaša stránka dostupná. Musí byť v tvare napr. <code>farnost.sk</code>.
                        </p>
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm font-medium">{error}</p>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between">
                    {success ? (
                        <span className="text-green-600 text-sm flex items-center gap-2">✅ Uložené</span>
                    ) : (
                        <span></span>
                    )}
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Ukladám...' : 'Uložiť zmeny'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
