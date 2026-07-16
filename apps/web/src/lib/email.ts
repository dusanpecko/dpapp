import { createClient } from '@/lib/supabase/server'
import nodemailer from 'nodemailer'

export async function sendParishEmail({
    parishId,
    to,
    subject,
    html,
    text
}: {
    parishId: string;
    to: string;
    subject: string;
    html: string;
    text?: string;
}) {
    const supabase = await createClient()

    // 1. Fetch Parish SMTP Settings
    const { data: parish, error } = await supabase
        .from('parishes')
        .select('smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name, email, name')
        .eq('id', parishId)
        .single()

    if (error || !parish) {
        console.error('Error fetching parish settings for email:', error)
        return { error: 'Nepodarilo sa načítať nastavenia farnosti' }
    }

    // 2. Check if SMTP is configured
    if (!parish.smtp_host || !parish.smtp_port || !parish.smtp_user || !parish.smtp_password) {
        console.warn(`SMTP not configured for parish ${parishId}. Email not sent to ${to}.`)
        return { error: 'SMTP nie je nakonfigurované' }
    }

    try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transporter = nodemailer.createTransport({
            host: parish.smtp_host,
            port: parish.smtp_port,
            secure: parish.smtp_secure, // true for 465, false for other ports
            auth: {
                user: parish.smtp_user,
                pass: parish.smtp_password,
            },
        } as any)

        // 3. Send Email
        const fromEmail = parish.smtp_from_email || parish.email
        const fromName = parish.smtp_from_name || parish.name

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
