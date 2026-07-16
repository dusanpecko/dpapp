import { z } from 'zod'

// Schémy pre validáciu
export const GeneralInfoSchema = z.object({
    name: z.string().min(3, 'Názov musí mať aspoň 3 znaky'),
    email: z.string().email('Neplatný email').optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    website: z.string().url('Neplatná URL').optional().or(z.literal('')),
    customDomain: z.string().optional().or(z.literal('')),
    alias: z.string().regex(/^[a-z0-9-]+$/, 'Povolené sú len malé písmená, čísla a pomlčka').max(63, 'Maximálne 63 znakov').optional().or(z.literal('')),
})

export const AddressSchema = z.object({
    street: z.string().min(1, 'Ulica je povinná'),
    city: z.string().min(1, 'Mesto je povinné'),
    zip: z.string().min(5, 'PSČ je povinné'),
    country: z.string().default('Slovensko'),
})

export const AppearanceSchema = z.object({
    primaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Neplatná farba'),
    secondaryColor: z.string().optional(),
    logoUrl: z.string().optional(),
    primaryFont: z.string().default('Inter'),
    secondaryFont: z.string().default('Inter'),
    supportedLanguages: z.array(z.string()).default(['sk']),
    language: z.string().default('sk'),
})

export const SocialLinksSchema = z.object({
    facebook: z.string().url('Neplatná URL').optional().or(z.literal('')),
    instagram: z.string().url('Neplatná URL').optional().or(z.literal('')),
    youtube: z.string().url('Neplatná URL').optional().or(z.literal('')),
    twitter: z.string().url('Neplatná URL').optional().or(z.literal('')),
    whatsapp: z.string().optional().or(z.literal('')),
})

export const FooterColumnItemSchema = z.object({
    type: z.enum(['contact', 'links', 'social', 'legal', 'text', 'events']),
    title: z.string().optional(),
    content: z.string().optional(), // label or custom text
    count: z.number().optional().default(3),
    url: z.string().optional(),
})

export const FooterColumnSchema = z.object({
    title: z.string().optional(),
    items: z.array(FooterColumnItemSchema).default([]),
})

export const FooterWidgetSchema = z.object({
    enabled: z.boolean().default(true),
    layout: z.enum(['simple', 'columns']).default('columns'),
    columns: z.array(FooterColumnSchema).max(4).default([
        { title: 'Kontakt', items: [{ type: 'contact' as const, count: 3 }] },
        { title: 'Užitočné odkazy', items: [{ type: 'links' as const, count: 3 }] },
        { title: 'Sociálne siete', items: [{ type: 'social' as const, count: 3 }] }
    ]),
    showMassTimesButton: z.boolean().default(true),
})


export const WidgetSettingsSchema = z.object({
    socialLinks: SocialLinksSchema,
    footer: FooterWidgetSchema,
})


// Typy zodvodené zo schém
export type GeneralInfoData = z.infer<typeof GeneralInfoSchema>
export type AddressData = z.infer<typeof AddressSchema>
export type AppearanceData = z.infer<typeof AppearanceSchema>

// ----------------------------------------------------------------------------
// Nové schémy pre rozšírené nastavenia
// ----------------------------------------------------------------------------

export const BillingInfoSchema = z.object({
    bankAccountNumber: z.string().optional().or(z.literal('')),
    ico: z.string().optional().or(z.literal('')),
    dic: z.string().optional().or(z.literal('')),
})

export const StructureInfoSchema = z.object({
    diocese: z.string().optional().or(z.literal('')),
    deanery: z.string().optional().or(z.literal('')),
})

export const LocaleInfoSchema = z.object({
    timezone: z.string().default('Europe/Bratislava'),
})

export const AffiliateSchema = z.object({
    name: z.string().min(2, 'Názov filiálky je povinný'),
    address: z.string().optional().or(z.literal('')),
})

export const PriestSchema = z.object({
    firstName: z.string().min(2, 'Meno je povinné'),
    lastName: z.string().min(2, 'Priezvisko je povinné'),
    title: z.string().optional().or(z.literal('')),
    functionRole: z.string().min(2, 'Funkcia je povinná'), // Farár, Kaplán...
    avatarUrl: z.string().optional().or(z.literal('')),
    originPlace: z.string().optional().or(z.literal('')),

    // Dátumy ako stringy (ISO), alebo null
    diaconateDate: z.string().optional().or(z.literal('')).nullable(),
    diaconatePlace: z.string().optional().or(z.literal('')),

    presbyterateDate: z.string().optional().or(z.literal('')).nullable(),
    presbyteratePlace: z.string().optional().or(z.literal('')),

    activeFrom: z.string().optional().or(z.literal('')).nullable(),
    activeTo: z.string().optional().or(z.literal('')).nullable(),
})

export const SmtpSettingsSchema = z.object({
    host: z.string().min(1, 'Hostiteľ (Host) je povinný'),
    port: z.coerce.number().min(1, 'Port musí byť číslo'),
    user: z.string().optional().or(z.literal('')),
    password: z.string().optional().or(z.literal('')),
    secure: z.boolean().default(true),
    fromEmail: z.string().email('Neplatný email').optional().or(z.literal('')),
    fromName: z.string().optional().or(z.literal('')),
})

export type BillingInfoData = z.infer<typeof BillingInfoSchema>
export type StructureInfoData = z.infer<typeof StructureInfoSchema>
export type LocaleInfoData = z.infer<typeof LocaleInfoSchema>
export type AffiliateData = z.infer<typeof AffiliateSchema>
export type SmtpSettingsData = z.infer<typeof SmtpSettingsSchema>
export type PriestData = z.infer<typeof PriestSchema>

export type WidgetSettingsData = z.infer<typeof WidgetSettingsSchema>
export type SocialLinksData = z.infer<typeof SocialLinksSchema>
export type FooterWidgetData = z.infer<typeof FooterWidgetSchema>

export const MaintenanceSchema = z.object({
    maintenanceMode: z.boolean().default(false),
    maintenancePassword: z.string().optional().or(z.literal('')),
})

export type MaintenanceData = z.infer<typeof MaintenanceSchema>

