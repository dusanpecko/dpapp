import { TIER_CONFIG, SUBSCRIPTION_TIERS } from './config/subscriptions'
import { Database } from '@/types/database'

type Site = Database['public']['Tables']['sites']['Row']

/**
 * Zistí, či má farnosť prístup k danej funkcionalite.
 */
export function canAccess(site: Pick<Site, 'subscription_tier'>, feature: keyof typeof TIER_CONFIG['free']['features']) {
    const tier = (site.subscription_tier as string) || SUBSCRIPTION_TIERS.FREE
    const config = TIER_CONFIG[tier as keyof typeof TIER_CONFIG] || TIER_CONFIG.free

    return config.features[feature]
}

/**
 * Zistí limit pre úložisko v bajtoch.
 */
export function getStorageLimit(site: Pick<Site, 'subscription_tier'>) {
    const tier = (site.subscription_tier as string) || SUBSCRIPTION_TIERS.FREE
    const config = TIER_CONFIG[tier as keyof typeof TIER_CONFIG] || TIER_CONFIG.free

    return config.maxStorageBytes
}

/**
 * Zistí limit počtu stránok.
 */
export function getPageLimit(site: Pick<Site, 'subscription_tier'>) {
    const tier = (site.subscription_tier as string) || SUBSCRIPTION_TIERS.FREE
    const config = TIER_CONFIG[tier as keyof typeof TIER_CONFIG] || TIER_CONFIG.free

    return config.maxPages
}
