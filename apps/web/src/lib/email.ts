import { createClient } from '@/lib/supabase/server'
import nodemailer from 'nodemailer'

export async function sendSiteEmail({
    siteId,
    to,
    subject,
    html,
    text
}: {
    siteId: string;
    to: string;
    subject: string;
    html: string;
    text?: string;
}) {
    const supabase = await createClient()

    // 1. Fetch Site SMTP Settings
    const { data: site, error } = await supabase
        .from('sites')
        .select('smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name, email, name')
        .eq('id', siteId)
        .single()

    if (error || !site) {
        console.error('Error fetching site settings for email:', error)
        return { error: 'Nepodarilo sa načítať nastavenia farnosti' }
    }

    // 2. Check if SMTP is configured
    if (!site.smtp_host || !site.smtp_port || !site.smtp_user || !site.smtp_password) {
        console.warn(`SMTP not configured for site ${siteId}. Email not sent to ${to}.`)
        return { error: 'SMTP nie je nakonfigurované' }
    }

    try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transporter = nodemailer.createTransport({
            host: site.smtp_host,
            port: site.smtp_port,
            secure: site.smtp_secure, // true for 465, false for other ports
            auth: {
                user: site.smtp_user,
                pass: site.smtp_password,
            },
        } as any)

        // 3. Send Email
        const fromEmail = site.smtp_from_email || site.email
        const fromName = site.smtp_from_name || site.name

        await transporter.sendMail({
            from: `"${fromName}" <${fromEmail}>`,
            to,
            subject,
            html,
            text: text || html.replace(/<[^>]*>?/gm, ''), // Strip HTML for text fallback
        })

        return { success: true }
    } catch (e: any) {
        console.error('Nodemailer send error:', e)
        return { error: e.message || 'Chyba pri odosielaní emailu' }
    }
}
