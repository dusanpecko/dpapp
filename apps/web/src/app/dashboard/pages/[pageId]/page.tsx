import { getPage, getSitePages } from '../actions'
import { PageEditor } from '@/components/dashboard/pages/PageEditor'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

interface PageProps {
    params: Promise<{
        pageId: string
    }>
}

export default async function EditPage({ params }: PageProps) {
    const { pageId } = await params
    const { data: page, error } = await getPage(pageId)

    if (error || !page) {
        notFound()
    }

    const supabase = await createClient()
    const { data: site } = await supabase
        .from('sites')
        .select('id, subscription_tier')
        .eq('id', page.site_id)
        .single()

    const { data: allPages } = await supabase
        .from('pages')
        .select('title, slug')
        .eq('site_id', page.site_id)
        .order('title', { ascending: true })

    // Fetch reservation types for the site
    const { data: reservationTypes } = await supabase
        .from('reservation_types' as any)
        .select('id, name')
        .eq('site_id', page.site_id)
        .eq('is_active', true)
        .order('name')

    // Fetch priests for the site
    const { data: reservationPriests } = await supabase
        .from('reservation_priests' as any)
        .select('id, name')
        .eq('site_id', page.site_id)
        .eq('is_active', true)
        .order('name')

    // Fetch rooms for the site
    const { data: reservationRooms } = await supabase
        .from('reservation_rooms' as any)
        .select('id, name')
        .eq('site_id', page.site_id)
        .eq('is_active', true)
        .order('name')

    // Prepare data for the editor
    const pageData = {
        id: page.id,
        title: page.title,
        slug: page.slug,
        layout: (page as any).layout || 'default',
        is_published: page.is_published || false,
        is_homepage: page.is_homepage || false,
        content: page.content as any || { sections: [] }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/dashboard/pages">
                        <ChevronLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Upraviť stránku</h1>
                    <p className="text-[var(--color-muted)]">
                        {page.title} (/{page.slug})
                    </p>
                </div>
            </div>

            <PageEditor
                siteId={site?.id || ''}
                siteSubscription={(site as any)?.subscription_tier || 'free'}
                initialData={pageData}
                pages={(allPages as any[]) || []}
                reservationTypes={(reservationTypes as any[]) || []}
                reservationPriests={(reservationPriests as any[]) || []}
                reservationRooms={(reservationRooms as any[]) || []}
            />
        </div>
    )
}
