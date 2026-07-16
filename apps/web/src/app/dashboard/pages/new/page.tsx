'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createPage } from '../actions'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ChevronLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function NewPage() {
    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [parishId, setParishId] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const getParish = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('parish_id')
                    .eq('id', user.id)
                    .single()
                setParishId(profile?.parish_id || null)
            }
        }
        getParish()
    }, [supabase])

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!parishId) return

        setIsLoading(true)
        const res = await createPage({ title, slug, parish_id: parishId })
        if (res.error) {
            toast.error('Chyba pri vytváraní stránky: ' + res.error)
            setIsLoading(false)
        } else if (res.data) {
            toast.success('Stránka bola vytvorená')
            router.push(`/dashboard/pages/${res.data.id}`)
        }
    }

    const handleTitleChange = (val: string) => {
        setTitle(val)
        // Auto-generate slug
        setSlug(val.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, ''))
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/dashboard/pages">
                        <ChevronLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Nová stránka</h1>
                    <p className="text-[var(--color-muted)]">
                        Zadajte názov a URL adresu pre novú stránku.
                    </p>
                </div>
            </div>

            <Card>
                <form onSubmit={onSubmit}>
                    <CardHeader>
                        <CardTitle>Základné údaje</CardTitle>
                        <CardDescription>
                            Tieto údaje môžete neskôr kedykoľvek zmeniť.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Názov stránky</Label>
                            <Input
                                id="title"
                                placeholder="napr. Naša história"
                                value={title}
                                onChange={(e) => handleTitleChange(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Slug (URL cesta)</Label>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">/</span>
                                <Input
                                    id="slug"
                                    placeholder="nasa-historia"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    required
                                />
                            </div>
                            <p className="text-[10px] text-muted-foreground">
                                Adresa vašej stránky bude: vasafarnost.parochia.one/{slug || '...'}
                            </p>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-3">
                        <Button variant="ghost" asChild disabled={isLoading}>
                            <Link href="/dashboard/pages">Zrušiť</Link>
                        </Button>
                        <Button type="submit" disabled={isLoading || !parishId} className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)]">
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Vytvoriť a upraviť'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
