'use server'

import { createClient } from '@/lib/supabase/server'

export async function getSiteFromSlug(site: string) {
    const supabase = await createClient()
    const domain = site.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'dpapp.one'
    const isSubdomain = domain.endsWith(`.${rootDomain}`) || domain.endsWith('.localhost')

    if (isSubdomain) {
        const subdomain = domain.split('.')[0]
        const { data } = await supabase
            .from('sites')
            .select('*')
            .eq('subdomain', subdomain)
            .single()
        return data
    } else {
        const { data } = await supabase
            .from('sites')
            .select('*')
            .eq('custom_domain', domain)
            .single()
        return data
    }
}
