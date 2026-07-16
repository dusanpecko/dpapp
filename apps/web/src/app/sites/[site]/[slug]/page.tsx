import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PublicPageRenderer } from '@/components/public/PublicPageRenderer'

interface PageProps {
    params: Promise<{
        site: string
        slug: string
    }>
}

export default async function PublicDynamicPage({ params }: PageProps) {
    const { site: siteParam, slug } = await params
    const supabase = await createClient()

    // 1. Resolve site by domain/alias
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

    // 2. Fetch the page by slug
    const { data: page } = await supabase
        .from('pages')
        .select('*')
        .eq('site_id', site.id)
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

    if (!page) {
        notFound()
    }

    return (
        <PublicPageRenderer
            page={page as any}
            site={site as any}
        />
    )
}
