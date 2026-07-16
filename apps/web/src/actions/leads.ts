'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { Tables } from '@/types/database'

export type Lead = Tables<'parish_leads'>

export async function createLead(data: FormData | any) {
    const supabase = await createClient()

    // Extract data from FormData if needed, or assume object
    // For simplicity handling both or just object if called from client comp with object
    const rawData = data instanceof FormData ? Object.fromEntries(data) : data

    // Basic validation
    if (!rawData.name) {
        return { error: 'Názov farnosti je povinný' }
    }

    try {
        const { data: user } = await supabase.auth.getUser()
        if (!user.user) throw new Error('Unauthorized')

        const { data: lead, error } = await supabase
            .from('parish_leads')
            .insert({
                ...rawData,
                added_by: user.user.id,
                status: 'new'
            })
            .select()
            .single()

        if (error) {
            if (error.code === '23505') return { error: 'Takáto farnosť už existuje (duplicita)' }
            throw error
        }

        revalidatePath('/admin/leads')
        return { success: true, lead }
    } catch (error: any) {
        console.error('Error creating lead:', error)
        return { error: error.message || 'Nepodarilo sa vytvoriť farnosť' }
    }
}

export async function updateLead(id: string, data: any) {
    const supabase = await createClient()

    try {
        const { error } = await supabase
            .from('parish_leads')
            .update(data)
            .eq('id', id)

        if (error) throw error

        revalidatePath('/admin/leads')
        revalidatePath(`/admin/leads/${id}`)
        return { success: true }
    } catch (error: any) {
        console.error('Error updating lead:', error)
        return { error: 'Nepodarilo sa aktualizovať údaje' }
    }
}

export async function deleteLead(id: string) {
    const supabase = await createClient()

    try {
        const { error } = await supabase
            .from('parish_leads')
            .delete()
            .eq('id', id)

        if (error) throw error

        revalidatePath('/admin/leads')
        return { success: true }
    } catch (error: any) {
        return { error: 'Nepodarilo sa zmazať farnosť' }
    }
}

export async function addContact(leadId: string, data: any) {
    const supabase = await createClient()

    try {
        const { data: user } = await supabase.auth.getUser()
        if (!user.user) throw new Error('Unauthorized')

        // 1. Add contact record
        const { error: contactError } = await supabase
            .from('parish_lead_contacts')
            .insert({
                lead_id: leadId,
                contacted_by: user.user.id,
                method: data.method,
                subject: data.subject,
                message: data.message,
                response_received: data.response_received || false,
                response_text: data.response_text,
                response_sentiment: data.response_sentiment, // 'positive', 'neutral', 'negative'
                notes: data.notes
            })

        if (contactError) throw contactError

        // 2. Update lead stats using RPC or simple update
        // We update last_contacted_at directly
        const { error: leadError } = await supabase
            .from('parish_leads' as any)
            .update({
                last_contacted_at: new Date().toISOString(),
                // Increment contacted_count? Need to read first or use helper. 
                // For now just update timestamp and let status change separately if needed
                status: data.method === 'demo' ? 'demo' : 'contacted'
            })
            .eq('id', leadId)

        if (leadError) throw leadError

        revalidatePath(`/admin/leads/${leadId}`)
        return { success: true }
    } catch (error: any) {
        return { error: 'Chyba pri pridávaní kontaktu' }
    }
}

// Work Sessions

export async function startWorkSession() {
    const supabase = await createClient()
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return { error: 'Unauthorized' }

    // Check if open session exists
    const { data: existing } = await supabase
        .from('work_sessions' as any)
        .select('id')
        .eq('user_id', user.user.id)
        .is('ended_at', null)
        .single()

    if (existing) return { success: true, sessionId: (existing as any).id, message: 'Session already active' }

    const { data: session, error } = await supabase
        .from('work_sessions' as any)
        .insert({
            user_id: user.user.id,
            started_at: new Date().toISOString()
        })
        .select()
        .single()

    if (error) return { error: 'Start failed' }

    revalidatePath('/admin/leads/work')
    return { success: true, sessionId: (session as any).id }
}

export async function endWorkSession(sessionId: string, notes?: string, activities?: string[]) {
    const supabase = await createClient()

    const now = new Date()

    // Get start time to calc duration
    const { data: session } = await supabase
        .from('work_sessions' as any)
        .select('started_at')
        .eq('id', sessionId)
        .single()

    if (!session) return { error: 'Session not found' }

    const duration = Math.round((now.getTime() - new Date((session as any).started_at).getTime()) / 60000) // minutes

    const { error } = await supabase
        .from('work_sessions' as any)
        .update({
            ended_at: now.toISOString(),
            duration_minutes: duration,
            notes,
            activities // Save selected activities tags
        })
        .eq('id', sessionId)

    if (error) return { error: 'End failed' }

    revalidatePath('/admin/leads/work')
    return { success: true }
}
