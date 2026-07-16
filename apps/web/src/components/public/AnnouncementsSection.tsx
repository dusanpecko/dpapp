'use client'

import { Megaphone, ArrowRight, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Image from 'next/image'
import { useState } from 'react'

interface AnnouncementsSectionProps {
    title?: string
    announcements: any[]
    background?: string
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function AnnouncementsSection({ title, announcements, theme, background }: AnnouncementsSectionProps) {
    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})
    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    const latestAnnouncement = announcements && announcements.length > 0 ? announcements[0] : null
    const hasFeaturedImage = latestAnnouncement && latestAnnouncement.featured_image

    return (
        <section
            className="py-20 px-6"
            style={{ backgroundColor: background || '#f8fafc' }}
        >
            <div className="max-w-6xl mx-auto">
                <div className={`relative bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border border-slate-100 flex flex-col md:flex-row items-center gap-8 md:gap-16 overflow-hidden group transition-all duration-500`}>

                    {/* Featured image as background if available */}
                    {(hasFeaturedImage && !imageErrors[`bg-${latestAnnouncement.id}`]) && (
                        <div className="absolute inset-0 z-0">
                            <Image
                                src={latestAnnouncement.featured_image}
                                alt=""
                                fill
                                className="object-cover opacity-10 group-hover:opacity-20 transition-opacity duration-700"
                                onError={() => setImageErrors(prev => ({ ...prev, [`bg-${latestAnnouncement.id}`]: true }))}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"></div>
                        </div>
                    )}

                    {/* Decorative background element (fallback if no image or image error) */}
                    {(!hasFeaturedImage || imageErrors[`bg-${latestAnnouncement.id}`]) && (
                        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50 group-hover:scale-110 transition-transform duration-700"></div>
                    )}

                    <div className="relative z-10 flex-1 space-y-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 text-sm font-bold uppercase tracking-wider">
                            <Megaphone className="w-4 h-4" />
                            {title || 'Farské oznamy'}
                        </div>

                        {latestAnnouncement ? (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
                                    <Calendar className="w-4 h-4 text-blue-500" />
                                    {formatDate(latestAnnouncement.published_at || latestAnnouncement.created_at)}
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                                    {latestAnnouncement.title}
                                </h2>
                                <p className="text-slate-600 text-lg md:text-xl leading-relaxed line-clamp-3">
                                    {latestAnnouncement.excerpt || 'Prečítajte si najnovšie oznamy z našej farnosti.'}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                                    Zostaňte v obraze
                                </h2>
                                <p className="text-slate-600 text-lg md:text-xl leading-relaxed">
                                    Pravidelne uverejňujeme dôležité informácie o živote v našej farnosti.
                                </p>
                            </div>
                        )}

                        <div className="pt-4">
                            <Link href={`${sitePrefix}/oznamy`}>
                                <Button
                                    size="lg"
                                    className="rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-xl transition-all"
                                    style={{ backgroundColor: theme.primaryColor }}
                                >
                                    Zobraziť všetky oznamy
                                    <ArrowRight className="ml-2 w-5 h-5" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="relative z-10 w-full md:w-auto flex justify-center">
                        <div className="p-4 bg-slate-50 rounded-[2.5rem] rotate-3 group-hover:rotate-0 transition-transform duration-500 shadow-inner">
                            <div className={`w-32 h-32 md:w-48 md:h-48 rounded-[2rem] flex items-center justify-center text-white shadow-lg overflow-hidden`} style={{ backgroundColor: theme.primaryColor }}>
                                {latestAnnouncement?.icon && !imageErrors[`icon-${latestAnnouncement.id}`] ? (
                                    <div className="relative w-full h-full p-6 md:p-8 bg-white">
                                        <Image
                                            src={latestAnnouncement.icon}
                                            alt=""
                                            fill
                                            className="object-contain"
                                            onError={() => setImageErrors(prev => ({ ...prev, [`icon-${latestAnnouncement.id}`]: true }))}
                                        />
                                    </div>
                                ) : (latestAnnouncement?.featured_image && !imageErrors[`img-${latestAnnouncement.id}`]) ? (
                                    <div className="relative w-full h-full">
                                        <Image
                                            src={latestAnnouncement.featured_image}
                                            alt={latestAnnouncement.title}
                                            fill
                                            className="object-cover"
                                            onError={() => setImageErrors(prev => ({ ...prev, [`img-${latestAnnouncement.id}`]: true }))}
                                        />
                                    </div>
                                ) : (
                                    <Megaphone className="w-16 h-16 md:w-24 md:h-24" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
