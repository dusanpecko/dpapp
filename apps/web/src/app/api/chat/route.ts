import { createClient } from '@/lib/supabase/server'
import { streamText } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import OpenAI from 'openai'
import { verifyPremiumAccess, deductAICredits } from '@/actions/gatekeeper'
import { INPUT_TOKEN_COST, OUTPUT_TOKEN_COST } from '@/lib/config/ai'

// Increase timeout for long RAG operations
export const maxDuration = 60

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

const aiSdkOpenai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return new Response('Unauthorized', { status: 401 })
    }

    // PREMIUM CHECK
    const { authorized, error: authError } = await verifyPremiumAccess(supabase)
    if (!authorized) {
        return new Response(authError || 'Unauthorized', { status: 403 })
    }

    const { messages, parishId } = await req.json()
    const lastMessage = messages[messages.length - 1]

    if (!parishId) {
        return new Response('Missing parishId', { status: 400 })
    }

    try {
        // 1. Context Retrieval using RAG
        const embeddingResponse = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: lastMessage.content.replace(/\n/g, ' '),
        })

        const embedding = embeddingResponse.data[0].embedding

        // Cast rpc to string to avoid checks since we don't have types generated
        const { data: documents, error } = await (supabase.rpc as any)('match_documents', {
            query_embedding: embedding,
            match_threshold: 0.5,
            match_count: 5,
            filter_parish_id: parishId
        })

        if (error) {
            console.error('Error matching documents:', error)
        }

        // 1b. Context Retrieval from Magisterium.ai
        let magisteriumContext = ''
        if (process.env.MAGISTERIUM_AI_KEY) {
            try {
                const magisteriumResponse = await fetch('https://www.magisterium.com/api/v1/search', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-API-Key': process.env.MAGISTERIUM_AI_KEY
                    },
                    body: JSON.stringify({
                        query: lastMessage.content,
                        limit: 3
                    })
                })

                if (magisteriumResponse.ok) {
                    const data = await magisteriumResponse.json()
                    // Assuming standard search response structure, adapting based on usage
                    if (data.results && Array.isArray(data.results)) {
                        magisteriumContext = data.results.map((r: any) => `[MAGISTERIUM.AI] ${r.content || r.snippet} (Zdroj: ${r.source || 'Neznámy'})`).join('\n\n')
                    }
                } else {
                    console.warn('Magisterium API returned ' + magisteriumResponse.status)
                }
            } catch (err) {
                console.error('Magisterium API Error:', err)
            }
        }

        const contextText = documents?.map((doc: any) => doc.content).join('\n---\n') || ''

        const systemPrompt = `Si "Kazateľský asistent", inteligentná AI pomáhajúca kňazom pri tvorbe kázní a textov.
Tvoja úloha je pomôcť kňazovi vytvoriť teologicky presný, inšpiratívny a štylisticky konzistentný obsah.

Tu je kontext z kňazových predchádzajúcich textov a kázní (Knižnica farnosti):
----------------
${contextText}
----------------

Tu je kontext z Magisterium.ai (Oficiálne učenie Cirkvi):
----------------
${magisteriumContext || 'Pre túto otázku neboli nájdené externé citácie z Magisterium.ai.'}
----------------

Inštrukcie:
- Odpovedaj v slovenčine.
- Využívaj poskytnutý kontext na zachovanie štýlu a myšlienok, ak sú relevantné.
- Ak v kontexte nájdeš priamu odpoveď, cituj ju alebo na ňu odkáž.
- Ak kontext neobsahuje odpoveď, použi svoje všeobecné teologické vedomosti (Magisterium, Biblia), ale upozorni, že to nie je z lokálnej knižnice.
- Pri odpovediach sa primárne opieraj o kontext z Magisterium.ai pre teologickú presnosť.
- Buď úctivý, ale vecný a nápomocný.
`

        // 2. Stream using Vercel AI SDK 'streamText'
        const result = streamText({
            model: aiSdkOpenai('gpt-4o'),
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages.filter((m: any) => m.role !== 'system')
            ],
            temperature: 0.7,
            onFinish: async (event) => {
                const usage = event.usage as any
                if (usage && parishId) {
                    const cost = (usage.promptTokens * INPUT_TOKEN_COST) + (usage.completionTokens * OUTPUT_TOKEN_COST)
                    console.log(`[AI Chat] Deducting ${cost} credits for parish ${parishId}`)
                    await deductAICredits(supabase, parishId, cost)
                }
            }
        })

        return result.toTextStreamResponse()

    } catch (error) {
        console.error('Chat API Error:', error)
        return new Response('Internal Server Error', { status: 500 })
    }
}
