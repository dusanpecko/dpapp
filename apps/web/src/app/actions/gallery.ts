'use server'

import { createClient } from '@/lib/supabase/server'
import { deleteImage } from '@/lib/storage'
import { revalidatePath } from 'next/cache'

export async function getMedia(parishId: string) {
    const supabase = await createClient()
    const { data: media, error } = await supabase
        .from('media')
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .select('*')
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching media:', error)
        return []
    }
    return media
}

export async function deleteMedia(mediaId: string, parishId: string) {
    const supabase = await createClient()

    // Check ownership
    const { data: media } = await supabase
        .from('media')
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .select('*')
        .eq('id', mediaId)
        .eq('parish_id', parishId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const m = media as any

    if (!m) return { error: 'Súbor sa nenašiel' }


    // Delete from B2
    const deleted = await deleteImage(m.file_path)

    if (!deleted) {
        console.error('Failed to delete from B2:', m.file_path)
        return { error: 'Nepodarilo sa vymazať súbor z úložiska (B2). Skontrolujte oprávnenia Application Key (deleteFiles).' }
    }

    // Delete from DB
    const { error } = await supabase
        .from('media')
        .delete()
        .eq('id', mediaId)

    if (error) return { error: 'Chyba pri mazaní z DB' }

    // Recalculate storage usage
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: allMedia } = await supabase.from('media').select('size_bytes').eq('parish_id', parishId)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentUsage = (allMedia as any[])?.reduce((acc, curr) => acc + (curr.size_bytes || 0), 0) || 0

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('parishes') as any).update({ storage_used: currentUsage }).eq('id', parishId)

    revalidatePath('/dashboard/gallery')
    return { success: true }
}

export async function updateMedia(mediaId: string, parishId: string, data: { altText: string }) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('media') as any)
        .update({ alt_text: data.altText })
        .eq('id', mediaId)
        .eq('parish_id', parishId)

    if (error) {
        console.error('Update media failed:', error)
        return { error: 'Nepodarilo sa aktualizovať údaje.' }
    }

    revalidatePath('/dashboard/gallery')
    return { success: true }
}
