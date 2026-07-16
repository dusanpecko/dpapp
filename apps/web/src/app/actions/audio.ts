'use server'

import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'
import { uploadBuffer } from '@/lib/storage'
import { TIER_CONFIG, SUBSCRIPTION_TIERS, SubscriptionTier } from '@/lib/config/subscriptions'
import { revalidatePath } from 'next/cache'

const AUDIO_COST = 2000 // Cheaper than image (5000)

export async function generateSacramentAudio(text: string, parishId: string, voice: 'alloy' | 'onyx' | 'nova' | 'shimmer' = 'onyx') {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'Neprihlásený používateľ' }
        }

        if (!text || text.length < 10) {
            return { error: 'Text je príliš krátky na generovanie audia.' }
        }

        // Limit text length to avoid huge costs/timeouts
        const truncatedText = text.substring(0, 4096)

        // 1. Get Parish Data & Check permissions
        const { data: parish, error: parishError } = await supabase
            .from('parishes')
            .select('id, subscription_tier, ai_credits')
            .eq('id', parishId)
            .single()

        if (parishError || !parish) {
            return { error: 'Farnosť nenájdená' }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = parish as any
        const tier = (p.subscription_tier as SubscriptionTier) || SUBSCRIPTION_TIERS.FREE

        const tierConfig = TIER_CONFIG[tier]
        if (!tierConfig.features.aiBuilder) {
            return { error: 'Generovanie audia nie je dostupné vo vašom balíku.' }
        }

        if (p.ai_credits < AUDIO_COST) {
            return { error: `Nedostatok kreditov. Generovanie audia stojí ${AUDIO_COST} kreditov.` }
        }

        // 2. Call OpenAI TTS
        if (!process.env.OPENAI_API_KEY) {
            return { error: 'Systémová chyba: AI kľúč nie je nastavený.' }
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        })

        console.log(`AI Audio: Generating for ${user.id} (Cost: ${AUDIO_COST}, Chars: ${truncatedText.length})`)

        const mp3 = await openai.audio.speech.create({
            model: "tts-1",
            voice: voice,
            input: truncatedText,
        })

        const buffer = Buffer.from(await mp3.arrayBuffer())

        // 3. Upload to B2
        // Save to 'audio' folder
        const uploadResult = await uploadBuffer(buffer, 'audio/mpeg', `parishes/${p.id}/audio`)

        if (!uploadResult) {
            throw new Error('Failed to upload audio to permanent storage')
        }

        const { url: permanentUrl, key } = uploadResult

        // 4. Save to Media Library
        const { error: dbError } = await (supabase.from('media') as any).insert({
            parish_id: p.id,
            name: `Audio: ${truncatedText.substring(0, 20)}...`,
            file_path: key,
            url: permanentUrl,
            mime_type: 'audio/mpeg',
            size_bytes: buffer.length,
            folder: 'audio',
            uploaded_by: user.id
        })

        if (dbError) {
            console.error('Failed to save AI audio to media library', dbError)
        }

        // 5. Deduct Credits
        const { error: updateError } = await (supabase as any).rpc('decrement_ai_credits', {
            parish_id: p.id,
            amount: AUDIO_COST
        })

        if (updateError) {
            console.error('Failed to deduct credits', updateError)
        }

        // 6. Increment Storage
        await (supabase as any).rpc('increment_storage_used', {
            parish_id: p.id,
            amount: buffer.length
        })

        revalidatePath('/dashboard', 'layout')

        return { url: permanentUrl, creditsRemaining: Math.max(0, p.ai_credits - AUDIO_COST) }

    } catch (error) {
        console.error('AI Audio Generation Failed:', error)
        return { error: 'Nepodarilo sa vygenerovať audio. Skúste to prosím neskôr.' }
    }
}
