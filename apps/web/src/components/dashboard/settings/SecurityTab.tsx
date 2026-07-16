'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { updatePassword } from '@/app/dashboard/settings/actions'

export function SecurityTab() {
    const [isLoading, setIsLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()

        if (!currentPassword) {
            setMessage({ type: 'error', text: 'Zadajte aktuálne heslo' })
            return
        }

        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Heslá sa nezhodujú' })
            return
        }

        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Heslo musí mať aspoň 6 znakov' })
            return
        }

        setIsLoading(true)
        setMessage(null)

        try {
            const res = await updatePassword(currentPassword, newPassword)
            if (res.error) {
                setMessage({ type: 'error', text: res.error })
            } else {
                setMessage({ type: 'success', text: 'Heslo bolo úspešne zmenené' })
                setCurrentPassword('')
                setNewPassword('')
                setConfirmPassword('')
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Nastala chyba pri zmene hesla' })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Zmena hesla</CardTitle>
                <CardDescription>
                    Pre vašu bezpečnosť odporúčame používať silné heslo.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="currentPassword">Aktuálne heslo</Label>
                        <Input
                            id="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            disabled={isLoading}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="newPassword">Nové heslo</Label>
                        <Input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            disabled={isLoading}
                            required
                            minLength={6}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Potvrdenie hesla</Label>
                        <Input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={isLoading}
                            required
                            minLength={6}
                        />
                    </div>
                    {message && (
                        <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                            {message.text}
                        </p>
                    )}
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Ukladám...' : 'Zmeniť heslo'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
