import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { NewsPageContent } from '@/components/public/NewsPageContent'

interface PageProps {
    params: Promise<{
        site: string
    }>
}

export default async function PublicNewsPage({ params }: PageProps) {
    const { site } = await params
    const supabase = await createClient()

    // 1. Resolve parish (same logic as main page)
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

    // 2. Fetch News
    const { data: newsData } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('type', 'news')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false })

    const news = newsData || []

    const theme = (parish.settings as any)?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <NewsPageContent news={news} theme={theme} />
        </div>
    )
}
