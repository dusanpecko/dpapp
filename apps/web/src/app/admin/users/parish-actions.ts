'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getParishData(parishId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Unauthorized')
    }

    // Verify admin role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userRole = (profile as any)?.role

    if (userRole !== 'superadmin') {
        throw new Error('Unauthorized')
    }

    const { data, error } = await supabase
        .from('parishes')
        .select('*')
        .eq('id', parishId)
        .single()

    if (error) throw error
    return data
}

export async function updateParishSubscription(parishId: string, data: {
    subscription_tier: string
    subscription_active: boolean
    subscription_period_start: string | null
    subscription_period_end: string | null
}) {
    const supabase = await createClient()

    // Auth check implied by getParishData pattern, but explicit here for safety
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profileError) {
        console.error('Profile fetch error in admin action:', profileError)
        throw new Error('Unauthorized - Profile error')
    }

    const userRole = profile?.role

    if (userRole !== 'superadmin') {
        console.warn(`Unauthorized access attempt by user ${user.id} with role ${userRole}`)
        throw new Error('Unauthorized - Requires Superadmin role')
    }

    const { error } = await supabase
        .from('parishes')
        .update({
            subscription_tier: data.subscription_tier,
            subscription_active: data.subscription_active,
            subscription_period_start: data.subscription_period_start,
            subscription_period_end: data.subscription_period_end
        })
        .eq('id', parishId)

    if (error) {
        console.error('Update subscription error:', error)
        return { error: 'Failed to update subscription' }
    }

    revalidatePath('/admin/users')
    return { success: true }
}

export async function updateParishBilling(parishId: string, data: {
    bank_account_number: string
    ico: string
    dic: string
    address?: { street: string; city: string; zip: string; country: string }
}) {
    const supabase = await createClient()

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userRole = (profile as any)?.role

    if (userRole !== 'superadmin') throw new Error('Unauthorized')

    const { error } = await supabase
        .from('parishes')
        .update({
            bank_account_number: data.bank_account_number,
            ico: data.ico,
            dic: data.dic,
            ...(data.address ? { address: data.address } : {})
        })
        .eq('id', parishId)

    if (error) {
        console.error('Update billing error:', error)
        return { error: 'Failed to update billing info' }
    }

    revalidatePath('/admin/users')
    return { success: true }
}
