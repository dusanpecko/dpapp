'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ArrowLeft, Loader2, Save, Globe, Lock } from 'lucide-react'
import { PlateEditor } from '@/components/editor/PlateEditor'
import { ImageUpload } from '@/components/ui/image-upload'
import { AudioUpload } from '@/components/ui/audio-upload'
import { DocumentUpload } from '@/components/ui/document-upload'
import { FAQEditor, FAQItem } from '@/components/ui/faq-editor'
import { uploadFile } from '@/app/actions/upload'
import { translateSacramentContent, generateFAQ } from '@/app/actions/ai'
import { Sparkles, Copy, FileText, Check } from 'lucide-react'
import { serializePlateNodes } from '@/lib/editor-utils'

interface SacramentEditorProps {
    parishId: string
    title: string
    sacramentType: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialContent?: any[]
    initialDescription?: string
    initialIcon?: string
    initialImageUrl?: string
    initialAudioUrl?: string
    isActive?: boolean
    initialCtaLabel?: string
    initialCtaLink?: string
    initialTranslations?: Record<string, any>
    initialFaq?: FAQItem[]
    initialCtaTitle?: string
    initialCtaDescription?: string
    initialMetaTitle?: string
    initialMetaDescription?: string
    canUseAI?: boolean
    canUploadDocuments?: boolean
    maxFaqItems?: number
    primaryLanguage?: string
}

import { LANGUAGES } from '@/lib/config/languages'

export function SacramentEditor({
    parishId,
    title: initialTitleProp,
    sacramentType,
    initialContent,
    initialDescription = '',
    initialIcon,
    initialImageUrl,
    initialAudioUrl,
    isActive = true,
    initialCtaLabel = '',
    initialCtaLink = '',
    initialCtaTitle = '',
    initialCtaDescription = '',
    initialTranslations = {},
    initialFaq = [],
    initialMetaTitle = '',
    initialMetaDescription = '',
    canUseAI = false,
    canUploadDocuments = false,
    maxFaqItems = Infinity,
    supportedLanguages = ['sk'],
    primaryLanguage = 'sk',
}: SacramentEditorProps & { supportedLanguages?: string[], primaryLanguage?: string, initialFaq?: FAQItem[], maxFaqItems?: number, initialMetaTitle?: string, initialMetaDescription?: string }) {
    // ... existing code ...

    // inside render:

    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [isDirty, setIsDirty] = useState(false)
    const [isTranslating, setIsTranslating] = useState(false)
    const [isGeneratingFaq, setIsGeneratingFaq] = useState(false)
    const [faqItems, setFaqItems] = useState<FAQItem[]>(initialFaq)
    const [metaTitle, setMetaTitle] = useState(initialMetaTitle)
    const [metaDescription, setMetaDescription] = useState(initialMetaDescription)

    // Filter available languages based on parish settings
    // If supportedLanguages is empty or invalid, fallback to 'sk'
    const enabledLanguages = LANGUAGES.filter(l => supportedLanguages.includes(l.code))
    const availableLangs = enabledLanguages.length > 0 ? enabledLanguages : [LANGUAGES[0]]

    const [activeLang, setActiveLang] = useState(availableLangs[0].code)

    // Global "Root" Fields (shared across languages or specific to main record)
    const [isPublished, setIsPublished] = useState(isActive)
    const [imageUrl, setImageUrl] = useState(initialImageUrl || '')
    const [iconUrl, setIconUrl] = useState(initialIcon || '')
    const [audioUrl, setAudioUrl] = useState(initialAudioUrl || '')

    // Per-Language Fields (Managed via a ref to avoid complex re-renders, synced to state on tab change)
    // We maintain a "master" state object for all languages.
    const contentRef = useRef({
        sk: {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            content: initialContent || [{ type: 'p', children: [{ text: '' }] }] as any[],
            description: initialDescription,
            ctaLabel: initialCtaLabel,
            ctaLink: initialCtaLink,
            ctaTitle: initialCtaTitle,
            ctaDescription: initialCtaDescription,
            title: initialTitleProp // Allowing override? Maybe not for SK if it's the main record title. 
            // Actually, `sacraments` table has `title` column. Let's allow editing it.
        },
        ...initialTranslations
    })

    // Current Active Editor State: Load initial state based on activeLang (which might not be 'sk')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const initialActiveState = (contentRef.current as any)[activeLang] || {}

    const [currentTitle, setCurrentTitle] = useState(initialActiveState.title || (activeLang === 'sk' ? initialTitleProp : ''))
    const [description, setDescription] = useState(initialActiveState.description || '')
    const [ctaLabel, setCtaLabel] = useState(initialActiveState.ctaLabel || '')
    const [ctaLink, setCtaLink] = useState(initialActiveState.ctaLink || '')
    const [ctaTitle, setCtaTitle] = useState(initialActiveState.ctaTitle || '')
    const [ctaDescription, setCtaDescription] = useState(initialActiveState.ctaDescription || '')
    const [editorVersion, setEditorVersion] = useState(0)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editorValue, setEditorValue] = useState<any>(initialActiveState.content || [{ type: 'p', children: [{ text: '' }] }])

    // Save current active state back to Ref when switching tabs
    const saveActiveToRef = (lang: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = (contentRef.current as any)[lang] || {}
        target.title = currentTitle
        target.description = description
        target.ctaLabel = ctaLabel
        target.ctaLink = ctaLink
        target.ctaTitle = ctaTitle
        target.ctaDescription = ctaDescription
        target.content = editorValue;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (contentRef.current as any)[lang] = target
    }

    const handleLangChange = (newLang: string) => {
        // 1. Save current state
        saveActiveToRef(activeLang)

        // 2. Load new state
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = (contentRef.current as any)[newLang] || {}

        // Defaults for new language
        setCurrentTitle(target.title || (newLang === 'sk' ? initialTitleProp : ''))
        setDescription(target.description || '')
        setCtaLabel(target.ctaLabel || '')
        setCtaLink(target.ctaLink || '')
        setCtaTitle(target.ctaTitle || '')
        setCtaDescription(target.ctaDescription || '')
        setEditorValue(target.content || [{ type: 'p', children: [{ text: '' }] }])

        setActiveLang(newLang)
        setIsDirty(false)
    }

    const handleUpload = async (file: File) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('parishId', parishId)
        const result = await uploadFile(formData)
        return {
            url: result.url,
            error: result.error
        }
    }

    const handleSave = async () => {
        setLoading(true)

        // Ensure the Ref is updated with current state before reading
        saveActiveToRef(activeLang)

        try {
            const supabase = createClient()

            // Prepare base data (assuming SK/Primary is root)
            // But if we are currently editing SK, we should use STATE values to be 100% sure we have latest
            const isEditingPrimary = activeLang === 'sk' // or whatever logic maps to root. Currently 'sk' is root.

            // Get the base SK data from Ref (which might be stale if we are editing SK and Ref update failed, but we just called it)
            // SAFEST: Read from Ref, but OVERRIDE with current state if activeLang is 'sk'.
            const rawSkData = contentRef.current['sk'] || {}

            const skData = isEditingPrimary ? {
                ...rawSkData,
                title: currentTitle,
                description: description,
                ctaLabel: ctaLabel,
                ctaLink: ctaLink,
                ctaTitle: ctaTitle,
                ctaDescription: ctaDescription,
                content: editorValue
            } : rawSkData

            // Prepare translations
            // If editing a translation, we must ensure IT uses current state
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { sk, ...existingTranslations } = contentRef.current as any

            const translations = { ...existingTranslations }
            if (!isEditingPrimary) {
                translations[activeLang] = {
                    ...translations[activeLang],
                    title: currentTitle,
                    description: description,
                    ctaLabel: ctaLabel,
                    ctaLink: ctaLink,
                    ctaTitle: ctaTitle,
                    ctaDescription: ctaDescription,
                    content: editorValue
                }
            }

            const payload = {
                parish_id: parishId,
                type: sacramentType,
                title: skData.title || initialTitleProp,
                description: skData.description,
                content: skData.content,
                cta_label: skData.ctaLabel,
                cta_link: skData.ctaLink,
                cta_title: skData.ctaTitle,
                cta_description: skData.ctaDescription,

                is_active: isPublished,
                image_url: imageUrl,
                icon: iconUrl,
                audio_url: audioUrl,
                faq: faqItems,
                meta_title: metaTitle || null,
                meta_description: metaDescription || null,

                translations: translations,
                updated_at: new Date().toISOString()
            }

            // Console log for debugging just in case
            console.log('Saving sacrament payload:', payload)

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { error } = await supabase
                .from('sacraments')
                .upsert(payload as any, { onConflict: 'parish_id, type' })
                .select()

            if (error) throw error

            toast.success('Zmeny boli úspešne uložené.')
            router.refresh()
        } catch (error: any) {
            console.error('Failed to save:', error)
            toast.error('Nepodarilo sa uložiť zmeny.')
        } finally {
            setLoading(false)
            setIsDirty(false)
        }
    }

    const handleCopyFromPrimary = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const primaryData = (contentRef.current as any)[primaryLanguage]
        if (!primaryData) return

        setCurrentTitle(primaryData.title || '')
        setDescription(primaryData.description || '')
        setCtaLabel(primaryData.ctaLabel || '')
        setCtaLink(primaryData.ctaLink || '')
        setCtaTitle(primaryData.ctaTitle || '')
        setCtaDescription(primaryData.ctaDescription || '')
        setEditorValue(primaryData.content || [{ type: 'p', children: [{ text: '' }] }])
        setEditorVersion(v => v + 1)

        toast.success(`Obsah skopírovaný z jazyka ${primaryLanguage.toUpperCase()}`)
    }

    const handleTranslate = async () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const primaryData = (contentRef.current as any)[primaryLanguage]
        if (!primaryData) return

        setIsTranslating(true)
        try {
            // Prepare package for translation
            const contentToTranslate = {
                title: primaryData.title || '',
                description: primaryData.description || '',
                ctaLabel: primaryData.ctaLabel || '',
                ctaTitle: primaryData.ctaTitle || '',
                ctaDescription: primaryData.ctaDescription || '',
                content: primaryData.content || []
            }

            const res = await translateSacramentContent(contentToTranslate, primaryLanguage, activeLang, parishId)

            if (res.error) {
                toast.error(res.error)
            } else if (res.data) {
                const { title, description, ctaLabel, ctaTitle, ctaDescription, content } = res.data
                setCurrentTitle(title || '')
                setDescription(description || '')
                setCtaLabel(ctaLabel || '')
                setCtaTitle(ctaTitle || '')
                setCtaDescription(ctaDescription || '')
                // Keep CTA Link same as primary (usually URLs don't change, or user updates manually)
                setCtaLink(primaryData.ctaLink || '')
                setEditorValue(content || [{ type: 'p', children: [{ text: '' }] }])
                setEditorVersion(v => v + 1) // Force editor re-mount with translated content
                toast.success('Obsah bol úspešne preložený (AI)')
            }
        } catch (err) {
            console.error(err)
            toast.error('Chyba pri preklade')
        } finally {
            setIsTranslating(false)
        }
    }

    return (
        <div className="-m-6 p-6 min-h-[calc(100vh-4rem)] bg-transparent pb-20">
            {/* Premium Floating Header */}
            <div className="sticky top-4 z-50 mx-4 lg:mx-auto max-w-7xl mb-6">
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm shadow-slate-200/20 dark:shadow-slate-950/20 rounded-2xl px-6 h-20 flex items-center justify-between transition-all duration-200 ease-in-out hover:shadow-md hover:bg-white/95 dark:hover:bg-slate-900/95">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="-ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl px-3"
                            onClick={() => router.push('/dashboard/sacraments')}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Späť
                        </Button>
                        <div className="h-8 w-px bg-gradient-to-b from-transparent via-slate-200 dark:via-slate-700 to-transparent" />
                        <div className="flex items-center gap-3">
                            <h1 className="font-bold text-xl bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                                {initialTitleProp}
                            </h1>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50/50 dark:bg-blue-900/20 rounded-full border border-blue-100 dark:border-blue-800/50">
                                <Globe className="w-3.5 h-3.5 text-blue-500" />
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">{activeLang}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                            <Switch id="published" checked={isPublished} onCheckedChange={(checked) => {
                                setIsPublished(checked)
                                setIsDirty(true)
                            }} />
                            <Label htmlFor="published" className="text-sm cursor-pointer font-medium">
                                {isPublished ? (
                                    <span className="text-green-600 dark:text-green-400 flex items-center gap-1.5">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                        </span>
                                        Zverejnené
                                    </span>
                                ) : (
                                    <span className="text-muted-foreground flex items-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                                        Návrh
                                    </span>
                                )}
                            </Label>
                        </div>
                        <Button
                            onClick={handleSave}
                            disabled={loading || !isDirty}
                            className={`h-10 px-6 rounded-xl text-white shadow-lg transition-all font-medium ${isDirty ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-blue-500/20 hover:shadow-blue-500/30' : 'bg-slate-400/50 dark:bg-slate-700/50 cursor-not-allowed shadow-none'}`}
                        >
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : (!isDirty ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />)}
                            {loading ? 'Ukladám...' : (!isDirty ? 'Uložené' : 'Uložiť zmeny')}
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <Tabs value={activeLang} onValueChange={handleLangChange} className="w-full">
                    <div className="mb-8">
                        <TabsList className="w-full justify-start h-14 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/30 dark:shadow-slate-950/30 rounded-2xl">
                            {availableLangs.map(lang => (
                                <TabsTrigger
                                    key={lang.code}
                                    value={lang.code}
                                    className="flex-1 max-w-[180px] h-full gap-2 text-sm font-medium rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all"
                                >
                                    <span className="text-lg">{lang.flag}</span>
                                    {lang.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Editor Area */}
                        <TabsContent value={activeLang} className="lg:col-span-2 space-y-6 mt-0">

                            {/* Smart Language Actions */}
                            {activeLang !== primaryLanguage && (
                                <div className="flex gap-2 mb-6">
                                    <Button
                                        variant="outline"
                                        onClick={handleCopyFromPrimary}
                                        title={`Kopírovať všetko z ${primaryLanguage.toUpperCase()}`}
                                        className="h-9"
                                    >
                                        <Copy className="w-3.5 h-3.5 mr-2" />
                                        Kopírovať z {primaryLanguage.toUpperCase()}
                                    </Button>

                                    {canUseAI && (
                                        <Button
                                            variant="outline"
                                            onClick={handleTranslate}
                                            disabled={isTranslating}
                                            className="h-9 border-purple-200 hover:bg-purple-50 dark:hover:bg-purple-900/20 text-purple-700 dark:text-purple-300"
                                        >
                                            {isTranslating ? (
                                                <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                                            ) : (
                                                <Sparkles className="w-3.5 h-3.5 mr-2" />
                                            )}
                                            {isTranslating ? 'Prekladám...' : `Preložiť z ${primaryLanguage.toUpperCase()} (AI)`}
                                        </Button>
                                    )}
                                </div>
                            )}

                            {/* Title Section */}
                            <div className="mb-6">
                                <Label htmlFor="title-override" className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5 mb-3 pl-1">
                                    <span>📌</span> Názov ({activeLang.toUpperCase()})
                                </Label>
                                <Input
                                    id="title-override"
                                    value={currentTitle}
                                    onChange={(e) => {
                                        setCurrentTitle(e.target.value)
                                        setIsDirty(true)
                                    }}
                                    className="font-bold text-2xl h-16 bg-white dark:bg-slate-900/50 border-transparent hover:border-slate-200 dark:hover:border-slate-800 shadow-sm transition-all focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 rounded-2xl px-6"
                                    placeholder={activeLang === 'sk' ? initialTitleProp : `Názov v ${activeLang}...`}
                                />
                            </div>

                            <PlateEditor
                                key={`${activeLang}-${editorVersion}`}
                                initialValue={editorValue}
                                onChange={(val) => {
                                    setEditorValue(val)
                                    // Simple dirty check: if we are editing, we assume changes. 
                                    // A deep compare is expensive. We can just set dirty on change.
                                    // But we need to reset it on save.
                                    // For now, let's assume if it triggered, it's dirty.
                                    setIsDirty(true)
                                }}
                                parishId={parishId}
                                canUseAI={canUseAI}
                                hasUnsavedChanges={isDirty}
                            />
                        </TabsContent>

                        {/* Sidebar Settings */}
                        <div className="space-y-6">
                            <div className="sticky top-24">
                                {/* Sidebar Header */}
                                <div className="mb-4 pl-1">
                                    <h3 className="font-bold text-base">⚙️ Nastavenia</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Vzhľad, SEO a doplnkové informácie</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <Label htmlFor="description" className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                                            <span>📝</span> Popis (pre karty)
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={description}
                                            onChange={e => {
                                                setDescription(e.target.value)
                                                setIsDirty(true)
                                            }}
                                            placeholder="Krátky popis..."
                                            className="resize-none min-h-[100px] bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-300 dark:focus:border-blue-700 transition-all rounded-xl"
                                        />
                                    </div>

                                    {/* SEO Section */}
                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <div className="flex items-center gap-2">
                                            <Label className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                                                <span>🔍</span> SEO nastavenia
                                            </Label>
                                            <span className="text-[10px] text-muted-foreground">(pre vyhľadávače)</span>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">Meta Title</Label>
                                                <Input
                                                    value={metaTitle}
                                                    onChange={e => {
                                                        setMetaTitle(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder={currentTitle || "Názov pre vyhľadávače..."}
                                                    className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl"
                                                />
                                                <p className="text-[10px] text-muted-foreground">
                                                    Ak prázdne, použije sa názov sviatosti.
                                                </p>
                                            </div>

                                            <div className="space-y-1.5">
                                                <div className="flex justify-between items-center">
                                                    <Label className="text-xs text-muted-foreground">Meta Description</Label>
                                                    <span className={`text-[10px] ${metaDescription.length > 160 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                                        {metaDescription.length}/160
                                                    </span>
                                                </div>
                                                <Textarea
                                                    value={metaDescription}
                                                    onChange={e => {
                                                        setMetaDescription(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder="Krátky popis pre výsledky vyhľadávania..."
                                                    className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 min-h-[80px] resize-none rounded-xl"
                                                />
                                                {metaDescription.length > 160 && (
                                                    <p className="text-[10px] text-amber-600">
                                                        Odporúčaná dĺžka je max 160 znakov.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* CTA Section */}
                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Label className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                                                    <span>✨</span> Tlačidlo / Akcia
                                                </Label>
                                                {!canUploadDocuments && <Lock className="w-3 h-3 text-amber-500" />}
                                            </div>
                                            {!canUploadDocuments && (
                                                <span className="text-[10px] font-medium uppercase text-amber-600 dark:text-amber-500 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                                                    Premium
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-3">
                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">Nadpis sekcie</Label>
                                                <Input
                                                    value={ctaTitle}
                                                    onChange={e => {
                                                        setCtaTitle(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder="Napr. Máte ďalšie otázky?"
                                                    disabled={!canUploadDocuments}
                                                    className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">Podnadpis / Popis</Label>
                                                <Textarea
                                                    value={ctaDescription}
                                                    onChange={e => {
                                                        setCtaDescription(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder="Radi vám pomôžeme s prípravou..."
                                                    disabled={!canUploadDocuments}
                                                    className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl resize-none min-h-[60px]"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">Text na tlačidle</Label>
                                                <Input
                                                    value={ctaLabel}
                                                    onChange={e => {
                                                        setCtaLabel(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder="Napr. Napísať nám..."
                                                    disabled={!canUploadDocuments}
                                                    className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">Cieľ (Súbor alebo Odkaz)</Label>
                                                <DocumentUpload
                                                    label="" /* Hide internal label since we have external structure */
                                                    value={ctaLink}
                                                    onUpload={handleUpload}
                                                    onChange={(val) => {
                                                        setCtaLink(val)
                                                        setIsDirty(true)
                                                    }}
                                                    onRemove={() => {
                                                        setCtaLink('')
                                                        setIsDirty(true)
                                                    }}
                                                    className="mt-0 rounded-xl"
                                                />
                                            </div>
                                        </div>
                                    </div>



                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <div className="space-y-1">
                                            <Label className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                                                <span>🖼️</span> Médiá a Audio
                                            </Label>
                                            <p className="text-[10px] text-muted-foreground">Tieto médiá sú rovnaké pre všetky jazyky.</p>
                                        </div>

                                        <div className="space-y-6 pt-2">
                                            <ImageUpload
                                                label="Piktogram (Ikona)"
                                                value={iconUrl}
                                                onUpload={handleUpload}
                                                onChange={(url) => {
                                                    setIconUrl(url)
                                                    setIsDirty(true)
                                                }}
                                                onRemove={() => {
                                                    setIconUrl('')
                                                    setIsDirty(true)
                                                }}
                                                aspectRatio={1}
                                                className="w-full"
                                                canUseAI={canUseAI}
                                            />
                                            <ImageUpload
                                                label="Ilustrácia (Hero)"
                                                value={imageUrl}
                                                onUpload={handleUpload}
                                                onChange={(url) => {
                                                    setImageUrl(url)
                                                    setIsDirty(true)
                                                }}
                                                onRemove={() => {
                                                    setImageUrl('')
                                                    setIsDirty(true)
                                                }}
                                                aspectRatio={16 / 9}
                                                className="w-full"
                                                canUseAI={canUseAI}
                                            />
                                            <AudioUpload
                                                label="Audio nahrávka (TTS)"
                                                value={audioUrl}
                                                onUpload={handleUpload}
                                                onChange={(url) => {
                                                    setAudioUrl(url)
                                                    setIsDirty(true)
                                                }}
                                                onRemove={() => {
                                                    setAudioUrl('')
                                                    setIsDirty(true)
                                                }}
                                                parishId={parishId}
                                                canUseAI={canUseAI}
                                                textToGenerate={`${currentTitle}\n\n${description ? description + '\n\n' : ''}${serializePlateNodes(editorValue)}`}
                                                locked={!canUploadDocuments}
                                            />
                                        </div>
                                    </div>



                                    {/* FAQ Section */}
                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 bg-white dark:bg-slate-900/40">
                                        <FAQEditor
                                            value={faqItems}
                                            onChange={(items) => {
                                                setFaqItems(items)
                                                setIsDirty(true)
                                            }}
                                            canUseAI={canUseAI}
                                            maxItems={maxFaqItems}
                                            isGenerating={isGeneratingFaq}
                                            onGenerateAI={async () => {
                                                setIsGeneratingFaq(true)
                                                try {
                                                    // Extract plain text from editor content for context
                                                    const textContent = editorValue
                                                        ?.map((block: any) => block.children?.map((c: any) => c.text || '').join(''))
                                                        ?.join(' ') || ''

                                                    const result = await generateFAQ(sacramentType, textContent, parishId)

                                                    if (result.error) {
                                                        toast.error(result.error)
                                                    } else if (result.data) {
                                                        setFaqItems(result.data)
                                                        toast.success('FAQ bolo vygenerované!')
                                                    }
                                                } catch (e) {
                                                    console.error(e)
                                                    toast.error('Chyba pri generovaní FAQ')
                                                } finally {
                                                    setIsGeneratingFaq(false)
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Tabs>
            </div>
        </div>
    )
}
