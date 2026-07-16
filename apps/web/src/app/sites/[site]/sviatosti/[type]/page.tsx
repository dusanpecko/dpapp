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
    const { site, type } = await params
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

    // 2. Fetch the sacrament
    const { data: sacrament } = await supabase
        .from('sacraments')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('type', type as any)
        // .eq('is_active', true) // We might want to allow preview if authenticated, but for now simple
        .single()

    if (!sacrament || !sacrament.is_active) {
        notFound()
    }

    const theme = (parish.settings as any)?.theme || {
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
