import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'

export default async function SubscribersPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as any)?.parish_id

    const { data: subscribers } = await supabase
        .from('newsletter_subscribers')
        .select('*')
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Odberatelia</h1>
                    <p className="text-muted-foreground">
                        Zoznam ľudí prihlásených na odber noviniek.
                    </p>
                </div>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Pridať odberatela
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Zoznam odberateľov</CardTitle>
                    <CardDescription>
                        Celkovo: {subscribers?.length || 0}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Meno</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Dátum prihlásenia</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {subscribers?.map((sub) => (
                                <TableRow key={sub.id}>
                                    <TableCell className="font-medium">{sub.email}</TableCell>
                                    <TableCell>{sub.name || '-'}</TableCell>
                                    <TableCell>
                                        <Badge variant={sub.status === 'subscribed' ? 'default' : 'secondary'}>
                                            {sub.status === 'subscribed' ? 'Aktívny' : 'Odhlásený'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {sub.created_at ? new Date(sub.created_at).toLocaleDateString('sk-SK') : '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!subscribers || subscribers.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                        Zatiaľ žiadni odberatelia.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
