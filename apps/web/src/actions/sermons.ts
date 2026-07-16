'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { verifyPremiumAccess } from './gatekeeper'

export async function saveSermon(
    parishId: string,
    id: string | null,
    title: string,
    content: string,
    shouldIndex: boolean = false
) {
    const supabase = await createClient()

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) {
        return { error: authError || 'Unauthorized' }
    }

    const slug = `homily-${Date.now()}` // Simple transient unique slug

    const dataToUpsert: any = {
        parish_id: parishId,
        title: title || 'Bez názvu',
        content: { type: 'text', content }, // Storing as JSONB wrapper
        type: 'homily',
        status: 'draft',
        updated_at: new Date().toISOString()
    }

    if (id) {
        // UPDATE existing sermon
        // Remove slug from update payload to avoid unique constraint issues if unchanged
        const { id: _, slug, ...updatePayload } = dataToUpsert

        const { data, error } = await supabase
            .from('posts')
            .update(updatePayload)
            .eq('id', id)
            .select()
            .single()

        if (error) {
            console.error('Update sermon error:', error)
            return { error: error.message }
        }

        if (shouldIndex && content.trim()) {
            // ... same indexing logic
            const { indexText } = await import('./ai-library')
            const indexResult = await indexText(parishId, content, `Kázeň: ${data.title}`)
            if (indexResult.error) {
                return { sermon: data, warning: 'Kázeň uložená, ale indexovanie zlyhalo: ' + indexResult.error }
            }
        }

        revalidatePath('/dashboard/ai-builder/assistants/sermon')
        return { sermon: data }

    } else {
        // INSERT new sermon
        dataToUpsert.slug = slug

        const { data, error } = await supabase
            .from('posts')
            .insert(dataToUpsert)
            .select()
            .single()

        if (error) {
            console.error('Insert sermon error:', error)
            return { error: error.message }
        }

        if (shouldIndex && content.trim()) {
            const { indexText } = await import('./ai-library')
            const indexResult = await indexText(parishId, content, `Kázeň: ${data.title}`)
            if (indexResult.error) {
                return { sermon: data, warning: 'Kázeň uložená, ale indexovanie zlyhalo: ' + indexResult.error }
            }
        }

        revalidatePath('/dashboard/ai-builder/assistants/sermon')
        return { sermon: data }
    }
}

export async function getSermon(id: string) {
    const supabase = await createClient()

    // Explicitly select content to check structure
    const { data: post, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single()

    if (error) return { error: error.message }

    // Unpack content from JSONB if needed
    let content = ''
    const rawContent = post.content as any

    // DEBUG: Check structure
    console.log('[DEBUG] Loading sermon:', id, 'Raw content type:', typeof rawContent, JSON.stringify(rawContent)?.substring(0, 100))

    if (rawContent && typeof rawContent === 'object' && 'content' in rawContent) {
        content = rawContent.content
    } else if (typeof rawContent === 'string') {
        content = rawContent
    }

    return { sermon: { ...post, content } }
}

export async function listSermons(parishId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('posts')
        .select('id, title, updated_at, status')
        .eq('parish_id', parishId)
        .eq('type', 'homily')
        .order('updated_at', { ascending: false })
        .limit(20)

    if (error) return { error: error.message }
    return { sermons: data }
}

export async function deleteSermon(parishId: string, id: string) {
    const supabase = await createClient()

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) return { error: authError }

    const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', id)
        .eq('parish_id', parishId) // Security check

    if (error) return { error: error.message }

    revalidatePath('/dashboard/ai-builder/assistants/sermon')
    return { success: true }
}

export async function clearSermons(parishId: string) {
    const supabase = await createClient()

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) return { error: authError }

    const { error } = await supabase
        .from('posts')
        .delete()
        .eq('parish_id', parishId)
        .eq('type', 'homily')

    if (error) return { error: error.message }

    revalidatePath('/dashboard/ai-builder/assistants/sermon')
    return { success: true }
}
