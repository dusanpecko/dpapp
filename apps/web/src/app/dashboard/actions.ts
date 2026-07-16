'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const CreateSiteSchema = z.object({
    name: z.string().min(3, 'Názov musí mať aspoň 3 znaky'),
    city: z.string().min(1, 'Mesto je povinné'),
})

export async function createSite(formData: FormData) {
    const supabase = await createClient()

    // 1. Validácia
    const rawData = {
        name: formData.get('name'),
        city: formData.get('city'),
    }

    const result = CreateSiteSchema.safeParse(rawData)
    if (!result.success) {
        return { error: 'Neplatné dáta' }
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Neprihlásený používateľ' }

    // 2. Vytvor farnosť
    const slug = result.data.name.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // odstráň diakritiku
        .replace(/[^a-z0-9]+/g, '-') // nahraď medzery pomlčkami
        .replace(/^-+|-+$/g, '') // odstráň pomlčky na začiatku a konci

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: site, error: siteError } = await (supabase.from('sites') as any)
        .insert({
            name: result.data.name,
            slug: `${slug}-${Math.floor(Math.random() * 1000)}`, // unikátny slug
            address: { city: result.data.city },
            active_modules: ['masses', 'events'],
            is_active: true
        })
        .select()
        .single()

    if (siteError) {
        return { error: siteError.message }
    }

    // 3. Prepoj usera s farnosťou a nastav rolu 'owner'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: profileError } = await (supabase.from('profiles') as any)
        .update({
            site_id: site.id,
            role: 'owner'
        })
        .eq('id', user.id)

    if (profileError) {
        return { error: 'Chyba pri priraďovaní farnosti' }
    }

    revalidatePath('/dashboard')
    return { success: true }
}
