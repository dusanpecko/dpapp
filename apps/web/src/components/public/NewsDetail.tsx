'use client'

import React from 'react'
import { ArrowLeft, Calendar, User, Share2, Printer, ArrowRight, Headphones, Newspaper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Image from 'next/image'
import { PlateContentRenderer } from './PlateContentRenderer'

interface NewsDetailProps {
    article: any
    recommendedNews: any[]
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function NewsDetail({ article, recommendedNews, theme }: NewsDetailProps) {
    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    if (!article) return null

    return (
        <article className="min-h-screen bg-[#FAF9F6]">
            {/* Hero / Header */}
            <div className="relative w-full h-[60vh] md:h-[70vh] flex items-end overflow-hidden">
                {article.featured_image ? (
                    <Image
                        src={article.featured_image}
                        alt={article.title}
                        fill
                        className="object-cover z-0"
                        priority
                    />
                ) : (
                    <div className="absolute inset-0 bg-slate-100 z-0"></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/40 to-transparent z-10"></div>

                {/* Decorative Icon Background */}
                {article.icon && (
                    <div className="absolute top-20 -right-20 w-96 h-96 opacity-10 z-0 rotate-12">
                        <Image src={article.icon} alt="" fill className="object-contain" />
                    </div>
                )}

                <div className="relative z-20 max-w-4xl mx-auto px-6 pb-12 space-y-8 w-full">
                    <Link href={`${sitePrefix}/aktuality`}>
                        <Button variant="ghost" className="rounded-full bg-white/20 backdrop-blur-md hover:bg-white/40 text-slate-900 font-bold mb-4">
                            <ArrowLeft className="mr-2 w-4 h-4" />
                            Späť na aktuality
                        </Button>
                    </Link>

                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center gap-4 text-slate-500 text-sm font-bold uppercase tracking-widest">
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur-md rounded-full shadow-sm">
                                <Calendar className="w-4 h-4" style={{ color: theme.primaryColor }} />
                                {formatDate(article.published_at || article.created_at)}
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur-md rounded-full shadow-sm">
                                <User className="w-4 h-4 text-slate-400" />
                                Farský úrad
                            </div>
                            {article.icon && (
                                <div className="w-8 h-8 relative bg-white/80 backdrop-blur-md rounded-full p-1.5 shadow-sm">
                                    <Image src={article.icon} alt="" fill className="object-contain p-1.5" />
                                </div>
                            )}
                        </div>
                        <h1 className="text-4xl md:text-7xl font-black text-slate-900 leading-tight tracking-tight" style={{ fontFamily: theme.primaryFont }}>
                            {article.title}
                        </h1>
                        {article.excerpt && (
                            <p className="text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-3xl border-l-4 pl-6" style={{ borderColor: theme.primaryColor }}>
                                {article.excerpt}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="max-w-4xl mx-auto px-6 py-16">
                <div className="flex flex-col md:flex-row gap-16">
                    {/* Main Content */}
                    <div className="flex-1 space-y-12">
                        {/* Audio Player if available */}
                        {article.audio_url && (
                            <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col md:flex-row items-center gap-8 group">
                                <div className="w-20 h-20 rounded-[1.5rem] bg-slate-50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
                                    <Headphones className="w-10 h-10" style={{ color: theme.primaryColor }} />
                                </div>
                                <div className="flex-1 space-y-2 w-full">
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">Zvuková nahrávka k článku</div>
                                    <audio src={article.audio_url} controls className="w-full h-12" />
                                </div>
                            </div>
                        )}

                        <div className="prose prose-slate prose-xl max-w-none">
                            <PlateContentRenderer
                                content={article.content}
                                theme={{ primaryColor: theme.primaryColor, secondaryFont: theme.secondaryFont }}
                            />
                        </div>

                        <hr className="border-slate-100" />

                        {/* Meta / Footer info */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                                    <User className="w-6 h-6 text-slate-400" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-slate-900 tracking-wide">Publikoval Farský úrad</div>
                                    <div className="text-xs text-slate-400">Aktualizované {formatDate(article.updated_at)}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Button variant="outline" size="icon" className="rounded-full shadow-sm" onClick={() => window.print()}>
                                    <Printer className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="icon" className="rounded-full shadow-sm" onClick={() => {
                                    if (navigator.share) {
                                        navigator.share({ title: article.title, url: window.location.href })
                                    }
                                }}>
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recommended Articles Carousel / Grid */}
            {recommendedNews && recommendedNews.length > 0 && (
                <section className="py-24 px-6 bg-slate-50 border-y border-slate-100">
                    <div className="max-w-6xl mx-auto space-y-12">
                        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                            <div className="space-y-3">
                                <div className="inline-block px-4 py-1.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-[0.2em]">
                                    Odporúčané čítanie
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                                    Ďalšie aktuality
                                </h2>
                            </div>
                            <Link href={`${sitePrefix}/aktuality`}>
                                <Button variant="link" className="text-slate-900 font-bold group">
                                    Zobraziť archív
                                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-x-auto pb-8 snap-x">
                            {recommendedNews.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`${sitePrefix}/aktuality/${item.slug}`}
                                    className="snap-start group bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm transition-all duration-500 hover:shadow-xl flex flex-col min-w-[300px]"
                                >
                                    <div className="relative h-48 overflow-hidden">
                                        {item.featured_image ? (
                                            <Image
                                                src={item.featured_image}
                                                alt={item.title}
                                                fill
                                                className="object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-slate-50 flex items-center justify-center">
                                                <Newspaper className="w-10 h-10 text-slate-200" />
                                            </div>
                                        )}
                                        {item.icon && (
                                            <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full p-2 shadow-lg">
                                                <Image src={item.icon} alt="" fill className="object-contain p-2" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-8 space-y-4 flex-1 flex flex-col">
                                        <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {formatDate(item.published_at || item.created_at)}
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2" style={{ fontFamily: theme.primaryFont }}>
                                            {item.title}
                                        </h3>
                                        <div className="pt-4 mt-auto flex items-center justify-between text-xs font-bold text-slate-400">
                                            <span>Čítať viac</span>
                                            <div className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all">
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* CTA / Next steps */}
            <section className="bg-slate-900 py-24 px-6 text-center text-white">
                <div className="max-w-4xl mx-auto space-y-8">
                    <h2 className="text-3xl md:text-5xl font-bold" style={{ fontFamily: theme.primaryFont }}>
                        Zaujímajú vás ďalšie novinky?
                    </h2>
                    <p className="text-lg text-slate-400 max-w-xl mx-auto">
                        Sledujte náš web pravidelne, aby ste nezmeškali žiadne dôležité oznamy a aktuality.
                    </p>
                    <div className="pt-4">
                        <Link href={`${sitePrefix}/aktuality`}>
                            <Button size="lg" className="rounded-full px-10 h-16 text-lg font-bold bg-white text-slate-900 hover:bg-slate-100 shadow-xl">
                                Pozrieť všetky aktuality
                                <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </article>
    )
}
