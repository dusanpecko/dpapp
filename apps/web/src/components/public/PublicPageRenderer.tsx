import { SECTIONS_CONFIG } from '@/lib/ai/config'
import { Info, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SacramentsSection } from './SacramentsSection'
import { AnnouncementsSection } from './AnnouncementsSection'
import { NewsSection } from './NewsSection'
import { ScheduleSection } from './ScheduleSection'
import { LiturgicalCalendar } from './LiturgicalCalendar'
import { FAQSection } from './FAQSection'
import { GalleryGrid } from './GalleryGrid'
import { DonationSection } from './DonationSection'
import { NewsletterSection } from './NewsletterSection'
import { ReservationSection } from './ReservationSection'
import { PublicAdorationSection } from './PublicAdorationSection'
import { getAdorationGrid } from '@/actions/adoration'
import { createClient } from '@/lib/supabase/server'
import { PrayerWall } from './PrayerWall'
import { getIntentions } from '@/app/actions/intentions'

interface SectionData {
    id: string
    type: string
    content?: any
    background?: 'default' | 'subtle' | 'primary'
}

interface PublicPageRendererProps {
    page: {
        title: string
        content: {
            sections: SectionData[]
        }
        layout: string
    }
    parish: {
        id: string
        name: string
        settings: any
    }
}

export async function PublicPageRenderer({ page, parish }: PublicPageRendererProps) {
    const theme = parish.settings?.theme || {
        primaryColor: '#7b2b3a',
        secondaryColor: '#FAF9F6',
        primaryFont: 'Inter',
        secondaryFont: 'Inter'
    }

    // Helper to generate a subtle tint of the primary color
    const hexToRGBA = (hex: string, opacity: number) => {
        let r = 0, g = 0, b = 0
        if (hex.length === 4) {
            r = parseInt(hex[1] + hex[1], 16)
            g = parseInt(hex[2] + hex[2], 16)
            b = parseInt(hex[3] + hex[3], 16)
        } else if (hex.length === 7) {
            r = parseInt(hex.slice(1, 3), 16)
            g = parseInt(hex.slice(3, 5), 16)
            b = parseInt(hex.slice(5, 7), 16)
        }
        return `rgba(${r}, ${g}, ${b}, ${opacity})`
    }

    const subtleTint = hexToRGBA(theme.primaryColor, 0.04) // Very subtle 4% tint

    // 1. Fetch Sacraments
    const supabase = await createClient()
    const { data: sacramentsData } = await supabase
        .from('sacraments')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('is_active', true)
        .order('type', { ascending: true })

    const sacraments = sacramentsData || []

    // 2. Fetch Announcements
    const { data: announcementsData } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('type', 'announcement')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5)

    const announcements = announcementsData || []

    // 3. Fetch News
    const { data: newsData } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('type', 'news')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(3)

    const news = newsData || []

    // 4. Fetch Masses
    const { data: massesData } = await supabase
        .from('masses')
        .select('*')
        .eq('parish_id', parish.id)
        .order('day_of_week', { ascending: true })
        .order('time', { ascending: true })

    const masses = massesData || []

    // 5. Fetch Parish Schedules (Rich Text)
    const { data: schedulesData } = await supabase
        .from('parish_schedules')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('is_active', true)

    const schedules = schedulesData || []
    const massSchedule = schedules.find(s => s.type === 'mass')
    const officeSchedule = schedules.find(s => s.type === 'office')
    const confessionSchedule = schedules.find(s => s.type === 'confession')

    // 6. Fetch Adoration Slots if needed
    const hasAdoration = page.content?.sections?.some(s => s.type === 'adoration')
    const adorationSlots = hasAdoration ? await getAdorationGrid(parish.id) : []

    // 7. Fetch Intentions if needed
    const hasPrayerWall = page.content?.sections?.some(s => s.type === 'prayer_wall')
    const intentions = hasPrayerWall ? await getIntentions(parish.id) : []

    // 8. Get current user for interactive features
    const { data: { user: currentUser } } = await supabase.auth.getUser()

    // Counter for sections that are not hero to handle alternating backgrounds
    let contentSectionIndex = 0

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            {page.content?.sections?.map((section) => {
                const config = SECTIONS_CONFIG[section.type]
                // ... (rest of logic is inside map function, just removing the wrapper)
                const sContent = section.content || {}

                const isHero = section.type === 'hero'
                if (!isHero) contentSectionIndex++

                // Use the explicit background setting if available, otherwise fallback to old alternating logic
                let sectionBg = undefined
                let isPrimaryBg = false

                if (section.background === 'primary') {
                    sectionBg = theme.primaryColor
                    isPrimaryBg = true
                } else if (section.background === 'subtle') {
                    sectionBg = subtleTint
                } else if (section.background === 'default' || (!section.background && !isHero && contentSectionIndex % 2 === 0)) {
                    // Stay white or use default subtle if it was alternating
                    if (!section.background && contentSectionIndex % 2 === 0) sectionBg = subtleTint
                }

                // 1. Hero Section
                if (section.type === 'hero') {
                    const bgImage = sContent.backgroundImage
                    return (
                        <section
                            key={section.id}
                            className={cn(
                                "relative px-6 text-center text-white overflow-hidden flex items-center justify-center",
                                sContent.isSmall ? "min-h-[60vh] py-32" : "min-h-screen"
                            )}
                            style={{
                                backgroundColor: !bgImage ? theme.primaryColor : undefined,
                                backgroundImage: bgImage ? `url(${bgImage})` : undefined,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center center',
                            }}
                        >
                            <div
                                className="absolute inset-0 bg-black z-0"
                                style={{ opacity: (sContent.overlayOpacity ?? 50) / 100 }}
                            ></div>
                            <div className="relative z-10 max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in duration-700">
                                <h1
                                    className="text-5xl md:text-8xl font-black tracking-tight leading-tight"
                                    style={{
                                        fontFamily: theme.primaryFont,
                                        fontSize: sContent.titleSize ? `clamp(2.5rem, ${sContent.titleSize}rem, 12rem)` : undefined
                                    }}
                                >
                                    {sContent.title || page.title}
                                </h1>
                                <p
                                    className="text-xl md:text-3xl opacity-90 font-light max-w-2xl mx-auto leading-relaxed"
                                    style={{
                                        fontFamily: theme.secondaryFont,
                                        fontSize: sContent.subtitleSize ? `${sContent.subtitleSize}rem` : undefined
                                    }}
                                >
                                    {sContent.subtitle || parish.name}
                                </p>
                                <div className="pt-10 flex flex-col md:flex-row gap-4 justify-center items-center">
                                    <a
                                        href={sContent.buttonLink || '#'}
                                        className="inline-block bg-white px-12 py-5 rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all text-xl"
                                        style={{ color: theme.primaryColor }}
                                    >
                                        {sContent.buttonText || 'Zistiť viac'}
                                    </a>
                                    {sContent.button2Text && (
                                        <a
                                            href={sContent.button2Link || '#'}
                                            className="inline-block bg-white/20 backdrop-blur-md border border-white/30 px-12 py-5 rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all text-xl text-white hover:bg-white/30"
                                        >
                                            {sContent.button2Text}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </section>
                    )
                }

                // 2. About Summary
                if (section.type === 'about_summary') {
                    return (
                        <section key={section.id} className="py-24 px-6 border-b border-slate-100" style={{ backgroundColor: sectionBg || 'white' }}>
                            <div className="max-w-4xl mx-auto space-y-10 text-center">
                                <div className="inline-block px-5 py-2 rounded-full bg-slate-50 text-sm font-bold uppercase tracking-widest" style={{ color: theme.primaryColor }}>
                                    {sContent.title || 'O nás'}
                                </div>
                                <div
                                    className="text-2xl md:text-5xl font-serif text-slate-800 leading-relaxed italic"
                                    style={{ fontFamily: theme.primaryFont }}
                                >
                                    "{sContent.content || 'Doplňte text o vašej farnosti...'}"
                                </div>
                            </div>
                        </section>
                    )
                }

                // 3. Features / Important Info
                if (section.type === 'features') {
                    const items = sContent.items || []
                    return (
                        <section key={section.id} className="py-24 px-6" style={{ backgroundColor: sectionBg || '#fcfcfc' }}>
                            <div className="max-w-6xl mx-auto space-y-16">
                                <div className="text-center space-y-4">
                                    <h2 className="text-4xl md:text-5xl font-bold text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                                        {sContent.title || 'Dôležité informácie'}
                                    </h2>
                                    <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {items.map((item: any, i: number) => (
                                        <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
                                            <div className="w-14 h-14 rounded-2xl mb-6 flex items-center justify-center bg-slate-50 group-hover:scale-110 transition-transform" style={{ color: theme.primaryColor }}>
                                                <CheckCircle2 className="w-8 h-8" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 mb-3">{item.label}</h3>
                                            <p className="text-slate-600 text-lg leading-relaxed">{item.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )
                }

                // 4. Sacraments List
                if (section.type === 'sacraments_list') {
                    return (
                        <SacramentsSection
                            key={section.id}
                            title={sContent.title}
                            sacraments={sacraments}
                            mode={sContent.mode || 'all'}
                            selectedType={sContent.type}
                            selectedTypes={sContent.selectedTypes || []}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 5. Announcements Section
                if (section.type === 'announcements') {
                    return (
                        <AnnouncementsSection
                            key={section.id}
                            title={sContent.title}
                            announcements={announcements}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 6. News Section
                if (section.type === 'news_section') {
                    return (
                        <NewsSection
                            key={section.id}
                            title={sContent.title}
                            news={news}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 7. Schedule Section (Mass Times)
                if (section.type === 'mass_times' || section.type === 'parish_schedule') {
                    return (
                        <ScheduleSection
                            key={section.id}
                            title={sContent.title || 'Farský rozvrh'}
                            masses={masses}
                            massesNote={massSchedule?.description ?? undefined}
                            officeHours={officeSchedule?.content}
                            officeHoursNote={officeSchedule?.description ?? undefined}
                            confessions={confessionSchedule?.content}
                            confessionsNote={confessionSchedule?.description ?? undefined}
                            showMasses={sContent.showMasses !== false}
                            showOffice={sContent.showOffice !== false}
                            showConfessions={sContent.showConfessions !== false}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 8. Liturgical Calendar
                if (section.type === 'liturgical_calendar') {
                    return (
                        <LiturgicalCalendar
                            key={section.id}
                            title={sContent.title || 'Liturgický kalendár'}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 9. FAQ Section
                if (section.type === 'faq') {
                    return (
                        <FAQSection
                            key={section.id}
                            title={sContent.title || 'Časté otázky'}
                            items={sContent.items || []}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 10. Gallery Grid
                if (section.type === 'gallery_grid' || section.type === 'gallery') {
                    return (
                        <GalleryGrid
                            key={section.id}
                            title={sContent.title || 'Galéria'}
                            items={sContent.items || []}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 11. Donation Options
                if (section.type === 'donation_options' || section.type === 'donate') {
                    return (
                        <DonationSection
                            key={section.id}
                            title={sContent.title || 'Možnosti podpory'}
                            description={sContent.description}
                            iban={sContent.iban || parish.settings?.iban}
                            bic={sContent.bic || parish.settings?.bic}
                            bankName={sContent.bankName || parish.settings?.bankName}
                            qrCodeUrl={sContent.qrCodeUrl}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 12. Newsletter Form
                if (section.type === 'newsletter_form') {
                    return (
                        <NewsletterSection
                            key={section.id}
                            title={sContent.title}
                            subtitle={sContent.subtitle}
                            parishId={parish.id}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 13. Reservations
                if (section.type === 'reservations') {
                    const isSpecificMode = sContent.mode === 'specific'
                    return (
                        <ReservationSection
                            key={section.id}
                            parishId={parish.id}
                            title={sContent.title}
                            description={sContent.description}
                            typeId={isSpecificMode ? sContent.typeId : undefined}
                            priestIds={isSpecificMode && sContent.priestIds ? sContent.priestIds : undefined}
                            roomIds={isSpecificMode && sContent.roomIds ? sContent.roomIds : undefined}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 14. Adoration Grid
                if (section.type === 'adoration') {
                    return (
                        <PublicAdorationSection
                            key={section.id}
                            parishId={parish.id}
                            title={sContent.title}
                            description={sContent.description}
                            slots={adorationSlots}
                            theme={theme}
                            background={sectionBg}
                        />
                    )
                }

                // 15. Rich Text / Custom Content
                if (section.type === 'rich_text') {
                    return (
                        <section
                            key={section.id}
                            className={cn(
                                "py-24 px-6 border-b border-slate-100 last:border-0",
                                isPrimaryBg ? "text-white" : "text-slate-800"
                            )}
                            style={{ backgroundColor: sectionBg || 'white' }}
                        >
                            <div className="max-w-4xl mx-auto space-y-8">
                                {sContent.title && (
                                    <h2
                                        className={cn("text-4xl font-bold mb-8", isPrimaryBg ? "text-white" : "text-slate-900")}
                                        style={{ fontFamily: theme.primaryFont }}
                                    >
                                        {sContent.title}
                                    </h2>
                                )}
                                <div
                                    className={cn(
                                        "prose max-w-none text-xl leading-relaxed",
                                        isPrimaryBg ? "prose-invert text-white/90" : "prose-slate text-slate-600"
                                    )}
                                    style={{ fontFamily: theme.secondaryFont }}
                                    dangerouslySetInnerHTML={{ __html: sContent.content || '' }}
                                />
                            </div>
                        </section>
                    )
                }

                if (section.type === 'prayer_wall') {
                    return (
                        <section
                            key={section.id}
                            id={section.id}
                            className="relative"
                            style={{ backgroundColor: sectionBg || 'white' }}
                        >
                            <PrayerWall
                                parishId={parish.id}
                                initialIntentions={intentions as any[]}
                                userId={currentUser?.id}
                                title={sContent.title || 'Modlitbová stena'}
                                description={sContent.description}
                                theme={theme}
                                isPrimaryBg={isPrimaryBg}
                            />
                        </section>
                    )
                }

                // Fallback for others
                return (
                    <section key={section.id} className="py-24 px-6 border-b border-slate-100 last:border-0" style={{ backgroundColor: sectionBg || 'white' }}>
                        <div className="max-w-4xl mx-auto space-y-8">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center" style={{ color: theme.primaryColor }}>
                                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
                                        <Info className="w-4 h-4" />
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-4xl font-bold text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                                        {sContent.title || config?.label || section.type}
                                    </h2>
                                    <p className="text-sm text-slate-500 uppercase font-bold tracking-widest mt-1">
                                        Sekcia webstránky
                                    </p>
                                </div>
                            </div>

                            <div className="prose prose-slate max-w-none text-xl text-slate-600 leading-relaxed" style={{ fontFamily: theme.secondaryFont }}>
                                <div className="grid gap-6">
                                    {Object.keys(sContent).filter(k => k !== 'title' && k !== 'items').map(key => (
                                        <div key={key} className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                                            <span className="block text-xs font-bold uppercase text-slate-400 mb-2 tracking-wider">{key}</span>
                                            <div className="text-slate-700">
                                                {typeof sContent[key] === 'string' ? sContent[key] : JSON.stringify(sContent[key])}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {Object.keys(sContent).length <= 1 && !sContent.items && (
                                    <div className="mt-8 p-16 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 text-center italic text-slate-400">
                                        Obsah sekcie "{config?.label}" bude doplnený čoskoro cez administráciu.
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                )
            })}
        </div>
    )
}
