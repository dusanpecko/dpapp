import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PublicPageRenderer } from '@/components/public/PublicPageRenderer'
import { SiteHeader } from '@/components/public/SiteHeader'
import { ParishFooter } from '@/components/public/ParishFooter'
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

    // 2. Fetch the parish associated with this page
    const { data: parish, error: parishError } = await (supabase as any)
        .from('parishes')
        .select('*')
        .eq('id', page.parish_id)
        .single()

    if (parishError || !parish) {
        console.error('[Preview] Parish not found:', parishError)
        notFound()
    }

    return (
        <div className="min-h-screen flex flex-col font-[family-name:var(--font-primary)]">
            {/* Admin Preview Banner (Client Component for interactivity) */}
            <PreviewBanner pageTitle={page.title} />

            {/* Render the Header component (async component) */}
            <SiteHeader parish={parish as any} />

            <main className="flex-1">
                <PublicPageRenderer
                    page={page as any}
                    parish={parish as any}
                />
            </main>

            <footer className="border-t bg-slate-50 dark:bg-slate-900/50">
                <div className="container mx-auto px-4 py-16">
                    <ParishFooter parish={parish as any} />
                </div>
                <div className="border-t py-8 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                    <p>Powered by <span className="text-slate-900">parochia.one</span></p>
                </div>
            </footer>
        </div>
    )
}
