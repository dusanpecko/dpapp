import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set in environment variables')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    typescript: true,
})

// Helper types
export type StripeCheckoutParams = {
    userId: string
    priceId: string
    successUrl: string
    cancelUrl: string
    customerEmail?: string
    metadata?: Record<string, string>
}

// Helper to create Stripe Checkout session for subscription
export async function createSubscriptionCheckoutSession({
    userId,
    priceId,
    successUrl,
    cancelUrl,
    customerEmail,
    metadata = {}
}: StripeCheckoutParams) {
    const hasEmail = customerEmail && customerEmail.trim() && customerEmail !== ''

    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
            {
                price: priceId,
                quantity: 1,
            },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
        client_reference_id: userId,
        metadata: {
            user_id: userId,
            ...metadata
        },
        subscription_data: {
            metadata: {
                user_id: userId,
                ...metadata
            },
        },
    }

    // Only add customer_email if provided
    if (hasEmail) {
        sessionConfig.customer_email = customerEmail
    }

    return await stripe.checkout.sessions.create(sessionConfig)
}

// Helper to retrieve subscription
export async function getSubscription(subscriptionId: string) {
    return await stripe.subscriptions.retrieve(subscriptionId)
}

// Helper to manage billing portal (optional, for later)
export async function createBillingPortalSession(customerId: string, returnUrl: string) {
    return await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
    })
}
