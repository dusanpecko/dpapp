import { createClient } from '@/lib/supabase/server'
import { createSubscriber } from '@/actions/newsletter'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { email, name, parishId } = body

        if (!email || !parishId) {
            return NextResponse.json({ error: 'Chýbajú povinné údaje' }, { status: 400 })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return NextResponse.json({ error: 'Neplatný email' }, { status: 400 })
        }

        // Use the shared server action logic
        // We pass the "server action" function but call it directly here
        const result = await createSubscriber(parishId, email, name)

        if (result.error) {
            return NextResponse.json({ error: result.error }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Subscribe API Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
