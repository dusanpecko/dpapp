'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { createParish } from '@/app/dashboard/actions'

export function CreateParishOnboarding() {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const res = await createParish(formData)

        if (res?.error) {
            setError(res.error)
            setIsLoading(false)
        } else {
            // Úspech - stránka sa obnoví vďaka revalidatePath, ale môžeme vynútiť reload pre istotu
            window.location.reload()
        }
    }

    return (
        <div className="max-w-md mx-auto mt-10">
            <Card className="border-2 border-[var(--color-primary)]/20 shadow-xl">
                <CardHeader className="text-center">
                    <div className="mb-4 mx-auto w-16 h-16 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center text-3xl">
                        ⛪
                    </div>
                    <CardTitle className="text-2xl">Vitajte v Parochia.one!</CardTitle>
                    <CardDescription>
                        Začnite tým, že vytvoríte profil pre vašu farnosť.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={onSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Názov farnosti</Label>
                            <Input id="name" name="name" placeholder="Farnosť sv. Martina" required minLength={3} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="city">Mesto / Obec</Label>
                            <Input id="city" name="city" placeholder="Trstená" required />
                        </div>
                        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full py-6 text-lg" disabled={isLoading}>
                            {isLoading ? 'Vytváram...' : 'Vytvoriť farnosť 🎉'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
