'use client'

import { createLead, updateLead, Lead } from '@/actions/leads'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface LeadFormProps {
    initialData?: Lead
}

export function LeadForm({ initialData }: LeadFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const data = Object.fromEntries(formData)

        try {
            let result
            if (initialData?.id) {
                result = await updateLead(initialData.id, data)
            } else {
                result = await createLead(data)
            }

            if (result.error) {
                toast({
                    variant: 'destructive',
                    title: 'Chyba',
                    description: result.error
                })
            } else {
                toast({
                    title: 'Úspech',
                    description: initialData ? 'Údaje boli aktualizované' : 'Farnosť bola pridaná'
                })
                if (!initialData) {
                    router.push('/admin/leads')
                } else {
                    router.refresh()
                }
            }
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Chyba',
                description: 'Nastala neočakávaná chyba'
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardContent className="pt-6 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Názov farnosti *</Label>
                            <Input id="name" name="name" required defaultValue={initialData?.name ?? ''} placeholder="Farnosť Svätého ..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="diocese">Diecéza</Label>
                                <Select name="diocese" defaultValue={initialData?.diocese ?? undefined}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Vyberte..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Bratislavská">Bratislavská</SelectItem>
                                        <SelectItem value="Trnavská">Trnavská</SelectItem>
                                        <SelectItem value="Nitrianska">Nitrianska</SelectItem>
                                        <SelectItem value="Žilinská">Žilinská</SelectItem>
                                        <SelectItem value="Banskobystrická">Banskobystrická</SelectItem>
                                        <SelectItem value="Spišská">Spišská</SelectItem>
                                        <SelectItem value="Rožňavská">Rožňavská</SelectItem>
                                        <SelectItem value="Košická">Košická</SelectItem>
                                        <SelectItem value="Prešovská">Prešovská (Gr-Kat)</SelectItem>
                                        <SelectItem value="Bratislavská (Gr-Kat)">Bratislavská (Gr-Kat)</SelectItem>
                                        <SelectItem value="Košická (Gr-Kat)">Košická (Gr-Kat)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deanery">Dekanát</Label>
                                <Input id="deanery" name="deanery" defaultValue={initialData?.deanery ?? ''} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="street">Ulica a číslo</Label>
                            <Input id="street" name="street" defaultValue={initialData?.street ?? ''} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">Mesto *</Label>
                                <Input id="city" name="city" required defaultValue={initialData?.city ?? ''} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="postal_code">PSČ</Label>
                                <Input id="postal_code" name="postal_code" defaultValue={initialData?.postal_code ?? ''} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="pastor_name">Meno farára</Label>
                            <div className="flex gap-2">
                                <Input id="pastor_title" name="pastor_title" className="w-24" placeholder="Titul" defaultValue={initialData?.pastor_title ?? ''} />
                                <Input id="pastor_name" name="pastor_name" className="flex-1" placeholder="Meno Priezvisko" defaultValue={initialData?.pastor_name ?? ''} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email farnosti</Label>
                                <Input id="email" name="email" type="email" defaultValue={initialData?.email ?? ''} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefón</Label>
                                <Input id="phone" name="phone" defaultValue={initialData?.phone ?? ''} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="website">Web stránka</Label>
                            <Input id="website" name="website" placeholder="https://" defaultValue={initialData?.website ?? ''} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select name="status" defaultValue={initialData?.status ?? 'new'}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="new">Nový</SelectItem>
                                    <SelectItem value="contacted">Kontaktovaný</SelectItem>
                                    <SelectItem value="followup">Follow-up</SelectItem>
                                    <SelectItem value="interested">Záujem</SelectItem>
                                    <SelectItem value="demo">Demo</SelectItem>
                                    <SelectItem value="registered">Registrovaný</SelectItem>
                                    <SelectItem value="rejected">Odmietol</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notes">Poznámky</Label>
                            <Textarea id="notes" name="notes" defaultValue={initialData?.notes ?? ''} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="outline" type="button" onClick={() => router.back()}>
                    Zrušiť
                </Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {initialData ? 'Uložiť zmeny' : 'Pridať farnosť'}
                </Button>
            </div>
        </form>
    )
}
