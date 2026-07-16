import { createClient } from '@/lib/supabase/server'
import ReservationWizard from './reservations/ReservationWizard'
import { cn } from '@/lib/utils'

interface ReservationSectionProps {
    parishId: string
    title?: string
    description?: string
    theme: any
    background?: string
    typeId?: string
    priestIds?: string[]
    roomIds?: string[]
}

export async function ReservationSection({
    parishId,
    title,
    description,
    theme,
    background,
    typeId,
    priestIds,
    roomIds
}: ReservationSectionProps) {
    const supabase = await createClient()

    // Fetch parish data
    const { data: parish } = await supabase
        .from('parishes')
        .select('*')
        .eq('id', parishId)
        .single()

    // Fetch reservation types - if typeId is provided, fetch only that type
    let typesQuery = supabase
        .from('reservation_types' as any)
        .select('*')
        .eq('parish_id', parishId)
        .eq('is_active', true)

    if (typeId) {
        typesQuery = typesQuery.eq('id', typeId)
    }

    const { data: types } = await typesQuery.order('name')

    // Fetch priests if specified (and not empty array)
    let priests = null
    if (priestIds && priestIds.length > 0) {
        const { data: priestsData } = await supabase
            .from('reservation_priests' as any)
            .select('*')
            .in('id', priestIds)
            .eq('is_active', true)
            .order('name')
        priests = priestsData || null
    }

    if (!parish) return null

    return (
        <section className="py-24 px-6" style={{ backgroundColor: background || 'white' }}>
            <div className="max-w-6xl mx-auto space-y-12">
                <div className="text-center space-y-4">
                    <h2 className="text-4xl md:text-5xl font-bold text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                        {title || 'Online rezervácie'}
                    </h2>
                    {description && (
                        <p className="text-xl text-slate-600 max-w-2xl mx-auto" style={{ fontFamily: theme.secondaryFont }}>
                            {description}
                        </p>
                    )}
                    <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                </div>

                <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm border border-slate-100">
                    <ReservationWizard parish={parish} types={types || []} priests={priests} primaryColor={theme.primaryColor} />
                </div>
            </div>
        </section>
    )
}
