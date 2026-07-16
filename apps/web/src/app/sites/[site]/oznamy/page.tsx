import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { AnnouncementsPageContent } from '@/components/public/AnnouncementsPageContent'

interface PageProps {
    params: Promise<{
        site: string
    }>
}

export default async function PublicAnnouncementsPage({ params }: PageProps) {
    const { site: siteParam } = await params
    const supabase = await createClient()

    // 1. Resolve site
    const domain = siteParam.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'dpapp.one'
    const isSubdomain = domain.endsWith(`.${rootDomain}`) || domain.endsWith('.localhost')

    let site: any = null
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

    // 2. Fetch all published announcements for this site - Newest first
    const { data: announcementsData } = await supabase
        .from('posts')
        .select('*')
        .eq('site_id', site.id)
        .eq('type', 'announcement')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false })

    // Explicitly cast to any to avoid rigid type checks on JSON content if Post type is too strict
    const announcements = (announcementsData || []) as any[]

    const theme = (site.settings as any)?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <AnnouncementsPageContent
            announcements={announcements}
            theme={theme}
        />
    )
}
