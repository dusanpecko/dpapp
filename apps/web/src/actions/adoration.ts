"use server"

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type AdorationSlot = {
    id: string
    parish_id: string
    day_of_week: number
    hour: number
    is_active: boolean
    min_people: number
    target_people: number
    registrations?: AdorationRegistration[]
}

export type AdorationRegistration = {
    id: string
    parish_id: string
    slot_id: string
    full_name: string
    email?: string
    phone?: string
    note?: string
    frequency: 'weekly' | 'even_weeks' | 'odd_weeks'
    status: 'active' | 'cancelled'
    created_at: string
}

/**
 * Fetches the 168-hour grid for a parish with active registrations
 */
export async function getAdorationGrid(parishId: string) {
    const supabase = await createClient()
    const adminSupabase = await createAdminClient()

    // 1. Get current user profile to check permissions
    const { data: { user } } = await supabase.auth.getUser()
    let isAdmin = false

    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role, parish_id')
            .eq('id', user.id)
            .single()

        isAdmin = profile?.role === 'superadmin' || (profile?.role === 'admin' && profile?.parish_id === parishId)
    }

    // 2. Fetch slots and registrations using admin client to bypass RLS
    const { data: slots, error: slotsError } = await adminSupabase
        .from('adoration_slots' as any)
        .select(`
            *,
            registrations:adoration_registrations(*)
        `)
        .eq('parish_id', parishId)
        .eq('adoration_registrations.status', 'active')
        .order('day_of_week', { ascending: true })
        .order('hour', { ascending: true })

    if (slotsError) {
        console.error('Error fetching adoration slots:', slotsError)
        return []
    }

    // 3. Map registrations safely: if not admin, remove sensitive fields
    const safeSlots = (slots as any[]).map(slot => ({
        ...slot,
        registrations: (slot.registrations || []).map((reg: any) => {
            if (isAdmin) return reg
            // Public only needs to know that a registration exists and its frequency (for even/odd week dots)
            return {
                id: reg.id,
                frequency: reg.frequency,
                status: 'active'
            }
        })
    }))

    return safeSlots as any as AdorationSlot[]
}

/**
 * Initializes a full 168-hour grid for a parish if it doesn't exist
 */
export async function initializeParishAdoration(parishId: string) {
    const supabase = await createClient()

    // Check if slots already exist
    const { count } = await supabase
        .from('adoration_slots' as any)
        .select('*', { count: 'exact', head: true })
        .eq('parish_id', parishId)

    if (count && count > 0) return { success: true, message: 'Already initialized' }

    const slotsToInsert = []
    for (let day = 0; day < 7; day++) {
        for (let hour = 0; hour < 24; hour++) {
            slotsToInsert.push({
                parish_id: parishId,
                day_of_week: day,
                hour: hour,
                is_active: true
            })
        }
    }

    const { error } = await supabase
        .from('adoration_slots' as any)
        .insert(slotsToInsert)

    if (error) {
        console.error('Error initializing adoration slots:', error)
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/adoration')
    return { success: true }
}

/**
 * Registers a person for a specific adoration slot
 */
export async function registerForAdoration(data: {
    parish_id: string
    slot_id: string
    full_name: string
    email?: string
    phone?: string
    note?: string
    frequency: 'weekly' | 'even_weeks' | 'odd_weeks'
}) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('adoration_registrations' as any)
        .insert([{
            ...data,
            status: 'active'
        }])

    if (error) {
        console.error('Error registering for adoration:', error)
        return { success: false, error: error.message }
    }

    revalidatePath(`/sites/[site]`, 'layout')
    return { success: true }
}

/**
 * Updates a registration status (e.g., cancel)
 */
export async function updateRegistrationStatus(id: string, status: 'active' | 'cancelled') {
    const supabase = await createClient()

    const { error } = await supabase
        .from('adoration_registrations' as any)
        .update({ status } as any)
        .eq('id', id)

    if (error) {
        console.error('Error updating registration status:', error)
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/adoration')
    return { success: true }
}

/**
 * Bulk updates the adoration schedule for a parish
 */
export async function updateParishAdorationSchedule(parishId: string, config: {
    activeDays: number[]
    startHour: number
    endHour: number
}) {
    const supabase = await createClient()

    // First, set all slots to inactive
    await (supabase.from('adoration_slots' as any) as any)
        .update({ is_active: false })
        .eq('parish_id', parishId)

    // Then, set specific slots to active
    // We update slots where day_of_week is in activeDays AND hour is between startHour and endHour
    const { error } = await (supabase.from('adoration_slots' as any) as any)
        .update({ is_active: true })
        .eq('parish_id', parishId)
        .in('day_of_week', config.activeDays)
        .gte('hour', config.startHour)
        .lte('hour', config.endHour)

    if (error) {
        console.error('Error updating adoration schedule:', error)
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/adoration')
    return { success: true }
}

/**
 * Updates settings for an individual slot
 */
export async function updateSlotSettings(id: string, data: {
    min_people?: number
    target_people?: number
    is_active?: boolean
}) {
    const supabase = await createClient()

    const { error } = await (supabase.from('adoration_slots' as any) as any)
        .update(data as any)
        .eq('id', id)

    if (error) {
        console.error('Error updating slot settings:', error)
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/adoration')
    return { success: true }
}

/**
 * Toggles slot activity
 */
export async function toggleSlotActivity(id: string, isActive: boolean) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('adoration_slots' as any)
        .update({ is_active: isActive } as any)
        .eq('id', id)

    if (error) {
        console.error('Error toggling slot activity:', error)
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/adoration')
    return { success: true }
}
