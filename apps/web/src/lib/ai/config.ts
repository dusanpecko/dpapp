export interface ThemeConfig {
    id: string
    label: string
    description: string
    colors: {
        primary: string
        secondary: string
        accent: string
    }
    fonts: {
        primary: string
        secondary: string
    }
    previewClass: string // CSS class for preview card styling
}

export const THEMES: ThemeConfig[] = [
    {
        id: 'modern',
        label: 'Modern',
        description: 'Čistý dizajn, výrazné farby',
        colors: { primary: '#2563eb', secondary: '#ffffff', accent: '#f8fafc' },
        fonts: { primary: 'Inter', secondary: 'Inter' },
        previewClass: 'bg-white border-slate-200'
    },
    {
        id: 'traditional',
        label: 'Tradičná',
        description: 'Dôstojné pätkové písmo',
        colors: { primary: '#7c2d12', secondary: '#fffbeb', accent: '#fef3c7' }, // Amber/Brown
        fonts: { primary: 'Playfair Display', secondary: 'Lato' },
        previewClass: 'bg-[#fffbeb] border-[#fcd34d]'
    },
    {
        id: 'vibrant',
        label: 'Živá',
        description: 'Energické pre spoločenstvá',
        colors: { primary: '#dc2626', secondary: '#ffffff', accent: '#fee2e2' }, // Red
        fonts: { primary: 'Montserrat', secondary: 'Open Sans' },
        previewClass: 'bg-white border-red-200'
    },
    {
        id: 'elegant',
        label: 'Elegantná',
        description: 'Jemné tóny a minimalizmus',
        colors: { primary: '#475569', secondary: '#f8fafc', accent: '#e2e8f0' }, // Slate
        fonts: { primary: 'Playfair Display', secondary: 'Open Sans' },
        previewClass: 'bg-slate-50 border-slate-200'
    }
]

export interface OrganizationType {
    id: string
    label: string
    description: string
    icon: string
}

export const ORGANIZATION_TYPES: OrganizationType[] = [
    { id: 'parish', label: 'Farnosť', description: 'Rímskokatolícka farnosť', icon: '⛪' },
    { id: 'community', label: 'Spoločenstvo', description: 'Mládežnícke alebo modlitebné spoločenstvo', icon: '🔥' },
    { id: 'order', label: 'Rehoľa', description: 'Rehoľný dom alebo inštitút', icon: '🙏' },
    { id: 'organization', label: 'Organizácia', description: 'Nezisková organizácia alebo hnutie', icon: '🤝' },
]

export interface SectionConfig {
    id: string
    label: string
    description: string
    aiPrompt: string
}

export const SECTIONS_CONFIG: Record<string, SectionConfig> = {
    hero: { id: 'hero', label: 'Hero Sekcia', description: 'Hlavný pútač s nadpisom a tlačidlom', aiPrompt: 'Hero section with impactful title, subtitle and CTA button.' },
    about_summary: { id: 'about_summary', label: 'O nás (Skratka)', description: 'Krátky text o tom kto sme', aiPrompt: 'Brief categorization and summary of who we are.' },
    features: { id: 'features', label: 'Dôležité informácie', description: 'Kľúčové body (napr. Sväté omše, Spovedanie)', aiPrompt: 'Key features/highlights section (e.g. Mass times, Confession times).' },
    announcements: { id: 'announcements', label: 'Oznamy', description: 'Aktuálne farské oznamy', aiPrompt: 'Recent announcements or news section.' },
    gallery: { id: 'gallery', label: 'Galéria', description: 'Fotky zo života farnosti', aiPrompt: 'Placeholder for image gallery.' },
    faq: { id: 'faq', label: 'Časté otázky', description: 'Otázky a odpovede', aiPrompt: 'FAQ section for common administrative questions.' },
    contact_brief: { id: 'contact_brief', label: 'Kontakt (Skratka)', description: 'Adresa a kontakt v pätičke', aiPrompt: 'Brief contact info.' },

    // About Page Sections
    history: { id: 'history', label: 'História', description: 'História vzniku a významné udalosti', aiPrompt: 'Detailed history of the entity.' },
    team: { id: 'team', label: 'Tím / Kňazi', description: 'Zoznam kňazov a spolupracovníkov', aiPrompt: 'Team members or Priests introduction.' },
    values: { id: 'values', label: 'Hodnoty', description: 'Naše poslanie a vízia', aiPrompt: 'Mission and Vision statement.' },

    // Services / Ministries
    ministries_list: { id: 'ministries_list', label: 'Zoznam služieb', description: 'Prehľad spoločenstiev a služieb', aiPrompt: 'List of ministries or community groups.' },

    // Contact Page
    contact_form: { id: 'contact_form', label: 'Kontaktný formulár', description: 'Formulár na napísanie správy', aiPrompt: 'Contact form placeholder.' },
    map: { id: 'map', label: 'Mapa', description: 'Kde nás nájdete', aiPrompt: 'Map integration placeholder.' },

    // New Sections for Expanded Pages
    mass_times: { id: 'mass_times', label: 'Farský rozvrh', description: 'Rozpis omší, úradné hodiny a spovedanie (globálne dáta)', aiPrompt: 'Schedule section placeholder. Data is pulled from global parish settings. Focus only on title and showMasses/showOffice/showConfessions toggles (true/false).' },
    liturgical_calendar: { id: 'liturgical_calendar', label: 'Liturgický kalendár', description: 'Dnešné čítania a sviatky', aiPrompt: 'Integration with liturgical calendar API.' },
    events_list: { id: 'events_list', label: 'Zoznam podujatí', description: 'Kalendár a zoznam akcií', aiPrompt: 'Upcoming events list or calendar.' },
    gallery_grid: { id: 'gallery_grid', label: 'Fotogaléria', description: 'Mriežka s fotkami', aiPrompt: 'Photo gallery grid.' },
    media_archive: { id: 'media_archive', label: 'Archív médií', description: 'Kázne, videá, dokumenty', aiPrompt: 'Downloadable resources and media archive.' },
    newsletter_form: { id: 'newsletter_form', label: 'Prihlásenie na odber', description: 'Formulár pre newsletter', aiPrompt: 'Newsletter signup form.' },
    adoration: { id: 'adoration', label: 'Eucharistická adorácia', description: 'Mriežka pre prihlasovanie sa na adoráciu', aiPrompt: 'Adoration signup grid with weekly, even and odd week options.' },
    donation_options: { id: 'donation_options', label: 'Možnosti podpory', description: 'Číslo účtu a QR kód', aiPrompt: 'Donation instructions and bank account details.' },
    sacraments_list: { id: 'sacraments_list', label: 'Zoznam sviatostí', description: 'Prehľad vysluhovaných sviatostí', aiPrompt: 'List of sacraments with brief descriptions.' },
    news_section: { id: 'news_section', label: 'Aktuality', description: 'Výber najnovších článkov a správ', aiPrompt: 'Featured news and articles grid.' },
    pastoral_activities: { id: 'pastoral_activities', label: 'Pastoračné aktivity', description: 'Kurzy a duchovná obnova', aiPrompt: 'List of pastoral activities and courses.' },
    reservations: { id: 'reservations', label: 'Rezervácie', description: 'Formulár pre online rezervácie stretnutí', aiPrompt: 'Online reservation system for meetings and confessions.' },
    rich_text: { id: 'rich_text', label: 'Textový blok', description: 'Vlastný text s formátovaním', aiPrompt: 'Standard text block for miscellaneous content. Supports markdown-like formatting.' },
    prayer_wall: { id: 'prayer_wall', label: 'Modlitbová stena', description: 'Miesto pre spoločné modlitby a úmysly', aiPrompt: 'Interactive prayer wall section. Allows users to submit prayer intentions and others to click "I am praying for you".' },
}

export interface PageConfig {
    id: string
    label: string
    description: string
    aiContext: string
    defaultSections: string[]
    availableSections: string[]
    subpages?: string[] // IDs of subpages to optionally generate
}

export const AVAILABLE_PAGES: PageConfig[] = [
    {
        id: 'home',
        label: 'Domov',
        description: 'Hlavná stránka',
        aiContext: 'Main landing page of the website.',
        defaultSections: ['hero', 'features', 'announcements'],
        availableSections: ['hero', 'about_summary', 'features', 'announcements', 'gallery_grid', 'faq', 'contact_brief', 'mass_times', 'news_section', 'sacraments_list', 'newsletter_form', 'reservations', 'adoration', 'prayer_wall']
    },
    {
        id: 'about',
        label: 'O nás',
        description: 'Informácie o histórii a ľuďoch',
        aiContext: 'Page dedicated to history, people and mission.',
        defaultSections: ['history', 'team'],
        availableSections: ['history', 'team', 'values']
    },
    {
        id: 'communities',
        label: 'Spoločenstvá',
        description: 'Život vo farnosti, stretká',
        aiContext: 'Page listing various communities and groups.',
        defaultSections: ['ministries_list'],
        availableSections: ['ministries_list', 'gallery_grid', 'prayer_wall']
    },
    {
        id: 'contact',
        label: 'Kontakt',
        description: 'Ako nás nájsť, úradné hodiny',
        aiContext: 'Contact information page.',
        defaultSections: ['contact_form', 'map'],
        availableSections: ['contact_form', 'map', 'faq', 'mass_times', 'newsletter_form', 'reservations', 'adoration']
    },
    {
        id: 'masses',
        label: 'Sv. omše',
        description: 'Rozpis bohoslužieb a spovedania',
        aiContext: 'Mass times and schedule.',
        defaultSections: ['mass_times', 'liturgical_calendar'],
        availableSections: ['mass_times', 'liturgical_calendar', 'faq', 'reservations', 'adoration']
    },
    {
        id: 'events',
        label: 'Udalosti',
        description: 'Kalendár farských akcií',
        aiContext: 'Events calendar and upcoming activities.',
        defaultSections: ['events_list'],
        availableSections: ['events_list', 'gallery_grid']
    },
    {
        id: 'gallery',
        label: 'Galéria',
        description: 'Fotografie zo života farnosti',
        aiContext: 'Photo albums and gallery.',
        defaultSections: ['gallery_grid'],
        availableSections: ['gallery_grid']
    },
    {
        id: 'media',
        label: 'Médiá',
        description: 'Kázne, videá, dokumenty na stiahnutie',
        aiContext: 'Media archive and downloads.',
        defaultSections: ['media_archive'],
        availableSections: ['media_archive']
    },
    {
        id: 'newsletter',
        label: 'Newsletter',
        description: 'Prihlásenie na odber noviniek',
        aiContext: 'Newsletter subscription page.',
        defaultSections: ['newsletter_form'],
        availableSections: ['newsletter_form']
    },
    {
        id: 'announcements',
        label: 'Farské oznamy',
        description: 'Aktuálne nedeľné oznamy',
        aiContext: 'Weekly parish announcements.',
        defaultSections: ['announcements'],
        availableSections: ['announcements']
    },
    {
        id: 'donate',
        label: 'Podporte',
        description: 'Informácie o milodaroch a 2%',
        aiContext: 'Donation information page.',
        defaultSections: ['donation_options'],
        availableSections: ['donation_options']
    },
    {
        id: 'sacraments',
        label: 'Sviatosti',
        description: 'Krst, Svadba, Birmovka (7 podstránok)',
        aiContext: 'Information about Sacraments.',
        defaultSections: ['sacraments_list'],
        availableSections: ['sacraments_list', 'faq'],
        subpages: ['baptism', 'confirmation', 'eucharist', 'penance', 'anointing', 'orders', 'matrimony']
    },
    {
        id: 'pastoral',
        label: 'Pastorácia',
        description: 'Kurzy, duchovné obnovy, prípravy',
        aiContext: 'Pastoral care and courses.',
        defaultSections: ['pastoral_activities'],
        availableSections: ['pastoral_activities'],
        subpages: ['courses', 'retreats']
    },
    {
        id: 'other',
        label: 'Iné',
        description: 'Ďalšie užitočné stránky',
        aiContext: 'Miscellaneous pages.',
        defaultSections: [],
        availableSections: []
    }
]
