import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TIER_CONFIG } from '@/lib/config/subscriptions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles, Lock } from 'lucide-react'
import Link from 'next/link'

export default async function NewsletterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*, parishes(*)')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parish = (profile as any)?.parishes as { name: string, subscription_tier: string } | null
    const subscriptionTier = parish?.subscription_tier || 'free'
    const featureEnabled = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG]?.features?.newsletter ?? false

    if (!featureEnabled) {
        return (
            <div className="container mx-auto py-10 max-w-4xl">
                <div className="flex items-center gap-2 mb-8 text-muted-foreground">
                    <Lock className="w-4 h-4" />
                    <span>Newsletter</span>
                </div>

                <Card className="border-dashed">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            Newsletter / MailerLite
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-500">Premium</span>
                        </CardTitle>
                        <CardDescription>
                            Posielajte farské novinky priamo do emailových schránok vašich farníkov.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="py-16 text-center space-y-6">
                        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-primary" />
                        </div>
                        <div className="max-w-md mx-auto space-y-2">
                            <h3 className="font-semibold text-xl">Dostupné v balíku Priateľ</h3>
                            <p className="text-muted-foreground">
                                Prepojenie s MailerLite a odosielanie noviniek je dostupné pre farnosti s predplatným Priateľ alebo Patrón.
                            </p>
                        </div>
                        <Button asChild className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white border-0" size="lg">
                            <Link href="/dashboard/settings?tab=billing">Prejsť na cenník</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex-1 w-full flex flex-col">
            {children}
        </div>
    )
}
