import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { NewCampaignForm } from '@/components/dashboard/newsletter/NewCampaignForm'

export default async function NewCampaignPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    const parishId = (profile as any)?.parish_id

    if (!parishId) {
        return <div>Chyba: Farnosť nenájdená</div>
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Vytvoriť kampaň</h1>
                <p className="text-muted-foreground">
                    Pripravte nový email pre vašich farníkov.
                </p>
            </div>

            <NewCampaignForm parishId={parishId} />
        </div>
    )
}
