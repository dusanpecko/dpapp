'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { updateLocaleInfo } from '@/app/dashboard/settings/actions'
import { type LocaleInfoData } from '@/app/dashboard/settings/schemas'
import { Label } from '@/components/ui/label'

interface LocalizationTabProps {
    parishId: string
    initialData: LocaleInfoData
}

// Základný zoznam časových pásiem
const TIMEZONES = [
    'Europe/Bratislava',
    'Europe/Prague',
    'Europe/Vienna',
    'Europe/Budapest',
    'Europe/Warsaw',
    'UTC',
    'America/New_York',
]

export function LocalizationTab({ parishId, initialData }: LocalizationTabProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setSuccess(false)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const data: LocaleInfoData = {
            timezone: String(formData.get('timezone')),
        }

        try {
            const res = await updateLocaleInfo(parishId, data)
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
                <CardTitle>Dátum a čas</CardTitle>
                <CardDescription>
                    Nastavenie časového pásma.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="timezone">Časové pásmo</Label>
                        <select
                            id="timezone"
                            name="timezone"
                            defaultValue={initialData.timezone}
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {TIMEZONES.map((tz) => (
                                <option key={tz} value={tz}>
                                    {tz}
                                </option>
                            ))}
                            {/* Fallback option if timezone is not in list */}
                            {!TIMEZONES.includes(initialData.timezone) && (
                                <option value={initialData.timezone}>{initialData.timezone}</option>
                            )}
                        </select>
                        <p className="text-xs text-muted-foreground">
                            Použite 'Europe/Bratislava' pre Slovensko.
                        </p>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}
                </CardContent>
                <CardFooter className="flex justify-end gap-4">
                    {success && <span className="text-green-600 text-sm py-2">✅ Uložené</span>}
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Ukladám...' : 'Uložiť nastavenia'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
