import { createClient } from '@/lib/supabase/server'
import { sendParishEmail } from '@/lib/email'
import { addDays, format } from 'date-fns'

export async function GET(request: Request) {
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        // Allow running locally in dev without secret if needed, or strictly enforce
        if (process.env.NODE_ENV === 'production') {
            return new Response('Unauthorized', { status: 401 })
        }
    }

    const supabase = await createClient()

    // Find reservations for tomorrow
    const tomorrow = addDays(new Date(), 1)
    const dateStr = format(tomorrow, 'yyyy-MM-dd')

    const { data: reservationsData, error } = await supabase
        .from('reservations' as any)
        .select(`
            *,
            reservation_types (name),
            reservation_priests (name)
        `)
        .eq('reservation_date', dateStr)
        .eq('status', 'confirmed')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reservations = reservationsData as any[]

    if (error) {
        return new Response(error.message, { status: 500 })
    }

    if (!reservations || reservations.length === 0) {
        return new Response('No reservations found for tomorrow.', { status: 200 })
    }

    let sentCount = 0
    const errors = []

    for (const res of reservations) {
        // Skip if email is missing
        if (!res.client_email) continue

        // Send Reminder
        const result = await sendParishEmail({
            parishId: res.parish_id,
            to: res.client_email,
            subject: `Pripomienka rezervácie: ${res.reservation_types?.name}`,
            html: `
                <h1>Pripomienka rezervácie</h1>
                <p>Dobrý deň, ${res.client_name},</p>
                <p>Pripomíname vám vašu rezerváciu na zajtra (${format(tomorrow, 'd. M. yyyy')}).</p>
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Typ:</strong> ${res.reservation_types?.name}</p>
                    <p><strong>Čas:</strong> ${res.start_time.substring(0, 5)}</p>
                    <p><strong>Miesto/Kňaz:</strong> ${res.reservation_priests?.name}</p>
                </div>
                <p>Tešíme sa na vás.</p>
            `,
            text: `Pripomienka: Vaša rezervácia ${res.reservation_types?.name} je zajtra o ${res.start_time}.`
        })

        if (result.success) {
            sentCount++
        } else {
            console.error(`Failed to send reminder for ${res.id}`, result.error)
            errors.push({ id: res.id, error: result.error })
        }
    }

    return Response.json({
        success: true,
        processed: reservations.length,
        sent: sentCount,
        errors
    })
}
