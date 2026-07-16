'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { uploadImage } from '@/lib/storage'
import { getStorageLimit } from '@/lib/permissions'

async function checkStorageQuota(parishId: string, fileSize: number) {
    const supabase = await createClient()

    // 1. Získaj subscription tier
    const { data: parish } = await supabase.from('parishes').select('subscription_tier').eq('id', parishId).single()
    if (!parish) throw new Error('Farnosť nenájdená')

    // 2. Získaj aktuálne využitie (súčet media size_bytes)
    const { data: media } = await (supabase.from('media') as any).select('size_bytes').eq('parish_id', parishId)
    const currentUsage = (media as any[])?.reduce((acc, curr) => acc + (curr.size_bytes || 0), 0) || 0

    // 3. Získaj limit
    const limit = getStorageLimit(parish as any)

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

export async function updateLogo(parishId: string, formData: FormData) {
    const file = formData.get('logo') as File

    if (!file || file.size === 0) {
        return { error: 'Žiadny súbor nebol vybraný' }
    }

    if (!file.type.startsWith('image/')) {
        return { error: 'Súbor musí byť obrázok' }
    }

    // Kontrola kvóty
    const quota = await checkStorageQuota(parishId, file.size)
    if (!quota.allowed) {
        return { error: quota.message }
    }

    const folder = `parishes/${parishId}/logos`
    const result = await uploadImage(file, folder)

    if (!result) {
        return { error: 'Nepodarilo sa nahrať obrázok na S3' }
    }

    const { url, key } = result
    const supabase = await createClient()

    const { data: currentParish } = await supabase
        .from('parishes')
        .select('settings')
        .eq('id', parishId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentSettings = ((currentParish as any)?.settings as any) || {}

    const newSettings = {
        ...currentSettings,
        theme: {
            ...currentSettings.theme,
            logoUrl: url
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('parishes') as any)
        .update({ settings: newSettings })
        .eq('id', parishId)

    if (error) {
        return { error: 'Chyba v databáze: ' + error.message }
    }

    // Záznam do media tabuľky pre tracking
    await (supabase.from('media') as any).insert({
        parish_id: parishId,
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

export async function uploadPriestAvatar(parishId: string, formData: FormData) {
    const file = formData.get('avatar') as File

    if (!file || file.size === 0) return { error: 'Žiadny súbor nebol vybraný' }
    if (!file.type.startsWith('image/')) return { error: 'Súbor musí byť obrázok' }

    // Kontrola kvóty
    const quota = await checkStorageQuota(parishId, file.size)
    if (!quota.allowed) {
        return { error: quota.message }
    }

    const folderPath = `parishes/${parishId}/priests`
    const result = await uploadImage(file, folderPath)

    if (!result) return { error: 'Upload zlyhal' }
    const { url, key } = result

    // Záznam do media tabuľky
    const supabase = await createClient()
    await (supabase.from('media') as any).insert({
        parish_id: parishId,
        name: file.name,
        file_path: key,
        url: url,
        mime_type: file.type,
        size_bytes: file.size,
        folder: 'priests'
    })

    return { success: true, url }
}
