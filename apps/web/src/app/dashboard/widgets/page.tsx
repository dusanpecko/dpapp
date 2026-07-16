import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { WidgetTab } from '@/components/dashboard/settings/WidgetTab'
import { CreateParishOnboarding } from '@/components/dashboard/CreateParishOnboarding'

export default async function WidgetsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch parish profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    if (!(profile as any)?.parish_id) {
        return <CreateParishOnboarding />
    }

    const parishId = (profile as any).parish_id

    // Fetch parish data
    const { data: parish } = await supabase
        .from('parishes')
        .select('*')
        .eq('id', parishId)
        .single()

    if (!parish) return <div>Farnosť nenájdená</div>

    const p = parish as any

    // Prepare widget data
    const widgetData = {
        socialLinks: {
            facebook: p.settings?.socialLinks?.facebook || '',
            instagram: p.settings?.socialLinks?.instagram || '',
            youtube: p.settings?.socialLinks?.youtube || '',
            twitter: p.settings?.socialLinks?.twitter || '',
            whatsapp: p.settings?.socialLinks?.whatsapp || '',
        },
        footer: {
            enabled: p.settings?.footer?.enabled !== false,
            layout: p.settings?.footer?.layout || 'columns',
            columns: p.settings?.footer?.columns?.map((c: any) => ({
                title: c.title || '',
                items: Array.isArray(c.items) ? c.items : (c.type ? [{ type: c.type, title: '', content: c.content }] : [])
            })) || [
                    { title: 'Kontakt', items: [{ type: 'contact' }] },
                    { title: 'Užitočné odkazy', items: [{ type: 'links' }] },
                    { title: 'Sociálne siete', items: [{ type: 'social' }] }
                ],
            showMassTimesButton: p.settings?.footer?.showMassTimesButton !== false,
        }
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Pätička & Widgety</h1>
                <p className="text-[var(--color-muted)] mt-1">
                    Spravujte vzhľad a obsah pätičky vášho webu a sociálne siete.
                </p>
            </div>

            <WidgetTab parishId={p.id} initialData={widgetData} />
        </div>
    )
}
