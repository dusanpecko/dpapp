'use client'

import { Newspaper, ArrowRight, Calendar, User, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Image from 'next/image'
import { useState } from 'react'
import { Input } from '@/components/ui/input'

interface NewsPageContentProps {
    news: any[]
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function NewsPageContent({ news, theme }: NewsPageContentProps) {
    const params = useParams()
    const pathname = usePathname()
    const siteSlug = params?.site as string
    const [searchQuery, setSearchQuery] = useState('')

    // Only prefix with /sites/[slug] if we are currently on a /sites/ path (multi-tenant root preview)
    const isPreview = pathname?.startsWith('/sites/')
    const sitePrefix = isPreview && siteSlug ? `/sites/${siteSlug}` : ''

    const filteredNews = news.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const featured = filteredNews.slice(0, 2)
    const archive = filteredNews.slice(2)

    return (
        <div className="space-y-20 pb-20">
            {/* Header / Search */}
            <section className="pt-20 px-6">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                        <div className="space-y-4">
                            <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight" style={{ fontFamily: theme.primaryFont }}>
                                Aktuality
                            </h1>
                            <p className="text-slate-500 text-xl max-w-2xl font-medium">
                                Zpravodajstvo a dôležité udalosti zo života nášho farského spoločenstva.
                            </p>
                        </div>
                        <div className="w-full md:w-80 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <Input
                                placeholder="Hľadať v článkoch..."
                                className="pl-12 h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-slate-900 transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Section (Výber) */}
            {featured.length > 0 && (
                <section className="px-6">
                    <div className="max-w-6xl mx-auto space-y-8">
                        <div className="flex items-center gap-3">
                            <div className="h-1 w-12 rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Výber redakcie</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {featured.map((item, idx) => (
                                <Link
                                    key={item.id}
                                    href={`${sitePrefix}/aktuality/${item.slug}`}
                                    className={`group relative overflow-hidden rounded-[3rem] bg-slate-900 shadow-2xl transition-all duration-700 hover:shadow-blue-500/10 ${idx === 0 ? 'md:col-span-2 aspect-[16/10] md:aspect-auto' : 'aspect-video'}`}
                                >
                                    {item.featured_image && (
                                        <Image
                                            src={item.featured_image}
                                            alt={item.title}
                                            fill
                                            className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
                                        />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
                                    <div className="absolute bottom-0 left-0 p-8 md:p-12 space-y-4 w-full">
                                        <div className="flex items-center gap-3 text-white/60 text-xs font-bold uppercase tracking-widest">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(item.published_at || item.created_at)}
                                        </div>
                                        <h3 className={`font-black text-white leading-tight group-hover:text-blue-300 transition-colors ${idx === 0 ? 'text-2xl md:text-5xl' : 'text-xl md:text-2xl'}`} style={{ fontFamily: theme.primaryFont }}>
                                            {item.title}
                                        </h3>
                                        <div className="pt-2">
                                            <Button size="sm" className="rounded-full px-6 bg-white/20 backdrop-blur-md text-white hover:bg-white text-slate-900 font-bold transition-all border border-white/30">
                                                Čítať článok
                                                <ArrowRight className="ml-2 w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Archive Section */}
            {archive.length > 0 && (
                <section className="px-6">
                    <div className="max-w-6xl mx-auto space-y-12">
                        <div className="flex items-center gap-3">
                            <div className="h-1 w-12 rounded-full bg-slate-200"></div>
                            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Archív noviniek</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {archive.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`${sitePrefix}/aktuality/${item.slug}`}
                                    className="group bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm transition-all duration-500 hover:shadow-lg flex flex-col"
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
                                    </div>
                                    <div className="p-6 space-y-4 flex-1 flex flex-col">
                                        <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {formatDate(item.published_at || item.created_at)}
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                                            {item.title}
                                        </h3>
                                        <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                                            {item.excerpt || 'Zistite viac o tejto novinke...'}
                                        </p>
                                        <div className="pt-4 mt-auto border-t border-slate-50 flex items-center justify-between text-xs font-bold text-slate-400">
                                            <span className="group-hover:text-slate-900 transition-colors">Čítať viac</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {filteredNews.length === 0 && (
                <div className="max-w-6xl mx-auto px-6 py-20 text-center space-y-6">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                        <Search className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-slate-900">Nenašli sa žiadne výsledky</h3>
                        <p className="text-slate-500">Skúste zadať iný vyhľadávací termín alebo vymažte filter.</p>
                    </div>
                    <Button variant="outline" className="rounded-full" onClick={() => setSearchQuery('')}>
                        Zrušiť filter
                    </Button>
                </div>
            )}
        </div>
    )
}
