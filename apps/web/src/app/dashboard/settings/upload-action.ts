'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { uploadImage } from '@/lib/storage'
import { getStorageLimit } from '@/lib/permissions'

async function checkStorageQuota(siteId: string, fileSize: number) {
    const supabase = await createClient()

    // 1. Získaj subscription tier
    const { data: site } = await supabase.from('sites').select('subscription_tier').eq('id', siteId).single()
    if (!site) throw new Error('Farnosť nenájdená')

    // 2. Získaj aktuálne využitie (súčet media size_bytes)
    const { data: media } = await (supabase.from('media') as any).select('size_bytes').eq('site_id', siteId)
    const currentUsage = (media as any[])?.reduce((acc, curr) => acc + (curr.size_bytes || 0), 0) || 0

    // 3. Získaj limit
    const limit = getStorageLimit(site as any)

    if (currentUsage + fileSize > limit) {
        return {
            allowed: false,
            limit,
            currentUsage,
            message: `Prekročený limit úložiska (${(limit / 1024 / 1024).toFixed(0)} MB). Využité: ${(currentUsage / 1024 / 1024).toFixed(2)} MB.`
        }
    }

    return { allowed: true }
}

export async function updateLogo(siteId: string, formData: FormData) {
    const file = formData.get('logo') as File

    if (!file || file.size === 0) {
        return { error: 'Žiadny súbor nebol vybraný' }
    }

    if (!file.type.startsWith('image/')) {
        return { error: 'Súbor musí byť obrázok' }
    }

    // Kontrola kvóty
    const quota = await checkStorageQuota(siteId, file.size)
    if (!quota.allowed) {
        return { error: quota.message }
    }

    const folder = `sites/${siteId}/logos`
    const result = await uploadImage(file, folder)

    if (!result) {
        return { error: 'Nepodarilo sa nahrať obrázok na S3' }
    }

    const { url, key } = result
    const supabase = await createClient()

    const { data: currentSite } = await supabase
        .from('sites')
        .select('settings')
        .eq('id', siteId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentSettings = ((currentSite as any)?.settings as any) || {}

    const newSettings = {
        ...currentSettings,
        theme: {
            ...currentSettings.theme,
            logoUrl: url
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('sites') as any)
        .update({ settings: newSettings })
        .eq('id', siteId)

    if (error) {
        return { error: 'Chyba v databáze: ' + error.message }
    }

    // Záznam do media tabuľky pre tracking
    await (supabase.from('media') as any).insert({
        site_id: siteId,
        name: file.name,
        file_path: key,
        url: url,
        mime_type: file.type,
        size_bytes: file.size,
        folder: 'logos'
    })

    revalidatePath('/dashboard/settings')
    return { success: true, url }
}

export async function uploadPriestAvatar(siteId: string, formData: FormData) {
    const file = formData.get('avatar') as File

    if (!file || file.size === 0) return { error: 'Žiadny súbor nebol vybraný' }
    if (!file.type.startsWith('image/')) return { error: 'Súbor musí byť obrázok' }

    // Kontrola kvóty
    const quota = await checkStorageQuota(siteId, file.size)
    if (!quota.allowed) {
        return { error: quota.message }
    }

    const folderPath = `sites/${siteId}/priests`
    const result = await uploadImage(file, folderPath)

    if (!result) return { error: 'Upload zlyhal' }
    const { url, key } = result

    // Záznam do media tabuľky
    const supabase = await createClient()
    await (supabase.from('media') as any).insert({
        site_id: siteId,
        name: file.name,
        file_path: key,
        url: url,
        mime_type: file.type,
        size_bytes: file.size,
        folder: 'priests'
    })

    return { success: true, url }
}
