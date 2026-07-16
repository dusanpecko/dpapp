'use server'

import { createSubscriptionCheckoutSession, createBillingPortalSession } from '@/lib/stripe'
import { getSupabase } from '@/app/dashboard/settings/actions'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export async function checkoutSubscription(priceId: string, tier: string) {
    const supabase = await getSupabase()

    // 1. Získaj user session
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !user.email) {
        return { error: 'Neprihlásený používateľ' }
    }

    // 2. Base URL
    const headersList = await headers()
    const host = headersList.get('host') || 'localhost:3000'
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https'
    const baseUrl = `${protocol}://${host}`

    let sessionUrl: string | null = null

    try {
        // 3. Vytvor session
        const session = await createSubscriptionCheckoutSession({
            userId: user.id,
            priceId: priceId,
            customerEmail: user.email,
            successUrl: `${baseUrl}/dashboard/settings?tab=billing&success=true`,
            cancelUrl: `${baseUrl}/dashboard/settings?tab=billing&canceled=true`,
            metadata: {
                tier: tier
            }
        })

        if (!session.url) throw new Error('Chyba pri vytváraní session')
        sessionUrl = session.url

    } catch (error: any) {
        console.error('Stripe Checkout Error:', error)
        return { error: error.message }
    }

    if (sessionUrl) {
        // 4. Redirect na Stripe
        redirect(sessionUrl)
    }
}

export async function manageBilling() {
    // TODO: Implement billing portal logic later
    return { error: 'Not implemented yet' }
}
