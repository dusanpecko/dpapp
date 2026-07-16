import { getParishFromSlug } from '@/actions/site'
import { notFound } from 'next/navigation'
import { getAdorationGrid } from '@/actions/adoration'
import { PublicAdorationSection } from '@/components/public/PublicAdorationSection'

export default async function AdorationPage({
    params
}: {
    params: Promise<{ site: string }>
}) {
    const { site } = await params
    const parish = await getParishFromSlug(site)

    if (!parish) notFound()

    const slots = await getAdorationGrid(parish.id)
    const settings = parish.settings as any
    const theme = settings?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <PublicAdorationSection
                parishId={parish.id}
                title="Eucharistická adorácia"
                description={`Pripojte sa k nepretržitej modlitbe v našej farnosti ${parish.name}. Vyberte si čas, ktorý vám vyhovuje a staňte sa strážcom svetla.`}
                slots={slots}
                theme={theme}
            />
        </div>
    )
}
