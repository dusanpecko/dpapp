'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { encrypt, decrypt } from '@/lib/crypto'
import * as mailerlite from '@/lib/mailerlite'
import { redirect } from 'next/navigation'

import { TIER_CONFIG } from '@/lib/config/subscriptions'

export async function saveMailerLiteSettings(formData: FormData) {
    const supabase = await createClient()
    const parishId = formData.get('parishId') as string
    const apiKey = formData.get('apiKey') as string
    const fromEmail = formData.get('fromEmail') as string

    if (!parishId) {
        return { error: 'Missing required fields' }
    }

    // Check Subscription Tier
    const { data: parish } = await supabase
        .from('parishes')
        .select('subscription_tier, name')
        .eq('id', parishId)
        .single()

    if (!parish) return { error: 'Farnosť nenájdená' }

    const tier = (parish.subscription_tier || 'free') as keyof typeof TIER_CONFIG
    const featureEnabled = TIER_CONFIG[tier]?.features?.newsletter ?? false

    if (!featureEnabled) {
        return { error: 'Táto funkcia nie je dostupná vo vašom balíku.' }
    }

    try {
        let updateData: any = {}

        // Handle API Key update if provided
        if (apiKey) {
            // 1. Validate API Key
            const isValid = await mailerlite.validateApiKey(apiKey)
            if (!isValid) {
                return { error: 'Neplatný MailerLite API kľúč' }
            }

            // 2. Encrypt API Key
            const encryptedKey = encrypt(apiKey)

            // 3. Create Group in MailerLite for this parish if not exists
            const parishName = parish?.name || 'Farnosť'

            const groupName = `Newsletter - ${parishName}`
            let group = await mailerlite.findGroupByName(apiKey, groupName)

            if (!group) {
                group = await mailerlite.createGroup(apiKey, groupName)
            }

            updateData.mailerlite_api_key = encryptedKey
            updateData.mailerlite_group_id = group.id
        }

        // Always update fromEmail if present (allow empty string to clear)
        if (typeof fromEmail === 'string') {
            updateData.mailerlite_from_email = fromEmail || null
        }

        // 4. Save to DB
        const { error } = await supabase
            .from('parishes')
            .update(updateData)
            .eq('id', parishId)

        if (error) throw error

        revalidatePath('/dashboard/settings')
        return { success: true }
    } catch (error) {
        console.error('Error saving MailerLite settings:', error)
        return { error: 'Nepodarilo sa uložiť nastavenia' }
    }
}

export async function createSubscriber(parishId: string, email: string, name?: string) {
    const supabase = await createAdminClient()

    // 1. Save to DB first
    const { error } = await supabase
        .from('newsletter_subscribers')
        .upsert({
            parish_id: parishId,
            email,
            name,
            status: 'subscribed'
        }, {
            onConflict: 'parish_id, email',
            ignoreDuplicates: true
        })

    if (error) {
        console.error('DB Insert Error:', error)
        return { error: 'Nepodarilo sa prihlásiť na odber' }
    }

    // 2. Sync to MailerLite
    // We do this asynchronously/background usually, but here await for simplicity
    // Need to get API key first
    const { data: parish } = await supabase
        .from('parishes')
        .select('mailerlite_api_key, mailerlite_group_id')
        .eq('id', parishId)
        .single()

    if (parish?.mailerlite_api_key && parish?.mailerlite_group_id) {
        try {
            const apiKey = decrypt(parish.mailerlite_api_key)
            await mailerlite.addSubscriber(apiKey, parish.mailerlite_group_id, email, name)

            // Update DB with ML ID if needed (skipping for now as we didn't return it in SQL insert easily without returning)
        } catch (e) {
            console.error('MailerLite Sync Error:', e)
            // Can return success true because DB write was ok, ML sync can happen later
        }
    }

    return { success: true }
}

export async function sendCampaign(parishId: string, subject: string, content: string) {
    const supabase = await createClient()

    // 1. Get Parish Settings
    const { data: parish } = await supabase
        .from('parishes')
        .select('mailerlite_api_key, mailerlite_group_id, name, email, mailerlite_from_email')
        .eq('id', parishId)
        .single()

    if (!parish?.mailerlite_api_key || !parish?.mailerlite_group_id) {
        return { error: 'MailerLite nie je nastavený' }
    }

    try {
        const apiKey = decrypt(parish.mailerlite_api_key)

        // 2. Create Campaign in DB
        const { data: campaign, error: dbError } = await supabase
            .from('newsletter_campaigns')
            .insert({
                parish_id: parishId,
                subject,
                content,
                status: 'sent' // Optimistic
            })
            .select()
            .single()

        if (dbError) throw dbError

        // Determine Sender Email
        const senderEmail = parish.mailerlite_from_email || parish.email || 'noreply@parochia.one'

        // 3. Create & Send in MailerLite
        const mlCampaign = await mailerlite.createCampaign(apiKey, {
            subject,
            body: content,
            groupIds: [parish.mailerlite_group_id],
            from: senderEmail,
            fromName: parish.name
        })

        await mailerlite.scheduleCampaign(apiKey, mlCampaign.id)

        // 4. Update DB with ML ID
        await supabase
            .from('newsletter_campaigns')
            .update({ mailerlite_campaign_id: mlCampaign.id, sent_at: new Date().toISOString() })
            .eq('id', campaign.id)

        revalidatePath('/dashboard/newsletter')
        return { success: true }
    } catch (error: any) {
        console.error('Error sending campaign:', error)

        const senderEmail = parish.mailerlite_from_email || parish.email || 'noreply@parochia.one'
        const errorMessage = error?.message || ''
        if (errorMessage.includes('email must be verified') || errorMessage.includes('Sender email must be verified')) {
            return { error: `Email ${senderEmail} nie je overený v MailerLite. Prosím overte si odosielateľa v MailerLite dashboarde.` }
        }

        return { error: 'Nepodarilo sa odoslať kampaň. Skontrolujte či máte overený email odosielateľa.' }
    }
}
