'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TIER_CONFIG, SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'
import { checkoutSubscription } from '@/app/dashboard/settings/stripe-actions'
import { Check, Loader2, Sparkles, Building2, Users } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

import { Progress } from '../../ui/progress'

interface BillingTabProps {
    parishId: string
    initialData: any // BillingInfoData
    subscriptionTier: string
    usageData?: {
        storageUsed: number
        aiCredits: number
    }
}

export function BillingTab({ parishId, initialData, subscriptionTier, usageData = { storageUsed: 0, aiCredits: 0 } }: BillingTabProps) {
    const [isLoading, setIsLoading] = useState<string | null>(null)
    const [interval] = useState<'yearly'>('yearly') // Fixed to yearly
    const searchParams = useSearchParams()

    // Show success message if redirected back from Stripe
    const success = searchParams.get('success') === 'true'
    const canceled = searchParams.get('canceled') === 'true'

    async function handleSubscribe(tier: string, priceId: string | null) {
        if (!priceId) return // Free tier má null priceId

        setIsLoading(tier)
        try {
            const result = await checkoutSubscription(priceId, tier)
            if (result?.error) {
                alert(result.error)
            }
        } catch (error) {
            console.error(error)
            alert('Nastala chyba pri presmerovaní na platbu')
        } finally {
            setIsLoading(null)
        }
    }

    const currentTierConfig = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG] || TIER_CONFIG.free

    // Calculate Usage Percentages
    const maxStorage = currentTierConfig.maxStorageBytes
    const maxCredits = currentTierConfig.aiTokens || 1 // Avoid div by zero

    const storagePercentage = Math.min(100, (usageData.storageUsed / maxStorage) * 100)
    // Note: aiCredits logic might be "remaining" or "used". 
    // If tracking "remaining balance": % = (balance / allowance) * 100 ?? 
    // Actually, "credits" usually implies a wallet. 
    // Let's assume usageData.aiCredits is the CURRENT BALANCE.
    // And we don't really have a "max" unless it's a monthly allowance that resets.
    // User asked for "dokupenie" (top-up). So credits are absolute.
    // For now, let's just show the absolute value.

    const tiers = [
        {
            key: SUBSCRIPTION_TIERS.FREE,
            ...TIER_CONFIG[SUBSCRIPTION_TIERS.FREE],
            icon: <Building2 className="h-6 w-6" />,
            description: 'Základ pre vašu online prítomnosť',
            highlight: false
        },
        {
            key: SUBSCRIPTION_TIERS.STANDARD,
            ...TIER_CONFIG[SUBSCRIPTION_TIERS.STANDARD],
            icon: <Users className="h-6 w-6" />,
            description: 'Pre aktívne farnosti a spoločenstvá',
            highlight: false
        },
        {
            key: SUBSCRIPTION_TIERS.PREMIUM,
            ...TIER_CONFIG[SUBSCRIPTION_TIERS.PREMIUM],
            icon: <Sparkles className="h-6 w-6" />,
            description: 'Kompletné riešenie pre rast farnosti',
            highlight: true,
            badge: 'Najobľúbenejšie'
        }
    ]

    return (
        <div className="space-y-8 max-w-5xl mx-auto py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Využitie úložiska</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold mb-2">{(usageData.storageUsed / 1024 / 1024).toFixed(1)} MB <span className="text-sm text-muted-foreground font-normal">/ {(maxStorage / 1024 / 1024).toFixed(0)} MB</span></div>
                        <Progress value={storagePercentage} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-2">
                            Využitých {storagePercentage.toFixed(1)}% z vášho limitu.
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground">AI Kredity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold mb-2">{usageData.aiCredits} <span className="text-sm text-muted-foreground font-normal">kreditov</span></div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                            {/* Placeholder for visual if needed, or just text */}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Dostupné pre generovanie textov a obsahu.
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="text-center space-y-4">
                <h2 className="text-3xl font-bold tracking-tight">Vyberte si plán pre vašu farnosť</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Začnite zadarmo a rastie spolu s nami. Kedykoľvek môžete prejsť na vyšší balík alebo ho zrušiť.
                </p>
            </div>

            {success && (
                <div className="bg-green-50/50 border border-green-200 text-green-700 px-6 py-4 rounded-xl mb-8 flex items-center justify-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2">
                    <div className="bg-green-100 p-1 rounded-full"><Check className="h-4 w-4" /></div>
                    <span className="font-medium">Boli ste úspešne predplatení! Vitajte v novom pláne.</span>
                </div>
            )}

            {canceled && (
                <div className="bg-amber-50/50 border border-amber-200 text-amber-700 px-6 py-4 rounded-xl mb-8 flex items-center justify-center shadow-sm">
                    Platba bola zrušená. Žiadne prostriedky neboli stiahnuté.
                </div>
            )}

            {/* Interval Toggle Removed - Defaulting to Annual view logic below */}
            <div className="flex justify-center mb-6">
                <Badge variant="secondary" className="px-4 py-1 text-sm">
                    Ceny sú uvádzané za ročné predplatné
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                {tiers.map((tier) => {
                    const isCurrent = tier.key === subscriptionTier
                    const price = tier.price
                    const priceId = tier.priceId[interval as keyof typeof tier.priceId]
                    const isHighlight = tier.highlight

                    return (
                        <Card
                            key={tier.key}
                            className={`flex flex-col relative transition-all duration-300 ${isHighlight
                                ? 'border-[var(--color-primary)] shadow-xl scale-105 z-10 bg-white dark:bg-zinc-900 ring-1 ring-[var(--color-primary)]/20 shadow-[var(--color-primary)]/5'
                                : 'border-border shadow-sm hover:shadow-md bg-card/50 hover:bg-card'
                                }`}
                        >
                            {tier.badge && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[var(--color-primary)] text-white px-4 py-1 rounded-full text-xs font-bold tracking-wide shadow-lg shadow-[var(--color-primary)]/20 uppercase">
                                    {tier.badge}
                                </div>
                            )}

                            {isCurrent && !tier.badge && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-zinc-800 text-white px-3 py-1 rounded-full text-xs font-medium shadow-md">
                                    Aktuálny balík
                                </div>
                            )}

                            <CardHeader className={`${isHighlight ? 'pb-8 pt-8' : 'pb-6'}`}>
                                <div className="mb-4 p-3 bg-muted/30 w-fit rounded-2xl mx-auto text-primary">
                                    {tier.icon}
                                </div>
                                <CardTitle className="text-2xl font-bold text-center">{tier.name}</CardTitle>
                                <CardDescription className="text-center mt-2 px-4 h-10 flex items-center justify-center">
                                    {tier.description}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="flex-1 space-y-6">
                                <div className="text-center pb-4 border-b border-border/50">
                                    <span className="text-4xl font-bold tracking-tight">€{price}</span>
                                    {tier.price > 0 && (
                                        <span className="text-muted-foreground ml-1 font-medium">
                                            / rok
                                        </span>
                                    )}
                                </div>

                                <ul className="space-y-3 text-sm flex-1">
                                    <li className="flex items-center gap-3">
                                        <div className={`p-1 rounded-full ${tier.maxPages === Infinity ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'bg-green-100/80 text-green-700'}`}>
                                            <Check className="h-3 w-3" />
                                        </div>
                                        <span className="font-medium text-foreground">
                                            {tier.maxPages === Infinity ? 'Neobmedzené stránky' : `${tier.maxPages} stránok`}
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="bg-green-100/80 text-green-700 p-1 rounded-full">
                                            <Check className="h-3 w-3" />
                                        </div>
                                        <span>{(tier.maxStorageBytes / 1024 / 1024).toFixed(0)} MB úložisko</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="bg-purple-100/80 text-purple-700 p-1 rounded-full">
                                            <Check className="h-3 w-3" />
                                        </div>
                                        <span>{(tier.aiTokens / 1000).toFixed(0)}k AI kreditov</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        {tier.features.aiBuilder ? (
                                            <div className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] p-1 rounded-full">
                                                <Check className="h-3 w-3" />
                                            </div>
                                        ) : (
                                            <div className="p-1 w-5" />
                                        )}
                                        <span className={tier.features.aiBuilder ? 'font-medium text-foreground' : 'text-muted-foreground/60'}>
                                            AI Website Builder
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        {tier.features.customDomain ? (
                                            <div className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] p-1 rounded-full">
                                                <Check className="h-3 w-3" />
                                            </div>
                                        ) : (
                                            <div className="p-1 w-5" />
                                        )}
                                        <span className={tier.features.customDomain ? 'font-medium text-foreground' : 'text-muted-foreground/60'}>
                                            Vlastná doména
                                        </span>
                                    </li>
                                    {tier.features.removeBranding && (
                                        <li className="flex items-center gap-3">
                                            <div className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] p-1 rounded-full">
                                                <Check className="h-3 w-3" />
                                            </div>
                                            <span className="font-medium text-foreground">Bez brandingu</span>
                                        </li>
                                    )}
                                </ul>
                            </CardContent>

                            <CardFooter className={isHighlight ? 'pb-8 pt-2' : 'pb-6 pt-2'}>
                                <Button
                                    className={`w-full h-11 rounded-lg font-semibold shadow-sm transition-all ${isHighlight
                                        ? 'bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white shadow-[var(--color-primary)]/20 shadow-lg'
                                        : isCurrent
                                            ? 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                                            : ''
                                        }`}
                                    variant={isCurrent ? "secondary" : isHighlight ? "default" : "outline"}
                                    disabled={isCurrent || isLoading !== null || (tier.price > 0 && !priceId)}
                                    onClick={() => handleSubscribe(tier.key, priceId)}
                                >
                                    {isLoading === tier.key ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    ) : isCurrent ? (
                                        'Váš aktuálny balík'
                                    ) : tier.price === 0 ? (
                                        'Zmeniť na Free'
                                    ) : (
                                        `Vybrať ${tier.name}`
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>

            <div className="mt-16 text-center">
                <p className="text-sm text-muted-foreground mb-4">
                    Všetky platby sú spracované bezpečne. Nie ste spokojní? <span className="underline decoration-dotted cursor-help" title="Napíšte nám na support@lectio.one">Garancia vrátenia peňazí</span> do 14 dní.
                </p>
                <div className="flex justify-center gap-6 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-6" />
                </div>
            </div>
        </div>
    )
}
