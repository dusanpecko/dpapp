import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Construction } from 'lucide-react'
import { PublicPageRenderer } from '@/components/public/PublicPageRenderer'

export default async function ParishSitePage({
    params
}: {
    params: Promise<{ site: string }>
}) {
    const { site } = await params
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

    // 2. Try to find the homepage
    const { data: homepage } = await supabase
        .from('pages')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('is_homepage', true)
        .eq('is_published', true)
        .single()

    if (homepage) {
        return <PublicPageRenderer page={homepage as any} parish={parish as any} />
    }

    return (
        <main className="container mx-auto px-4 py-24 space-y-12 min-h-[60vh] flex flex-col justify-center">
            <div className="text-center space-y-6 max-w-2xl mx-auto py-12">
                <div className="w-16 h-16 bg-blue-50 text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto mb-6">
                    <Construction className="w-8 h-8" />
                </div>
                <h2 className="text-4xl font-bold tracking-tight">Vitajte na stránke farnosti {parish.name}</h2>
                <p className="text-xl text-muted-foreground">
                    Táto webstránka je momentálne vo výstavbe. Čoskoro tu nájdete všetky dôležité informácie, oznamy a program bohoslužieb.
                </p>
                <div className="pt-8">
                    <p className="text-sm text-slate-400">
                        Administrator? Prihláste sa do dashboardu a vytvorte si domovskú stránku.
                    </p>
                </div>
            </div>
        </main>
    )
}
