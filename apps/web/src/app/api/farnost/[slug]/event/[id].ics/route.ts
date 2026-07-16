import { createClient } from '@/lib/supabase/server'
import { generateICal } from '@/lib/calendar'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string, id: string }> }
) {
    const { id } = await params
    const supabase = await createClient()

    const { data: event } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .eq('published', true)
        .single()

    if (!event) {
        return new NextResponse('Event not found', { status: 404 })
    }

    const ical = generateICal(event)

    return new NextResponse(ical, {
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': `attachment; filename="event-${id}.ics"`,
        },
    })
}
