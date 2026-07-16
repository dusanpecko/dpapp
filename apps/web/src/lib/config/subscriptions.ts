export const SUBSCRIPTION_TIERS = {
    FREE: 'free',
    STANDARD: 'standard',
    PREMIUM: 'premium',
} as const

export type SubscriptionTier = typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]

interface TierConfig {
    name: string
    price: number
    priceId: { monthly: string | null, yearly: string | null }
    maxPages: number
    maxStorageBytes: number
    maxFaqItems: number
    aiTokens: number
    features: {
        aiBuilder: boolean
        customDomain: boolean
        removeBranding: boolean
        smtp: boolean
        documentUpload: boolean
        multilingual: boolean
        newsletter: boolean
        reservations: boolean
    }
    badge?: string // Optional badge
}

export const TIER_CONFIG: Record<SubscriptionTier, TierConfig> = {
    [SUBSCRIPTION_TIERS.FREE]: {
        name: 'Modlím sa',
        price: 0,
        priceId: { monthly: null, yearly: null },
        maxPages: 1,
        maxStorageBytes: 30 * 1024 * 1024, // 30 MB
        maxFaqItems: 3,
        aiTokens: 0,
        features: {
            aiBuilder: false,
            customDomain: false,
            removeBranding: false,
            smtp: false,
            documentUpload: false,
            multilingual: false,
            newsletter: false,
            reservations: false,
        }
    },
    [SUBSCRIPTION_TIERS.STANDARD]: {
        name: 'Priateľ',
        price: 33, // 3 eur * 11 mesiacov (1 mesiac zdarma) = 33 eur rocne
        priceId: {
            monthly: null, // Zrusene
            yearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_FRIEND_YEARLY!
        },
        maxPages: 10,
        maxStorageBytes: 500 * 1024 * 1024, // 500 MB
        maxFaqItems: 10,
        aiTokens: 50000, // cca 35-40k slov
        features: {
            aiBuilder: true,
            customDomain: true,
            removeBranding: false,
            smtp: false,
            documentUpload: true,
            multilingual: false,
            newsletter: true,
            reservations: true,
        }
    },
    [SUBSCRIPTION_TIERS.PREMIUM]: {
        name: 'Patrón',
        price: 220, // 20 eur * 11 mesiacov = 220 eur rocne
        priceId: {
            monthly: null, // Zrusene
            yearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_PATRON_YEARLY!
        },
        maxPages: Infinity,
        maxStorageBytes: 5 * 1024 * 1024 * 1024, // 5 GB (zvysene z 1GB)
        maxFaqItems: Infinity,
        aiTokens: 500000, // cca 350k slov
        features: {
            aiBuilder: true,
            customDomain: true,
            removeBranding: true,
            smtp: true,
            documentUpload: true,
            multilingual: true,
            newsletter: true,
            reservations: true,
        },
        badge: 'Najobľúbenejšie'
    }
} as const
