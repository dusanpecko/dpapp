// =====================================================
// PAROCHIA.ONE - i18n System
// Jazyky: sk, en, es
// =====================================================

export type Language = 'sk' | 'en' | 'es'

export const supportedLanguages: Language[] = ['sk', 'en', 'es']
export const defaultLanguage: Language = 'sk'

// Helper pre získanie jazyka z cookies/headers
export function getLanguage(acceptLanguage?: string | null): Language {
    if (!acceptLanguage) return defaultLanguage

    const preferred = acceptLanguage.split(',')[0]?.split('-')[0]?.toLowerCase()

    if (supportedLanguages.includes(preferred as Language)) {
        return preferred as Language
    }

    return defaultLanguage
}

// Slovenčina (základ)
const sk = {
    // Všeobecné
    common: {
        appName: 'Parochia.one',
        loading: 'Načítavam...',
        save: 'Uložiť',
        cancel: 'Zrušiť',
        delete: 'Zmazať',
        edit: 'Upraviť',
        add: 'Pridať',
        search: 'Vyhľadať',
        back: 'Späť',
        next: 'Ďalej',
        previous: 'Predchádzajúce',
        yes: 'Áno',
        no: 'Nie',
        confirm: 'Potvrdiť',
        close: 'Zavrieť',
    },

    // Navigácia
    nav: {
        home: 'Domov',
        about: 'O nás',
        news: 'Aktuality',
        events: 'Udalosti',
        masses: 'Sv. omše',
        contact: 'Kontakt',
        gallery: 'Galéria',
        login: 'Prihlásiť sa',
        logout: 'Odhlásiť sa',
        dashboard: 'Dashboard',
    },

    // Auth
    auth: {
        login: 'Prihlásenie',
        register: 'Registrácia',
        email: 'Email',
        password: 'Heslo',
        confirmPassword: 'Potvrdiť heslo',
        forgotPassword: 'Zabudnuté heslo?',
        loginButton: 'Prihlásiť sa',
        registerButton: 'Zaregistrovať sa',
        noAccount: 'Nemáte účet?',
        hasAccount: 'Už máte účet?',
        loginError: 'Nesprávny email alebo heslo',
        registerSuccess: 'Registrácia úspešná! Skontrolujte svoj email.',
    },

    // Dashboard
    dashboard: {
        title: 'Dashboard',
        overview: 'Prehľad',
        posts: 'Príspevky',
        pages: 'Stránky',
        events: 'Udalosti',
        masses: 'Sv. omše',
        gallery: 'Galéria',
        media: 'Médiá',
        newsletter: 'Newsletter',
        settings: 'Nastavenia',
        parish: 'Farnosť',
        users: 'Používatelia',
    },

    // Farnosť
    parish: {
        masses: 'Sväté omše',
        schedule: 'Rozvrh bohoslužieb',
        sunday: 'Nedeľa',
        monday: 'Pondelok',
        tuesday: 'Utorok',
        wednesday: 'Streda',
        thursday: 'Štvrtok',
        friday: 'Piatok',
        saturday: 'Sobota',
        noMasses: 'Žiadne sv. omše v tento deň',
    },

    // Sviatosti
    sacraments: {
        baptism: 'Krst',
        firstCommunion: 'Prvé sv. prijímanie',
        confirmation: 'Birmovka',
        marriage: 'Sobáš',
        anointing: 'Pomazanie chorých',
        registration: 'Prihláška',
    },

    // Landing page
    landing: {
        hero: {
            title: 'Moderná platforma pre vašu farnosť',
            subtitle: 'Vytvorte profesionálnu webstránku pomocou AI za pár minút',
            cta: 'Začať zadarmo',
        },
        features: {
            title: 'Všetko čo vaša farnosť potrebuje',
            ai: 'AI generovanie stránok',
            aiDesc: 'Popíšte svoju farnosť a AI vytvorí krásnu stránku',
            simple: 'Jednoduché ovládanie',
            simpleDesc: 'Navrhnuté pre kňazov a dobrovoľníkov bez IT znalostí',
            modules: 'Modulárny systém',
            modulesDesc: 'Aktuality, omše, udalosti, galéria a ďalšie',
        },
    },

    // Chybové hlášky
    errors: {
        notFound: 'Stránka nenájdená',
        serverError: 'Chyba servera',
        unauthorized: 'Nemáte oprávnenie',
        networkError: 'Chyba pripojenia',
    },
}

// Angličtina
const en = {
    common: {
        appName: 'Parochia.one',
        loading: 'Loading...',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        add: 'Add',
        search: 'Search',
        back: 'Back',
        next: 'Next',
        previous: 'Previous',
        yes: 'Yes',
        no: 'No',
        confirm: 'Confirm',
        close: 'Close',
    },

    nav: {
        home: 'Home',
        about: 'About',
        news: 'News',
        events: 'Events',
        masses: 'Mass Schedule',
        contact: 'Contact',
        gallery: 'Gallery',
        login: 'Login',
        logout: 'Logout',
        dashboard: 'Dashboard',
    },

    auth: {
        login: 'Login',
        register: 'Register',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm password',
        forgotPassword: 'Forgot password?',
        loginButton: 'Sign in',
        registerButton: 'Sign up',
        noAccount: "Don't have an account?",
        hasAccount: 'Already have an account?',
        loginError: 'Invalid email or password',
        registerSuccess: 'Registration successful! Check your email.',
    },

    dashboard: {
        title: 'Dashboard',
        overview: 'Overview',
        posts: 'Posts',
        pages: 'Pages',
        events: 'Events',
        masses: 'Mass Schedule',
        gallery: 'Gallery',
        media: 'Media',
        newsletter: 'Newsletter',
        settings: 'Settings',
        parish: 'Parish',
        users: 'Users',
    },

    parish: {
        masses: 'Holy Masses',
        schedule: 'Mass Schedule',
        sunday: 'Sunday',
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
        noMasses: 'No masses on this day',
    },

    sacraments: {
        baptism: 'Baptism',
        firstCommunion: 'First Communion',
        confirmation: 'Confirmation',
        marriage: 'Marriage',
        anointing: 'Anointing of the Sick',
        registration: 'Registration',
    },

    landing: {
        hero: {
            title: 'Modern platform for your parish',
            subtitle: 'Create a professional website with AI in minutes',
            cta: 'Start for free',
        },
        features: {
            title: 'Everything your parish needs',
            ai: 'AI website generation',
            aiDesc: 'Describe your parish and AI creates a beautiful site',
            simple: 'Simple to use',
            simpleDesc: 'Designed for priests and volunteers without IT skills',
            modules: 'Modular system',
            modulesDesc: 'News, masses, events, gallery and more',
        },
    },

    errors: {
        notFound: 'Page not found',
        serverError: 'Server error',
        unauthorized: 'Unauthorized',
        networkError: 'Network error',
    },
}

// Španielčina
const es = {
    common: {
        appName: 'Parochia.one',
        loading: 'Cargando...',
        save: 'Guardar',
        cancel: 'Cancelar',
        delete: 'Eliminar',
        edit: 'Editar',
        add: 'Añadir',
        search: 'Buscar',
        back: 'Atrás',
        next: 'Siguiente',
        previous: 'Anterior',
        yes: 'Sí',
        no: 'No',
        confirm: 'Confirmar',
        close: 'Cerrar',
    },

    nav: {
        home: 'Inicio',
        about: 'Nosotros',
        news: 'Noticias',
        events: 'Eventos',
        masses: 'Misas',
        contact: 'Contacto',
        gallery: 'Galería',
        login: 'Iniciar sesión',
        logout: 'Cerrar sesión',
        dashboard: 'Panel',
    },

    auth: {
        login: 'Iniciar sesión',
        register: 'Registrarse',
        email: 'Correo electrónico',
        password: 'Contraseña',
        confirmPassword: 'Confirmar contraseña',
        forgotPassword: '¿Olvidaste tu contraseña?',
        loginButton: 'Entrar',
        registerButton: 'Registrarse',
        noAccount: '¿No tienes cuenta?',
        hasAccount: '¿Ya tienes cuenta?',
        loginError: 'Correo o contraseña incorrectos',
        registerSuccess: '¡Registro exitoso! Revisa tu correo.',
    },

    dashboard: {
        title: 'Panel',
        overview: 'Resumen',
        posts: 'Publicaciones',
        pages: 'Páginas',
        events: 'Eventos',
        masses: 'Horario de misas',
        gallery: 'Galería',
        media: 'Medios',
        newsletter: 'Boletín',
        settings: 'Configuración',
        parish: 'Parroquia',
        users: 'Usuarios',
    },

    parish: {
        masses: 'Santas Misas',
        schedule: 'Horario de misas',
        sunday: 'Domingo',
        monday: 'Lunes',
        tuesday: 'Martes',
        wednesday: 'Miércoles',
        thursday: 'Jueves',
        friday: 'Viernes',
        saturday: 'Sábado',
        noMasses: 'No hay misas este día',
    },

    sacraments: {
        baptism: 'Bautismo',
        firstCommunion: 'Primera Comunión',
        confirmation: 'Confirmación',
        marriage: 'Matrimonio',
        anointing: 'Unción de los enfermos',
        registration: 'Inscripción',
    },

    landing: {
        hero: {
            title: 'Plataforma moderna para tu parroquia',
            subtitle: 'Crea un sitio web profesional con IA en minutos',
            cta: 'Comenzar gratis',
        },
        features: {
            title: 'Todo lo que tu parroquia necesita',
            ai: 'Generación de sitios con IA',
            aiDesc: 'Describe tu parroquia y la IA crea un hermoso sitio',
            simple: 'Fácil de usar',
            simpleDesc: 'Diseñado para sacerdotes y voluntarios sin conocimientos de TI',
            modules: 'Sistema modular',
            modulesDesc: 'Noticias, misas, eventos, galería y más',
        },
    },

    errors: {
        notFound: 'Página no encontrada',
        serverError: 'Error del servidor',
        unauthorized: 'No autorizado',
        networkError: 'Error de conexión',
    },
}

// Preklady
export const translations: Record<Language, typeof sk> = {
    sk,
    en,
    es,
}

// Hook pre použitie v komponentoch
export function useTranslation(lang: Language) {
    return translations[lang]
}

// Typ pre preklady
export type Translations = typeof sk
