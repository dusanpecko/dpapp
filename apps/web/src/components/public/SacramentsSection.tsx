'use client'

import { Droplet, Flame, Heart, Cross, UserPlus, Anchor, HelpingHand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { useParams, usePathname } from 'next/navigation'
import { useState } from 'react'

// Shared configuration for icons and gradients
const SACRAMENT_CONFIG: Record<string, {
    label: string
    shortLabel: string
    icon: any
    gradient: string
    iconBg: string
}> = {
    baptism: {
        label: 'Sviatosť krstu',
        shortLabel: 'Krst',
        icon: Droplet,
        gradient: 'from-blue-500/10 to-cyan-500/5',
        iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500'
    },
    confirmation: {
        label: 'Sviatosť birmovania',
        shortLabel: 'Birmovka',
        icon: Flame,
        gradient: 'from-orange-500/10 to-red-500/5',
        iconBg: 'bg-gradient-to-br from-orange-500 to-red-500'
    },
    eucharist: {
        label: 'Sviatosť Oltárna',
        shortLabel: 'Eucharistia',
        icon: Heart,
        gradient: 'from-amber-500/10 to-yellow-500/5',
        iconBg: 'bg-gradient-to-br from-amber-500 to-yellow-500'
    },
    penance: {
        label: 'Sviatosť zmierenia',
        shortLabel: 'Spoveď',
        icon: Cross,
        gradient: 'from-purple-500/10 to-indigo-500/5',
        iconBg: 'bg-gradient-to-br from-purple-500 to-indigo-500'
    },
    anointing: {
        label: 'Pomazanie chorých',
        shortLabel: 'Pomazanie',
        icon: HelpingHand,
        gradient: 'from-emerald-500/10 to-teal-500/5',
        iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500'
    },
    orders: {
        label: 'Sviatosť kňazstva',
        shortLabel: 'Kňazstvo',
        icon: UserPlus,
        gradient: 'from-slate-600/10 to-slate-800/5',
        iconBg: 'bg-gradient-to-br from-slate-600 to-slate-800'
    },
    matrimony: {
        label: 'Sviatosť manželstva',
        shortLabel: 'Manželstvo',
        icon: Anchor,
        gradient: 'from-rose-500/10 to-pink-500/5',
        iconBg: 'bg-gradient-to-br from-rose-500 to-pink-500'
    }
}

interface SacramentsSectionProps {
    title?: string
    sacraments: any[]
    mode?: 'all' | 'custom' | 'single'
    selectedType?: string
    selectedTypes?: string[]
    background?: string
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function SacramentsSection({
    title,
    sacraments,
    mode = 'all',
    selectedType,
    selectedTypes = [],
    theme,
    background
}: SacramentsSectionProps) {
    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

    // Filter sacraments based on mode
    const displaySacraments = sacraments.filter(s => {
        if (mode === 'single') return s.type === selectedType
        if (mode === 'custom') return selectedTypes.includes(s.type)
        return true
    })

    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    return (
        <section
            className="py-24 px-6 overflow-hidden"
            id="sacraments"
            style={{ backgroundColor: background }}
        >
            <div className="max-w-7xl mx-auto space-y-20">
                {title && (
                    <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <h2 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                            {title}
                        </h2>
                        <div className="w-24 h-1.5 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
                    {displaySacraments.map((sacrament) => {
                        const type = sacrament.type
                        const config = SACRAMENT_CONFIG[type] || SACRAMENT_CONFIG.baptism
                        const Icon = config.icon

                        return (
                            <Link
                                key={sacrament.id}
                                href={`${sitePrefix}/sviatosti/${type}`}
                                className="group relative"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

                                <div className="relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 h-full flex flex-col items-start overflow-hidden">
                                    <div
                                        className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${config.iconBg} text-white overflow-hidden`}
                                    >
                                        {sacrament.icon && !imageErrors[sacrament.id] ? (
                                            <div className="relative w-full h-full p-3">
                                                <Image
                                                    src={sacrament.icon}
                                                    alt={sacrament.title || config.shortLabel}
                                                    fill
                                                    className="object-contain"
                                                    onError={() => setImageErrors(prev => ({ ...prev, [sacrament.id]: true }))}
                                                />
                                            </div>
                                        ) : (
                                            <Icon className="w-8 h-8" />
                                        )}
                                    </div>

                                    <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-slate-800 transition-colors">
                                        {sacrament.title || config.label}
                                    </h3>

                                    <p className="text-slate-500 text-lg leading-relaxed line-clamp-3 mb-8">
                                        {sacrament.description || 'Viac informácií o vysluhovaní tejto sviatosti v našej farnosti.'}
                                    </p>

                                    <div className="mt-auto flex items-center gap-2 font-bold text-sm uppercase tracking-widest" style={{ color: theme.primaryColor }}>
                                        Viac informácií
                                        <div className="w-8 h-0.5 rounded-full transition-all group-hover:w-12" style={{ backgroundColor: theme.primaryColor }}></div>
                                    </div>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
