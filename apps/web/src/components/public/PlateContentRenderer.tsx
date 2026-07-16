'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import {
    Info,
    AlertTriangle,
    Lightbulb,
    Flame,
    Headphones
} from 'lucide-react'

interface PlateContentRendererProps {
    content: any[]
    theme?: {
        primaryColor: string
        secondaryFont?: string
    }
}

export function PlateContentRenderer({ content, theme }: PlateContentRendererProps) {
    if (!content || !Array.isArray(content) || content.length === 0) return null

    const renderNode = (node: any, index: number) => {
        if (!node) return null

        // Safe access to children
        const children = node.children?.map((child: any, i: number) => {
            if (child.text !== undefined) {
                // Apply marks (bold, italic, etc.)
                let element: React.ReactNode = child.text
                if (child.bold) element = <strong key={i}>{element}</strong>
                if (child.italic) element = <em key={i}>{element}</em>
                if (child.underline) element = <u key={i}>{element}</u>
                if (child.strikethrough) element = <s key={i}>{element}</s>
                if (child.color) element = <span key={i} style={{ color: child.color }}>{element}</span>
                if (child.fontSize) element = <span key={i} style={{ fontSize: child.fontSize }}>{element}</span>
                return element
            }
            return renderNode(child, i)
        })

        const style: React.CSSProperties = {
            textAlign: node.align,
            color: node.color,
            lineHeight: node.lineHeight,
            fontFamily: theme?.secondaryFont
        }

        switch (node.type) {
            case 'h1':
                return <h1 key={index} id={node.id} className="text-3xl font-bold mt-10 mb-5" style={style}>{children}</h1>
            case 'h2':
                return <h2 key={index} id={node.id} className="text-2xl font-semibold mt-8 mb-4" style={style}>{children}</h2>
            case 'h3':
                return <h3 key={index} id={node.id} className="text-xl font-semibold mt-6 mb-3" style={style}>{children}</h3>
            case 'blockquote':
                return (
                    <blockquote key={index} className="border-l-4 border-slate-300 pl-6 my-8 italic text-slate-600 text-lg" style={style}>
                        {children}
                    </blockquote>
                )
            case 'ul':
                return <ul key={index} className="list-disc pl-6 my-4 space-y-1 text-sm md:text-base" style={style}>{children}</ul>
            case 'ol':
                return <ol key={index} className="list-decimal pl-6 my-4 space-y-1 text-sm md:text-base" style={style}>{children}</ol>
            case 'li':
                return <li key={index} className="leading-tight">{children}</li>
            case 'a':
                return (
                    <a
                        key={index}
                        href={node.url}
                        className="underline decoration-2 transition-opacity hover:opacity-70"
                        style={{ color: theme?.primaryColor || 'inherit' }}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {children}
                    </a>
                )
            case 'img':
            case 'image':
                return (
                    <div key={index} className="my-10 flex flex-col items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={node.url}
                            alt={node.caption || "Obrázok k sviatosti"}
                            className="rounded-[2.5rem] shadow-xl max-w-full h-auto object-cover max-h-[600px] border border-slate-100"
                        />
                        {node.caption && <p className="text-sm text-slate-400 italic">{node.caption}</p>}
                    </div>
                )
            case 'media_embed':
                return (
                    <div key={index} className="my-10 relative aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 bg-slate-50">
                        <iframe
                            src={node.url}
                            className="absolute top-0 left-0 w-full h-full"
                            allowFullScreen
                            title="Embedded Video"
                        />
                    </div>
                )
            case 'hr':
                return <hr key={index} className="my-12 border-t-2 border-slate-100" />
            case 'callout':
                const variants = {
                    info: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-900', icon: Info, iconColor: 'text-blue-500' },
                    warning: { bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-900', icon: AlertTriangle, iconColor: 'text-amber-500' },
                    tip: { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-900', icon: Lightbulb, iconColor: 'text-emerald-500' },
                    caution: { bg: 'bg-rose-50', border: 'border-rose-100', text: 'text-rose-900', icon: Flame, iconColor: 'text-rose-500' },
                }
                const v = variants[node.variant as keyof typeof variants] || variants.info
                const CalloutIcon = v.icon
                return (
                    <div key={index} className={cn("my-6 p-6 rounded-[1.5rem] border flex gap-4", v.bg, v.border)}>
                        <div className={cn("mt-1 shrink-0", v.iconColor)}>
                            <CalloutIcon className="w-6 h-6" />
                        </div>
                        <div className={cn("flex-1 text-sm leading-relaxed font-medium", v.text)}>
                            {children}
                        </div>
                    </div>
                )
            case 'audio':
                return (
                    <div key={index} className="my-8 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center gap-6 shadow-sm">
                        <div className="p-4 bg-white rounded-2xl shadow-sm shrink-0">
                            <Headphones className="w-8 h-8" style={{ color: theme?.primaryColor }} />
                        </div>
                        <div className="flex-1">
                            <audio src={node.url} controls className="w-full h-12" />
                            <div className="text-xs text-slate-400 mt-2 px-1">Audio súbor</div>
                        </div>
                    </div>
                )
            case 'column_group':
                return (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-10 my-10">
                        {children}
                    </div>
                )
            case 'column':
                return <div key={index} className="flex flex-col gap-4">{children}</div>
            case 'table':
                return (
                    <div key={index} className="overflow-x-auto my-8 rounded-2xl border border-slate-200">
                        <table className="w-full border-collapse">
                            <tbody className="divide-y divide-slate-200">{children}</tbody>
                        </table>
                    </div>
                )
            case 'tr':
                return <tr key={index} className="divide-x divide-slate-200">{children}</tr>
            case 'td':
                return <td key={index} className="px-3 py-2 text-slate-700 text-sm">{children}</td>
            case 'th':
                return <th key={index} className="px-3 py-2 bg-slate-50 text-slate-900 font-bold text-left text-sm">{children}</th>
            default:
                // Default to paragraph
                return <p key={index} className="mb-4 leading-relaxed text-base" style={style}>{children}</p>
        }
    }

    return content.map((node, i) => renderNode(node, i))
}
