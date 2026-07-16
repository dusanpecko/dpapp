import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/admin/leads/StatusBadge'
import { Download, Mail } from 'lucide-react'

export default async function OutreachPage() {
    const supabase = await createClient()

    // Fetch leads that are 'new' or 'contacted'
    const { data: leads } = await supabase
        .from('parish_leads')
        .select('*')
        .in('status', ['new', 'contacted', 'followup'])
        .order('created_at', { ascending: false })
        .limit(100)

    // This would be a client component in real implementation for selection state
    // For now we just show list and actions that would handle all filtered

    return (
        <div className="space-y-6 max-w-5xl mx-auto py-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Hromadné oslovenie</h1>
                    <p className="text-muted-foreground mt-1">Export a správa kampaní pre potenciálnych klientov.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button>
                        <Mail className="w-4 h-4 mr-2" />
                        Pripraviť kampaň
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Dostupné kontakty na oslovenie</CardTitle>
                    <CardDescription>Zoznam farností so statusom New, Contacted alebo Follow-up.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">
                                    <Checkbox />
                                </TableHead>
                                <TableHead>Farnosť</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leads?.map(lead => (
                                <TableRow key={lead.id}>
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>
                                    <TableCell className="font-medium">{lead.name} ({lead.city})</TableCell>
                                    <TableCell>{lead.email}</TableCell>
                                    <TableCell><StatusBadge status={lead.status} /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
