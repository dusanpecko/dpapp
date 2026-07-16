import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { EventEditor } from '@/components/dashboard/events/EventEditor'

import type { Event } from '@/types/database'

export default async function EditEventPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as any)?.parish_id

    if (!parishId) redirect('/dashboard')

    const { data: rawEvent, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .eq('parish_id', parishId)
        .single()

    if (error || !rawEvent) {
        notFound()
    }

    const event = rawEvent as Event

    return (
        <div className="p-6">
            <EventEditor
                parishId={parishId}
                eventId={id}
                initialData={event}
            />
        </div>
    )
}
