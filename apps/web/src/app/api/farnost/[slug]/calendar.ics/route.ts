import { createClient } from '@/lib/supabase/server'
import { generateICal } from '@/lib/calendar'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params
    const supabase = await createClient()

    // Find parish by slug
    const { data: parish } = await supabase
        .from('parishes')
        .select('id, name')
        .eq('slug', slug)
        .single()

    if (!parish) {
        return new NextResponse('Parish not found', { status: 404 })
    }

    // Fetch all published events for this parish
    const { data: events } = await supabase
        .from('events')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('published', true)
        .order('start_datetime', { ascending: true })

    if (!events || events.length === 0) {
        // Return empty calendar instead of 404 for subscriptions
        const emptyIcal = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Parochia.one//NONSGML Calendar//SK\nEND:VCALENDAR'
        return new NextResponse(emptyIcal, {
            headers: {
                'Content-Type': 'text/calendar; charset=utf-8',
                'Content-Disposition': `attachment; filename="${slug}-calendar.ics"`,
            },
        })
    }

    const ical = generateICal(events)

    return new NextResponse(ical, {
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': `attachment; filename="${slug}-calendar.ics"`,
        },
    })
}
