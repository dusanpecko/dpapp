'use server'

import { getGeminiModel } from '@/lib/ai/gemini'
import { TIER_CONFIG } from '@/lib/config/subscriptions'
import { createClient } from '@/lib/supabase/server'
import { INPUT_TOKEN_COST, OUTPUT_TOKEN_COST } from '@/lib/config/ai'

// Helper to strip large data (Base64 images, URLs) and restore them later
// This also tokenizes entire media elements to prevent AI from modifying them
function tokenizeContent(obj: any, map: Map<string, any>, depth: number = 0): any {
    if (Array.isArray(obj)) {
        return obj.map(item => tokenizeContent(item, map, depth))
    }
    if (typeof obj === 'object' && obj !== null) {
        // Check if this is a media element that should be preserved entirely
        const mediaTypes = ['image', 'video', 'audio', 'media_embed']
        if (obj.type && mediaTypes.includes(obj.type)) {
            const token = `__MEDIA_ELEMENT_${map.size}__`
            map.set(token, obj)
            // Return a placeholder element that AI won't modify
            return { type: 'media_placeholder', token, children: [{ text: '' }] }
        }

        const newObj: any = {}
        for (const key in obj) {
            const val = obj[key]
            // Identify data URLs, regular URLs that look like images, or very long strings
            if (typeof val === 'string') {
                if (val.startsWith('data:') || val.length > 50000) {
                    const token = `__LARGE_DATA_TOKEN_${map.size}__`
                    map.set(token, val)
                    newObj[key] = token
                } else if ((key === 'url' || key === 'src') && (val.includes('supabase') || val.includes('amazonaws') || val.startsWith('http'))) {
                    // Tokenize URL fields to prevent AI from modifying them
                    const token = `__URL_TOKEN_${map.size}__`
                    map.set(token, val)
                    newObj[key] = token
                } else {
                    newObj[key] = val
                }
            } else {
                newObj[key] = tokenizeContent(val, map, depth + 1)
            }
        }
        return newObj
    }
    return obj
}

function restoreContent(obj: any, map: Map<string, any>): any {
    if (Array.isArray(obj)) {
        return obj.map(item => restoreContent(item, map))
    }
    if (typeof obj === 'object' && obj !== null) {
        // Check if this is a media placeholder that needs to be restored
        if (obj.type === 'media_placeholder' && obj.token && map.has(obj.token)) {
            return map.get(obj.token)
        }

        const newObj: any = {}
        for (const key in obj) {
            const val = obj[key]
            if (typeof val === 'string' && map.has(val)) {
                newObj[key] = map.get(val)
            } else if (typeof val === 'string') {
                newObj[key] = val
            } else {
                newObj[key] = restoreContent(val, map)
            }
        }
        return newObj
    }
    return obj
}

// Helper to sanitize content structure (fix invalid tables)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function sanitizeContent(nodes: any[]): any[] {
    if (!Array.isArray(nodes)) return []

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return nodes.map((node: any) => {
        // Fix TR having text children
        if (node.type === 'tr') {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const validChildren = (node.children || []).filter((child: any) =>
                child.type === 'td' || child.type === 'th'
            )
            // If TR has no valid children, or only text, we should probably wrap text in TD?
            // But usually AI returns mixed content. Let's just keep valid cells.
            // If no valid cells, create one with empty text.
            if (validChildren.length === 0) {
                return { ...node, children: [{ type: 'td', children: [{ text: '' }] }] }
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return {
                ...node,
                children: validChildren.map((child: any) => sanitizeContent([child])[0])
            }
        }

        // Recursive for other elements
        if (node.children) {
            return {
                ...node,
                children: sanitizeContent(node.children)
            }
        }

        return node
    })
}

// Helper to translate a chunk and return data + usage
async function translateContentChunk(chunk: any[], sourceLang: string, targetLang: string): Promise<{ data: any[], usage: any }> {
    const model = getGeminiModel({
        responseMimeType: 'application/json'
    })

    const prompt = `Translate JSON array from "${sourceLang}" to "${targetLang}".
Only translate "text" field values. Keep all other fields (type, id, bold, italic, color, url, etc) unchanged.
Output must be strictly valid standard JSON array.
No trailing commas. No markdown formatting. No comments.

${JSON.stringify(chunk)}`

    try {
        const result = await model.generateContent(prompt)
        let text = result.response.text()

        // Robust cleanup: remove markdown and find JSON array
        text = text.replace(/```json/g, '').replace(/```/g, '').trim()
        const firstBracket = text.indexOf('[')
        const lastBracket = text.lastIndexOf(']')

        if (firstBracket !== -1 && lastBracket !== -1) {
            text = text.substring(firstBracket, lastBracket + 1)
        }

        const usage = result.response.usageMetadata || { promptTokenCount: 0, candidatesTokenCount: 0 }

        return {
            data: JSON.parse(text),
            usage
        }
    } catch (e) {
        console.error('Chunk translation failed, keeping original:', e)
        return { data: chunk, usage: { promptTokenCount: 0, candidatesTokenCount: 0 } }
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function translateSacramentContent(contentPackage: any, sourceLang: string, targetLang: string, parishId: string) {
    try {
        // 1. Check Permissions
        const supabase = await createClient()
        const { data: parish } = await supabase.from('parishes').select('subscription_tier, ai_credits').eq('id', parishId).single()

        const tier = (parish as any)?.subscription_tier || 'free'
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const credits = (parish as any)?.ai_credits || 0
        const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false

        if (!canUseAI) {
            return { error: 'Vaše predplatné neumožňuje používanie AI funkcií.' }
        }

        if (credits <= 0) {
            return { error: 'Nedostatok kreditov na preklad.' }
        }

        // 2. Extract fields from package
        const { title = '', description = '', ctaLabel = '', ctaTitle = '', ctaDescription = '', content = [] } = contentPackage

        // 3. Tokenize editor content (Strip media elements)
        const tokenMap = new Map<string, any>()
        const contentArray = Array.isArray(content) ? content : []
        const cleanContent = tokenizeContent(contentArray, tokenMap)

        console.log(`Translating: title="${title}", ${cleanContent.length} content blocks, ${tokenMap.size} media tokens`)

        // Init usage tracking
        let totalPromptTokens = 0
        let totalResponseTokens = 0

        // 4. Translate metadata (title, description, ctaLabel) in one call
        const model = getGeminiModel({ responseMimeType: 'application/json' })
        const metaPrompt = `Translate the values of this JSON object from "${sourceLang}" to "${targetLang}".
Only translate the values. Do not change keys.
Output strictly valid JSON.

${JSON.stringify({ title, description, ctaLabel, ctaTitle, ctaDescription })}`

        let translatedMeta = { title, description, ctaLabel, ctaTitle, ctaDescription }
        try {
            const metaResult = await model.generateContent(metaPrompt)
            let metaText = metaResult.response.text()

            // Robust cleanup
            metaText = metaText.replace(/```json/g, '').replace(/```/g, '').trim()
            const firstBrace = metaText.indexOf('{')
            const lastBrace = metaText.lastIndexOf('}')
            if (firstBrace !== -1 && lastBrace !== -1) {
                metaText = metaText.substring(firstBrace, lastBrace + 1)
            }
            const metaUsage = metaResult.response.usageMetadata
            if (metaUsage) {
                totalPromptTokens += metaUsage.promptTokenCount
                totalResponseTokens += metaUsage.candidatesTokenCount
            }

            translatedMeta = JSON.parse(metaText)
            console.log('Metadata translated successfully')
        } catch (e) {
            console.error('Metadata translation failed, keeping original:', e)
        }

        // 5. Split content into chunks of 10 blocks each
        const CHUNK_SIZE = 10
        const chunks: any[][] = []
        for (let i = 0; i < cleanContent.length; i += CHUNK_SIZE) {
            chunks.push(cleanContent.slice(i, i + CHUNK_SIZE))
        }

        console.log(`Translating ${chunks.length} chunks of content...`)

        // 6. Translate each chunk
        const translatedChunks: any[][] = []
        for (let i = 0; i < chunks.length; i++) {
            console.log(`Translating chunk ${i + 1}/${chunks.length}...`)
            const { data, usage } = await translateContentChunk(chunks[i], sourceLang, targetLang)

            if (usage) {
                totalPromptTokens += usage.promptTokenCount
                totalResponseTokens += usage.candidatesTokenCount
            }

            translatedChunks.push(data)
        }

        // 7. Calculate Cost and Deduct Credits
        const totalCost = Math.ceil((totalPromptTokens * INPUT_TOKEN_COST) + (totalResponseTokens * OUTPUT_TOKEN_COST))
        console.log(`Translation Usage: ${totalPromptTokens} input + ${totalResponseTokens} output tokens. Total Cost: ${totalCost} credits.`)

        if (totalCost > 0) {
            const { error: updateError } = await (supabase as any).rpc('decrement_ai_credits', {
                parish_id: parishId,
                amount: totalCost
            })
            if (updateError) {
                console.error('Error deducting credits:', updateError)
            }
        }

        // 8. Combine and restore tokens
        const combinedContent = translatedChunks.flat()
        const restoredContent = restoreContent(combinedContent, tokenMap)

        // Sanitize content structure (fix invalid tables)
        const sanitizedContent = sanitizeContent(restoredContent)

        console.log('Translation complete!')

        return {
            data: {
                title: translatedMeta.title || title,
                description: translatedMeta.description || description,
                ctaLabel: translatedMeta.ctaLabel || ctaLabel,
                ctaTitle: translatedMeta.ctaTitle || ctaTitle,
                ctaDescription: translatedMeta.ctaDescription || ctaDescription,
                content: sanitizedContent
            }
        }
    } catch (error: any) {
        console.error('Translation error:', error)
        return { error: 'Nepodarilo sa preložiť obsah. Skúste to prosím neskôr.' }
    }
}

export async function generateAIContent(prompt: string) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return { error: 'Nie ste prihlásený.' }

        const { data: profile } = await supabase.from('profiles').select('parish_id').eq('id', user.id).single()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parishId = (profile as any)?.parish_id

        if (!parishId) return { error: 'Nenašla sa farnosť.' }

        const { data: parish } = await supabase.from('parishes').select('subscription_tier, ai_credits').eq('id', parishId).single()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tier = (parish as any)?.subscription_tier || 'free'
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const credits = (parish as any)?.ai_credits || 0
        const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false

        if (!canUseAI) {
            return { error: 'Vaše predplatné neumožňuje používanie AI funkcií.' }
        }

        if (credits <= 0) {
            return { error: 'Nedostatok kreditov.' }
        }

        const model = getGeminiModel()
        const result = await model.generateContent(prompt)
        const response = result.response
        const text = response.text()
        const usage = response.usageMetadata

        if (usage) {
            const cost = Math.ceil((usage.promptTokenCount * INPUT_TOKEN_COST) + (usage.candidatesTokenCount * OUTPUT_TOKEN_COST))
            console.log(`AI Gen Cost: ${cost} credits`)
            await (supabase as any).rpc('decrement_ai_credits', {
                parish_id: parishId,
                amount: cost
            })
        }

        return { data: text }

    } catch (error: any) {
        console.error('AI Generation error:', error)
        return { error: 'Nepodarilo sa vygenerovať obsah.' }
    }
}

// FAQ Generation Types
interface FAQItem {
    id: string
    question: string
    answer: string
}

// Sacrament type labels for context
const SACRAMENT_LABELS: Record<string, string> = {
    baptism: 'Sviatosť krstu',
    confirmation: 'Sviatosť birmovania',
    eucharist: 'Sviatosť eucharistie (Prvé sväté prijímanie)',
    penance: 'Sviatosť zmierenia (Spoveď)',
    anointing: 'Sviatosť pomazania chorých',
    orders: 'Sviatosť kňazstva',
    matrimony: 'Sviatosť manželstva (Sobáš)',
}

export async function generateFAQ(sacramentType: string, existingContent: string, parishId: string): Promise<{ data?: FAQItem[], error?: string }> {
    try {
        const supabase = await createClient()
        const { data: parish } = await supabase.from('parishes').select('subscription_tier, ai_credits').eq('id', parishId).single()

        const tier = (parish as any)?.subscription_tier || 'free'
        const credits = (parish as any)?.ai_credits || 0
        const canUseAI = TIER_CONFIG[tier as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false

        if (!canUseAI) {
            return { error: 'Vaše predplatné neumožňuje používanie AI funkcií.' }
        }

        if (credits <= 0) {
            return { error: 'Nedostatok kreditov.' }
        }

        const sacramentLabel = SACRAMENT_LABELS[sacramentType] || sacramentType

        const model = getGeminiModel({ responseMimeType: 'application/json' })

        const prompt = `Vygeneruj 5 najčastejších otázok (FAQ) pre katolícku farnosť ohľadom: "${sacramentLabel}".

Kontext z existujúceho obsahu (ak je k dispozícii):
${existingContent || 'Žiadny obsah.'}

Pravidlá:
- Otázky musia byť v slovenčine
- Odpovede musia byť stručné (1-3 vety)
- Zameraj sa na praktické informácie (dokumenty, termíny, podmienky, priebeh)
- Nepoužívaj citácie z Biblie ani teologické výklady

Vráť JSON pole s objektami:
[{ "question": "...", "answer": "..." }, ...]`

        const result = await model.generateContent(prompt)
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim()
        const usage = result.response.usageMetadata

        // Deduct credits
        if (usage) {
            const cost = Math.ceil((usage.promptTokenCount * INPUT_TOKEN_COST) + (usage.candidatesTokenCount * OUTPUT_TOKEN_COST))
            console.log(`FAQ Gen Cost: ${cost} credits`)
            await (supabase as any).rpc('decrement_ai_credits', {
                parish_id: parishId,
                amount: cost
            })
        }

        const parsed = JSON.parse(text)

        // Add IDs to each item
        const faqItems: FAQItem[] = parsed.map((item: any, index: number) => ({
            id: `faq_${Date.now()}_${index}`,
            question: item.question,
            answer: item.answer
        }))

        return { data: faqItems }

    } catch (error: any) {
        console.error('FAQ Generation error:', error)
        return { error: 'Nepodarilo sa vygenerovať FAQ.' }
    }
}
