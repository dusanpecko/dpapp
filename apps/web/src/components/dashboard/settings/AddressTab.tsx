'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { updateAddress } from '@/app/dashboard/settings/actions'
import { type AddressData } from '@/app/dashboard/settings/schemas'

interface AddressTabProps {
    parishId: string
    initialData: AddressData & {
        bankAccountNumber?: string
        ico?: string
        dic?: string
    }
}

export function AddressTab({ parishId, initialData }: AddressTabProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setSuccess(false)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const data = {
            street: String(formData.get('street')),
            city: String(formData.get('city')),
            zip: String(formData.get('zip')),
            country: String(formData.get('country') || 'Slovensko'),
            bankAccountNumber: String(formData.get('bankAccountNumber') || ''),
            ico: String(formData.get('ico') || ''),
            dic: String(formData.get('dic') || ''),
        }

        try {
            const res = await updateAddress(parishId, data)
            if (res.error) {
                setError(res.error)
            } else {
                setSuccess(true)
                setTimeout(() => setSuccess(false), 3000)
            }
        } catch (err) {
            setError('Nastala chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Adresa a Fakturačné údaje</CardTitle>
                <CardDescription>
                    Fyzická adresa a fakturačné údaje farnosti.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-6">
                    {/* Address Section */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-muted-foreground border-b pb-2">Adresa</h3>
                        <div className="space-y-2">
                            <Label htmlFor="street">Ulica a číslo</Label>
                            <Input id="street" name="street" defaultValue={initialData.street} required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">Mesto / Obec</Label>
                                <Input id="city" name="city" defaultValue={initialData.city} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="zip">PSČ</Label>
                                <Input id="zip" name="zip" defaultValue={initialData.zip} required />
                            </div>
                        </div>
                        <div className="space-y-2 hidden">
                            <Input name="country" defaultValue={initialData.country} type="hidden" />
                        </div>
                    </div>

                    {/* Billing Section */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-muted-foreground border-b pb-2">Fakturačné údaje</h3>
                        <div className="space-y-2">
                            <Label htmlFor="bankAccountNumber">Číslo účtu (IBAN)</Label>
                            <Input id="bankAccountNumber" name="bankAccountNumber" defaultValue={initialData.bankAccountNumber} placeholder="SK..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="ico">IČO</Label>
                                <Input id="ico" name="ico" defaultValue={initialData.ico} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dic">DIČ</Label>
                                <Input id="dic" name="dic" defaultValue={initialData.dic} />
                            </div>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}
                </CardContent>
                <CardFooter className="flex justify-end gap-4">
                    {success && <span className="text-green-600 text-sm py-2">✅ Uložené</span>}
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Ukladám...' : 'Uložiť zmeny'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
