import { getParishFromSlug } from '@/actions/site'
import { notFound } from 'next/navigation'
import ReservationWizard from '@/components/public/reservations/ReservationWizard'
import { getTypes } from '@/actions/reservations'

export default async function ReservationPage({
    params
}: {
    params: Promise<{ site: string }>
}) {
    const { site } = await params
    const parish = await getParishFromSlug(site)

    if (!parish) notFound()

    const types = await getTypes(parish.id)
    const activeTypes = types.filter((t: any) => t.is_active !== false)

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold mb-2">Rezervácia termínu</h1>
                <p className="text-muted-foreground">Farnosť {parish.name}</p>
            </div>

            <ReservationWizard parish={parish} types={activeTypes} />
        </div>
    )
}
