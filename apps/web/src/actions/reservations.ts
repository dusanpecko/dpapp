'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { addMinutes, format, parse, isBefore, isAfter, areIntervalsOverlapping } from 'date-fns'
import { sk } from 'date-fns/locale'

// Types
export type ReservationSlot = {
    time: string; // HH:mm
    priestId: string;
    typeId: string;
    roomId?: string;
    isAvailable?: boolean;
}

export async function getAvailableSlots(
    parishId: string,
    date: string, // YYYY-MM-DD
    typeId: string,
    priestId?: string
) {
    const supabase = await createClient()

    // 1. Get Reservation Type details (duration)
    const { data: typeData } = await supabase
        .from('reservation_types' as any)
        .select('*')
        .eq('id', typeId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const type = typeData as any

    if (!type) {
        throw new Error('Typ rezervácie nebol nájdený')
    }

    const duration = type.duration_minutes
    const buffer = type.buffer_minutes || 0
    const totalDuration = duration + buffer

    // 2. Identify Priest(s)
    let priests: any[] = []
    if (priestId) {
        // Check if priest exists and performs this service
        const { data: priestData } = await supabase
            .from('reservation_priests' as any)
            .select('*, reservation_priest_services!inner(*)')
            .eq('id', priestId)
            .eq('reservation_priest_services.type_id', typeId)
            .single()

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const priest = priestData as any

        if (priest) priests = [priest]
    } else {
        // Get all available priests for this type
        const { data: allPriestsData } = await supabase
            .from('reservation_priests' as any)
            .select('*, reservation_priest_services!inner(*)')
            .eq('parish_id', parishId)
            .eq('is_active', true)
            .eq('reservation_priest_services.type_id', typeId)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        priests = (allPriestsData as any[]) || []
    }

    if (priests.length === 0) return []

    // 3. For each priest, calculate slots
    const slots: ReservationSlot[] = []

    const queryDate = new Date(date)
    const dayOfWeek = queryDate.getDay() // 0-6

    for (const priest of priests) {
        // A. Get Base Availability for this Day of Week
        const { data: availabilityData } = await supabase
            .from('reservation_availability' as any)
            .select('*')
            .eq('priest_id', priest.id)
            .eq('day_of_week', dayOfWeek)
            .eq('is_active', true)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const availability = availabilityData as any[]

        if (!availability || availability.length === 0) continue

        // B. Check Exceptions (Holiday/Off)
        const { data: exceptionsData } = await supabase
            .from('reservation_exceptions' as any)
            .select('*')
            .eq('priest_id', priest.id)
            .eq('exception_date', date)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const exceptions = exceptionsData as any[]

        // If there is an all-day exception, skip priest
        if (exceptions?.some((ex: any) => ex.all_day)) continue

        // C. Get Existing Reservations
        // We need to check both: reservations for this specific priest AND reservations with no priest assigned
        // Due to Supabase limitations with OR queries on UUIDs, we'll do two separate queries
        const { data: priestReservations, error: priestError } = await supabase
            .from('reservations' as any)
            .select('start_time, end_time, priest_id')
            .eq('reservation_date', date)
            .eq('priest_id', priest.id)
            .neq('status', 'cancelled')
            .neq('status', 'rejected')

        if (priestError) {
            console.error('[getAvailableSlots] Error fetching priest reservations:', priestError)
        }

        const { data: nullPriestReservations, error: nullError } = await supabase
            .from('reservations' as any)
            .select('start_time, end_time, priest_id, status')
            .eq('reservation_date', date)
            .is('priest_id', null)
            .neq('status', 'cancelled')
            .neq('status', 'rejected')

        if (nullError) {
            console.error('[getAvailableSlots] Error fetching null priest reservations:', nullError)
        }

        // Merge both result sets
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const existingReservations = [...(priestReservations || []), ...(nullPriestReservations || [])] as any[]

        console.log(`[getAvailableSlots] Priest ${priest.id} on ${date}:`, {
            priestReservationsCount: priestReservations?.length || 0,
            nullPriestReservationsCount: nullPriestReservations?.length || 0,
            totalCount: existingReservations.length,
            reservations: existingReservations,
            nullPriestReservations: nullPriestReservations
        })

        // D. Generate Slots based on Availability Ranges
        for (const range of availability) {
            let currentTime = parse(range.start_time, 'HH:mm:ss', queryDate)
            const endTime = parse(range.end_time, 'HH:mm:ss', queryDate)

            while (isBefore(addMinutes(currentTime, duration), endTime) || (currentTime.getTime() === endTime.getTime() && duration === 0)) {
                const slotEnd = addMinutes(currentTime, duration)

                // Check Collision with Reservations
                const isCollision = existingReservations?.some((res: any) => {
                    const resStart = parse(res.start_time, 'HH:mm:ss', queryDate)
                    const resEnd = parse(res.end_time, 'HH:mm:ss', queryDate)
                    return areIntervalsOverlapping(
                        { start: currentTime, end: slotEnd },
                        { start: resStart, end: resEnd }
                    )
                })

                // Check Collision with Exception Times
                const isExceptionCollision = exceptions?.some((ex: any) => {
                    if (ex.all_day) return true
                    if (!ex.start_time || !ex.end_time) return false
                    const exStart = parse(ex.start_time, 'HH:mm:ss', queryDate)
                    const exEnd = parse(ex.end_time, 'HH:mm:ss', queryDate)
                    return areIntervalsOverlapping(
                        { start: currentTime, end: slotEnd },
                        { start: exStart, end: exEnd }
                    )
                })

                // Check if slot is in the past (only filter out if today)
                const now = new Date()
                const isToday = queryDate.toDateString() === now.toDateString()
                const isPast = isToday && isBefore(currentTime, now)

                // Add all slots, but mark unavailable ones
                const isAvailable = !isCollision && !isExceptionCollision && !isPast

                slots.push({
                    time: format(currentTime, 'HH:mm'),
                    priestId: priest.id,
                    typeId: typeId,
                    roomId: range.room_id || undefined,
                    isAvailable: isAvailable
                })

                // Increment
                currentTime = addMinutes(currentTime, totalDuration)
            }
        }
    }

    return slots.sort((a, b) => a.time.localeCompare(b.time))
}

export async function updateReservationStatus(
    id: string,
    status: 'confirmed' | 'rejected' | 'cancelled' | 'completed',
    reason?: string
) {
    const supabase = await createClient()

    // Verify permissions (admin or owner of priest profile?)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Unauthorized' }

    // Get reservation details before updating (for email)
    const { data: reservationData } = await supabase
        .from('reservations' as any)
        .select(`
            *,
            reservation_types (name),
            parishes (name, email)
        `)
        .eq('id', id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reservation = reservationData as any

    // Update
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {
        status,
        updated_at: new Date().toISOString()
    }

    if (status === 'confirmed') updateData.confirmed_at = new Date().toISOString()
    if (status === 'cancelled') {
        updateData.cancelled_at = new Date().toISOString()
        updateData.cancellation_reason = reason
    }
    if (status === 'rejected') {
        updateData.cancellation_reason = reason // Reuse column or add rejection_reason
    }

    const { error } = await supabase
        .from('reservations' as any)
        .update(updateData)
        .eq('id', id)

    if (error) return { error: error.message }

    // Send email notification to client
    if (reservation && reservation.client_email) {
        try {
            const { sendParishEmail } = await import('@/lib/email')
            const typeName = (reservation as any).reservation_types?.name || 'Rezervácia'
            const date = format(new Date(reservation.reservation_date), 'd. M. yyyy', { locale: sk })
            const time = reservation.start_time.substring(0, 5)

            let subject = ''
            let html = ''

            if (status === 'confirmed') {
                subject = `Rezervácia schválená: ${typeName}`
                html = `
                    <h1>Dobrý deň, ${reservation.client_name},</h1>
                    <p>Vaša rezervácia bola <strong style="color: green;">schválená</strong>.</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Typ:</strong> ${typeName}</p>
                        <p><strong>Dátum:</strong> ${date}</p>
                        <p><strong>Čas:</strong> ${time}</p>
                        <p style="color: green;"><strong>Stav:</strong> Potvrdené</p>
                    </div>
                    <p>Tešíme sa na stretnutie s vami.</p>
                    <p style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
                        Ak potrebujete rezerváciu zrušiť, <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cancel-reservation/${id}" style="color: #ef4444;">kliknite sem</a>.
                    </p>
                    <p>S pozdravom,<br/>Farský úrad</p>
                `
            } else if (status === 'rejected') {
                subject = `Rezervácia zamietnutá: ${typeName}`
                html = `
                    <h1>Dobrý deň, ${reservation.client_name},</h1>
                    <p>Bohužiaľ, vaša rezervácia bola <strong style="color: red;">zamietnutá</strong>.</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Typ:</strong> ${typeName}</p>
                        <p><strong>Dátum:</strong> ${date}</p>
                        <p><strong>Čas:</strong> ${time}</p>
                        ${reason ? `<p><strong>Dôvod:</strong> ${reason}</p>` : ''}
                    </div>
                    <p>V prípade otázok nás neváhajte kontaktovať.</p>
                    <p>S pozdravom,<br/>Farský úrad</p>
                `
            } else if (status === 'cancelled') {
                subject = `Rezervácia zrušená: ${typeName}`
                html = `
                    <h1>Dobrý deň, ${reservation.client_name},</h1>
                    <p>Vaša rezervácia bola <strong>zrušená</strong>.</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Typ:</strong> ${typeName}</p>
                        <p><strong>Dátum:</strong> ${date}</p>
                        <p><strong>Čas:</strong> ${time}</p>
                        ${reason ? `<p><strong>Dôvod:</strong> ${reason}</p>` : ''}
                    </div>
                    <p>S pozdravom,<br/>Farský úrad</p>
                `
            }

            if (subject && html) {
                await sendParishEmail({
                    parishId: reservation.parish_id,
                    to: reservation.client_email,
                    subject,
                    html,
                    text: `Vaša rezervácia ${typeName} na ${date} o ${time} má nový stav: ${status}.`
                })
                console.log('[updateReservationStatus] Status change email sent to:', reservation.client_email)
            }
        } catch (e) {
            console.error('[updateReservationStatus] Failed to send status change email:', e)
            // Don't fail the request
        }
    }

    revalidatePath('/dashboard/reservations')
    return { success: true }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createReservation(data: {
    parish_id: string
    priest_id: string
    type_id: string
    room_id?: string
    date: string // YYYY-MM-DD
    time: string // HH:mm
    client_name: string
    client_email: string
    client_phone?: string
    client_note?: string
    custom_data?: any
}) {
    try {
        // Use admin client to bypass RLS for public reservation creation
        const supabase = await createAdminClient()
        const { parish_id, priest_id, type_id, date, time } = data

        console.log('[createReservation] Starting reservation creation:', { parish_id, priest_id, type_id, date, time })

        // Get type
        const { data: typeData, error: typeError } = await supabase
            .from('reservation_types' as any)
            .select('*')
            .eq('id', type_id)
            .single()

        if (typeError) {
            console.error('[createReservation] Error fetching type:', typeError)
            return { error: 'Chyba pri načítaní typu rezervácie' }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const type = typeData as any

        if (!type) {
            console.error('[createReservation] Type not found:', type_id)
            return { error: 'Invalid Type' }
        }

        const startAt = parse(time, 'HH:mm', new Date(date))
        const endAt = addMinutes(startAt, type.duration_minutes)

        const startTimeStr = format(startAt, 'HH:mm:ss')
        const endTimeStr = format(endAt, 'HH:mm:ss')

        console.log('[createReservation] Time slots:', { startTimeStr, endTimeStr })

        // Check existing
        const { data: collision } = await supabase
            .from('reservations' as any)
            .select('id')
            .eq('priest_id', priest_id)
            .eq('reservation_date', date)
            .neq('status', 'cancelled')
            .neq('status', 'rejected')
            .or(`and(start_time.lte.${startTimeStr},end_time.gt.${startTimeStr}),and(start_time.lt.${endTimeStr},end_time.gte.${endTimeStr})`)
            .single()

        if (collision) {
            console.log('[createReservation] Collision detected:', collision)
            return { error: 'Tento termín je už obsadený.' }
        }

        // Create
        const { data: reservation, error } = await supabase
            .from('reservations' as any)
            .insert({
                parish_id,
                priest_id,
                type_id,
                room_id: data.room_id,
                reservation_date: date,
                start_time: startTimeStr,
                end_time: endTimeStr,
                client_name: data.client_name,
                client_email: data.client_email,
                client_phone: data.client_phone,
                client_note: data.client_note,
                custom_data: data.custom_data,
                status: type.requires_approval ? 'pending' : 'confirmed'
            })
            .select()
            .single()

        if (error) {
            console.error('[createReservation] Error creating reservation:', error)
            return { error: 'Chyba pri vytváraní rezervácie: ' + error.message }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const reservationData = reservation as any

        console.log('[createReservation] Reservation created successfully:', reservationData)

        // Send Email
        try {
            console.log('[createReservation] Attempting to send confirmation email to:', data.client_email)
            const { sendParishEmail } = await import('@/lib/email')

            // Notification to Client
            await sendParishEmail({
                parishId: parish_id,
                to: data.client_email,
                subject: `Potvrdenie rezervácie: ${type.name}`,
                html: `
                <h1>Dobrý deň, ${data.client_name},</h1>
                <p>Vaša rezervácia bola úspešne vytvorená.</p>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Typ:</strong> ${type.name}</p>
                    <p><strong>Dátum:</strong> ${format(startAt, 'd. M. yyyy', { locale: sk })}</p>
                    <p><strong>Čas:</strong> ${startTimeStr.substring(0, 5)} - ${endTimeStr.substring(0, 5)}</p>
                    ${type.requires_approval ? '<p style="color: orange;"><strong>Stav:</strong> Čaká na schválenie</p>' : '<p style="color: green;"><strong>Stav:</strong> Potvrdené</p>'}
                </div>
                ${type.requires_approval ? '<p>O schválení vás budeme informovať emailom.</p>' : '<p>Tešíme sa na stretnutie s vami.</p>'}
                <p style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
                    Ak potrebujete rezerváciu zrušiť, <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cancel-reservation/${reservationData?.id}" style="color: #ef4444;">kliknite sem</a>.
                </p>
                <p>S pozdravom,<br/>Farský úrad</p>
            `,
                text: `Dobrý deň, vaša rezervácia ${type.name} na ${format(startAt, 'd. M. yyyy')} o ${startTimeStr} bola prijatá.`
            })
            console.log('[createReservation] Confirmation email sent successfully')
        } catch (e) {
            console.error('[createReservation] Failed to send confirmation email:', e)
            // Don't fail the request, just log
        }

        return { success: true, reservation: reservationData }
    } catch (error) {
        console.error('[createReservation] Unexpected error:', error)
        return { error: 'Neočakávaná chyba pri vytváraní rezervácie' }
    }
}

// Settings: Rooms
export async function getRooms(parishId: string) {
    const supabase = await createClient()
    const { data } = await supabase.from('reservation_rooms' as any).select('*').eq('parish_id', parishId).order('name')
    return data || []
}

export async function createRoom(data: { parish_id: string; name: string; description?: string; capacity: number }) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_rooms' as any).insert(data)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/rooms')
    return { success: true }
}

export async function updateRoom(id: string, data: { name?: string; description?: string; capacity?: number; is_active?: boolean }) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_rooms' as any).update(data).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/rooms')
    return { success: true }
}

export async function deleteRoom(id: string) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_rooms' as any).delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/rooms')
    return { success: true }
}

// Settings: Types
export async function getTypes(parishId: string) {
    const supabase = await createClient()
    const { data } = await supabase.from('reservation_types' as any).select('*').eq('parish_id', parishId).order('name')
    return data || []
}

export async function createType(data: {
    parish_id: string;
    name: string;
    description?: string;
    duration_minutes: number;
    buffer_minutes?: number;
    color?: string;
    requires_approval?: boolean;
}) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_types' as any).insert(data)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/types')
    return { success: true }
}

export async function updateType(id: string, data: Partial<{
    name: string;
    description: string;
    duration_minutes: number;
    buffer_minutes: number;
    color: string;
    requires_approval: boolean;
    is_active: boolean;
}>) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_types' as any).update(data).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/types')
    return { success: true }
}

export async function deleteType(id: string) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_types' as any).delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/types')
    return { success: true }
}

// Settings: Priests
export async function getPriests(parishId: string) {
    const supabase = await createClient()
    // Also fetch services bindings? For now just priests
    const { data } = await supabase.from('reservation_priests' as any).select('*').eq('parish_id', parishId).order('name')
    return data || []
}

export async function createPriest(data: {
    parish_id: string;
    name: string;
    title?: string;
    email?: string;
    phone?: string;
    photo_url?: string;
}) {
    const supabase = await createClient()

    // 1. Create the priest
    const { data: priestData, error: priestError } = await supabase
        .from('reservation_priests' as any)
        .insert(data)
        .select()
        .single()

    if (priestError) return { error: priestError.message }

    // 2. Get all active reservation types for this parish
    const { data: types } = await supabase
        .from('reservation_types' as any)
        .select('id')
        .eq('parish_id', data.parish_id)
        .eq('is_active', true)

    // 3. Automatically assign all types to this priest
    if (types && types.length > 0 && priestData) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const priestId = (priestData as any).id
        const services = types.map((type: any) => ({
            priest_id: priestId,
            type_id: type.id,
            room_id: null // Can be configured later
        }))

        await supabase
            .from('reservation_priest_services' as any)
            .insert(services)
    }

    revalidatePath('/dashboard/reservations/settings/priests')
    return { success: true }
}

export async function updatePriest(id: string, data: Partial<{
    name: string;
    title: string;
    email: string;
    phone: string;
    photo_url: string;
    is_active: boolean;
}>) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_priests' as any).update(data).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/priests')
    return { success: true }
}

export async function deletePriest(id: string) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_priests' as any).delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/priests')
    return { success: true }
}

// Settings: Availability
export async function getAvailability(priestId: string) {
    const supabase = await createClient()
    const { data } = await supabase
        .from('reservation_availability' as any)
        .select('*')
        .eq('priest_id', priestId)
        .eq('is_active', true)
        .order('day_of_week')
        .order('start_time')
    return data || []
}

export async function saveAvailability(priestId: string, dayOfWeek: number, ranges: { start: string, end: string }[]) {
    const supabase = await createClient()

    // 1. Delete existing for this priest & day
    const { error: deleteError } = await supabase
        .from('reservation_availability' as any)
        .delete()
        .eq('priest_id', priestId)
        .eq('day_of_week', dayOfWeek)

    if (deleteError) return { error: deleteError.message }

    // 2. Insert new ranges
    if (ranges.length > 0) {
        const insertData = ranges.map(r => ({
            priest_id: priestId,
            day_of_week: dayOfWeek,
            start_time: r.start,
            end_time: r.end,
            is_active: true
        }))

        const { error: insertError } = await supabase
            .from('reservation_availability' as any)
            .insert(insertData)

        if (insertError) return { error: insertError.message }
    }

    revalidatePath('/dashboard/reservations/settings/availability')
    return { success: true }
}

// Settings: Exceptions
export async function getExceptions(parishId: string) {
    const supabase = await createClient()
    const { data } = await supabase
        .from('reservation_exceptions' as any)
        .select(`
            *,
            reservation_priests!inner (
                id,
                name,
                parish_id
            )
        `)
        .eq('reservation_priests.parish_id', parishId)
        .order('exception_date', { ascending: false })

    return data || []
}

export async function createException(data: {
    priest_id: string;
    exception_date: string;
    all_day: boolean;
    start_time?: string;
    end_time?: string;
    reason?: string;
}) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_exceptions' as any).insert(data)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/exceptions')
    return { success: true }
}

export async function deleteException(id: string) {
    const supabase = await createClient()
    const { error } = await supabase.from('reservation_exceptions' as any).delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/reservations/settings/exceptions')
    return { success: true }
}

// Dashboard: Reservations
export async function deleteReservation(id: string) {
    const supabase = await createClient()

    // Verify permissions
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Unauthorized' }

    // Delete
    const { error } = await supabase
        .from('reservations' as any)
        .delete()
        .eq('id', id)

    if (error) {
        console.error('[deleteReservation] Error deleting reservation:', error)
        return { error: error.message }
    }

    revalidatePath('/dashboard/reservations')
    return { success: true }
}

export async function getReservations(parishId: string, startDate: string, endDate: string) {
    const supabase = await createClient()
    const { data } = await supabase
        .from('reservations' as any)
        .select(`
            *,
            reservation_types (name, color, duration_minutes),
            reservation_priests (name),
            reservation_rooms (name)
        `)
        .eq('parish_id', parishId)
        .gte('reservation_date', startDate)
        .lte('reservation_date', endDate)
        .order('reservation_date')
        .order('start_time')

    return data || []
}
