'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import OpenAI from 'openai'
import { verifyPremiumAccess, deductAICredits } from './gatekeeper'
import { INPUT_TOKEN_COST } from '@/lib/config/ai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

export async function processAndIndexDocument(formData: FormData) {
    const supabase = await createClient()

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) {
        return { error: authError || 'Unauthorized' }
    }

    const file = formData.get('file') as File
    const parishId = formData.get('parishId') as string

    if (!file || !parishId) {
        return { error: 'Chýba súbor alebo ID farnosti.' }
    }

    try {
        const buffer = Buffer.from(await file.arrayBuffer())
        let text = ''

        // 1. Parse File based on type
        if (file.type === 'application/pdf') {
            // @ts-ignore
            const pdf = require('pdf-parse')
            const data = await pdf(buffer)
            text = data.text
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const mammoth = await import('mammoth')
            const result = await mammoth.extractRawText({ buffer })
            text = result.value
        } else if (file.type === 'text/plain') {
            text = buffer.toString('utf-8')
        } else {
            return { error: 'Nepodporovaný formát súboru. Podporované sú PDF, DOCX a TXT.' }
        }

        // Clean text (basic cleanup)
        text = text.replace(/\s+/g, ' ').trim()

        if (!text) {
            return { error: 'Nepodarilo sa extrahovať text zo súboru.' }
        }

        return await indexText(parishId, text, file.name)

    } catch (error) {
        console.error('Processing error:', error)
        return { error: 'Chyba pri spracovaní súboru: ' + (error as Error).message }
    }
}

export async function indexText(parishId: string, text: string, sourceName: string) {
    // 0. Estimate credits (1 token per 4 chars approx)
    const estimatedTokens = Math.ceil(text.length / 4)
    const cost = estimatedTokens * INPUT_TOKEN_COST

    try {
        // 1. Split Text into Chunks
        const { RecursiveCharacterTextSplitter } = await import('@langchain/textsplitters')
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        })
        const chunks = await splitter.createDocuments([text])

        // 2. Generate Embeddings & Prepare Rows
        const rowsToInsert = []

        for (const chunk of chunks) {
            const embeddingResponse = await openai.embeddings.create({
                model: 'text-embedding-3-small',
                input: chunk.pageContent,
            })

            const embedding = embeddingResponse.data[0].embedding

            rowsToInsert.push({
                parish_id: parishId,
                content: chunk.pageContent,
                embedding,
                metadata: {
                    source: sourceName,
                }
            })
        }

        // 3. Save to Database
        const supabase = await createClient()

        // Remove old segments for this source to avoid duplicates if re-indexing (e.g. updating a sermon)
        const { error: deleteError } = await (supabase as any)
            .from('ai_documents')
            .delete()
            .eq('parish_id', parishId)
            .filter('metadata->>source', 'eq', sourceName)

        if (deleteError) {
            // Ignore error here preferably or log it
            console.log('Clearing old chunks info:', deleteError.message)
        }

        // Check permissions (handled by RLS automatically)
        const { error } = await (supabase as any)
            .from('ai_documents')
            .insert(rowsToInsert)

        if (error) {
            console.error('Database insertion error:', error)
            return { error: 'Chýba pri ukladaní do databázy: ' + error.message }
        }

        // 4. Deduct Credits
        await deductAICredits(supabase, parishId, cost)

        revalidatePath('/dashboard/ai-builder/library')
        return { success: true, chunksCount: rowsToInsert.length }

    } catch (error) {
        console.error('Indexing error:', error)
        return { error: 'Chyba pri indexovaní: ' + (error as Error).message }
    }
}

export async function getLibraryFiles(parishId: string) {
    const supabase = await createClient()

    // Using simple query + in-memory deduplication to find unique files
    const { data, error } = await (supabase as any)
        .from('ai_documents')
        .select('metadata, created_at')
        .eq('parish_id', parishId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching library:', error)
        return []
    }

    // Process in memory to get unique files
    const files = new Map()
    data.forEach((item: any) => {
        const source = item.metadata?.source
        if (source && !files.has(source)) {
            files.set(source, {
                name: source,
                uploadedAt: item.created_at
            })
        }
    })

    return Array.from(files.values())
}

export async function deleteDocument(parishId: string, fileName: string) {
    const supabase = await createClient()

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) return { error: authError }

    // Casting to any to avoid type errors with ->> operator and missing table type
    const { error } = await (supabase as any)
        .from('ai_documents')
        .delete()
        .eq('parish_id', parishId)
        .filter('metadata->>source', 'eq', fileName)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/ai-builder/library')
    return { success: true }
}
