import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'

export default async function SitesPage(props: {
    searchParams: Promise<{ q?: string }>
}) {
    const searchParams = await props.searchParams
    const supabase = await createClient()

    let query = supabase
        .from('sites')
        .select('*')
        .order('created_at', { ascending: false })

    if (searchParams.q) {
        query = query.ilike('name', `%${searchParams.q}%`)
    }

    const { data: sites } = await query

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Aktívne Farnosti</h1>
                    <p className="text-muted-foreground">Zoznam zaregistrovaných farností v systéme.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <form>
                                <Input
                                    type="search"
                                    placeholder="Hľadať názov farnosti..."
                                    className="pl-8"
                                    name="q"
                                    defaultValue={searchParams.q}
                                />
                            </form>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Názov</TableHead>
                                <TableHead>Mesto / Adresa</TableHead>
                                <TableHead>Diecéza</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Dátum registrácie</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sites?.map((site) => {
                                const address = site.address as any
                                return (
                                    <TableRow key={site.id}>
                                        <TableCell className="font-medium">
                                            {site.name}
                                        </TableCell>
                                        <TableCell>
                                            <div>{address?.city || '-'}</div>
                                            <div className="text-xs text-muted-foreground">{address?.street}</div>
                                        </TableCell>
                                        <TableCell>
                                            {site.diocese || '-'}
                                        </TableCell>
                                        <TableCell>
                                            {site.email || '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={site.is_active ? 'default' : 'secondary'}>
                                                {site.is_active ? 'Aktívna' : 'Neaktívna'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {site.created_at ? format(new Date(site.created_at), 'd. MMMM yyyy', { locale: sk }) : '-'}
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                            {sites?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        Žiadne farnosti sa nenašli.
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
