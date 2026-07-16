import { createClient } from '@/lib/supabase/server'
import { getMedia } from '@/app/actions/gallery'
import { GalleryGrid } from '@/components/dashboard/gallery/GalleryGrid'
import { TIER_CONFIG, SUBSCRIPTION_TIERS, SubscriptionTier } from '@/lib/config/subscriptions'
import { redirect } from 'next/navigation'

export default async function GalleryPage() {
    const supabase = await createClient()

    // Get User and Site ID
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    const siteId = (profile as any)?.site_id

    if (!siteId) {
        return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg">Užívateľ nemá priradenú farnosť.</div>
    }

    // Fetch Site Limit info
    const { data: site } = await supabase
        .from('sites')
        .select('subscription_tier, storage_used, purchased_storage')
        .eq('id', siteId)
        .single()

    if (!site) {
        // console.error('GalleryPage Error: Site not found for ID:', siteId)
        // Log query error if possible (need to restructure destructuring)
        return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg">Farnosť nenájdená</div>
    }

    // Calculate limit
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = site as any
    const tierConfig = TIER_CONFIG[(p.subscription_tier as SubscriptionTier) || SUBSCRIPTION_TIERS.FREE]
    const storageLimit = tierConfig.maxStorageBytes + (p.purchased_storage || 0)
    const storageUsed = p.storage_used || 0

    // Fetch Files
    const files = await getMedia(siteId)

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Galéria & Úložisko</h2>
                    <p className="text-muted-foreground">Správa nahraných obrázkov a kontrola zaplnenia disku.</p>
                </div>
            </div>

            <GalleryGrid
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                initialFiles={files as any[]}
                siteId={siteId}
                storageUsed={storageUsed}
                storageLimit={storageLimit}
            />
        </div>
    )
}
