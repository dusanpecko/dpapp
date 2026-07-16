'use server'

import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'
import { uploadBuffer } from '@/lib/storage'
import { TIER_CONFIG, SUBSCRIPTION_TIERS, SubscriptionTier } from '@/lib/config/subscriptions'
import { revalidatePath } from 'next/cache'

const IMAGE_COST = 5000

export async function generateImage(prompt: string, style?: string) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'Neprihlásený používateľ' }
        }

        // 1. Get Profile to find parish_id
        const { data: profile } = await supabase
            .from('profiles')
            .select('parish_id')
            .eq('id', user.id)
            .single()

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const userProfile = profile as any

        if (!userProfile?.parish_id) {
            return { error: 'Profil nie je priradený k žiadnej farnosti' }
        }

        // 2. Get Parish Data
        const { data: parish, error: parishError } = await supabase
            .from('parishes')
            .select('id, subscription_tier, ai_credits')
            .eq('id', userProfile.parish_id)
            .single()

        if (parishError || !parish) {
            console.error('AI Image: Parish not found or DB error', parishError)
            return { error: 'Farnosť nenájdená' }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = parish as any
        const tier = (p.subscription_tier as SubscriptionTier) || SUBSCRIPTION_TIERS.FREE

        // 3. Check Permissions
        const tierConfig = TIER_CONFIG[tier]
        if (!tierConfig.features.aiBuilder) {
            return { error: 'Generovanie obrázkov nie je dostupné vo vašom balíku.' }
        }

        // 4. Check Credits
        if (p.ai_credits < IMAGE_COST) {
            return { error: `Nedostatok kreditov. Generovanie obrázku stojí ${IMAGE_COST} kreditov.` }
        }

        // 5. Call OpenAI DALL-E 3
        if (!process.env.OPENAI_API_KEY) {
            console.error('OPENAI_API_KEY is missing')
            return { error: 'Systémová chyba: AI kľúč nie je nastavený.' }
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        })

        console.log(`AI Image: Generating for ${user.id} (Cost: ${IMAGE_COST})`)

        let finalPrompt = prompt
        if (style) {
            finalPrompt = `${prompt}. Style: ${style}. Ensure the image strictly follows this style.`
        }

        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt: finalPrompt,
            n: 1,
            size: "1024x1024",
            response_format: "url", // We get a URL, then download it
            quality: "standard"     // "hd" costs more, "standard" is fine for icons/web
        })

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const responseData = response.data as any
        const imageUrl = responseData?.[0]?.url

        if (!imageUrl) {
            throw new Error('OpenAI did not return an image URL')
        }

        // 6. Download and Upload to B2 (Persistence)
        const imageRes = await fetch(imageUrl)
        if (!imageRes.ok) throw new Error('Failed to download image from OpenAI')

        const arrayBuffer = await imageRes.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Save to 'generated' folder
        const uploadResult = await uploadBuffer(buffer, 'image/png', `parishes/${p.id}/generated`)

        if (!uploadResult) {
            throw new Error('Failed to upload image to permanent storage')
        }

        const { url: permanentUrl, key } = uploadResult

        // 6b. Insert into Media Library (so it shows in Gallery)
        const { error: dbError } = await (supabase.from('media') as any).insert({
            parish_id: p.id,
            name: `AI ${prompt.substring(0, 20)}...`,
            file_path: key,
            url: permanentUrl,
            mime_type: 'image/png',
            size_bytes: buffer.length,
            folder: 'generated',
            uploaded_by: user.id
        })

        if (dbError) {
            console.error('Failed to save AI image to media library', dbError)
            // Non-critical, we proceed with URL
        }

        // 7. Deduct Credits
        const { error: updateError } = await (supabase as any).rpc('decrement_ai_credits', {
            parish_id: p.id,
            amount: IMAGE_COST
        })

        if (updateError) {
            console.error('Failed to deduct credits', updateError)
        }

        // 8. Increment Storage Used (AI images take space too)
        const { error: storageError } = await (supabase as any).rpc('increment_storage_used', {
            parish_id: p.id,
            amount: buffer.length
        })

        if (storageError) {
            console.error('Failed to increment storage', storageError)
        }

        revalidatePath('/dashboard', 'layout')

        return { url: permanentUrl, creditsRemaining: Math.max(0, p.ai_credits - IMAGE_COST) }

    } catch (error) {
        console.error('AI Image Generation Failed:', error)
        return { error: 'Nepodarilo sa vygenerovať obrázok. Skúste to prosím neskôr.' }
    }
}
