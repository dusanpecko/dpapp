'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { getSiteData, updateSiteSubscription, updateSiteBilling } from '@/app/admin/users/site-actions'
import { getUserProfile, updateUserRole } from '@/app/admin/users/actions'
import { Site } from '@/types/database'
import { Loader2 } from 'lucide-react'
import { SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'
import { useRouter } from 'next/navigation'

interface SiteAddress {
    street?: string
    city?: string
    zip?: string
}

interface UserDetailDialogProps {
    userId: string
    siteId: string | null
    userName: string
    isOpen: boolean
    onClose: () => void
}

export function UserDetailDialog({ userId, siteId, userName, isOpen, onClose }: UserDetailDialogProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [site, setSite] = useState<Site | null>(null)
    const [userProfile, setUserProfile] = useState<any>(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Form states
    const [tier, setTier] = useState<string>('free')
    const [active, setActive] = useState<boolean>(false)
    const [validFrom, setValidFrom] = useState<string>('')
    const [validTo, setValidTo] = useState<string>('')
    const [role, setRole] = useState<string>('viewer')

    const [billing, setBilling] = useState({
        bank_account_number: '',
        ico: '',
        dic: ''
    })

    const address = (site?.address as unknown as SiteAddress) || {}

    useEffect(() => {
        if (isOpen) {
            setLoading(true)
            setError(null)

            // Load User Profile
            getUserProfile(userId)
                .then(profile => {
                    setUserProfile(profile)
                    setRole(profile.role || 'viewer')
                })
                .catch(err => console.error('Failed to load profile', err))

            // Load Site Data if exists
            if (siteId) {
                getSiteData(siteId)
                    .then(data => {
                        setSite(data)
                        setTier(data.subscription_tier || 'free')
                        setActive(data.subscription_active || false)
                        setValidFrom(data.subscription_period_start ? new Date(data.subscription_period_start).toISOString().split('T')[0] : '')
                        setValidTo(data.subscription_period_end ? new Date(data.subscription_period_end).toISOString().split('T')[0] : '')
                        setBilling({
                            bank_account_number: data.bank_account_number || '',
                            ico: data.ico || '',
                            dic: data.dic || ''
                        })
                    })
                    .catch(err => {
                        console.error(err)
                        // Don't set global error if only site fails, user might not have site
                    })
                    .finally(() => setLoading(false))
            } else {
                setLoading(false)
            }
        }
    }, [isOpen, userId, siteId])

    async function handleSaveSubscription() {
        if (!siteId) return
        setSaving(true)
        try {
            await updateSiteSubscription(siteId, {
                subscription_tier: tier,
                subscription_active: active,
                subscription_period_start: validFrom ? new Date(validFrom).toISOString() : null,
                subscription_period_end: validTo ? new Date(validTo).toISOString() : null
            })
            alert('Predplatné aktualizované')
            router.refresh()
        } catch (error) {
            console.error(error)
            alert('Chyba pri ukladaní')
        } finally {
            setSaving(false)
        }
    }

    async function handleSaveBilling() {
        if (!siteId) return
        setSaving(true)
        try {
            await updateSiteBilling(siteId, {
                ...billing,
                address: (site?.address as any) || undefined // Pass current address if exists
            })
            alert('Údaje farnosti aktualizované')
            router.refresh()
        } catch (error) {
            console.error(error)
            alert('Chyba pri ukladaní')
        } finally {
            setSaving(false)
        }
    }

    async function handleSaveRole() {
        setSaving(true)
        try {
            await updateUserRole(userId, role)
            alert('Rola používateľa aktualizovaná')
            router.refresh()
            onClose()
        } catch (error) {
            console.error(error)
            alert('Chyba pri ukladaní roly')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-[600px] bg-white text-black">
                <DialogHeader>
                    <DialogTitle>Detail používateľa: {userName}</DialogTitle>
                    <DialogDescription>
                        Správa profilu, predplatného a údajov.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <Tabs defaultValue="profile" className="mt-2">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="profile">Profil</TabsTrigger>
                            <TabsTrigger value="details" disabled={!siteId}>Farnosť</TabsTrigger>
                            <TabsTrigger value="subscription" disabled={!siteId}>Predplatné</TabsTrigger>
                        </TabsList>

                        {/* PROFILE TAB */}
                        <TabsContent value="profile" className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Používateľská rola</Label>
                                <Select value={role} onValueChange={setRole}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="viewer">Viewer (Bežný)</SelectItem>
                                        <SelectItem value="admin">Admin (Správca farnosti)</SelectItem>
                                        <SelectItem value="superadmin">Superadmin</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground">
                                    Pozor: Superadmin má prístup ku všetkým dátam a nastaveniam.
                                </p>
                            </div>

                            <Button onClick={handleSaveRole} disabled={saving} className="w-full mt-4">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Uložiť rolu
                            </Button>
                        </TabsContent>

                        {/* DETAILS TAB (Address + Billing) */}
                        <TabsContent value="details" className="space-y-4 pt-4">
                            {site ? (
                                <>
                                    {/* Address Section */}
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-sm">Adresa</h3>
                                        <div className="space-y-2">
                                            <Label>Ulica a číslo</Label>
                                            <Input
                                                value={address.street || ''}
                                                onChange={(e) => setSite({ ...site, address: { ...address, street: e.target.value } })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Mesto</Label>
                                                <Input
                                                    value={address.city || ''}
                                                    onChange={(e) => setSite({ ...site, address: { ...address, city: e.target.value } })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>PSČ</Label>
                                                <Input
                                                    value={address.zip || ''}
                                                    onChange={(e) => setSite({ ...site, address: { ...address, zip: e.target.value } })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Billing Section */}
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-sm pt-2 border-t">Fakturačné údaje</h3>
                                        <div className="space-y-2">
                                            <Label>Číslo účtu (IBAN)</Label>
                                            <Input
                                                value={billing.bank_account_number}
                                                onChange={(e) => setBilling({ ...billing, bank_account_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>IČO</Label>
                                                <Input
                                                    value={billing.ico}
                                                    onChange={(e) => setBilling({ ...billing, ico: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>DIČ</Label>
                                                <Input
                                                    value={billing.dic}
                                                    onChange={(e) => setBilling({ ...billing, dic: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <Button onClick={handleSaveBilling} disabled={saving} className="w-full mt-4">
                                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                        Uložiť údaje farnosti
                                    </Button>
                                </>
                            ) : (
                                <div className="text-center py-4">Dáta farnosti nie sú dostupné.</div>
                            )}
                        </TabsContent>

                        {/* SUBSCRIPTION TAB */}
                        <TabsContent value="subscription" className="space-y-4 pt-4">
                            {site ? (
                                <>
                                    <div className="space-y-2">
                                        <Label>Balík</Label>
                                        <Select value={tier} onValueChange={setTier}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.values(SUBSCRIPTION_TIERS).map((t) => (
                                                    <SelectItem key={t} value={t}>
                                                        {t.charAt(0).toUpperCase() + t.slice(1)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="active"
                                            checked={active}
                                            onCheckedChange={(c) => setActive(!!c)}
                                        />
                                        <Label htmlFor="active">Predplatné je aktívne</Label>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Platné od</Label>
                                            <Input
                                                type="date"
                                                value={validFrom}
                                                onChange={(e) => setValidFrom(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Platné do</Label>
                                            <Input
                                                type="date"
                                                value={validTo}
                                                onChange={(e) => setValidTo(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <Button onClick={handleSaveSubscription} disabled={saving} className="w-full mt-4">
                                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                        Uložiť zmeny predplatného
                                    </Button>
                                </>
                            ) : (
                                <div className="text-center py-4">Dáta predplatného nie sú dostupné.</div>
                            )}
                        </TabsContent>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    )
}
