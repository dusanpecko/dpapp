'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface MenuItem {
    id: string
    label: string
    href: string
    isExternal?: boolean
}

export async function getSiteMenu() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    if (!profile?.site_id) return null

    const { data: menu, error } = await (supabase as any)
        .from('site_menus')
        .select('*')
        .eq('site_id', profile.site_id)
        .eq('is_active', true)
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 is code for "no rows found"
        console.error('Error fetching menu:', error)
        return null
    }

    return menu
}

export async function saveSiteMenu(items: MenuItem[]) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    if (!profile?.site_id) return { error: 'No site found' }

    const { data: existingMenu } = await (supabase as any)
        .from('site_menus')
        .select('id')
        .eq('site_id', profile.site_id)
        .eq('name', 'Main Menu')
        .single()

    let error
    if (existingMenu) {
        const { error: updateError } = await (supabase as any)
            .from('site_menus')
            .update({ items: items as any, updated_at: new Date().toISOString() })
            .eq('id', existingMenu.id)
        error = updateError
    } else {
        const { error: insertError } = await (supabase as any)
            .from('site_menus')
            .insert({
                site_id: profile.site_id,
                name: 'Main Menu',
                items: items as any,
                is_active: true
            })
        error = insertError
    }

    if (error) {
        console.error('Error saving menu:', error)
        return { error: error.message }
    }

    revalidatePath('/dashboard/pages/menu')
    return { success: true }
}
