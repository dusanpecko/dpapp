import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { LeadForm } from '@/components/admin/leads/LeadForm'
import { ContactHistory } from '@/components/admin/leads/ContactHistory'
import { AddContactDialog } from '@/components/admin/leads/AddContactDialog'
import { StatusBadge } from '@/components/admin/leads/StatusBadge'
import { ArrowLeft, Clock, User, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'

export default async function LeadDetailPage({
    params: { id }
}: {
    params: { id: string }
}) {
    const supabase = await createClient()

    const { data: leadData } = await supabase
        .from('parish_leads')
        .select('*, added_by_user:added_by(email, first_name, last_name), assigned_to_user:assigned_to(email, first_name, last_name)')
        .eq('id', id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lead = leadData as any

    if (!lead) {
        notFound()
    }

    const { data: contacts } = await supabase
        .from('parish_lead_contacts')
        .select('*, contacted_by_user:contacted_by(email, first_name, last_name)')
        .eq('lead_id', id)
        .order('contacted_at', { ascending: false })

    return (
        <div className="space-y-6 max-w-5xl mx-auto py-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/admin/leads">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </Button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold">{lead.name}</h1>
                            <StatusBadge status={lead.status} />
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Vytvorené: {format(new Date(lead.created_at), "d. MMMM yyyy", { locale: sk })}
                            </span>
                            <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                Pridal: {lead.added_by_user?.first_name || lead.added_by_user?.email || 'Neznámy'}
                            </span>
                        </div>
                    </div>
                </div>
                <AddContactDialog leadId={lead.id} />
            </div>

            <div className="grid gap-6">
                <LeadForm initialData={lead} />

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Komunikácia</h2>
                    </div>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <ContactHistory contacts={(contacts as any) || []} />
                </div>
            </div>

            <div className="mt-8 pt-8 border-t text-xs text-muted-foreground grid grid-cols-2 gap-4">
                <div>
                    <span className="font-semibold">ID:</span> {lead.id}
                </div>
                <div className="text-right">
                    <span className="font-semibold">Posledná aktualizácia:</span> {format(new Date(lead.updated_at), "d. MMMM yyyy HH:mm", { locale: sk })}
                </div>
            </div>
        </div>
    )
}
