import { getSiteMenu, type MenuItem } from './actions'
import { MenuEditor } from '@/components/dashboard/pages/MenuEditor'
import { createClient } from '@/lib/supabase/server'

export default async function MenuPage() {
    const menuData = await getSiteMenu()
    const supabase = await createClient()

    // Get current user's site_id to pass down if needed
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user?.id || '')
        .single()

    const initialItems: MenuItem[] = (menuData as any)?.items || []

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Navigačné Menu</h1>
                <p className="text-[var(--color-muted)]">
                    Upravte položky, ktoré uvidia návštevníci v hornej časti vašej stránky.
                </p>
            </div>

            <MenuEditor
                initialItems={initialItems}
                siteId={profile?.site_id || ''}
            />
        </div>
    )
}
