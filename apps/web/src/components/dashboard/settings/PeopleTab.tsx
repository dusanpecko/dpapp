'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { createPriest, updatePriest, deletePriest } from '@/app/dashboard/settings/actions'
import { uploadPriestAvatar } from '@/app/dashboard/settings/upload-action'
import { type PriestData } from '@/app/dashboard/settings/schemas'
import { AvatarUpload } from '@/components/dashboard/settings/AvatarUpload'

interface Priest {
    id: string
    first_name: string
    last_name: string
    title: string | null
    function_role: string
    active_from: string | null
    active_to: string | null
    [key: string]: any // pre ostatné props
}

interface PeopleTabProps {
    parishId: string
    priests: Priest[]
}

export function PeopleTab({ parishId, priests }: PeopleTabProps) {
    const [editingId, setEditingId] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)

    // Zoradíme kňazov: najprv aktuálni, potom bývalí
    const currentPriests = priests.filter(p => !p.active_to)
    const pastPriests = priests.filter(p => !!p.active_to).sort((a, b) => (b.active_to || '').localeCompare(a.active_to || ''))

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Kňazi vo farnosti</CardTitle>
                    <CardDescription>Zoznam kňazov pôsobiacich alebo bývalých kňazov.</CardDescription>
                </div>
                {!isCreating && !editingId && (
                    <Button onClick={() => setIsCreating(true)} variant="outline" size="sm">
                        + Pridať kňaza
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                {!isCreating && !editingId ? (
                    <div className="space-y-8">
                        {/* Aktuálni */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Aktuálne pôsobiaci</h3>
                            {currentPriests.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">Žiadni aktuálni kňazi.</p>
                            ) : (
                                <ul className="divide-y border rounded-md">
                                    {currentPriests.map(p => (
                                        <PriestItem key={p.id} priest={p} onEdit={setEditingId} />
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Bývalí */}
                        {pastPriests.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Bývalí kňazi</h3>
                                <ul className="divide-y border rounded-md bg-gray-50">
                                    {pastPriests.map(p => (
                                        <PriestItem key={p.id} priest={p} onEdit={setEditingId} />
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ) : (
                    <PriestForm
                        priest={priests.find(p => p.id === editingId)}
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
    )
}

function PriestItem({ priest, onEdit }: { priest: Priest, onEdit: (id: string) => void }) {
    return (
        <li className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                {priest.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={priest.avatar_url} alt="Avatar" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold shrink-0">
                        {priest.first_name[0]}{priest.last_name[0]}
                    </div>
                )}
                <div>
                    <p className="font-medium">
                        {priest.title ? `${priest.title} ` : ''}{priest.first_name} {priest.last_name}
                    </p>
                    <p className="text-sm text-gray-500 uppercase text-xs">{priest.function_role}</p>
                    <p className="text-xs text-gray-400">
                        {priest.active_from ? `Od ${new Date(priest.active_from).getFullYear()}` : ''}
                        {priest.active_to ? ` – ${new Date(priest.active_to).getFullYear()}` : (priest.active_from ? ' – súčasnosť' : '')}
                    </p>
                </div>
            </div>
            <div className="flex gap-2 self-end sm:self-center">
                <Button variant="ghost" size="sm" onClick={() => onEdit(priest.id)}>Upraviť</Button>
                <form action={async () => {
                    if (confirm('Naozaj zmazať tento záznam?')) await deletePriest(priest.id)
                }}>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50" type="submit">Zmazať</Button>
                </form>
            </div>
        </li>
    )
}

function PriestForm({ priest, parishId, onCancel, onSuccess }: {
    priest?: Priest,
    parishId: string,
    onCancel: () => void,
    onSuccess: () => void
}) {
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [avatarUrl, setAvatarUrl] = useState<string>(priest?.avatar_url || '')

    async function onAvatarUpload(file: File) {
        const formData = new FormData()
        formData.append('avatar', file)
        const res = await uploadPriestAvatar(parishId, formData)
        if (res.success && res.url) {
            setAvatarUrl(res.url)
        }
        return res
    }

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)
        const formData = new FormData(e.currentTarget)

        // Pomocná funkcia pre prázdne stringy
        const getVal = (key: string) => {
            const val = formData.get(key)
            return val ? String(val) : ''
        }

        // Handle dates: if empty string, send "" or null based on schema requirements?
        // Our schema expects optional string or literal ''

        const data: PriestData = {
            firstName: getVal('firstName'),
            lastName: getVal('lastName'),
            title: getVal('title'),
            functionRole: getVal('functionRole'),
            // dates
            activeFrom: getVal('activeFrom') || null,
            activeTo: getVal('activeTo') || null,
            presbyterateDate: getVal('presbyterateDate') || null,
            presbyteratePlace: getVal('presbyteratePlace'),
            diaconateDate: getVal('diaconateDate') || null,
            diaconatePlace: getVal('diaconatePlace'),
            originPlace: getVal('originPlace'),
            avatarUrl: avatarUrl // Použijeme URL zo state
        }

        startTransition(async () => {
            let res
            if (priest) {
                res = await updatePriest(priest.id, data)
            } else {
                res = await createPriest(parishId, data)
            }

            if (res.error) {
                setError(res.error)
            } else {
                onSuccess()
            }
        })
    }

    return (
        <form onSubmit={onSubmit} className="border rounded-md p-6 bg-gray-50/50 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b">
                <h3 className="text-lg font-medium">{priest ? 'Upraviť kňaza' : 'Pridať kňaza'}</h3>
                <Button type="button" variant="ghost" size="sm" onClick={onCancel}>X</Button>
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 border-b pb-1">Osobné údaje</h4>

                <div className="flex justify-center mb-6">
                    <AvatarUpload
                        currentUrl={avatarUrl}
                        onUpload={onAvatarUpload}
                        label="Profilová fotka kňaza"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-2">
                        <Label htmlFor="title">Titul</Label>
                        <Input id="title" name="title" defaultValue={priest?.title || ''} placeholder="ThLic." />
                    </div>
                    <div className="md:col-span-5">
                        <Label htmlFor="firstName">Meno *</Label>
                        <Input id="firstName" name="firstName" defaultValue={priest?.first_name || ''} required />
                    </div>
                    <div className="md:col-span-5">
                        <Label htmlFor="lastName">Priezvisko *</Label>
                        <Input id="lastName" name="lastName" defaultValue={priest?.last_name || ''} required />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="functionRole">Funkcia *</Label>
                        <Input id="functionRole" name="functionRole" defaultValue={priest?.function_role || 'Farár'} required placeholder="Farár, Kaplán, Výpomocný duchovný..." />
                    </div>
                    <div>
                        <Label htmlFor="originPlace">Pochádza z</Label>
                        <Input id="originPlace" name="originPlace" defaultValue={priest?.origin_place || ''} />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 border-b pb-1">Pôsobenie vo farnosti</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="activeFrom">Pôsobí od</Label>
                        <Input type="date" id="activeFrom" name="activeFrom" defaultValue={priest?.active_from || ''} />
                    </div>
                    <div>
                        <Label htmlFor="activeTo">Pôsobí do (vyplňte len ak už nepôsobí)</Label>
                        <Input type="date" id="activeTo" name="activeTo" defaultValue={priest?.active_to || ''} />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 border-b pb-1">Sviatosti (Ordinačné údaje)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="presbyterateDate">Dátum kňazskej vysviacky</Label>
                        <Input type="date" id="presbyterateDate" name="presbyterateDate" defaultValue={priest?.presbyterate_date || ''} />
                    </div>
                    <div>
                        <Label htmlFor="presbyteratePlace">Miesto kňazskej vysviacky</Label>
                        <Input id="presbyteratePlace" name="presbyteratePlace" defaultValue={priest?.presbyterate_place || ''} />
                    </div>
                    <div>
                        <Label htmlFor="diaconateDate">Dátum diakonskej vysviacky</Label>
                        <Input type="date" id="diaconateDate" name="diaconateDate" defaultValue={priest?.diaconate_date || ''} />
                    </div>
                    <div>
                        <Label htmlFor="diaconatePlace">Miesto diakonskej vysviacky</Label>
                        <Input id="diaconatePlace" name="diaconatePlace" defaultValue={priest?.diaconate_place || ''} />
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>Zrušiť</Button>
                <Button type="submit" disabled={isPending}>{isPending ? 'Ukladám...' : 'Uložiť údaje'}</Button>
            </div>
            {error && <p className="text-red-500 text-sm text-right">{error}</p>}
        </form>
    )
}
