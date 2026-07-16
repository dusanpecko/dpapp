import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { GeneralTab } from '@/components/dashboard/settings/GeneralTab'
import { AddressTab } from '@/components/dashboard/settings/AddressTab'
import { AppearanceTab } from '@/components/dashboard/settings/AppearanceTab'
import { BillingTab } from '@/components/dashboard/settings/BillingTab'
import { StructureTab } from '@/components/dashboard/settings/StructureTab'
import { PeopleTab } from '@/components/dashboard/settings/PeopleTab'
import { SecurityTab } from '@/components/dashboard/settings/SecurityTab'
import { TabsWrapper } from '@/components/dashboard/settings/TabsWrapper'
import { CreateSiteOnboarding } from '@/components/dashboard/CreateSiteOnboarding'
import { LocalizationTab } from '@/components/dashboard/settings/LocalizationTab'
import { SmtpTab } from '@/components/dashboard/settings/SmtpTab'
import { MaintenanceTab } from '@/components/dashboard/settings/MaintenanceTab'
import { NewsletterTab } from '@/components/dashboard/settings/NewsletterTab'
import { ReservationsTab } from '@/components/dashboard/settings/ReservationsTab'

export default async function SettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Načítaj dáta farnosti
    const { data: profile } = await supabase
        .from('profiles')
        .select('site_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(profile as any)?.site_id) {
        return <CreateSiteOnboarding />
    }

    const siteId = (profile as any).site_id

    // Site Data
    const { data: site } = await supabase
        .from('sites')
        .select('*')
        .eq('id', siteId)
        .single()

    if (!site) return <div>Farnosť nenájdená</div>

    // Sub-tables Data
    const { data: affiliates } = await supabase.from('affiliates').select('*').eq('site_id', siteId).order('name')
    const { data: priests } = await supabase.from('priests').select('*').eq('site_id', siteId)

    // Resource Usage Data
    const usageData = {
        storageUsed: (site as any).storage_used || 0,
        aiCredits: (site as any).ai_credits || 0,
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = site as any

    // Priprav dáta pre komponenty
    const generalData = {
        name: p.name,
        email: p.email || '',
        phone: p.phone || '',
        website: p.website || '',
        alias: p.subdomain || '',
    }

    const addressData = {
        street: p.address?.street || '',
        city: p.address?.city || '',
        zip: p.address?.zip || '',
        country: p.address?.country || 'Slovensko',
    }

    const appearanceData = {
        primaryColor: p.settings?.theme?.primaryColor || '#000000',
        secondaryColor: p.settings?.theme?.secondaryColor || '',
        logoUrl: p.settings?.theme?.logoUrl || undefined,
        primaryFont: p.settings?.theme?.primaryFont || 'Inter',
        secondaryFont: p.settings?.theme?.secondaryFont || 'Playfair Display',
        supportedLanguages: p.supported_languages || ['sk'],
        language: p.language || 'sk',
    }

    const billingData = {
        bankAccountNumber: p.bank_account_number || '',
        ico: p.ico || '',
        dic: p.dic || '',
    }

    const structureData = {
        diocese: p.diocese || '',
        deanery: p.deanery || '',
    }

    const localeData = {
        timezone: p.timezone || 'Europe/Bratislava',
    }

    const smtpData = {
        host: p.smtp_host || '',
        port: p.smtp_port || 465,
        user: p.smtp_user || '',
        password: p.smtp_password || '',
        secure: p.smtp_secure !== false, // default true if null/undefined
        fromEmail: p.smtp_from_email || '',
        fromName: p.smtp_from_name || '',
    }

    const maintenanceData = {
        maintenanceMode: !!p.maintenance_mode,
        maintenancePassword: p.maintenance_password || '',
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Nastavenia</h1>
                <p className="text-[var(--color-muted)] mt-1">
                    Spravujte profil svojej farnosti, adresu, štruktúru, kňazov a vzhľad webstránky.
                </p>
            </div>

            <TabsWrapper
                generalTab={<GeneralTab siteId={p.id} initialData={generalData} subscriptionTier={(site as any).subscription_tier || 'free'} />}
                addressTab={<AddressTab siteId={p.id} initialData={{ ...addressData, ...billingData }} />}
                billingTab={<BillingTab siteId={p.id} initialData={billingData} subscriptionTier={(site as any).subscription_tier || 'free'} usageData={usageData} />}
                structureTab={
                    <StructureTab
                        siteId={p.id}
                        initialData={structureData}
                        affiliates={(affiliates || []) as any}
                    />
                }
                peopleTab={
                    <PeopleTab
                        siteId={p.id}
                        priests={(priests || []) as any}
                    />
                }
                appearanceTab={<AppearanceTab siteId={p.id} initialData={appearanceData} subscriptionTier={(site as any).subscription_tier || 'free'} />}
                securityTab={<SecurityTab />}
                localizationTab={<LocalizationTab siteId={p.id} initialData={localeData} />}
                smtpTab={<SmtpTab siteId={p.id} initialData={smtpData} subscriptionTier={(site as any).subscription_tier || 'free'} />}
                newsletterTab={
                    <NewsletterTab
                        siteId={p.id}
                        isConnected={!!p.mailerlite_api_key && !!p.mailerlite_group_id}
                        hasKey={!!p.mailerlite_api_key}
                        fromEmail={p.mailerlite_from_email}
                        subscriptionTier={(site as any).subscription_tier || 'free'}
                    />
                }
                reservationsTab={
                    <ReservationsTab
                        siteId={p.id}
                        activeModules={p.active_modules || []}
                        subscriptionTier={(site as any).subscription_tier || 'free'}
                    />
                }
                maintenanceTab={<MaintenanceTab siteId={p.id} initialData={maintenanceData} />}
            />
        </div>
    )
}
