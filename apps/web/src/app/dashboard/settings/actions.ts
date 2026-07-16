'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
    GeneralInfoSchema, AddressSchema, AppearanceSchema,
    BillingInfoSchema, StructureInfoSchema, LocaleInfoSchema, AffiliateSchema, PriestSchema, SmtpSettingsSchema,
    WidgetSettingsSchema, MaintenanceSchema,
    type GeneralInfoData, type AddressData, type AppearanceData,
    type BillingInfoData, type StructureInfoData, type LocaleInfoData, type AffiliateData, type PriestData, type SmtpSettingsData,
    type WidgetSettingsData, type MaintenanceData
} from './schemas'
import { Database } from '@/types/database'
import nodemailer from 'nodemailer'

// Helper pre typovaného klienta
// import { SupabaseClient } from '@supabase/supabase-js'

export async function getSupabase() {
    return await createClient() as any
}

// ----------------------------------------------------------------------------
// General Info
// ----------------------------------------------------------------------------

export async function updateGeneralInfo(siteId: string, data: GeneralInfoData) {
    const supabase = await getSupabase()

    // 1. Získaj aktuálnu farnosť pre kontrolu oprávnení
    const { data: site } = await supabase.from('sites').select('subscription_tier').eq('id', siteId).single()
    if (!site) return { error: 'Farnosť nenájdená' }

    // 2. Validácia dát
    const result = GeneralInfoSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    // 3. Kontrola oprávnení pre custom domain
    // Získame aktuálne dáta farnosti pre porovnanie
    const { data: currentSite } = await supabase.from('sites').select('custom_domain').eq('id', siteId).single()
    const customDomainToSave = data.customDomain || null

    // Kontrolujeme práva len ak sa doména mení a nie je to zmazanie
    if (customDomainToSave && (currentSite && customDomainToSave !== currentSite.custom_domain)) {
        const { canAccess } = await import('@/lib/permissions')
        if (!canAccess(site, 'customDomain')) {
            return { error: 'Nemáte oprávnenie na vlastnú doménu (Vyžaduje Standard alebo Premium).' }
        }
    }

    // 4. Validácia subdomain (alias)
    let subdomainToSave = data.alias ? data.alias.toLowerCase() : null
    if (subdomainToSave) {
        const reserved = ['www', 'api', 'admin', 'dashboard', 'login', 'register', 'auth', 'public', 'panel', 'mail']
        if (reserved.includes(subdomainToSave)) {
            return { error: 'Tento alias je rezervovaný systémom.' }
        }

        // Check uniqueness
        const { data: existing } = await supabase
            .from('sites')
            .select('id')
            .eq('subdomain', subdomainToSave)
            .neq('id', siteId)
            .single()

        if (existing) {
            return { error: 'Tento alias je už obsadený inou farnosťou.' }
        }
    }

    const { error } = await supabase
        .from('sites')
        .update({
            name: data.name,
            email: data.email || null,
            phone: data.phone || null,
            website: data.website || null,
            custom_domain: customDomainToSave || null,
            subdomain: subdomainToSave,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Address
// ----------------------------------------------------------------------------

// Combined schema for Address + Billing (locally for this action)
const AddressWithBillingSchema = AddressSchema.extend({
    bankAccountNumber: z.string().optional().or(z.literal('')),
    ico: z.string().optional().or(z.literal('')),
    dic: z.string().optional().or(z.literal('')),
})

export async function updateAddress(siteId: string, data: AddressData & { bankAccountNumber?: string; ico?: string; dic?: string }) {
    const supabase = await getSupabase()

    // Validate address part
    const addressResult = AddressSchema.safeParse({
        street: data.street,
        city: data.city,
        zip: data.zip,
        country: data.country
    })

    if (!addressResult.success) return { error: 'Neplatné dáta adresy', details: addressResult.error.flatten() }

    const { error } = await supabase
        .from('sites')
        .update({
            address: {
                street: data.street,
                city: data.city,
                zip: data.zip,
                country: data.country
            },
            bank_account_number: data.bankAccountNumber || null,
            ico: data.ico || null,
            dic: data.dic || null
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Appearance
// ----------------------------------------------------------------------------

export async function updateAppearance(siteId: string, data: AppearanceData) {
    const supabase = await getSupabase()
    const result = AppearanceSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    // Fetch current settings to merge
    const { data: currentSite } = await supabase
        .from('sites')
        .select('settings')
        .eq('id', siteId)
        .single()

    const currentSettings = (currentSite?.settings as any) || {}
    const newSettings = {
        ...currentSettings,
        theme: {
            ...currentSettings.theme,
            primaryColor: data.primaryColor,
            secondaryColor: data.secondaryColor,
            logoUrl: data.logoUrl,
            primaryFont: data.primaryFont,
            secondaryFont: data.secondaryFont,
        }
    }

    const { error } = await supabase
        .from('sites')
        .update({
            settings: newSettings,
            supported_languages: data.supportedLanguages,
            language: data.language
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function updateWidgetSettings(siteId: string, data: WidgetSettingsData) {
    const supabase = await getSupabase()
    const result = WidgetSettingsSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    // Fetch current settings to merge
    const { data: currentSite } = await supabase
        .from('sites')
        .select('settings')
        .eq('id', siteId)
        .single()

    const currentSettings = (currentSite?.settings as any) || {}
    const newSettings = {
        ...currentSettings,
        socialLinks: data.socialLinks,
        footer: data.footer,
    }

    const { error } = await supabase
        .from('sites')
        .update({
            settings: newSettings,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}


// ----------------------------------------------------------------------------
// Billing Info (Fakturačné údaje)
// ----------------------------------------------------------------------------

export async function updateBillingInfo(siteId: string, data: BillingInfoData) {
    const supabase = await getSupabase()
    const result = BillingInfoSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    const { error } = await supabase
        .from('sites')
        .update({
            bank_account_number: data.bankAccountNumber || null,
            ico: data.ico || null,
            dic: data.dic || null,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Structure Info (Diecéza, Dekanát)
// ----------------------------------------------------------------------------

export async function updateStructureInfo(siteId: string, data: StructureInfoData) {
    const supabase = await getSupabase()
    const result = StructureInfoSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    const { error } = await supabase
        .from('sites')
        .update({
            diocese: data.diocese || null,
            deanery: data.deanery || null,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Locale Info (Jazyk, Časové pásmo)
// ----------------------------------------------------------------------------

export async function updateLocaleInfo(siteId: string, data: LocaleInfoData) {
    const supabase = await getSupabase()
    const result = LocaleInfoSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    const { error } = await supabase
        .from('sites')
        .update({
            timezone: data.timezone || null,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Affiliates (Filiálky)
// ----------------------------------------------------------------------------

export async function createAffiliate(siteId: string, data: AffiliateData) {
    const supabase = await getSupabase()
    const result = AffiliateSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta' }

    const { error } = await supabase
        .from('affiliates')
        .insert({
            site_id: siteId,
            name: data.name,
            address: data.address || null
        } as any)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function updateAffiliate(id: string, data: AffiliateData) {
    const supabase = await getSupabase()
    const result = AffiliateSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta' }

    const { error } = await supabase
        .from('affiliates')
        .update({
            name: data.name,
            address: data.address || null
        } as any)
        .eq('id', id)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function deleteAffiliate(id: string) {
    const supabase = await getSupabase()
    const { error } = await supabase.from('affiliates').delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Priests (Kňazi)
// ----------------------------------------------------------------------------

export async function createPriest(siteId: string, data: PriestData) {
    const supabase = await getSupabase()
    const result = PriestSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta' }

    const { error } = await supabase
        .from('priests')
        .insert({
            site_id: siteId,
            first_name: data.firstName,
            last_name: data.lastName,
            title: data.title || null,
            function_role: data.functionRole,
            avatar_url: data.avatarUrl || null,
            origin_place: data.originPlace || null,
            diaconate_date: data.diaconateDate || null,
            diaconate_place: data.diaconatePlace || null,
            presbyterate_date: data.presbyterateDate || null,
            presbyterate_place: data.presbyteratePlace || null,
            active_from: data.activeFrom || null,
            active_to: data.activeTo || null
        } as any)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function updatePriest(id: string, data: PriestData) {
    const supabase = await getSupabase()
    const result = PriestSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta' }

    const { error } = await supabase
        .from('priests')
        .update({
            first_name: data.firstName,
            last_name: data.lastName,
            title: data.title || null,
            function_role: data.functionRole,
            avatar_url: data.avatarUrl || null,
            origin_place: data.originPlace || null,
            diaconate_date: data.diaconateDate || null,
            diaconate_place: data.diaconatePlace || null,
            presbyterate_date: data.presbyterateDate || null,
            presbyterate_place: data.presbyteratePlace || null,
            active_from: data.activeFrom || null,
            active_to: data.activeTo || null
        } as any)
        .eq('id', id)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function deletePriest(id: string) {
    const supabase = await getSupabase()
    const { error } = await supabase.from('priests').delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

// ----------------------------------------------------------------------------
// Security (Zmena hesla)
// ----------------------------------------------------------------------------

export async function updatePassword(currentPassword: string, newPassword: string) {
    const supabase = await getSupabase()

    if (!newPassword || newPassword.length < 6) {
        return { error: 'Nové heslo musí mať aspoň 6 znakov' }
    }

    // 1. Získame email aktuálneho usera
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !user.email) {
        return { error: 'Nepodarilo sa identifikovať používateľa' }
    }

    // 2. Overíme staré heslo pokusom o prihlásenie (bez uloženia session, len overenie)
    const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword
    })

    if (signInError) {
        return { error: 'Nesprávne aktuálne heslo' }
    }

    // 3. Update hesla
    const { error } = await supabase.auth.updateUser({
        password: newPassword
    })

    if (error) return { error: error.message }

    return { success: true }
}

// ----------------------------------------------------------------------------
// SMTP Settings
// ----------------------------------------------------------------------------

export async function updateSmtpSettings(siteId: string, data: SmtpSettingsData) {
    const supabase = await getSupabase()

    // 1. Check permissions
    const { data: site } = await supabase.from('sites').select('subscription_tier').eq('id', siteId).single()
    if (!site) return { error: 'Farnosť nenájdená' }

    const { canAccess } = await import('@/lib/permissions')
    if (!canAccess(site, 'smtp')) {
        return { error: 'Nemáte oprávnenie na SMTP nastavenia (Premium feature).' }
    }

    // 2. Validate data
    const result = SmtpSettingsSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta', details: result.error.flatten() }

    const { error } = await supabase
        .from('sites')
        .update({
            smtp_host: data.host || null,
            smtp_port: data.port || null,
            smtp_user: data.user || null,
            smtp_password: data.password ? data.password.replace(/\s/g, '') : null,
            smtp_secure: data.secure,
            smtp_from_email: data.fromEmail || null,
            smtp_from_name: data.fromName || null,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function testSmtpConnection(data: SmtpSettingsData) {
    const result = SmtpSettingsSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta pre test' }

    try {
        const cleanPassword = data.password ? data.password.replace(/\s/g, '') : undefined

        const transporter = nodemailer.createTransport({
            host: data.host,
            port: data.port,
            secure: data.secure, // true for 465, false for other ports
            auth: (data.user && cleanPassword) ? {
                user: data.user,
                pass: cleanPassword,
            } : undefined,
        })

        await transporter.verify()
        return { success: true }
    } catch (error: any) {
        console.error('SMTP Connection Error:', error)
        return { error: error.message || 'Nepodarilo sa pripojiť k SMTP serveru' }
    }
}

export async function checkAliasAvailability(alias: string, siteId: string) {
    if (!alias || alias.length < 3) return { available: false, error: 'Príliš krátky názov' }

    const supabase = await getSupabase()
    const reserved = ['www', 'api', 'admin', 'dashboard', 'login', 'register', 'auth', 'public', 'panel', 'mail']
    if (reserved.includes(alias.toLowerCase())) {
        return { available: false, error: 'Rezervované slovo' }
    }

    const { data, error } = await supabase
        .from('sites')
        .select('id')
        .eq('subdomain', alias.toLowerCase())
        .neq('id', siteId)
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 is not found
        console.error('Check alias error:', error)
        return { available: false, error: error.message }
    }

    return { available: !data }
}

export async function updateMaintenanceMode(siteId: string, data: MaintenanceData) {
    const supabase = await getSupabase()
    const result = MaintenanceSchema.safeParse(data)
    if (!result.success) return { error: 'Neplatné dáta' }

    const { error } = await supabase
        .from('sites')
        .update({
            maintenance_mode: data.maintenanceMode,
            maintenance_password: data.maintenancePassword || null,
        } as any)
        .eq('id', siteId)

    if (error) return { error: error.message }
    revalidatePath('/dashboard/settings')
    return { success: true }
}

export async function toggleModule(siteId: string, moduleName: string, active: boolean) {
    const supabase = await createClient()

    // 1. Get current modules
    const { data: site } = await supabase
        .from('sites')
        .select('active_modules')
        .eq('id', siteId)
        .single()

    if (!site) return { error: 'Farnosť nenájdená' }

    let modules = (site.active_modules as string[]) || []

    if (active) {
        if (!modules.includes(moduleName)) {
            modules.push(moduleName)
        }
    } else {
        modules = modules.filter(m => m !== moduleName)
    }

    const { error } = await supabase
        .from('sites')
        .update({ active_modules: modules as any })
        .eq('id', siteId)

    if (error) {
        console.error('Error toggling module:', error)
        return { error: error.message }
    }

    revalidatePath('/dashboard/settings')
    return { success: true }
}
