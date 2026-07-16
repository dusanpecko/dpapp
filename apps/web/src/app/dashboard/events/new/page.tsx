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
        .select('site_id')
        .eq('id', user.id)
        .single()

    const siteId = (profile as { site_id: string })?.site_id
    if (!siteId) redirect('/dashboard')

    let initialData = undefined
    if (duplicate) {
        const { data: eventToDuplicate } = await supabase
            .from('events')
            .select('*')
            .eq('id', duplicate)
            .eq('site_id', siteId)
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
                siteId={siteId}
                initialData={initialData}
            />
        </div>
    )
}
