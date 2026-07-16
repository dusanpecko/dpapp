'use server'

import { SupabaseClient } from '@supabase/supabase-js'
import { SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'

export async function verifyPremiumAccess(supabase: SupabaseClient) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { authorized: false, error: 'Unauthorized' }
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id, site:sites(subscription_tier)')
        .eq('id', user.id)
        .single()

    if (!profile?.site) {
        return { authorized: false, error: 'Site not found' }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tier = (profile.site as any).subscription_tier

    // Check if tier is PREMIUM
    if (tier !== SUBSCRIPTION_TIERS.PREMIUM) {
        return {
            authorized: false,
            error: 'Táto funkcia je dostupná len pre balík Patrón (Premium).',
            upgradeRequired: true
        }
    }

    return { authorized: true, siteId: profile.site_id }
}

/**
 * Deducts AI credits using the decrement_ai_credits RPC
 */
export async function deductAICredits(supabase: SupabaseClient, siteId: string, amount: number) {
    if (amount <= 0) return { success: true }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).rpc('decrement_ai_credits', {
        site_id: siteId,
        amount: Math.ceil(amount)
    })

    if (error) {
        console.error('Error deducting credits:', error)
        return { success: false, error }
    }

    return { success: true }
}
