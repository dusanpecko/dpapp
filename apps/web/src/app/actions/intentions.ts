'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getIntentions(parishId: string) {
    const supabase = await createClient() as any

    // Get current user to see their own unapproved intentions
    const { data: { user } } = await supabase.auth.getUser()

    let query = supabase
        .from('intentions')
        .select(`
            *,
            intention_prayers(user_id)
        `)
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    if (user) {
        // Show approved public OR own intentions
        query = query.or(`and(is_public.eq.true,approved.eq.true),user_id.eq.${user.id}`)
    } else {
        // Publicly only approved
        query = query.eq('is_public', true).eq('approved', true)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching intentions:', error)
        return []
    }

    return data || []
}

export async function submitIntention(data: {
    parish_id: string;
    name?: string;
    intention: string;
    is_public?: boolean;
}) {
    const supabase = await createClient()
    const adminSupabase = await createAdminClient() as any
    const { data: { user } } = await supabase.auth.getUser()

    const { data: res, error } = await adminSupabase
        .from('intentions')
        .insert({
            ...data,
            user_id: user?.id || null,
            approved: false // Always start as unapproved for safety
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/')
    return { data: res }
}

export async function togglePrayer(intentionId: string) {
    const supabase = await createClient() as any
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Musíte byť prihlásený, aby ste sa mohli modliť.' }

    // Check if already prayed
    const { data: existing } = await supabase
        .from('intention_prayers')
        .select()
        .eq('user_id', user.id)
        .eq('intention_id', intentionId)
        .maybeSingle()

    if (existing) {
        // Remove prayer
        const { error } = await supabase
            .from('intention_prayers')
            .delete()
            .eq('user_id', user.id)
            .eq('intention_id', intentionId)

        if (error) return { error: error.message }
    } else {
        // Add prayer
        const { error } = await supabase
            .from('intention_prayers')
            .insert({
                user_id: user.id,
                intention_id: intentionId
            })

        if (error) return { error: error.message }
    }

    revalidatePath('/')
    return { success: true }
}

/**
 * Admin: Fetch all intentions for a parish including unapproved ones
 */
export async function getAllIntentions(parishId: string) {
    const adminSupabase = await createAdminClient()

    const { data, error } = await (adminSupabase as any)
        .from('intentions')
        .select(`
            *,
            intention_prayers(user_id)
        `)
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching admin intentions:', error)
        return []
    }

    return data || []
}

/**
 * Admin: Approve a prayer intention
 */
export async function approveIntention(id: string) {
    const adminSupabase = await createAdminClient()

    const { error } = await (adminSupabase as any)
        .from('intentions')
        .update({ approved: true })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/')
    revalidatePath('/dashboard/intentions')
    return { success: true }
}

/**
 * Admin: Delete a prayer intention
 */
export async function deleteIntention(id: string) {
    const adminSupabase = await createAdminClient()

    const { error } = await (adminSupabase as any)
        .from('intentions')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/')
    revalidatePath('/dashboard/intentions')
    return { success: true }
}
