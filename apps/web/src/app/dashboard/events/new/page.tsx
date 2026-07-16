import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { EventEditor } from '@/components/dashboard/events/EventEditor'

export default async function NewEventPage({
    searchParams
}: {
    searchParams: Promise<{ duplicate?: string }>
}) {
    const { duplicate } = await searchParams
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as { parish_id: string })?.parish_id
    if (!parishId) redirect('/dashboard')

    let initialData = undefined
    if (duplicate) {
        const { data: eventToDuplicate } = await supabase
            .from('events')
            .select('*')
            .eq('id', duplicate)
            .eq('parish_id', parishId)
            .single()

        if (eventToDuplicate) {
            initialData = {
                ...eventToDuplicate,
                title: `${eventToDuplicate.title} (Kópia)`,
                published: false // Default to draft for duplicates
            }
        }
    }

    return (
        <div className="p-6">
            <EventEditor
                parishId={parishId}
                initialData={initialData}
            />
        </div>
    )
}
