'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteEvent(id: string, parishId: string) {
    if (!id || !parishId) return { error: 'Missing ID or Parish ID' }

    try {
        const supabase = await createClient()

        // Ensure user belongs to the parish
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return { error: 'Unauthorized' }

        const { data: profile } = await supabase
            .from('profiles')
            .select('parish_id')
            .eq('id', user.id)
            .single()

        if (!profile || (profile as { parish_id: string }).parish_id !== parishId) {
            return { error: 'Forbidden' }
        }

        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id)
            .eq('parish_id', parishId)

        if (error) throw error

        revalidatePath('/dashboard/events')
        return { success: true }
    } catch (err: unknown) {
        console.error('Delete event error:', err)
        const message = err instanceof Error ? err.message : 'Nepodarilo sa zmazať udalosť'
        return { error: message }
    }
}
