import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus, Users, Mail } from 'lucide-react'
import Link from 'next/link'

export default async function NewsletterPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as any)?.parish_id

    const { data: campaigns } = await supabase
        .from('newsletter_campaigns')
        .select('*')
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Newsletter</h1>
                    <p className="text-muted-foreground">
                        Spravujte kampane a posielajte novinky farníkom.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" asChild>
                        <Link href="/dashboard/newsletter/subscribers">
                            <Users className="mr-2 h-4 w-4" />
                            Odberatelia
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href="/dashboard/newsletter/new">
                            <Plus className="mr-2 h-4 w-4" />
                            Nová kampaň
                        </Link>
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>História kampaní</CardTitle>
                    <CardDescription>
                        Prehľad odoslaných emailov a ich úspešnosť.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Predmet</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Odoslané</TableHead>
                                <TableHead>Otvorenia</TableHead>
                                <TableHead>Kliknutia</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns?.map((campaign) => (
                                <TableRow key={campaign.id}>
                                    <TableCell className="font-medium">{campaign.subject}</TableCell>
                                    <TableCell>
                                        <Badge variant={campaign.status === 'sent' ? 'default' : 'secondary'}>
                                            {campaign.status === 'sent' ? 'Odoslané' : campaign.status === 'scheduled' ? 'Naplánované' : 'Koncept'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {campaign.sent_at ? new Date(campaign.sent_at).toLocaleDateString('sk-SK') : '-'}
                                    </TableCell>
                                    <TableCell>
                                        {campaign.opens_count}
                                    </TableCell>
                                    <TableCell>
                                        {campaign.clicks_count}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!campaigns || campaigns.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                                        <div className="flex flex-col items-center gap-2">
                                            <Mail className="h-8 w-8 text-muted-foreground/50" />
                                            <p>Zatiaľ žiadne kampane.</p>
                                            <Button variant="link" asChild>
                                                <Link href="/dashboard/newsletter/new">Vytvoriť prvú kampaň</Link>
                                            </Button>
                                        </div>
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
