import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { NewsDetail } from '@/components/public/NewsDetail'

interface PageProps {
    params: Promise<{
        site: string
        slug: string
    }>
}

export default async function PublicNewsDetailPage({ params }: PageProps) {
    const { site: siteParam, slug } = await params
    const supabase = await createClient()

    // 1. Resolve site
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

    // 2. Fetch Article
    const { data: article } = await supabase
        .from('posts')
        .select('*')
        .eq('site_id', site.id)
        .eq('slug', slug)
        .eq('type', 'news')
        .eq('status', 'published')
        .single()

    if (!article) {
        notFound()
    }

    // 3. Fetch Recommended News (Last 5 excluding current)
    const { data: recommendedNews } = await supabase
        .from('posts')
        .select('id, title, slug, published_at, created_at, featured_image, icon')
        .eq('site_id', site.id)
        .eq('type', 'news')
        .eq('status', 'published')
        .neq('id', article.id)
        .order('published_at', { ascending: false })
        .limit(3)

    const theme = (site.settings as any)?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <NewsDetail
            article={article}
            recommendedNews={recommendedNews || []}
            theme={theme}
        />
    )
}
