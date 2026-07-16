import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/public/SiteHeader'
import { ParishFooter } from '@/components/public/ParishFooter'
import { CookieConsent } from '@/components/public/CookieConsent'
import Script from 'next/script'

export default async function ParishSiteLayout({
    children,
    params
}: {
    children: React.ReactNode
    params: Promise<{ site: string }>
}) {
    const { site } = await params
    const supabase = await createClient()

    // Resolve parish
    const domain = site.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'parochia.one'
    const isSubdomain = domain.endsWith(`.${rootDomain}`) || domain.endsWith('.localhost')

    let parish = null
    if (isSubdomain) {
        const subdomain = domain.split('.')[0]
        const { data } = await supabase
            .from('parishes')
            .select('*')
            .eq('subdomain', subdomain)
            .single()
        parish = data
    } else {
        const { data } = await supabase
            .from('parishes')
            .select('*')
            .eq('custom_domain', domain)
            .single()
        parish = data
    }

    if (!parish) {
        notFound()
    }

    return (
        <div className="min-h-screen flex flex-col font-[family-name:var(--font-primary)]">
            <SiteHeader parish={parish} />
            <main className="flex-1">
                {children}
            </main>
            <ParishFooter parish={parish} />
            <CookieConsent />

            {/* Umami Analytics for Parish */}
            {parish.umami_website_id && (
                <Script
                    defer
                    src="https://cloud.umami.is/script.js"
                    data-website-id={parish.umami_website_id}
                    strategy="afterInteractive"
                />
            )}
        </div>
    )
}
