import { createClient } from '@/lib/supabase/server'
import { getAdorationGrid } from '@/actions/adoration'
import { AdorationManager } from '@/components/dashboard/adoration/AdorationManager'
import { redirect } from 'next/navigation'

export default async function AdorationPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    if (!profile?.parish_id) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold mb-2">Farnosť nebola nájdená</h1>
                <p className="text-muted-foreground">Nie ste priradený k žiadnej farnosti.</p>
            </div>
        )
    }

    const slots = await getAdorationGrid(profile.parish_id)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Eucharistická Adorácia</h1>
                    <p className="text-muted-foreground mt-1">Správa rozvrhu a prihlásených osôb.</p>
                </div>
            </div>

            <AdorationManager
                parishId={profile.parish_id}
                initialSlots={slots}
            />
        </div>
    )
}
