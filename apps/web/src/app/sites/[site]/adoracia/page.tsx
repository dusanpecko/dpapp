import { getSiteFromSlug } from '@/actions/site'
import { notFound } from 'next/navigation'
import { getAdorationGrid } from '@/actions/adoration'
import { PublicAdorationSection } from '@/components/public/PublicAdorationSection'

export default async function AdorationPage({
    params
}: {
    params: Promise<{ site: string }>
}) {
    const { site: siteParam } = await params
    const site = await getSiteFromSlug(siteParam)

    if (!site) notFound()

    const slots = await getAdorationGrid(site.id)
    const settings = site.settings as any
    const theme = settings?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <PublicAdorationSection
                siteId={site.id}
                title="Eucharistická adorácia"
                description={`Pripojte sa k nepretržitej modlitbe v našej farnosti ${site.name}. Vyberte si čas, ktorý vám vyhovuje a staňte sa strážcom svetla.`}
                slots={slots}
                theme={theme}
            />
        </div>
    )
}
