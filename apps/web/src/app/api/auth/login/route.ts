import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const formData = await request.formData()
    const email = String(formData.get('email'))
    const password = String(formData.get('password'))

    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 })
    }

    // Zisti rolu používateľa
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

    // Superadmin ide do /admin, ostatní na /dashboard
    // Toto je bezpečné, lebo aj keby klient manipuloval s response,
    // middleware  // Superadmin ide do /admin, ostatní na /dashboard
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const redirectTo = (profile as any)?.role === 'superadmin' ? '/admin' : '/dashboard'

    return NextResponse.json({
        message: 'Prihlásenie úspešné',
        redirectTo
    })
}
