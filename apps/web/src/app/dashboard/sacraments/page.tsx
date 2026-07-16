import { SacramentsList } from '@/components/dashboard/sacraments/SacramentsList'
import { createClient } from '@/lib/supabase/server'

export default async function SacramentsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Fetch profile with site relation
    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user?.id!)
        .single()

    let sacraments: any[] = []

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const siteId = (profile as any)?.site_id

    if (siteId) {
        const { data } = await supabase
            .from('sacraments')
            .select('*')
            .eq('site_id', siteId)

        if (data) sacraments = data
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Sviatosti</h1>
                    <p className="text-muted-foreground">
                        Spravujte informácie o sviatostiach pre vašu farnosť.
                    </p>
                </div>
            </div>

            <SacramentsList sacraments={sacraments} />
        </div>
    )
}

