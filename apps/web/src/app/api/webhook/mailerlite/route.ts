import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

// Webhook for MailerLite events (e.g. modify status)
export async function POST(req: Request) {
    // 1. Verify Secret (if configured)
    const secret = process.env.MAILERLITE_WEBHOOK_SECRET
    // If secret is set, we expect a query param ?secret=... or header. 
    // MailerLite webhooks are simple, often best to just check a query param we set in ML dashboard.
    // For now we assume query param if secret exists.

    if (secret) {
        const { searchParams } = new URL(req.url)
        const requestSecret = searchParams.get('secret')
        if (requestSecret !== secret) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
    }

    try {
        const body = await req.json()
        // MailerLite webhook payload format for 'subscriber.unsubscribed'
        // events: [ { type: 'subscriber.unsubscribed', data: { ... } } ]

        const events = body.events || [body] // Handle single or batch if ML changes format

        const supabase = await createClient()

        for (const event of events) {
            if (event.type === 'subscriber.unsubscribed') {
                const subscriber = event.data.subscriber
                const email = subscriber.email

                if (email) {
                    await supabase
                        .from('newsletter_subscribers')
                        .update({
                            status: 'unsubscribed',
                            unsubscribed_at: new Date().toISOString()
                        })
                        .eq('email', email)
                }
            }
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Webhook Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
