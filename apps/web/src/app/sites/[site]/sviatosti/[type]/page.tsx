import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SacramentDetail } from '@/components/public/SacramentDetail'

interface PageProps {
    params: Promise<{
        site: string
        type: string
    }>
}

export default async function PublicSacramentPage({ params }: PageProps) {
    const { site: siteParam, type } = await params
    const supabase = await createClient()

    // 1. Resolve site (same logic as main page)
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

    // 2. Fetch the sacrament
    const { data: sacrament } = await supabase
        .from('sacraments')
        .select('*')
        .eq('site_id', site.id)
        .eq('type', type as any)
        // .eq('is_active', true) // We might want to allow preview if authenticated, but for now simple
        .single()

    if (!sacrament || !sacrament.is_active) {
        notFound()
    }

    const theme = (site.settings as any)?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <SacramentDetail
            sacrament={sacrament}
            theme={theme}
        />
    )
}
