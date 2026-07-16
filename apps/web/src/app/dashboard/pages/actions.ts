'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getSitePages() {
    const supabase = await createClient()

    // Get current user's site
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    if (!profile?.site_id) return []

    const { data: pages, error } = await supabase
        .from('pages')
        .select('*')
        .eq('site_id', profile.site_id)
        .order('is_homepage', { ascending: false })
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching pages:', error)
        return []
    }

    return pages
}

export async function deletePage(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('pages')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pages')
    return { success: true }
}

export async function setAsHomepage(id: string, siteId: string) {
    const supabase = await createClient()

    // 1. Unset existing homepage
    await supabase
        .from('pages')
        .update({ is_homepage: false })
        .eq('site_id', siteId)

    // 2. Set new homepage
    const { error } = await supabase
        .from('pages')
        .update({ is_homepage: true })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pages')
    return { success: true }
}

export async function createPage(data: { title: string; slug: string; site_id: string }) {
    const supabase = await createClient()

    const { data: page, error } = await supabase
        .from('pages')
        .insert({
            ...data,
            content: { sections: [] },
            is_published: false,
            is_homepage: false
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pages')
    return { data: page }
}

export async function updatePage(id: string, updates: any) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('pages')
        .update({
            ...updates,
            updated_at: new Date().toISOString()
        })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pages')
    revalidatePath(`/dashboard/pages/${id}`)
    revalidatePath('/')
    revalidatePath('/sites', 'layout')
    return { success: true }
}

export async function getPage(id: string) {
    const supabase = await createClient()

    const { data: page, error } = await supabase
        .from('pages')
        .select('*')
        .eq('id', id)
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data: page }
}
