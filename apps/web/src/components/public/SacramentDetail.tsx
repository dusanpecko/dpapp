'use client'

import { useState } from 'react'
import {
    Droplet,
    Shield,
    Crown,
    HeartHandshake,
    UserCheck,
    Users,
    ArrowLeft,
    Info,
    ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { PlateContentRenderer } from './PlateContentRenderer'
import { cn } from '@/lib/utils'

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
        shortLabel: 'Birmovanie',
        icon: Shield,
        gradient: 'from-red-500/10 to-orange-500/5',
        iconBg: 'bg-gradient-to-br from-red-500 to-orange-500'
    },
    eucharist: {
        label: 'Sviatosť eucharistie',
        shortLabel: 'Eucharistia',
        icon: Crown,
        gradient: 'from-amber-500/10 to-yellow-500/5',
        iconBg: 'bg-gradient-to-br from-amber-500 to-yellow-500'
    },
    penance: {
        label: 'Sviatosť zmierenia',
        shortLabel: 'Spoveď',
        icon: HeartHandshake,
        gradient: 'from-purple-500/10 to-violet-500/5',
        iconBg: 'bg-gradient-to-br from-purple-500 to-violet-500'
    },
    anointing: {
        label: 'Sviatosť pomazania chorých',
        shortLabel: 'Pomazanie',
        icon: (props: any) => (
            <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        ),
        gradient: 'from-emerald-500/10 to-green-500/5',
        iconBg: 'bg-gradient-to-br from-emerald-500 to-green-500'
    },
    orders: {
        label: 'Sviatosť kňazstva',
        shortLabel: 'Kňazstvo',
        icon: UserCheck,
        gradient: 'from-slate-500/10 to-gray-500/5',
        iconBg: 'bg-gradient-to-br from-slate-600 to-gray-500'
    },
    matrimony: {
        label: 'Sviatosť manželstva',
        shortLabel: 'Manželstvo',
        icon: Users,
        gradient: 'from-pink-500/10 to-rose-500/5',
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-500'
    },
    marriage: {
        label: 'Sviatosť manželstva',
        shortLabel: 'Manželstvo',
        icon: Users,
        gradient: 'from-pink-500/10 to-rose-500/5',
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-500'
    },
    first_communion: {
        label: 'Prvé sväté prijímanie',
        shortLabel: 'Prijímanie',
        icon: Crown,
        gradient: 'from-amber-600/10 to-yellow-600/5',
        iconBg: 'bg-gradient-to-br from-amber-600 to-yellow-600'
    },
}

interface FAQItem {
    id: string
    question: string
    answer: string
}

interface SacramentDetailProps {
    sacrament: any
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function SacramentDetail({ sacrament, theme }: SacramentDetailProps) {
    const [expandedFaq, setExpandedFaq] = useState<string | null>(null)
    const config = SACRAMENT_CONFIG[sacrament.type] || SACRAMENT_CONFIG.baptism
    const Icon = config.icon
    const faqs: FAQItem[] = sacrament.faq || []

    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Header */}
            <div className="relative h-[40vh] md:h-[60vh] overflow-hidden">
                {sacrament.image_url ? (
                    <Image
                        src={sacrament.image_url}
                        alt={sacrament.title}
                        fill
                        className="object-cover"
                        priority
                    />
                ) : (
                    <div className="w-full h-full bg-slate-50"></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-black/20"></div>

                <div className="absolute top-8 left-8 z-20">
                    <Button
                        asChild
                        variant="ghost"
                        className="bg-white/80 backdrop-blur-md rounded-full px-6 hover:bg-white transition-all shadow-sm border border-slate-200/50"
                    >
                        <Link href={`${sitePrefix}/`}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Späť na úvod
                        </Link>
                    </Button>
                </div>

                <div className="absolute bottom-12 left-0 right-0 px-6">
                    <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-end gap-6 md:gap-10">
                        <div className={`w-32 h-32 md:w-44 md:h-44 rounded-[3rem] flex items-center justify-center shadow-2xl ${config.iconBg} text-white shrink-0 -mb-6 md:-mb-10 border-4 border-white overflow-hidden`}>
                            {sacrament.icon ? (
                                <div className="relative w-full h-full p-6 md:p-8">
                                    <Image
                                        src={sacrament.icon}
                                        alt={sacrament.title || config.shortLabel}
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                            ) : (
                                <Icon className="w-16 h-16 md:w-24 md:h-24" />
                            )}
                        </div>
                        <div className="mb-6 md:mb-0 space-y-2">
                            <h1 className="text-4xl md:text-7xl font-bold text-slate-900 leading-tight tracking-tight" style={{ fontFamily: theme.primaryFont }}>
                                {sacrament.title || config.shortLabel}
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-slate-900 text-white text-xs font-bold uppercase tracking-widest rounded-full">Sviatosť</span>
                                <p className="text-xl md:text-2xl text-slate-600 font-medium">{config.label}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-4xl mx-auto px-6 py-24 md:py-32">
                <div className="space-y-24">
                    {sacrament.description && (
                        <div className="p-10 md:p-14 bg-slate-50 rounded-[3.5rem] border border-slate-100 italic text-slate-700 text-2xl md:text-3xl leading-relaxed relative">
                            <Info className="absolute top-8 left-8 w-8 h-8 opacity-10" />
                            <span className="relative z-10 block indent-8">
                                {sacrament.description}
                            </span>
                        </div>
                    )}

                    <div className="max-w-none">
                        <PlateContentRenderer
                            content={sacrament.content}
                            theme={{
                                primaryColor: theme.primaryColor,
                                secondaryFont: theme.secondaryFont
                            }}
                        />
                        {(!sacrament.content || sacrament.content.length === 0) && (
                            <div className="py-20 text-center space-y-4 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
                                <Info className="w-12 h-12 mx-auto text-slate-300" />
                                <p className="text-slate-400 text-xl italic px-10">Podrobné informácie o tejto sviatosti momentálne pripravujeme.</p>
                            </div>
                        )}
                    </div>

                    {/* FAQ Section */}
                    {faqs.length > 0 && (
                        <div className="space-y-12">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-1 bg-slate-900 rounded-full"></div>
                                <h2 className="text-3xl md:text-4xl font-bold text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                                    Často kladené otázky
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {faqs.map((faq) => {
                                    const isExpanded = expandedFaq === faq.id
                                    return (
                                        <div
                                            key={faq.id}
                                            className={cn(
                                                "rounded-[2.5rem] border transition-all duration-300 overflow-hidden",
                                                isExpanded
                                                    ? "bg-slate-50 border-slate-200 shadow-sm"
                                                    : "bg-white border-slate-100 hover:border-slate-200"
                                            )}
                                        >
                                            <button
                                                onClick={() => setExpandedFaq(isExpanded ? null : faq.id)}
                                                className="w-full text-left p-6 md:p-8 flex items-center justify-between gap-4 group"
                                            >
                                                <span className={cn(
                                                    "text-lg md:text-xl font-bold transition-colors",
                                                    isExpanded ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"
                                                )}>
                                                    {faq.question}
                                                </span>
                                                <div className={cn(
                                                    "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                                                    isExpanded ? "bg-slate-900 text-white rotate-180" : "bg-slate-100 text-slate-400"
                                                )}>
                                                    <ChevronDown className="w-5 h-5" />
                                                </div>
                                            </button>
                                            <div className={cn(
                                                "px-6 md:px-8 overflow-hidden transition-all duration-300 ease-in-out",
                                                isExpanded ? "pb-8 opacity-100" : "max-h-0 opacity-0"
                                            )}>
                                                <div className="text-slate-600 text-lg md:text-xl leading-relaxed pt-2 border-t border-slate-200/50">
                                                    {faq.answer}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {(sacrament.cta_label && sacrament.cta_link) && (
                        <div className="mt-16 p-10 rounded-[3rem] bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden relative group shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative z-10 text-center md:text-left space-y-2">
                                <h3 className="text-2xl font-bold">{sacrament.cta_title || 'Máte ďalšie otázky?'}</h3>
                                <p className="text-slate-400">{sacrament.cta_description || 'Radi vám pomôžeme s prípravou alebo vysvetlíme detaily.'}</p>
                            </div>
                            <Button
                                asChild
                                className="relative z-10 rounded-full px-10 py-8 text-lg font-bold hover:scale-105 transition-transform shrink-0"
                                style={{ backgroundColor: theme.primaryColor }}
                            >
                                <a href={sacrament.cta_link} target="_blank" rel="noopener noreferrer">
                                    {sacrament.cta_label}
                                </a>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
