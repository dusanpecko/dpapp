import { createClient } from '@/lib/supabase/server'
import { getMedia } from '@/app/actions/gallery'
import { GalleryGrid } from '@/components/dashboard/gallery/GalleryGrid'
import { TIER_CONFIG, SUBSCRIPTION_TIERS, SubscriptionTier } from '@/lib/config/subscriptions'
import { redirect } from 'next/navigation'

export default async function GalleryPage() {
    const supabase = await createClient()

    // Get User and Parish ID
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as any)?.parish_id

    if (!parishId) {
        return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg">Užívateľ nemá priradenú farnosť.</div>
    }

    // Fetch Parish Limit info
    const { data: parish } = await supabase
        .from('parishes')
        .select('subscription_tier, storage_used, purchased_storage')
        .eq('id', parishId)
        .single()

    if (!parish) {
        // console.error('GalleryPage Error: Parish not found for ID:', parishId)
        // Log query error if possible (need to restructure destructuring)
        return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg">Farnosť nenájdená</div>
    }

    // Calculate limit
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = parish as any
    const tierConfig = TIER_CONFIG[(p.subscription_tier as SubscriptionTier) || SUBSCRIPTION_TIERS.FREE]
    const storageLimit = tierConfig.maxStorageBytes + (p.purchased_storage || 0)
    const storageUsed = p.storage_used || 0

    // Fetch Files
    const files = await getMedia(parishId)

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
                parishId={parishId}
                storageUsed={storageUsed}
                storageLimit={storageLimit}
            />
        </div>
    )
}
