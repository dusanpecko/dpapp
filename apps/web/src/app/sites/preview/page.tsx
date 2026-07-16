import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PublicPageRenderer } from '@/components/public/PublicPageRenderer'
import { SiteHeader } from '@/components/public/SiteHeader'
import { SiteFooter } from '@/components/public/SiteFooter'
import { PreviewBanner } from '@/components/public/PreviewBanner'

interface PreviewPageProps {
    searchParams: Promise<{ id?: string }>
}

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
    const { id } = await searchParams

    if (!id) {
        notFound()
    }

    const supabase = await createClient()

    // 1. Fetch the page (even if not published)
    const { data: page, error: pageError } = await supabase
        .from('pages')
        .select('*')
        .eq('id', id)
        .single()

    if (pageError || !page) {
        console.error('[Preview] Page not found:', pageError)
        notFound()
    }

    // 2. Fetch the site associated with this page
    const { data: site, error: siteError } = await (supabase as any)
        .from('sites')
        .select('*')
        .eq('id', page.site_id)
        .single()

    if (siteError || !site) {
        console.error('[Preview] Site not found:', siteError)
        notFound()
    }

    return (
        <div className="min-h-screen flex flex-col font-[family-name:var(--font-primary)]">
            {/* Admin Preview Banner (Client Component for interactivity) */}
            <PreviewBanner pageTitle={page.title} />

            {/* Render the Header component (async component) */}
            <SiteHeader site={site as any} />

            <main className="flex-1">
                <PublicPageRenderer
                    page={page as any}
                    site={site as any}
                />
            </main>

            <footer className="border-t bg-slate-50 dark:bg-slate-900/50">
                <div className="container mx-auto px-4 py-16">
                    <SiteFooter site={site as any} />
                </div>
                <div className="border-t py-8 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                    <p>Powered by <span className="text-slate-900">dpapp.one</span></p>
                </div>
            </footer>
        </div>
    )
}
