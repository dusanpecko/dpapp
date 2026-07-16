'use client'

import { useState } from 'react'
import { Megaphone, Calendar, ChevronRight, FileText } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { PlateContentRenderer } from './PlateContentRenderer'
import { cn } from '@/lib/utils'
import { useParams } from 'next/navigation'
import Image from 'next/image'

interface Post {
    id: string
    title: string
    excerpt: string
    content: any
    featured_image?: string
    icon?: string
    audio_url?: string
    published_at: string
    created_at: string
}

interface AnnouncementsPageContentProps {
    announcements: Post[]
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
}

export function AnnouncementsPageContent({ announcements, theme }: AnnouncementsPageContentProps) {
    const [selectedId, setSelectedId] = useState<string | null>(
        announcements && announcements.length > 0 ? announcements[0].id : null
    )

    const selectedPost = announcements.find(a => a.id === selectedId) || announcements[0]

    return (
        <div className="min-h-screen bg-[#FAF9F6] py-12 md:py-20 px-6">
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header */}
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 text-sm font-bold uppercase tracking-wider">
                        <Megaphone className="w-4 h-4" />
                        Aktuálne dianie
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                        Farské oznamy
                    </h1>
                </div>

                {announcements.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-[3rem] shadow-sm border-2 border-dashed border-slate-200">
                        <Megaphone className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-slate-900">Zatiaľ žiadne oznamy</h2>
                        <p className="text-slate-500">Pravidelne kontrolujte túto stránku pre najnovšie informácie.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content (Left) */}
                        <div className="lg:col-span-2 space-y-8">
                            {selectedPost && (
                                <article className="bg-white rounded-[3rem] shadow-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">
                                    {/* Hero Image */}
                                    <div className="relative overflow-visible">
                                        {selectedPost.featured_image ? (
                                            <div className="relative h-[30vh] md:h-[40vh] w-full">
                                                <Image
                                                    src={selectedPost.featured_image}
                                                    alt={selectedPost.title}
                                                    fill
                                                    className="object-cover"
                                                    priority
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/10"></div>
                                            </div>
                                        ) : (
                                            <div className="h-32 bg-slate-50 w-full"></div>
                                        )}

                                        {/* Pictogram Overlay */}
                                        {selectedPost.icon && (
                                            <div className="absolute -bottom-10 left-8 md:left-12 z-20">
                                                <div
                                                    className="w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] bg-white shadow-2xl border-4 border-white flex items-center justify-center overflow-hidden p-4 md:p-6"
                                                    style={{ backgroundColor: 'white' }}
                                                >
                                                    <Image
                                                        src={selectedPost.icon}
                                                        alt="Pictogram"
                                                        width={80}
                                                        height={80}
                                                        className="object-contain"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className={cn(
                                        "p-8 md:p-12 space-y-6 transition-all",
                                        selectedPost.icon ? "pt-16 md:pt-20" : ""
                                    )}>
                                        {/* Audio Player */}
                                        {selectedPost.audio_url && (
                                            <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex flex-col md:flex-row items-center gap-4">
                                                <div
                                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0"
                                                    style={{ backgroundColor: theme.primaryColor }}
                                                >
                                                    <Megaphone className="w-6 h-6" />
                                                </div>
                                                <div className="flex-1 w-full">
                                                    <p className="text-sm font-bold text-slate-900 mb-2 px-1">Zvukový záznam oznamov</p>
                                                    <audio
                                                        controls
                                                        src={selectedPost.audio_url}
                                                        className="w-full h-10"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-3 text-slate-500 font-medium">
                                            <Calendar className="w-5 h-5 text-blue-500" />
                                            {formatDate(selectedPost.published_at || selectedPost.created_at)}
                                        </div>
                                        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                                            {selectedPost.title}
                                        </h2>

                                        <div className="w-20 h-1.5 rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>

                                        <div className="prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-p:text-slate-600 prose-p:leading-relaxed">
                                            <PlateContentRenderer content={selectedPost.content} />
                                        </div>
                                    </div>
                                </article>
                            )}
                        </div>

                        {/* List (Right) */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-slate-900 px-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-slate-400" />
                                Archív oznamov
                            </h3>
                            <div className="space-y-4">
                                {announcements.map((post) => (
                                    <button
                                        key={post.id}
                                        onClick={() => setSelectedId(post.id)}
                                        className={cn(
                                            "w-full text-left p-6 rounded-[2rem] transition-all duration-300 border group",
                                            selectedId === post.id
                                                ? "bg-white shadow-lg border-blue-100 ring-2 ring-blue-50"
                                                : "bg-[#fcfcfc] border-slate-100 hover:bg-white hover:shadow-md"
                                        )}
                                    >
                                        <div className="space-y-2">
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                {formatDate(post.published_at || post.created_at)}
                                            </div>
                                            <h4 className={cn(
                                                "font-bold leading-tight group-hover:text-blue-600 transition-colors",
                                                selectedId === post.id ? "text-blue-600 text-lg" : "text-slate-800"
                                            )}>
                                                {post.title}
                                            </h4>
                                            {selectedId !== post.id && (
                                                <p className="text-sm text-slate-500 line-clamp-2">
                                                    {post.excerpt || 'Kliknite pre zobrazenie detailu...'}
                                                </p>
                                            )}
                                            <div className={cn(
                                                "flex items-center gap-1 text-xs font-bold uppercase tracking-widest pt-2",
                                                selectedId === post.id ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"
                                            )}>
                                                {selectedId === post.id ? 'Práve zobrazené' : 'Čítať viac'}
                                                <ChevronRight className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
