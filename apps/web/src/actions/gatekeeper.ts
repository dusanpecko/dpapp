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
        .select('parish_id, parish:parishes(subscription_tier)')
        .eq('id', user.id)
        .single()

    if (!profile?.parish) {
        return { authorized: false, error: 'Parish not found' }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tier = (profile.parish as any).subscription_tier

    // Check if tier is PREMIUM
    if (tier !== SUBSCRIPTION_TIERS.PREMIUM) {
        return {
            authorized: false,
            error: 'Táto funkcia je dostupná len pre balík Patrón (Premium).',
            upgradeRequired: true
        }
    }

    return { authorized: true, parishId: profile.parish_id }
}

/**
 * Deducts AI credits using the decrement_ai_credits RPC
 */
export async function deductAICredits(supabase: SupabaseClient, parishId: string, amount: number) {
    if (amount <= 0) return { success: true }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).rpc('decrement_ai_credits', {
        parish_id: parishId,
        amount: Math.ceil(amount)
    })

    if (error) {
        console.error('Error deducting credits:', error)
        return { success: false, error }
    }

    return { success: true }
}
