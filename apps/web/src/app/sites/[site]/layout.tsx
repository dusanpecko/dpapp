import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/public/SiteHeader'
import { SiteFooter } from '@/components/public/SiteFooter'
import { CookieConsent } from '@/components/public/CookieConsent'
import Script from 'next/script'

export default async function SiteSiteLayout({
    children,
    params
}: {
    children: React.ReactNode
    params: Promise<{ site: string }>
}) {
    const { site: siteParam } = await params
    const supabase = await createClient()

    // Resolve site
    const domain = siteParam.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'dpapp.one'
    const isSubdomain = domain.endsWith(`.${rootDomain}`) || domain.endsWith('.localhost')

    let site = null
    if (isSubdomain) {
        const subdomain = domain.split('.')[0]
        const { data } = await supabase
            .from('sites')
            .select('*')
            .eq('subdomain', subdomain)
            .single()
        site = data
    } else {
        const { data } = await supabase
            .from('sites')
            .select('*')
            .eq('custom_domain', domain)
            .single()
        site = data
    }

    if (!site) {
        notFound()
    }

    return (
        <div className="min-h-screen flex flex-col font-[family-name:var(--font-primary)]">
            <SiteHeader site={site} />
            <main className="flex-1">
                {children}
            </main>
            <SiteFooter site={site} />
            <CookieConsent />

            {/* Umami Analytics for Site */}
            {site.umami_website_id && (
                <Script
                    defer
                    src="https://cloud.umami.is/script.js"
                    data-website-id={site.umami_website_id}
                    strategy="afterInteractive"
                />
            )}
        </div>
    )
}
