'use client'

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { createFontColorPlugin, MARK_COLOR, createFontSizePlugin, MARK_FONT_SIZE } from '@udecode/plate-font'
import { createBlockquotePlugin, ELEMENT_BLOCKQUOTE } from '@udecode/plate-block-quote'
import { createTablePlugin, ELEMENT_TABLE, ELEMENT_TR, ELEMENT_TD, ELEMENT_TH, insertTable, deleteTable, insertTableRow, insertTableColumn, deleteRow, deleteColumn } from '@udecode/plate-table'
import { Plate, PlateContent, useEditorRef, useEditorState, toggleMark, toggleNodeType, insertNodes, setMarks, unwrapNodes, wrapNodes, TElement, getAboveNode, setNodes } from '@udecode/plate-common'
import { Editor, Range as SlateRange, Transforms, Element, Text, Path } from 'slate'
import { ReactEditor, useSlate } from 'slate-react'
import { ELEMENT_PARAGRAPH, createParagraphPlugin } from '@udecode/plate-paragraph'
import { ELEMENT_H1, ELEMENT_H2, ELEMENT_H3, createHeadingPlugin } from '@udecode/plate-heading'
import { createBasicMarksPlugin, MARK_BOLD, MARK_ITALIC, MARK_UNDERLINE, MARK_STRIKETHROUGH } from '@udecode/plate-basic-marks'
import { createListPlugin, ELEMENT_UL, ELEMENT_OL, ELEMENT_LI, toggleList } from '@udecode/plate-list'
import { createLinkPlugin, ELEMENT_LINK } from '@udecode/plate-link'
import { createIndentPlugin } from '@udecode/plate-indent'
import { createPlugins } from '@udecode/plate-common'
import { createNodeIdPlugin } from '@udecode/plate-node-id'
import { createImagePlugin, ELEMENT_IMAGE, insertImage, createMediaEmbedPlugin, ELEMENT_MEDIA_EMBED, insertMediaEmbed } from '@udecode/plate-media'
import { createHorizontalRulePlugin, ELEMENT_HR } from '@udecode/plate-horizontal-rule'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
    Check, X, Loader2, Save, Bold, Italic, Underline, Strikethrough,
    Heading1, Heading2, Heading3, List, ListOrdered, Link as LinkIcon,
    AlignLeft, AlignCenter, AlignRight, AlignJustify, Sparkles, Wand2, Lock,
    Quote, Table as TableIcon, Palette, Undo, Redo, Image as ImageIcon, Minus, Eye, EyeOff,
    MoreHorizontal, Plus, Trash, Columns, Video, Pilcrow, Maximize2, Minimize2, Code, Type, Smile, AlertTriangle, Info, Lightbulb, Flame, Headphones, Search, ArrowLeft, ArrowRight, Replace, ArrowUpDown, Eraser
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { uploadFile } from '@/app/actions/upload'
import { generateAIContent } from '@/app/actions/ai'
import { createPluginFactory } from '@udecode/plate-common'

// Custom Plugins
const ELEMENT_CALLOUT = 'callout'
const ELEMENT_AUDIO = 'audio'
const ELEMENT_COLUMN_GROUP = 'column_group'
const ELEMENT_COLUMN = 'column'

const createCalloutPlugin = createPluginFactory({ key: ELEMENT_CALLOUT, isElement: true })
const createAudioPlugin = createPluginFactory({ key: ELEMENT_AUDIO, isElement: true })
const createColumnPlugin = createPluginFactory({ key: ELEMENT_COLUMN_GROUP, isElement: true })

const plugins = createPlugins([
    createParagraphPlugin(),
    createHeadingPlugin(),
    createBasicMarksPlugin(),
    createListPlugin(),
    createLinkPlugin(),
    createFontColorPlugin(),
    createBlockquotePlugin(),
    createTablePlugin(),
    createImagePlugin(),
    createMediaEmbedPlugin(),
    createHorizontalRulePlugin(),
    createCalloutPlugin(),
    createAudioPlugin(),
    createColumnPlugin(),
    createFontSizePlugin(),
    createIndentPlugin({ inject: { props: { validTypes: [ELEMENT_PARAGRAPH, ELEMENT_H1, ELEMENT_H2, ELEMENT_H3, ELEMENT_LI, ELEMENT_BLOCKQUOTE, ELEMENT_CALLOUT, ELEMENT_AUDIO, ELEMENT_COLUMN] } } }),
    createNodeIdPlugin(),
], {
    components: {
        [ELEMENT_COLUMN_GROUP]: ({ attributes, children }: any) => (
            <div {...attributes} className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6 relative group/columns">
                <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/60 -translate-x-1/2" contentEditable={false} />
                {children}
            </div>
        ),
        [ELEMENT_COLUMN]: ({ attributes, children }: any) => (
            <div {...attributes} className="border border-dashed border-border/50 rounded-lg p-3 min-h-[50px] relative">
                {children}
            </div>
        ),
        [ELEMENT_AUDIO]: ({ attributes, children, element }: any) => {
            return (
                <div {...attributes} className="my-4 relative bg-muted/20 p-4 rounded-lg border flex items-center gap-4 group hover:bg-muted/30 transition-colors">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-sm shrink-0" contentEditable={false}>
                        <Headphones className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0" contentEditable={false}>
                        <audio src={element.url} controls className="w-full h-10" />
                        <div className="text-xs text-muted-foreground mt-1 truncate px-1">{element.url}</div>
                    </div>
                    <div className="hidden">{children}</div>
                </div>
            )
        },
        [ELEMENT_CALLOUT]: ({ attributes, children, element }: any) => {
            const editor = useSlate()
            const variant = element.variant || 'info'
            const styles = {
                info: { bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-800 dark:text-blue-200', icon: Info, iconColor: 'text-blue-600 dark:text-blue-400' },
                warning: { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-800 dark:text-amber-200', icon: AlertTriangle, iconColor: 'text-amber-600 dark:text-amber-400' },
                tip: { bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-800 dark:text-emerald-200', icon: Lightbulb, iconColor: 'text-emerald-600 dark:text-emerald-400' },
                caution: { bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-200 dark:border-rose-800', text: 'text-rose-800 dark:text-rose-200', icon: Flame, iconColor: 'text-rose-600 dark:text-rose-400' },
            }
            const style = styles[variant as keyof typeof styles] || styles.info
            const Icon = style.icon
            return (
                <div {...attributes} className={`my-4 p-4 rounded-lg border flex gap-3 relative group ${style.bg} ${style.border}`}>
                    <div className={`mt-0.5 shrink-0 ${style.iconColor}`} contentEditable={false}><Icon className="w-5 h-5" /></div>
                    <div className={`flex-1 ${style.text}`}>{children}</div>
                    <button
                        contentEditable={false}
                        onMouseDown={(e) => {
                            e.preventDefault()
                            const path = ReactEditor.findPath(editor as any, element)
                            Transforms.removeNodes(editor as any, { at: path })
                        }}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )
        },
        [ELEMENT_PARAGRAPH]: ({ attributes, children, element }: any) => (
            <p {...attributes} className={`mb-4 leading-relaxed`} style={{ textAlign: element.align, color: element.color, lineHeight: element.lineHeight }}>{children}</p>
        ),
        [ELEMENT_H1]: ({ attributes, children, element }: any) => (
            <h1 {...attributes} id={element.id} className={`mt-8 mb-4 text-3xl font-bold`} style={{ textAlign: element.align, color: element.color, lineHeight: element.lineHeight }}>{children}</h1>
        ),
        [ELEMENT_H2]: ({ attributes, children, element }: any) => (
            <h2 {...attributes} id={element.id} className={`mt-6 mb-3 text-2xl font-semibold`} style={{ textAlign: element.align, color: element.color, lineHeight: element.lineHeight }}>{children}</h2>
        ),
        [ELEMENT_H3]: ({ attributes, children, element }: any) => (
            <h3 {...attributes} id={element.id} className={`mt-4 mb-2 text-xl font-semibold`} style={{ textAlign: element.align, color: element.color, lineHeight: element.lineHeight }}>{children}</h3>
        ),
        [ELEMENT_BLOCKQUOTE]: ({ attributes, children, element }: any) => (
            <blockquote {...attributes} className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground" style={{ textAlign: element.align, color: element.color, lineHeight: element.lineHeight }}>{children}</blockquote>
        ),
        [ELEMENT_UL]: ({ attributes, children }) => <ul {...attributes} className="mb-4 pl-6 list-disc">{children}</ul>,
        [ELEMENT_OL]: ({ attributes, children }) => <ol {...attributes} className="mb-4 pl-6 list-decimal">{children}</ol>,
        [ELEMENT_LI]: ({ attributes, children }) => <li {...attributes} className="mb-1">{children}</li>,
        [ELEMENT_LINK]: ({ attributes, children, element }: any) => (
            <a {...attributes} href={element.url} className="text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer">{children}</a>
        ),
        [ELEMENT_TABLE]: ({ attributes, children }) => (
            <div className="overflow-x-auto mb-4">
                <table {...attributes} className="w-full border-collapse border border-border"><tbody>{children}</tbody></table>
            </div>
        ),
        [ELEMENT_TR]: ({ attributes, children }) => <tr {...attributes} className="border-b border-border">{children}</tr>,
        [ELEMENT_TD]: ({ attributes, children }) => <td {...attributes} className="border border-border p-2">{children}</td>,
        [ELEMENT_TH]: ({ attributes, children }) => <th {...attributes} className="border border-border p-2 bg-muted font-bold text-left">{children}</th>,
        [ELEMENT_HR]: ({ attributes, children }) => (
            <div {...attributes} contentEditable={false} className="py-4 select-none"><hr className="border-t border-border" />{children}</div>
        ),
        [ELEMENT_IMAGE]: ({ attributes, children, element }: any) => (
            <div {...attributes} className="my-4 flex justify-center">
                <div contentEditable={false}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={element.url} alt="Content" className="rounded-lg shadow-sm max-w-full h-auto object-cover max-h-[500px]" style={{ textAlign: element.align }} />
                </div>
                {children}
            </div>
        ),
        [ELEMENT_MEDIA_EMBED]: ({ attributes, children, element }: any) => (
            <div {...attributes} className="my-4 relative aspect-video rounded-lg overflow-hidden border shadow-sm">
                <iframe src={element.url} className="absolute top-0 left-0 w-full h-full" allowFullScreen contentEditable={false} title="Embedded Video" />
                <div className="hidden">{children}</div>
            </div>
        )
    }
})



const getWordCharCount = (nodes: any[]) => {
    let text = ''
    const traverse = (node: any) => {
        if (Text.isText(node)) { text += node.text }
        else if (node.children) { node.children.forEach(traverse) }
    }
    nodes.forEach(traverse)
    return { words: text.trim() ? text.trim().split(/\s+/).length : 0, chars: text.length }
}

// Constants
const COLORS = [
    { name: 'Čierna', value: '#000000' },
    { name: 'Sivá', value: '#64748b' },
    { name: 'Červená', value: '#ef4444' },
    { name: 'Oranžová', value: '#f97316' },
    { name: 'Žltá', value: '#eab308' },
    { name: 'Zelená', value: '#22c55e' },
    { name: 'Modrá', value: '#3b82f6' },
    { name: 'Fialová', value: '#a855f7' },
]
const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '30px', '36px', '48px', '60px', '72px']
const LINE_HEIGHTS = ['1', '1.2', '1.5', '1.6', '1.8', '2', '2.5', '3']
const EMOJI_CATEGORIES = {
    'Smajlíky': ['😀', '😃', '😄', '😁', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎'],
    'Gestá': ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
    'Srdcia': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗', '💖', '💘', '💝'],
}

// Components
const FontSizeToolbarButton = () => {
    const editor = useEditorRef()
    useEditorState()

    // Získame aktuálnu veľkosť z marks. 
    const currentSize = (editor?.marks?.[MARK_FONT_SIZE] as string) || '16px'

    const handleFontSizeChange = (value: string) => {
        setMarks(editor, { [MARK_FONT_SIZE]: value })
    }

    return (
        <Select value={currentSize} onValueChange={handleFontSizeChange}>
            <SelectTrigger className="h-8 w-[75px] gap-1 px-2 text-xs border-none hover:bg-muted focus:ring-0">
                <SelectValue placeholder="16px" />
            </SelectTrigger>
            <SelectContent>
                {FONT_SIZES.map((size) => (
                    <SelectItem key={size} value={size} className="text-xs">{size}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}

const LineHeightToolbarButton = () => {
    const editor = useEditorRef()
    const handleLineHeightChange = (value: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Transforms.setNodes(editor as any, { lineHeight: value } as any, { match: (n) => Element.isElement(n) && 'type' in n, mode: 'highest' })
    }
    return (
        <Select onValueChange={handleLineHeightChange}>
            <SelectTrigger className="h-8 w-[50px] gap-1 px-2 text-xs border-none hover:bg-muted focus:ring-0" title="Riadkovanie">
                <ArrowUpDown className="h-3 w-3 opacity-50" />
            </SelectTrigger>
            <SelectContent>
                {LINE_HEIGHTS.map((height) => <SelectItem key={height} value={height} className="text-xs">{height}</SelectItem>)}
            </SelectContent>
        </Select>
    )
}

// Internal component to handle Drag & Drop inside Plate context
const EditorDropZone = ({
    children,
    parishId,
    className
}: {
    children: React.ReactNode,
    parishId: string,
    className?: string
}) => {
    const editor = useEditorRef()
    const [isDragging, setIsDragging] = useState(false)

    const handleImageDrop = async (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
        const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'))
        if (files.length === 0) return

        for (const file of files) {
            try {
                const formData = new FormData()
                formData.append('file', file)
                formData.append('parishId', parishId)
                const result = await uploadFile(formData)
                if (result.error) {
                    alert(result.error)
                    continue
                }
                if (result.url) {
                    insertNodes(editor, {
                        type: ELEMENT_IMAGE,
                        url: result.url,
                        children: [{ text: '' }]
                    })
                }
            } catch (error) {
                console.error('Failed to upload image:', error)
                alert('Nepodarilo sa nahrať obrázok.')
            }
        }
    }

    return (
        <div
            onDrop={handleImageDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={(e) => { if (e.currentTarget === e.target) setIsDragging(false) }}
            className={cn("relative", className)}
        >
            {isDragging && (
                <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-lg flex items-center justify-center z-50 pointer-events-none">
                    <div className="text-center">
                        <ImageIcon className="h-12 w-12 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium text-primary">Pustite obrázok sem</p>
                    </div>
                </div>
            )}
            {children}
        </div>
    )
}

const SearchToolbar = ({ show, searchQuery, setSearchQuery, replaceQuery, setReplaceQuery, matchCount, currentMatch, onNext, onPrev, onReplace, onReplaceAll, onClose }: any) => {
    if (!show) return null
    return (
        <div className="flex items-center gap-2 p-2 bg-muted/50 border-b text-sm overflow-x-auto">
            <div className="flex items-center gap-1 border rounded bg-background px-2 h-8 shrink-0">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Hľadať..." className="bg-transparent border-none outline-none w-24 md:w-32 text-sm" />
            </div>
            <div className="flex items-center gap-1 shrink-0">
                <Button variant="ghost" size="sm" onClick={onPrev} disabled={matchCount === 0} className="h-8 w-8 p-0" title="Predchádzajúci"><ArrowLeft className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" onClick={onNext} disabled={matchCount === 0} className="h-8 w-8 p-0" title="Ďalší"><ArrowRight className="w-4 h-4" /></Button>
                <span className="text-xs text-muted-foreground min-w-[3ch] text-center">{matchCount > 0 ? `${currentMatch + 1}/${matchCount}` : '0/0'}</span>
            </div>
            <div className="w-px h-4 bg-border mx-1 shrink-0" />
            <div className="flex items-center gap-1 border rounded bg-background px-2 h-8 shrink-0">
                <Replace className="w-4 h-4 text-muted-foreground" />
                <input value={replaceQuery} onChange={e => setReplaceQuery(e.target.value)} placeholder="Nahradiť..." className="bg-transparent border-none outline-none w-24 md:w-32 text-sm" />
            </div>
            <Button variant="outline" size="sm" onClick={onReplace} disabled={!searchQuery || matchCount === 0} className="h-8 px-2 text-xs shrink-0">Nahradiť</Button>
            <Button variant="outline" size="sm" onClick={onReplaceAll} disabled={!searchQuery || matchCount === 0} className="h-8 px-2 text-xs shrink-0">Všetko</Button>
            <div className="flex-1" />
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 shrink-0"><X className="w-4 h-4" /></Button>
        </div>
    )
}

const SearchHandler = ({ show, setShow, searchQuery, setSearchQuery, replaceQuery, setReplaceQuery }: any) => {
    const editor = useEditorRef()
    const [matchCount, setMatchCount] = useState(0)
    const [searchIndex, setSearchIndex] = useState(0)

    const findAllMatches = useCallback(() => {
        if (!searchQuery) return []
        const ranges: any[] = []
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const nodes = Array.from(Editor.nodes(editor as any, { at: [], match: Text.isText }))
            for (const [node, path] of nodes) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const { text } = node as any
                const query = searchQuery.toLowerCase()
                const content = text.toLowerCase()
                let start = 0
                let index = content.indexOf(query, start)
                while (index !== -1) {
                    ranges.push({ anchor: { path, offset: index }, focus: { path, offset: index + query.length } })
                    start = index + query.length
                    index = content.indexOf(query, start)
                }
            }
        } catch (e) { console.error(e) }
        return ranges
    }, [editor, searchQuery])

    useEffect(() => {
        if (show && searchQuery) {
            const matches = findAllMatches()
            setMatchCount(matches.length)
        } else {
            setMatchCount(0)
            setSearchIndex(0)
        }
    }, [searchQuery, show, findAllMatches])

    const handleNext = () => {
        const matches = findAllMatches()
        if (matches.length === 0) return
        const nextIndex = (searchIndex + 1) % matches.length
        setSearchIndex(nextIndex)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Transforms.select(editor as any, matches[nextIndex])
    }

    const handlePrev = () => {
        const matches = findAllMatches()
        if (matches.length === 0) return
        const prevIndex = (searchIndex - 1 + matches.length) % matches.length
        setSearchIndex(prevIndex)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Transforms.select(editor as any, matches[prevIndex])
    }

    const handleReplace = () => {
        const matches = findAllMatches()
        if (matches.length === 0) return
        const match = matches[searchIndex] || matches[0]
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (match) { Transforms.select(editor as any, match); Transforms.insertText(editor as any, replaceQuery) }
    }

    const handleReplaceAll = () => {
        const matches = findAllMatches()
        if (matches.length === 0) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Editor.withoutNormalizing(editor as any, () => { matches.reverse().forEach(match => { Transforms.insertText(editor as any, replaceQuery, { at: match }) }) })
    }

    return <SearchToolbar show={show} searchQuery={searchQuery} setSearchQuery={setSearchQuery} replaceQuery={replaceQuery} setReplaceQuery={setReplaceQuery} matchCount={matchCount} currentMatch={searchIndex} onNext={handleNext} onPrev={handlePrev} onReplace={handleReplace} onReplaceAll={handleReplaceAll} onClose={() => setShow(false)} />
}

function AiDialogWrapper({ open, onOpenChange, prompt, onPromptChange, loading, onGenerate }: any) {
    const editor = useEditorRef()
    const handleGenerate = async () => {
        const text = await onGenerate()
        if (text && typeof text === 'string') {
            setTimeout(() => {
                const ReactEditor = require('slate-react').ReactEditor
                try {
                    // Safety check before focus
                    if (editor && !editor.children.length) {
                        editor.children = [{ type: 'p', children: [{ text: '' }] }] as any
                    }
                    try {
                        ReactEditor.focus(editor)
                    } catch (err) {
                        console.warn('Failed to focus editor', err)
                        // Continue to try inserting data even if focus failed
                    }
                    const dt = new DataTransfer()
                    dt.setData('text/html', text)
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    editor.insertData(dt)
                } catch (e) {
                    console.error('Insert error', e)
                    insertNodes(editor, { type: ELEMENT_PARAGRAPH, children: [{ text: text }], })
                }
            }, 100)
        }
    }
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-purple-600" /> AI Asistent</DialogTitle>
                    <DialogDescription>Napíšte, čo by ste chceli vytvoriť (napr. "Napíš krátky úvod o význame birmovky").</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4"><Textarea placeholder="Zadajte svoju požiadavku..." value={prompt} onChange={(e) => onPromptChange(e.target.value)} className="min-h-[100px]" /></div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Zrušiť</Button>
                    <Button onClick={handleGenerate} disabled={loading || !prompt.trim()} className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generujem...</> : <><Wand2 className="w-4 h-4 mr-2" /> Vygenerovať</>}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const EditorToolbar = ({
    onAiClick,
    isAiLocked = false,
    preview,
    setPreview,
    fullscreen,
    setFullscreen,
    htmlMode,
    setHtmlMode,
    showSearch,
    setShowSearch
}: {
    onAiClick?: () => void,
    isAiLocked?: boolean,
    preview: boolean,
    setPreview: (v: boolean) => void,
    fullscreen: boolean,
    setFullscreen: (v: boolean) => void,
    htmlMode: boolean,
    setHtmlMode: (v: boolean) => void,
    showSearch: boolean,
    setShowSearch: (v: boolean) => void
}) => {
    const editor = useEditorRef()
    const [customColor, setCustomColor] = useState('#000000')
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)

    const handleAlign = (align: 'left' | 'center' | 'right' | 'justify') => {
        if (!editor.selection) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Transforms.setNodes(
            editor as any,
            { align } as any,
            {
                match: (n) => Element.isElement(n) && !Editor.isEditor(n),
                mode: 'all'
            }
        )
    }

    const handleColor = (color: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (color) { setMarks(editor, { [MARK_COLOR]: color }); setCustomColor(color) } else { Editor.removeMark(editor as any, MARK_COLOR) }
    }

    const handleRemoveFormatting = () => {
        if (!editor.selection) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const marks = [MARK_BOLD, MARK_ITALIC, MARK_UNDERLINE, MARK_STRIKETHROUGH, MARK_COLOR, MARK_FONT_SIZE]
        marks.forEach(mark => Editor.removeMark(editor as any, mark))
        Transforms.setNodes(editor as any, { type: ELEMENT_PARAGRAPH } as any)
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploading(true)
            try {
                // Not supported directly in Toolbar currently without passing props down.
                alert('Pre vloženie obrázku ho presuňte do editora (Drag & Drop)')
            } catch (error) { console.error(error) } finally { setUploading(false) }
        }
    }

    // Helper Link Button
    const LinkToolbarButton = () => {
        const editor = useEditorRef()
        const [open, setOpen] = useState(false)
        const [url, setUrl] = useState('')
        const [text, setText] = useState('')
        const [isEditing, setIsEditing] = useState(false)
        const [headings, setHeadings] = useState<{ id: string; text: string; type: string }[]>([])

        useEffect(() => {
            if (open) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const linkNode = getAboveNode(editor, { match: { type: ELEMENT_LINK } })
                if (linkNode) {
                    setIsEditing(true)
                    setUrl(linkNode[0].url as string)
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    setText(Editor.string(editor as any, linkNode[1]))
                } else {
                    setIsEditing(false)
                    setUrl('')
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    setText(editor.selection ? Editor.string(editor as any, editor.selection) : '')
                }

                // Fetch headings for anchor links
                const nodes = Array.from(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    Editor.nodes(editor as any, {
                        at: [],
                        match: (n) => !Editor.isEditor(n) && Element.isElement(n) && [ELEMENT_H1, ELEMENT_H2, ELEMENT_H3].includes((n as any).type),
                    })
                )

                const foundHeadings = nodes.map(([node, path]) => ({
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    id: (node as any).id as string,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    text: Editor.string(editor as any, path),
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    type: (node as any).type as string
                })).filter(h => h.id && h.text)

                setHeadings(foundHeadings)
            }
        }, [open, editor])

        const handleSave = () => {
            if (isEditing) {
                const linkNode = getAboveNode(editor, { match: { type: ELEMENT_LINK } })
                if (linkNode) { setNodes(editor, { url }, { at: linkNode[1] }) }
            } else {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                if (!editor.selection || SlateRange.isCollapsed(editor.selection)) {
                    insertNodes(editor, { type: ELEMENT_LINK, url, children: [{ text: text || url }] })
                } else {
                    wrapNodes(editor, { type: ELEMENT_LINK, url, children: [] }, { split: true })
                }
            }
            setOpen(false)
        }
        const handleUnlink = () => { unwrapNodes(editor, { match: { type: ELEMENT_LINK } }); setOpen(false) }

        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" className={cn("h-8 w-8 p-0", isEditing && "text-indigo-600 bg-indigo-50")} title={isEditing ? "Upraviť odkaz" : "Vložiť odkaz"}><LinkIcon className="h-4 w-4" /></Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4">
                    <div className="space-y-4">
                        <h4 className="font-medium leading-none">{isEditing ? 'Upraviť odkaz' : 'Vložiť odkaz'}</h4>
                        <div className="grid gap-2">
                            <div className="grid grid-cols-3 items-center gap-4"><Label htmlFor="url">URL</Label><Input id="url" value={url} onChange={(e) => setUrl(e.target.value)} className="col-span-2 h-8" placeholder="https://" /></div>
                            {headings.length > 0 && (
                                <div className="grid grid-cols-3 items-center gap-4"><Label>Sekcia</Label>
                                    <Select onValueChange={(val) => setUrl(`#${val}`)}>
                                        <SelectTrigger className="col-span-2 h-8 text-xs"><SelectValue placeholder="Vyberte sekciu..." /></SelectTrigger>
                                        <SelectContent>
                                            {headings.map((heading) => (<SelectItem key={heading.id} value={heading.id} className="text-xs">{heading.type === ELEMENT_H1 ? 'H1 ' : heading.type === ELEMENT_H2 ? 'H2 ' : 'H3 '} {heading.text.slice(0, 20)}{heading.text.length > 20 ? '...' : ''}</SelectItem>))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {!isEditing && (<div className="grid grid-cols-3 items-center gap-4"><Label htmlFor="text">Text</Label><Input id="text" value={text} onChange={(e) => setText(e.target.value)} className="col-span-2 h-8" /></div>)}
                        </div>
                        <div className="flex justify-between">
                            {isEditing && (<Button variant="destructive" size="sm" onClick={handleUnlink} className="h-8 px-2"><Trash className="h-3 w-3 mr-1" /> Odstrániť</Button>)}
                            <div className="flex gap-2 ml-auto"><Button variant="outline" size="sm" onClick={() => setOpen(false)} className="h-8">Zrušiť</Button><Button size="sm" onClick={handleSave} className="h-8">Uložiť</Button></div>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        )
    }

    const VideoToolbarButton = () => {
        const editor = useEditorRef()
        const [open, setOpen] = useState(false)
        const [url, setUrl] = useState('')
        const handleSave = () => {
            if (url) {
                let embedUrl = url;
                if (url.includes('youtube.com') || url.includes('youtu.be')) {
                    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('youtu.be/')[1]?.split('?')[0]
                    embedUrl = `https://www.youtube.com/embed/${videoId}`
                } // Simple vimeo check omitted for brevity
                insertMediaEmbed(editor, { url: embedUrl, type: ELEMENT_MEDIA_EMBED })
                setOpen(false); setUrl('')
            }
        }
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Vložiť video"><Video className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-80 p-4">
                    <div className="space-y-4"><h4 className="font-medium leading-none">Vložiť video</h4><div className="grid gap-2"><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="YouTube URL..." className="h-8" /></div><div className="flex justify-end gap-2"><Button onClick={handleSave} size="sm">Vložiť</Button></div></div>
                </PopoverContent>
            </Popover>
        )
    }
    const AudioToolbarButton = () => {
        const editor = useEditorRef()
        const [open, setOpen] = useState(false)
        const [url, setUrl] = useState('')
        const handleSave = () => { if (url) { insertNodes(editor, { type: ELEMENT_AUDIO, url, children: [{ text: '' }] }); setOpen(false); setUrl('') } }
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Vložiť audio"><Headphones className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-80 p-4"><div className="space-y-4"><h4 className="font-medium leading-none">Vložiť audio</h4><div className="grid gap-2"><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL audia..." className="h-8" /></div><div className="flex justify-end gap-2"><Button onClick={handleSave} size="sm">Vložiť</Button></div></div></PopoverContent>
            </Popover>
        )
    }
    const ColumnToolbarButton = () => {
        const editor = useEditorRef()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const handleInsert = () => { insertNodes(editor, { type: ELEMENT_COLUMN_GROUP, children: [{ type: ELEMENT_COLUMN, children: [{ type: ELEMENT_PARAGRAPH, children: [{ text: '' }] }] }, { type: ELEMENT_COLUMN, children: [{ type: ELEMENT_PARAGRAPH, children: [{ text: '' }] }] }] }) }
        return <Button variant="ghost" size="sm" onClick={handleInsert} className="h-8 w-8 p-0" title="Vložiť 2 stĺpce"><Columns className="h-4 w-4" /></Button>
    }

    if (preview) {
        return (
            <div className="flex items-center justify-between p-2 bg-indigo-50/50 dark:bg-indigo-950/20 border-b border-indigo-100 dark:border-indigo-900 sticky top-0 z-10 backdrop-blur-sm">
                <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-2"><Eye className="w-4 h-4" /> Režim náhľadu</span>
                <Button size="sm" onClick={() => setPreview(false)} variant="outline" className="h-8 gap-2 bg-white dark:bg-slate-900"><EyeOff className="w-4 h-4" /> Upraviť</Button>
            </div>
        )
    }

    return (
        <div className="flex flex-wrap items-center gap-1 p-1 bg-background/95 backdrop-blur-sm border-b sticky top-0 z-40 rounded-t-xl shadow-sm">
            {onAiClick && <Button variant={isAiLocked ? "secondary" : "default"} size="sm" onClick={onAiClick} className={cn("h-8 gap-2 mr-2", isAiLocked ? "bg-slate-100 text-slate-400" : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white")}>
                <Sparkles className="h-3.5 w-3.5" /> <span className="text-xs font-semibold">AI Asistent</span>{isAiLocked && <Lock className="h-3 w-3 ml-1" />}
            </Button>}
            <div className="w-px h-6 bg-border mx-1" />
            <Button variant="ghost" size="sm" onClick={() => editor.undo()} className="h-8 w-8 p-0"><Undo className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => editor.redo()} className="h-8 w-8 p-0"><Redo className="h-4 w-4" /></Button>
            <FontSizeToolbarButton />
            <LineHeightToolbarButton />
            <Button variant="ghost" size="sm" onClick={handleRemoveFormatting} className="h-8 w-8 p-0" title="Odstrániť formátovanie"><Eraser className="h-4 w-4" /></Button>
            <div className="w-px h-6 bg-border mx-1" />
            {/* Marks */}
            <Button variant="ghost" size="sm" onClick={() => toggleMark(editor, { key: MARK_BOLD })} className="h-8 w-8 p-0"><Bold className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => toggleMark(editor, { key: MARK_ITALIC })} className="h-8 w-8 p-0"><Italic className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => toggleMark(editor, { key: MARK_UNDERLINE })} className="h-8 w-8 p-0"><Underline className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => toggleMark(editor, { key: MARK_STRIKETHROUGH })} className="h-8 w-8 p-0"><Strikethrough className="h-4 w-4" /></Button>
            <Popover>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0 group"><Palette className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-56 p-3">
                    <div className="space-y-3">
                        <div className="grid grid-cols-5 gap-1.5">{COLORS.map((color) => (<button key={color.value} onClick={() => handleColor(color.value)} className="w-8 h-8 rounded-md border" style={{ backgroundColor: color.value }} />))}
                            <button onClick={() => handleColor('')} className="w-8 h-8 rounded-md border border-dashed flex items-center justify-center"><X className="h-4 w-4" /></button></div>
                    </div>
                </PopoverContent>
            </Popover>
            <Popover>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0"><Smile className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-80 p-3"><div className="space-y-3 max-h-[400px] overflow-y-auto">{Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (<div key={category}><h4 className="text-xs font-semibold text-muted-foreground mb-2">{category}</h4><div className="grid grid-cols-8 gap-1">{emojis.map((emoji) => (<button key={emoji} onClick={() => { if (editor.selection) Transforms.insertText(editor as any, emoji) }} className="w-8 h-8 flex items-center justify-center hover:bg-muted rounded">{emoji}</button>))}</div></div>))}</div></PopoverContent>
            </Popover>
            <Button variant="ghost" size="sm" onClick={() => toggleNodeType(editor, { activeType: ELEMENT_BLOCKQUOTE })} className="h-8 w-8 p-0"><Quote className="h-4 w-4" /></Button>
            <LinkToolbarButton />
            <div className="w-px h-6 bg-border mx-1" />
            <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => handleAlign('left')} className="h-8 w-8 p-0"><AlignLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => handleAlign('center')} className="h-8 w-8 p-0"><AlignCenter className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => handleAlign('right')} className="h-8 w-8 p-0"><AlignRight className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => handleAlign('justify')} className="h-8 w-8 p-0"><AlignJustify className="h-4 w-4" /></Button>
            <div className="w-px h-6 bg-border mx-1" />
            <Button variant="ghost" size="sm" onClick={() => toggleNodeType(editor, { activeType: ELEMENT_PARAGRAPH })} className="h-8 w-8 p-0"><Pilcrow className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => toggleNodeType(editor, { activeType: ELEMENT_H1 })} className="h-8 w-8 p-0 text-xs font-bold">H1</Button>
            <Button variant="ghost" size="sm" onClick={() => toggleNodeType(editor, { activeType: ELEMENT_H2 })} className="h-8 w-8 p-0 text-xs font-bold">H2</Button>
            <Button variant="ghost" size="sm" onClick={() => toggleNodeType(editor, { activeType: ELEMENT_H3 })} className="h-8 w-8 p-0 text-xs font-bold">H3</Button>
            <div className="w-px h-6 bg-border mx-1" />
            <Button variant="ghost" size="sm" onClick={() => toggleList(editor, { type: ELEMENT_UL })} className="h-8 w-8 p-0"><List className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => toggleList(editor, { type: ELEMENT_OL })} className="h-8 w-8 p-0"><ListOrdered className="h-4 w-4" /></Button>
            <div className="w-px h-6 bg-border mx-1" />
            {/* Note: File input handled by parent needs coordination, or we pass a ref? */}
            {/* For now we disable direct upload here or just show alert if not implemented */}
            <Button variant="ghost" size="sm" onClick={() => alert('Pre vloženie obrázku ho presuňte do editora (Drag & Drop)')} className="h-8 w-8 p-0 relative"><ImageIcon className="h-4 w-4" /></Button>
            <VideoToolbarButton />
            <AudioToolbarButton />
            <ColumnToolbarButton />
            <Button variant={showSearch ? "secondary" : "ghost"} size="sm" onClick={() => setShowSearch(!showSearch)} className="h-8 w-8 p-0"><Search className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => insertNodes(editor, { type: ELEMENT_HR, children: [{ text: '' }] })} className="h-8 w-8 p-0"><Minus className="h-4 w-4" /></Button>
            {/* Callouts */}
            <Popover>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0"><AlertTriangle className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-48 p-1">
                    <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="sm" className="justify-start font-normal h-8 px-2" onClick={() => setNodes(editor, { type: ELEMENT_CALLOUT, variant: 'info' })}>Info</Button>
                        <Button variant="ghost" size="sm" className="justify-start font-normal h-8 px-2" onClick={() => setNodes(editor, { type: ELEMENT_CALLOUT, variant: 'warning' })}>Warning</Button>
                        <Button variant="ghost" size="sm" className="justify-start font-normal h-8 px-2" onClick={() => setNodes(editor, { type: ELEMENT_CALLOUT, variant: 'tip' })}>Tip</Button>
                        <Button variant="ghost" size="sm" className="justify-start font-normal h-8 px-2" onClick={() => setNodes(editor, { type: ELEMENT_CALLOUT, variant: 'caution' })}>Caution</Button>
                    </div>
                </PopoverContent>
            </Popover>
            <div className="w-px h-6 bg-border mx-1" />
            {/* Table */}
            <Popover>
                <PopoverTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0"><TableIcon className="h-4 w-4" /></Button></PopoverTrigger>
                <PopoverContent className="w-48 p-1">
                    <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="sm" className="justify-start font-normal h-8 px-2" onClick={() => insertTable(editor)}>Vložiť tabuľku</Button>
                        {/* More table controls omitted for brevity */}
                    </div>
                </PopoverContent>
            </Popover>
            <div className="flex-1" />
            <Button variant="ghost" size="sm" onClick={() => setHtmlMode(!htmlMode)} className={cn("h-8 w-8 p-0", htmlMode && "bg-amber-100")}><Code className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => setFullscreen(!fullscreen)} className="h-8 w-8 p-0">{fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</Button>
            <Button variant="ghost" size="sm" onClick={() => setPreview(true)} className="h-8 gap-2 ml-2 hover:bg-indigo-50"><Eye className="h-4 w-4" /> Náhľad</Button>
        </div>
    )
}

interface PlateEditorProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialValue?: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange?: (value: any[]) => void;
    readOnly?: boolean;
    parishId: string;
    canUseAI?: boolean;
    onAiClick?: () => void;
    hasUnsavedChanges?: boolean;
}

export function PlateEditor({
    initialValue,
    onChange,
    readOnly = false,
    parishId,
    canUseAI = false,
    onAiClick,
    hasUnsavedChanges = false
}: PlateEditorProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editorValue, setEditorValue] = useState<any>(initialValue || [{ type: 'p', children: [{ text: '' }] }])
    const [previewMode, setPreviewMode] = useState(readOnly)
    const [fullscreen, setFullscreen] = useState(false)
    const [htmlMode, setHtmlMode] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [replaceQuery, setReplaceQuery] = useState('')
    const [aiOpen, setAiOpen] = useState(false)
    const [aiPrompt, setAiPrompt] = useState('')
    const [aiLoading, setAiLoading] = useState(false)
    const prevInitialValueRef = useRef<any>(initialValue)

    // Sync external changes (e.g. from AI translation)
    useEffect(() => {
        const prevValue = prevInitialValueRef.current
        const currentValue = initialValue

        if (currentValue && JSON.stringify(prevValue) !== JSON.stringify(currentValue)) {
            setEditorValue(currentValue)
            prevInitialValueRef.current = currentValue
        }
    }, [initialValue])

    const handleChange = (newValue: any[]) => {
        setEditorValue(newValue)
        onChange?.(newValue)
    }

    const handleAiClickLocal = () => {
        if (!canUseAI) {
            alert('AI Asistent je dostupný len v balíkoch Standard a Premium.')
            return
        }
        setAiOpen(true)
        onAiClick?.()
    }

    // Decorator
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const decorate = useCallback(([node, path]: any) => {
        const ranges: any[] = []
        if (searchQuery && Text.isText(node)) {
            const { text } = node; const query = searchQuery.toLowerCase(); const content = text.toLowerCase()
            let start = 0; let index = content.indexOf(query, start)
            while (index !== -1) {
                ranges.push({ anchor: { path, offset: index }, focus: { path, offset: index + query.length }, search_highlight: true })
                start = index + query.length; index = content.indexOf(query, start)
            }
        }
        return ranges
    }, [searchQuery])

    const renderLeaf = (props: any) => {
        const { attributes, children, leaf } = props
        // Fix: Explicitly remove `leafPosition` and other non-DOM attributes
        const { leafPosition, ...validAttributes } = attributes as any

        let el = <>{children}</>
        if (leaf.bold) el = <strong>{el}</strong>
        if (leaf.italic) el = <em>{el}</em>
        if (leaf.underline) el = <u>{el}</u>
        if (leaf.strikethrough) el = <s>{el}</s>
        if (leaf.search_highlight) el = <span className="bg-yellow-300 dark:bg-yellow-700 font-medium text-foreground">{el}</span>

        const style: any = {}
        if (leaf.color) style.color = leaf.color
        if (leaf[MARK_FONT_SIZE]) style.fontSize = leaf[MARK_FONT_SIZE]

        return <span {...validAttributes} style={style}>{el}</span>
    }

    return (
        <div className={cn("bg-white dark:bg-slate-950 rounded-xl shadow-sm border border-slate-200/50 dark:border-slate-800/50 flex flex-col min-h-[600px] transition-all duration-300 hover:shadow-md", fullscreen && "fixed inset-0 z-50 overflow-auto bg-background border-0", previewMode && "border-0 shadow-none bg-transparent")}>
            {!previewMode && (
                <div className="p-4 border-b bg-muted/20 flex items-center justify-between backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/30 rounded-md"><Wand2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /></div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-sm text-foreground/80">Editor obsahu</h3>
                                {hasUnsavedChanges ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400"><span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" /> Neuložené zmeny</span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400"><Check className="w-3 h-3" /> Uložené</span>
                                )}
                            </div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Rich Text & AI</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 relative bg-white/50 dark:bg-slate-950/50 rounded-b-xl">
                <Plate plugins={plugins} initialValue={editorValue} onChange={handleChange} readOnly={previewMode} decorate={decorate}>
                    <EditorToolbar onAiClick={handleAiClickLocal} isAiLocked={!canUseAI} preview={previewMode} setPreview={setPreviewMode} fullscreen={fullscreen} setFullscreen={setFullscreen} htmlMode={htmlMode} setHtmlMode={setHtmlMode} showSearch={showSearch} setShowSearch={setShowSearch} />
                    <SearchHandler show={showSearch} setShow={setShowSearch} searchQuery={searchQuery} setSearchQuery={setSearchQuery} replaceQuery={replaceQuery} setReplaceQuery={setReplaceQuery} />
                    <EditorDropZone parishId={parishId} className={cn("p-8 md:p-12", previewMode && "p-0")}>
                        {htmlMode ? (
                            <div className="space-y-2">
                                <p className="text-xs text-muted-foreground font-mono">JSON štruktúra</p>
                                <Textarea value={JSON.stringify(editorValue, null, 2)} onChange={(e) => { try { const parsed = JSON.parse(e.target.value); setEditorValue(parsed); onChange?.(parsed) } catch { } }} className="min-h-[500px] font-mono text-xs bg-slate-950 text-green-400 resize-none" spellCheck={false} />
                            </div>
                        ) : (
                            <PlateContent className="outline-none min-h-[400px] max-w-none prose prose-slate dark:prose-invert prose-lg mx-auto" placeholder="Začnite písať..." renderLeaf={renderLeaf} />
                        )}
                    </EditorDropZone>
                    {!previewMode && !htmlMode && (
                        <div className="px-6 py-2.5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 rounded-b-xl">
                            <div className="flex items-center gap-4 text-[10px] uppercase tracking-wide font-semibold text-muted-foreground">
                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                                    <Type className="h-3 w-3 text-blue-500" />
                                    <span className="text-foreground">{getWordCharCount(editorValue).words}</span>
                                    <span className="text-muted-foreground font-normal lowercase">slov</span>
                                </div>
                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                                    <span className="text-foreground">{getWordCharCount(editorValue).chars}</span>
                                    <span className="text-muted-foreground font-normal lowercase">znakov</span>
                                </div>
                            </div>
                            <div className="text-[10px] text-muted-foreground font-medium">
                                {hasUnsavedChanges ? '⚠️ Neuložené zmeny' : '✅ Všetko uložené'}
                            </div>
                        </div>
                    )}
                    <AiDialogWrapper
                        open={aiOpen}
                        onOpenChange={setAiOpen}
                        prompt={aiPrompt}
                        onPromptChange={setAiPrompt}
                        loading={aiLoading}
                        onGenerate={async () => {
                            setAiLoading(true)
                            try {
                                const res = await generateAIContent(aiPrompt)
                                setAiLoading(false)
                                if (res.data) {
                                    setAiPrompt('')
                                    setAiOpen(false)
                                    return res.data
                                }
                                alert(res.error || 'Chyba')
                                return null
                            } catch (err) {
                                setAiLoading(false)
                                alert('Chyba pri generovaní')
                                return null
                            }
                        }}
                    />
                </Plate>
            </div>
        </div>
    )
}
