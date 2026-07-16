'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getUsersList() {
    const supabase = await createClient()

    // 1. Check if user is superadmin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profileError || !profile || profile.role !== 'superadmin') {
        throw new Error('Unauthorized')
    }

    // 2. Fetch users with parish data
    const { data: users, error } = await supabase
        .from('profiles')
        .select(`
            id,
            email,
            first_name,
            last_name,
            role,
            created_at,
            parish:parishes (
                id,
                name,
                city:address->>city
            )
        `)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching users:', error)
        throw new Error('Failed to fetch users')
    }

    return users
}

export async function getUserProfile(userId: string) {
    const supabase = await createClient()

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Fetch user profile
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

    if (error) throw new Error('Failed to fetch profile')
    return profile
}

export async function updateUserRole(userId: string, newRole: string) {
    const supabase = await createClient()

    // 1. Check if requester is superadmin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: requesterProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (!requesterProfile || requesterProfile.role !== 'superadmin') {
        throw new Error('Only superadmins can change roles')
    }

    // 2. Update role
    const { error } = await supabase
        .from('profiles')
        .update({ role: newRole } as any) // Type cast if enum issues persist, or ensure enum matches
        .eq('id', userId)

    if (error) {
        console.error('Error updating role:', error)
        throw new Error('Failed to update role')
    }

    return { success: true }
}
