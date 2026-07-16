'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getPlatformSettings() {
    const supabase = await createClient()
    const { data, error } = await (supabase as any)
        .from('platform_settings')
        .select('maintenance_mode, maintenance_password')
        .eq('id', 'global')
        .single()

    if (error) {
        console.error('Error fetching platform settings:', error)
        return { maintenance_mode: false, maintenance_password: null }
    }

    return data
}

export async function updatePlatformMaintenance(enabled: boolean, password?: string) {
    const supabase = await createClient()

    // Check if user is superadmin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Neprihlásený používateľ' }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'superadmin') {
        return { error: 'Nedostatočné oprávnenia' }
    }

    const updateData: any = { maintenance_mode: enabled }
    if (password) updateData.maintenance_password = password

    const { error } = await (supabase as any)
        .from('platform_settings')
        .update(updateData)
        .eq('id', 'global')

    if (error) return { error: error.message }

    revalidatePath('/admin')
    return { success: true }
}
