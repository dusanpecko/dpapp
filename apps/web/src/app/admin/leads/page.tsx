import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/admin/leads/StatusBadge'
import { Plus, Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export default async function LeadsPage(props: {
    searchParams: Promise<{ q?: string; status?: string }>
}) {
    const searchParams = await props.searchParams
    const supabase = await createClient()

    let query = supabase
        .from('parish_leads')
        .select('*')
        .order('created_at', { ascending: false })

    if (searchParams.q) {
        query = query.or(`name.ilike.%${searchParams.q}%,city.ilike.%${searchParams.q}%`)
    }

    if (searchParams.status) {
        query = query.eq('status', searchParams.status)
    }

    const { data: leads } = await query

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Leads (Farnosti)</h1>
                    <p className="text-muted-foreground">Databáza farností a potenciálnych klientov</p>
                </div>
                <Button asChild>
                    <Link href="/admin/leads/new">
                        <Plus className="w-4 h-4 mr-2" />
                        Pridať farnosť
                    </Link>
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <form>
                                <Input
                                    type="search"
                                    placeholder="Hľadať názov, mesto..."
                                    className="pl-8"
                                    name="q"
                                    defaultValue={searchParams.q}
                                />
                            </form>
                        </div>
                        {/* Status Filter could be added here as client component or simple links */}
                        <div className="flex gap-2">
                            {['new', 'contacted', 'interested'].map(s => (
                                <Button key={s} variant={searchParams.status === s ? 'default' : 'outline'} size="sm" asChild>
                                    <Link href={`/admin/leads?status=${s}`}>{s}</Link>
                                </Button>
                            ))}
                            {searchParams.status && (
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href="/admin/leads">Všetky</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Názov</TableHead>
                                <TableHead>Mesto / Adresa</TableHead>
                                <TableHead>Kontakt</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Akcie</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leads?.map((lead) => (
                                <TableRow key={lead.id}>
                                    <TableCell className="font-medium">
                                        <Link href={`/admin/leads/${lead.id}`} className="hover:underline">
                                            {lead.name}
                                        </Link>
                                        <div className="text-xs text-muted-foreground">{lead.diocese}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div>{lead.city}</div>
                                        <div className="text-xs text-muted-foreground">{lead.street}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{lead.email || '-'}</div>
                                        <div className="text-xs text-muted-foreground">{lead.phone}</div>
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={lead.status} />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/admin/leads/${lead.id}`}>Detail</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {leads?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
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
