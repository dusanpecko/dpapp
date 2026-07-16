'use client'

import { X } from 'lucide-react'

interface PreviewBannerProps {
    pageTitle: string
}

export function PreviewBanner({ pageTitle }: PreviewBannerProps) {
    return (
        <div className="sticky top-0 z-[100] bg-slate-900 text-white flex items-center justify-between px-6 py-2 border-b border-white/10 shadow-lg">
            <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                <span className="text-[10px] uppercase font-black tracking-widest opacity-80">Mód Náhľadu</span>
            </div>
            <div className="text-sm font-medium">
                Stránka: <span className="text-amber-400">{pageTitle}</span>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-[10px] opacity-40 italic hidden md:block">
                    Iba vy vidíte túto verziu
                </div>
                <button
                    onClick={() => window.close()}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs transition-all border border-white/10 font-bold active:scale-95"
                >
                    <X className="w-3 h-3" />
                    Zavrieť náhľad
                </button>
            </div>
        </div>
    )
}
