'use server'

import { createAdminClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { revalidatePath } from 'next/cache'

export async function cancelReservationAction(reservationId: string) {
    console.log('[cancelReservationAction] Starting cancellation for:', reservationId)

    // Use admin client to bypass RLS for public cancellation
    const supabase = await createAdminClient()

    // First, get the reservation details for email
    const { data: reservationData, error: fetchError } = await supabase
        .from('reservations' as any)
        .select(`
            *,
            reservation_types (name),
            parishes (name, email)
        `)
        .eq('id', reservationId)
        .single()

    if (fetchError || !reservationData) {
        console.error('[cancelReservationAction] Error fetching reservation:', fetchError)
        return { error: 'Rezervácia nebola nájdená' }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reservation = reservationData as any

    console.log('[cancelReservationAction] Found reservation:', {
        id: reservation.id,
        status: reservation.status,
        client_email: reservation.client_email
    })

    // Check if already cancelled
    if (reservation.status === 'cancelled') {
        return { error: 'already_cancelled' }
    }

    // Update the reservation
    const { error: updateError } = await supabase
        .from('reservations' as any)
        .update({
            status: 'cancelled',
            cancelled_at: new Date().toISOString(),
            cancellation_reason: 'Zrušené používateľom cez email link'
        })
        .eq('id', reservationId)

    if (updateError) {
        console.error('[cancelReservationAction] Error updating reservation:', updateError)
        return { error: updateError.message }
    }

    console.log('[cancelReservationAction] Reservation updated successfully')

    // Send cancellation email
    try {
        const { sendParishEmail } = await import('@/lib/email')
        const typeName = reservation.reservation_types?.name || 'Rezervácia'
        const date = format(new Date(reservation.reservation_date), 'd. M. yyyy', { locale: sk })
        const time = reservation.start_time.substring(0, 5)

        await sendParishEmail({
            parishId: reservation.parish_id,
            to: reservation.client_email,
            subject: `Rezervácia zrušená: ${typeName}`,
            html: `
                <h1>Dobrý deň, ${reservation.client_name},</h1>
                <p>Vaša rezervácia bola <strong>zrušená</strong>.</p>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Typ:</strong> ${typeName}</p>
                    <p><strong>Dátum:</strong> ${date}</p>
                    <p><strong>Čas:</strong> ${time}</p>
                </div>
                <p>S pozdravom,<br/>Farský úrad</p>
            `,
            text: `Vaša rezervácia ${typeName} na ${date} o ${time} bola zrušená.`
        })
        console.log('[cancelReservationAction] Cancellation email sent to:', reservation.client_email)
    } catch (emailError) {
        console.error('[cancelReservationAction] Failed to send email:', emailError)
        // Don't fail the cancellation if email fails
    }

    return { success: true }
}
