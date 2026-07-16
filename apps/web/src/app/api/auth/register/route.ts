import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const requestUrl = new URL(request.url)
    const formData = await request.formData()
    const email = String(formData.get('email'))
    const password = String(formData.get('password'))
    const parishName = String(formData.get('parishName'))
    const firstName = String(formData.get('firstName'))
    const lastName = String(formData.get('lastName'))

    const supabase = await createClient()

    // 1. Register user
    const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${requestUrl.origin}/auth/callback`,
            data: {
                first_name: firstName,
                last_name: lastName,
            },
        },
    })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // 2. Ak zadal názov farnosti, vytvoríme farnosť (toto by malo byť v transakcii alebo triggeri, 
    // ale pre jednoduchosť zatiaľ takto. Ideálne by sa parish vytvoril až po verifikácii emailu)
    // Zatiaľ to necháme na manuálne vytvorenie v dashboarde, alebo to pridáme neskôr.
    // Pre MVP stačí registrácia usera.

    return NextResponse.json({
        message: 'Registrácia úspešná. Skontrolujte si email pre potvrdenie.',
        data
    })
}
