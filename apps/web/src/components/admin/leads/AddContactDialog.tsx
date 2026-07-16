'use client'

import { addContact } from '@/actions/leads'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, MessageSquarePlus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface AddContactDialogProps {
    leadId: string
}

export function AddContactDialog({ leadId }: AddContactDialogProps) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [hasResponse, setHasResponse] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)

        const formData = new FormData(event.currentTarget)
        const data = Object.fromEntries(formData)

        // Add boolean for response_received
        const payload = {
            ...data,
            response_received: hasResponse
        }

        try {
            const result = await addContact(leadId, payload)

            if (result.error) {
                toast({
                    variant: 'destructive',
                    title: 'Chyba',
                    description: result.error
                })
            } else {
                toast({
                    title: 'Úspech',
                    description: 'Kontakt bol zaznamenaný'
                })
                setOpen(false)
                router.refresh()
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <MessageSquarePlus className="w-4 h-4 mr-2" />
                    Zaznamenať kontakt
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Pridať záznam o kontakte</DialogTitle>
                        <DialogDescription>
                            Zaznamenajte email, telefonát alebo inú komunikáciu.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="method">Spôsob *</Label>
                                <Select name="method" required defaultValue="email">
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="email">Email</SelectItem>
                                        <SelectItem value="phone">Telefón</SelectItem>
                                        <SelectItem value="visit">Osobná návšteva</SelectItem>
                                        <SelectItem value="post">Pošta</SelectItem>
                                        <SelectItem value="demo">Online Demo</SelectItem>
                                        <SelectItem value="web_form">Web formulár</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="date">Dátum (ak spätne)</Label>
                                {/* Usually backend handles 'now', but could add date picker */}
                                <div className="text-xs text-muted-foreground pt-3">
                                    Zaznamená sa aktuálny čas.
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="subject">Predmet / Téma</Label>
                            <Input id="subject" name="subject" placeholder="Napr. Prvé oslovenie" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">Správa / Poznámky</Label>
                            <Textarea id="message" name="message" placeholder="Stručný obsah komunikácie..." />
                        </div>

                        <div className="flex items-center space-x-2 pt-2">
                            <Switch id="response" checked={hasResponse} onCheckedChange={setHasResponse} />
                            <Label htmlFor="response">Dostali sme odpoveď?</Label>
                        </div>

                        {hasResponse && (
                            <div className="space-y-4 pt-2 border-t mt-2">
                                <div className="space-y-2">
                                    <Label htmlFor="response_sentiment">Sentiment odpovede</Label>
                                    <Select name="response_sentiment" defaultValue="neutral">
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="positive">Pozitívny (Záujem)</SelectItem>
                                            <SelectItem value="neutral">Neutrálny</SelectItem>
                                            <SelectItem value="negative">Negatívny (Odmietnutie)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="response_text">Text odpovede</Label>
                                    <Textarea id="response_text" name="response_text" placeholder="Čo odpovedali..." />
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Zrušiť</Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Uložiť
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
