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
    const { site, slug } = await params
    const supabase = await createClient()

    // 1. Resolve parish by domain/alias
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

    // 2. Fetch the page by slug
    const { data: page } = await supabase
        .from('pages')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

    if (!page) {
        notFound()
    }

    return (
        <PublicPageRenderer
            page={page as any}
            parish={parish as any}
        />
    )
}
