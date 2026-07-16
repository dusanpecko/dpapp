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
    const { site, slug } = await params
    const supabase = await createClient()

    // 1. Resolve parish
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

    // 2. Fetch Article
    const { data: article } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parish.id)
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
        .eq('parish_id', parish.id)
        .eq('type', 'news')
        .eq('status', 'published')
        .neq('id', article.id)
        .order('published_at', { ascending: false })
        .limit(3)

    const theme = (parish.settings as any)?.theme || {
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
