'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Sparkles, Calendar, Users, Clock, MapPin, Settings2 } from 'lucide-react'
import Link from 'next/link'
import { TIER_CONFIG } from '@/lib/config/subscriptions'
import { toggleModule } from '@/app/dashboard/settings/actions'

interface ReservationsTabProps {
    parishId: string
    activeModules: string[]
    subscriptionTier: string
}

export function ReservationsTab({ parishId, activeModules, subscriptionTier }: ReservationsTabProps) {
    const featureEnabled = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG]?.features?.reservations ?? false
    const isModuleActive = activeModules.includes('reservations')
    const [isPending, startTransition] = useTransition()

    if (!featureEnabled) {
        return (
            <Card className="border-dashed">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        Rezervačný systém
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-500">Premium</span>
                    </CardTitle>
                    <CardDescription>
                        Umožnite farníkom rezervovať si stretnutia, sväté omše alebo úmysly online.
                    </CardDescription>
                </CardHeader>
                <CardContent className="py-8 text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div className="max-w-md mx-auto space-y-2">
                        <h3 className="font-semibold text-lg">Dostupné v balíku Priateľ</h3>
                        <p className="text-sm text-muted-foreground">
                            Kompletný rezervačný systém je dostupný pre farnosti s predplatným Priateľ alebo Patrón.
                        </p>
                    </div>
                    <Button asChild className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white border-0">
                        <Link href="/dashboard/settings?tab=billing">Prejsť na cenník</Link>
                    </Button>
                </CardContent>
            </Card>
        )
    }

    const handleToggle = async (checked: boolean) => {
        startTransition(async () => {
            await toggleModule(parishId, 'reservations', checked)
        })
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Rezervačný systém</CardTitle>
                    <CardDescription>
                        Aktivujte a spravujte online rezervácie pre vašu farnosť.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                        <div className="space-y-0.5">
                            <Label className="text-base">Aktivovať rezervačný systém</Label>
                            <p className="text-sm text-muted-foreground">
                                Keď je systém aktívny, farníci uvidia odkaz na rezervácie na vašej stránke.
                            </p>
                        </div>
                        <Switch
                            checked={isModuleActive}
                            onCheckedChange={handleToggle}
                            disabled={isPending}
                        />
                    </div>

                    {isModuleActive && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <Link href="/dashboard/reservations/settings/priests" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Kňazi a vysluhovatelia</p>
                                    <p className="text-xs text-muted-foreground">Spravujte osoby pre rezervácie</p>
                                </div>
                            </Link>

                            <Link href="/dashboard/reservations/settings/types" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Typy rezervácií</p>
                                    <p className="text-xs text-muted-foreground">Spovede, rozhovory, sály...</p>
                                </div>
                            </Link>

                            <Link href="/dashboard/reservations/settings/rooms" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Miestnosti</p>
                                    <p className="text-xs text-muted-foreground">Kancelária, kostol, pastoračné centrum</p>
                                </div>
                            </Link>

                            <Link href="/dashboard/reservations/settings/availability" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Bežná dostupnosť</p>
                                    <p className="text-xs text-muted-foreground">Nastavte týždenný rozvrh</p>
                                </div>
                            </Link>

                            <Link href="/dashboard/reservations/settings/exceptions" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-red-100 rounded-lg text-red-600">
                                    <Settings2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Výnimky a voľno</p>
                                    <p className="text-xs text-muted-foreground">Odvody, dovolenky, sviatky</p>
                                </div>
                            </Link>

                            <Link href="/dashboard/reservations/list" className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Prehľad rezervácií</p>
                                    <p className="text-xs text-muted-foreground">Zoznam a kalendár rezervácií</p>
                                </div>
                            </Link>
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>Nastavenia sa ukladajú automaticky po zmene.</span>
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
