'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { updateStructureInfo, createAffiliate, updateAffiliate, deleteAffiliate } from '@/app/dashboard/settings/actions'
import { type StructureInfoData, type AffiliateData } from '@/app/dashboard/settings/schemas'

interface Affiliate {
    id: string
    name: string
    address: string | null
}

interface StructureTabProps {
    parishId: string
    initialData: StructureInfoData
    affiliates: Affiliate[]
}

export function StructureTab({ parishId, initialData, affiliates }: StructureTabProps) {
    const [isPending, startTransition] = useTransition()
    const [result, setResult] = useState<{ success?: boolean, error?: string } | null>(null)

    // Structure Form State
    async function onStructureSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setResult(null)
        const formData = new FormData(e.currentTarget)
        const data: StructureInfoData = {
            diocese: String(formData.get('diocese')),
            deanery: String(formData.get('deanery')),
        }

        startTransition(async () => {
            const res = await updateStructureInfo(parishId, data)
            setResult(res.error ? { error: res.error } : { success: true })
            if (!res.error) setTimeout(() => setResult(null), 3000)
        })
    }

    // Affiliate Logic
    const [editingId, setEditingId] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)

    return (
        <div className="space-y-6">
            {/* Štruktúrne zaradenie */}
            <Card>
                <CardHeader>
                    <CardTitle>Štruktúrne zaradenie</CardTitle>
                    <CardDescription>Informácie o zaradení farnosti.</CardDescription>
                </CardHeader>
                <form onSubmit={onStructureSubmit}>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="diocese">Diecéza / Eparchia</Label>
                            <Input id="diocese" name="diocese" defaultValue={initialData.diocese || ''} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="deanery">Dekanát</Label>
                            <Input id="deanery" name="deanery" defaultValue={initialData.deanery || ''} />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={isPending}>
                                {isPending ? 'Ukladám...' : 'Uložiť zaradenie'}
                            </Button>
                            {result?.success && <span className="text-green-600 text-sm">✅ Uložené</span>}
                            {result?.error && <span className="text-red-600 text-sm">{result.error}</span>}
                        </div>
                    </CardFooter>
                </form>
            </Card>

            {/* Filiálky */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Filiálky</CardTitle>
                        <CardDescription>Spravujte filiálne obce a kostoly patriace farnosti.</CardDescription>
                    </div>
                    {!isCreating && !editingId && (
                        <Button onClick={() => setIsCreating(true)} variant="outline" size="sm">
                            + Pridať filiálku
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {/* Zoznam filiálok */}
                    {!isCreating && !editingId && (
                        <div className="space-y-4">
                            {affiliates.length === 0 ? (
                                <p className="text-sm text-gray-500 italic">Zatiaľ žiadne filiálky.</p>
                            ) : (
                                <ul className="divide-y">
                                    {affiliates.map(aff => (
                                        <li key={aff.id} className="py-3 flex justify-between items-center">
                                            <div>
                                                <p className="font-medium">{aff.name}</p>
                                                {aff.address && <p className="text-sm text-gray-500">{aff.address}</p>}
                                            </div>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => setEditingId(aff.id)}>Upraviť</Button>
                                                <form action={async () => {
                                                    if (confirm('Naozaj zmazať?')) await deleteAffiliate(aff.id)
                                                }}>
                                                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50" type="submit">Zmazať</Button>
                                                </form>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {/* Formulár pre Pridanie/Editáciu */}
                    {(isCreating || editingId) && (
                        <AffiliateForm
                            affiliate={affiliates.find(a => a.id === editingId)}
                            parishId={parishId}
                            onCancel={() => {
                                setIsCreating(false)
                                setEditingId(null)
                            }}
                            onSuccess={() => {
                                setIsCreating(false)
                                setEditingId(null)
                            }}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

function AffiliateForm({ affiliate, parishId, onCancel, onSuccess }: {
    affiliate?: Affiliate,
    parishId: string,
    onCancel: () => void,
    onSuccess: () => void
}) {
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)
        const formData = new FormData(e.currentTarget)
        const data: AffiliateData = {
            name: String(formData.get('name')),
            address: String(formData.get('address')),
        }

        startTransition(async () => {
            let res
            if (affiliate) {
                res = await updateAffiliate(affiliate.id, data)
            } else {
                res = await createAffiliate(parishId, data)
            }

            if (res.error) {
                setError(res.error)
            } else {
                onSuccess()
            }
        })
    }

    return (
        <form onSubmit={onSubmit} className="border rounded-md p-4 bg-gray-50/50 space-y-4">
            <h4 className="font-medium text-sm">{affiliate ? 'Upraviť filiálku' : 'Nová filiálka'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="aff-name">Názov</Label>
                    <Input id="aff-name" name="name" defaultValue={affiliate?.name || ''} required placeholder="Napr. Kostol sv. Jozefa" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="aff-address">Adresa (nepovinné)</Label>
                    <Input id="aff-address" name="address" defaultValue={affiliate?.address || ''} placeholder="Ulica, Obec" />
                </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>Zrušiť</Button>
                <Button type="submit" disabled={isPending}>{isPending ? 'Ukladám...' : (affiliate ? 'Uložiť zmeny' : 'Pridať filiálku')}</Button>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
        </form>
    )
}
