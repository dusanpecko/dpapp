'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteEvent(id: string, siteId: string) {
    if (!id || !siteId) return { error: 'Missing ID or Site ID' }

    try {
        const supabase = await createClient()

        // Ensure user belongs to the site
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return { error: 'Unauthorized' }

        const { data: profile } = await supabase
            .from('profiles')
            .select('site_id')
            .eq('id', user.id)
            .single()

        if (!profile || (profile as { site_id: string }).site_id !== siteId) {
            return { error: 'Forbidden' }
        }

        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id)
            .eq('site_id', siteId)

        if (error) throw error

        revalidatePath('/dashboard/events')
        return { success: true }
    } catch (err: unknown) {
        console.error('Delete event error:', err)
        const message = err instanceof Error ? err.message : 'Nepodarilo sa zmazať udalosť'
        return { error: message }
    }
}
