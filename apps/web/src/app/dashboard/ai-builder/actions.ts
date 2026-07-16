'use server'

import { getGeminiModel } from '@/lib/ai/gemini'
import { createClient } from '@/lib/supabase/server'
import { verifyPremiumAccess, deductAICredits } from '@/actions/gatekeeper'
import { INPUT_TOKEN_COST, OUTPUT_TOKEN_COST } from '@/lib/config/ai'

export async function getParishContext() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    if (!profile?.parish_id) return null

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: parish } = await supabase
        .from('parishes')
        .select('name, settings, subscription_tier')
        .eq('id', profile.parish_id)
        .single()

    return parish as { name: string, settings: any, subscription_tier: string }
}

export interface GenerationInput {
    id: string // Add ID for tracking
    type: string
    pages: {
        id: string
        sections: string[]
    }[]
    context: {
        name: string
        description: string
        primaryColor: string
        secondaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export type GeneratedPageContent = Record<string, any> // { [sectionId]: { title: ..., text: ... } }

export interface GeneratedWebsite {
    pages: Record<string, GeneratedPageContent> // { 'home': { hero: {...} }, 'about': { history: {...} } }
}

export async function generateWebsiteContent(input: GenerationInput): Promise<GeneratedWebsite | { error: string }> {
    const supabase = await createClient()
    const { authorized, error: authError, parishId } = await verifyPremiumAccess(supabase)
    if (!authorized) return { error: authError || 'Unauthorized' }

    try {
        const model = getGeminiModel()

        // Construct a detailed prompt based on configuration and user input
        let prompt = `You are an expert web designer and copywriter for Catholic organizations.
        Create a website structure and content for a "${input.type}" named "${input.context.name}".
        
        Context Description: ${input.context.description}
        Visual Style: Primary Color: ${input.context.primaryColor}, Font: ${input.context.primaryFont}.

        Generate content for the following pages and sections. Return ONLY valid JSON matching the structure. Do not use markdown.

        Requested Structure:
        `

        input.pages.forEach(page => {
            prompt += `\nPage: ${page.id}\nSections: ${page.sections.join(', ')}\n`
        })

        prompt += `\n\nOutput Format (JSON):
        {
            "pages": {
                "${input.pages[0].id}": {
                    "${input.pages[0].sections[0]}": { "title": "Example Title", "text": "Example text...", "cta": "Click Me" },
                    ...
                },
                ...
            }
        }
        
        Specific Instructions per SECTION ID (use these for content guidance):
        - hero: Title, Subtitle, CTA Label.
        - announcements: Array of objects { title, date }.
        - features: Array of objects { title, description }.
        - team: Array of objects { name, role }.
        - history: Title, Text (long).
        - contact_form: Just return { title: "Napíšte nám" }.
        
        Language: Slovak.
        Tone: Welcoming, spiritual, modern.
        `

        // Generate content
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Clean JSON
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim()

        // Parse JSON
        const data = JSON.parse(cleanJson) as GeneratedWebsite

        // Deduct credits if usage is available
        const usage = (response as any).usageMetadata
        if (usage && parishId) {
            const cost = (usage.promptTokenCount * INPUT_TOKEN_COST) + (usage.candidatesTokenCount * OUTPUT_TOKEN_COST)
            console.log(`[AI Builder] Deducting ${cost} credits for parish ${parishId}`)
            await deductAICredits(supabase, parishId, cost)
        }

        return data
    } catch (error) {
        console.error('Gemini Error:', error)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return { error: 'Nepodarilo sa vygenerovať obsah. Skúste to prosím znova. (' + (error as any).message + ')' }
    }
}
