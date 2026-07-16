import { GoogleGenerativeAI } from '@google/generative-ai'

// Používame "gemini-2.0-flash" model (najnovšia dostupná verzia pre tento kľúč)
const MODEL_NAME = 'gemini-2.0-flash'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getGeminiModel(config?: any) {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
        throw new Error('GEMINI_API_KEY nie je nastavený. Nastav premennú v .env.local')
    }

    const genAI = new GoogleGenerativeAI(apiKey)

    return genAI.getGenerativeModel({
        model: MODEL_NAME,
        generationConfig: {
            temperature: 0.3, // Lower for more predictable JSON output
            maxOutputTokens: 65536, // Maximum for Gemini 2.0 Flash
            ...config
        }
    })
}
