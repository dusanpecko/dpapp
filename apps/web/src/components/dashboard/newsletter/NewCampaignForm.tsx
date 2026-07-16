'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { sendCampaign } from '@/actions/newsletter'
import { Loader2, Send } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface NewCampaignFormProps {
    parishId: string
}

export function NewCampaignForm({ parishId }: NewCampaignFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const subject = formData.get('subject') as string
        const content = formData.get('content') as string

        try {
            const res = await sendCampaign(parishId, subject, content)
            if (res.error) {
                setError(res.error)
            } else {
                router.push('/dashboard/newsletter')
            }
        } catch (err) {
            setError('Nastala neočakávaná chyba')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Nová kampaň</CardTitle>
                <CardDescription>
                    Vytvorte a odošlite email všetkým odberateľom newslettera.
                </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="subject">Predmet</Label>
                        <Input id="subject" name="subject" required placeholder="Napr. Farské oznamy - 3. pôstna nedeľa" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Obsah správy (HTML)</Label>
                        <Textarea
                            id="content"
                            name="content"
                            required
                            placeholder="Tu napíšte text emailu..."
                            className="min-h-[300px] font-mono"
                        />
                        <p className="text-xs text-muted-foreground">
                            Podpora pre vizuálny editor príde čoskoro. Zatiaľ môžete použiť HTML.
                        </p>
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm font-medium">{error}</p>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="ghost" type="button" onClick={() => router.back()}>
                        Zrušiť
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Odosielam...
                            </>
                        ) : (
                            <>
                                <Send className="mr-2 h-4 w-4" />
                                Odoslať newsletter
                            </>
                        )}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
