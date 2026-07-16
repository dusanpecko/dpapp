'use client'

import { Newspaper, ArrowRight, Calendar, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Image from 'next/image'
import { useState } from 'react'

interface NewsSectionProps {
    title?: string
    news: any[]
    background?: string
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function NewsSection({ title, news, theme, background }: NewsSectionProps) {
    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})
    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    const featuredNews = news && news.length > 0 ? news.slice(0, 2) : []

    if (featuredNews.length === 0) return null

    return (
        <section
            className="py-24 px-6"
            style={{ backgroundColor: background }}
        >
            <div className="max-w-6xl mx-auto space-y-16">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-600 text-sm font-bold uppercase tracking-wider">
                            <Newspaper className="w-4 h-4" />
                            {title || 'Aktuality farnosti'}
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                            Sledujte život <br /> v našej farnosti
                        </h2>
                    </div>
                    <Link href={`${sitePrefix}/aktuality`}>
                        <Button variant="outline" className="rounded-full px-8 py-6 border-2 font-bold hover:bg-slate-50 transition-all">
                            Všetky aktuality
                            <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {featuredNews.map((item, idx) => (
                        <Link
                            key={item.id}
                            href={`${sitePrefix}/aktuality/${item.slug}`}
                            className={`group relative flex flex-col h-full bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 ${idx === 0 ? 'md:col-span-2 md:flex-row' : ''}`}
                        >
                            <div className={`relative ${idx === 0 ? 'md:w-1/2 h-64 md:h-auto' : 'h-64'} overflow-hidden`}>
                                {item.featured_image && !imageErrors[`img-${item.id}`] ? (
                                    <Image
                                        src={item.featured_image}
                                        alt={item.title}
                                        fill
                                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                                        onError={() => setImageErrors(prev => ({ ...prev, [`img-${item.id}`]: true }))}
                                    />
                                ) : (
                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                                        <Newspaper className="w-12 h-12 text-slate-300" />
                                    </div>
                                )}
                                {item.icon && !imageErrors[`icon-${item.id}`] && (
                                    <div className="absolute top-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl p-2.5 shadow-lg flex items-center justify-center">
                                        <Image
                                            src={item.icon}
                                            alt=""
                                            fill
                                            className="object-contain p-2.5"
                                            onError={() => setImageErrors(prev => ({ ...prev, [`icon-${item.id}`]: true }))}
                                        />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <div className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md shadow-sm text-[10px] font-bold uppercase tracking-widest text-slate-900">
                                        Novinka
                                    </div>
                                </div>
                            </div>

                            <div className={`p-8 flex flex-col justify-between ${idx === 0 ? 'md:w-1/2' : 'flex-1'}`}>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-slate-400 text-xs font-bold uppercase tracking-widest">
                                        <Calendar className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
                                        {formatDate(item.published_at || item.created_at)}
                                    </div>
                                    <h3 className={`font-black text-slate-900 group-hover:text-blue-600 transition-colors ${idx === 0 ? 'text-2xl md:text-3xl' : 'text-xl'}`} style={{ fontFamily: theme.primaryFont }}>
                                        {item.title}
                                    </h3>
                                    <p className="text-slate-500 line-clamp-3 leading-relaxed">
                                        {item.excerpt || 'Zistite viac o tejto novinke z našej farnosti...'}
                                    </p>
                                </div>

                                <div className="pt-6 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                                            <User className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-500 tracking-wide">Farský úrad</span>
                                    </div>
                                    <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all duration-300">
                                        <ArrowRight className="w-5 h-5" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
