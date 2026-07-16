'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ArrowLeft, Loader2, Save, Check, Globe, Copy, Sparkles } from 'lucide-react'
import { PlateEditor } from '@/components/editor/PlateEditor'
import { ImageUpload } from '@/components/ui/image-upload'
import { AudioUpload } from '@/components/ui/audio-upload'
import { uploadFile } from '@/app/actions/upload'
import { translateSacramentContent } from '@/app/actions/ai'
import { serializePlateNodes } from '@/lib/editor-utils'
import { LANGUAGES } from '@/lib/config/languages'
import { PostType, PostStatus, Database } from '@/types/database'

interface PostEditorProps {
    parishId: string
    postType: PostType
    postId?: string // If editing
    initialTitle?: string
    initialSlug?: string
    initialExcerpt?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialContent?: any[]
    initialStatus?: PostStatus
    initialFeaturedImage?: string
    initialIcon?: string
    initialAudioUrl?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialTranslations?: Record<string, any>
    initialMetaTitle?: string
    initialMetaDescription?: string

    canUseAI?: boolean
    supportedLanguages?: string[]
    primaryLanguage?: string
    redirectUrl?: string
}

export function PostEditor({
    parishId,
    postType,
    postId,
    initialTitle = '',
    initialSlug = '',
    initialExcerpt = '',
    initialContent,
    initialStatus = 'draft',
    initialFeaturedImage = '',
    initialIcon = '',
    initialAudioUrl = '',
    initialTranslations = {},
    initialMetaTitle = '',
    initialMetaDescription = '',
    canUseAI = false,
    supportedLanguages = ['sk'],
    primaryLanguage = 'sk',
    redirectUrl
}: PostEditorProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [isDirty, setIsDirty] = useState(false)
    const [isTranslating, setIsTranslating] = useState(false)

    // Global Fields
    const [status, setStatus] = useState<PostStatus>(initialStatus)
    const [slug, setSlug] = useState(initialSlug)

    // Mapping keys: excerpt -> description, featured_image -> imageUrl
    const [metaTitle, setMetaTitle] = useState(initialMetaTitle)
    const [metaDescription, setMetaDescription] = useState(initialMetaDescription)
    const [featuredImage, setFeaturedImage] = useState(initialFeaturedImage)
    const [iconUrl, setIconUrl] = useState(initialIcon)
    const [audioUrl, setAudioUrl] = useState(initialAudioUrl)

    // Languages
    const enabledLanguages = LANGUAGES.filter(l => supportedLanguages.includes(l.code))
    const availableLangs = enabledLanguages.length > 0 ? enabledLanguages : [LANGUAGES[0]]
    const [activeLang, setActiveLang] = useState(availableLangs[0].code)

    // Content Ref
    const contentRef = useRef({
        sk: {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            content: initialContent || [{ type: 'p', children: [{ text: '' }] }],
            description: initialExcerpt,
            title: initialTitle
        },
        ...initialTranslations
    })

    // Active State
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const initialActiveState = (contentRef.current as any)[activeLang] || {}
    const [currentTitle, setCurrentTitle] = useState(initialActiveState.title || (activeLang === 'sk' ? initialTitle : ''))
    const [description, setDescription] = useState(initialActiveState.description || '') // This maps to excerpt
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [editorValue, setEditorValue] = useState<any>(initialActiveState.content || [{ type: 'p', children: [{ text: '' }] }])
    const [editorVersion, setEditorVersion] = useState(0)

    // Helper: Slugify (simple)
    const generateSlug = (text: string) => {
        return text
            .toString()
            .toLowerCase()
            .normalize('NFD') // remove accents
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '-')
            .replace(/[^\w-]+/g, '')
            .replace(/--+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '')
    }

    // Save active state to Ref
    const saveActiveToRef = (lang: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = (contentRef.current as any)[lang] || {}
        target.title = currentTitle
        target.description = description
        target.content = editorValue;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (contentRef.current as any)[lang] = target
    }

    const handleLangChange = (newLang: string) => {
        saveActiveToRef(activeLang)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = (contentRef.current as any)[newLang] || {}
        setCurrentTitle(target.title || (newLang === 'sk' ? initialTitle : ''))
        setDescription(target.description || '')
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
        saveActiveToRef(activeLang)

        try {
            const supabase = createClient()
            const isEditingPrimary = activeLang === 'sk'
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const rawSkData = (contentRef.current as any)['sk'] || {}

            const skData = isEditingPrimary ? {
                ...rawSkData,
                title: currentTitle,
                description: description,
                content: editorValue
            } : rawSkData

            // Prepare translations
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { sk, ...existingTranslations } = contentRef.current as any
            const translations = { ...existingTranslations }
            if (!isEditingPrimary) {
                translations[activeLang] = {
                    ...translations[activeLang],
                    title: currentTitle,
                    description: description,
                    content: editorValue
                }
            }

            // Slug handling
            const titleToSlug = skData.title || initialTitle || 'bez-nazvu'
            let finalSlug = slug
            if (!finalSlug) {
                finalSlug = generateSlug(titleToSlug)
            }

            const payload = {
                parish_id: parishId,
                type: postType,
                title: skData.title || initialTitle,
                slug: finalSlug,
                excerpt: skData.description, // Map description to excerpt
                content: skData.content,
                status: status,
                featured_image: featuredImage,

                // New Fields
                icon: iconUrl,
                audio_url: audioUrl,
                translations: translations,

                // SEO
                meta_title: metaTitle || null,
                meta_description: metaDescription || null,
                updated_at: new Date().toISOString()
            }

            let error;
            if (postId) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const res = await (supabase as any)
                    .from('posts')
                    .update(payload)
                    .eq('id', postId)
                    .select()
                error = res.error
            } else {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const res = await (supabase as any)
                    .from('posts')
                    .insert({
                        ...payload,
                        created_at: new Date().toISOString(),
                        view_count: 0
                    })
                    .select()
                error = res.error
            }

            if (error) throw error

            toast.success('Uložené úspešne.')
            router.refresh()
            // If new post, we might want to redirect?
            if (!postId) {
                if (redirectUrl) {
                    router.push(redirectUrl)
                } else {
                    router.push('/dashboard/announcements')
                }
            } else {
                setIsDirty(false)
            }
        } catch (error: any) {
            console.error('Failed to save:', error)
            toast.error(`Nepodarilo sa uložiť zmeny: ${error?.message || 'Neznáma chyba'}`)
        } finally {
            setLoading(false)
        }
    }

    const handleCopyFromPrimary = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const primaryData = (contentRef.current as any)[primaryLanguage]
        if (!primaryData) return

        setCurrentTitle(primaryData.title || '')
        setDescription(primaryData.description || '')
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
            const contentToTranslate = {
                title: primaryData.title || '',
                description: primaryData.description || '', // This maps to excerpt
                content: primaryData.content || []
            }

            // Reusing existing AI action
            const res = await translateSacramentContent(contentToTranslate, primaryLanguage, activeLang, parishId)

            if (res.error) {
                toast.error(res.error)
            } else if (res.data) {
                const { title, description, content } = res.data
                setCurrentTitle(title || '')
                setDescription(description || '')
                setEditorValue(content || [{ type: 'p', children: [{ text: '' }] }])
                setEditorVersion(v => v + 1)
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
            {/* Floating Header */}
            <div className="sticky top-4 z-50 mx-4 lg:mx-auto max-w-7xl mb-6">
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm shadow-slate-200/20 dark:shadow-slate-950/20 rounded-2xl px-6 h-20 flex items-center justify-between transition-all duration-200 ease-in-out hover:shadow-md hover:bg-white/95 dark:hover:bg-slate-900/95">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="-ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl px-3"
                            onClick={() => router.back()}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Späť
                        </Button>
                        <div className="h-8 w-px bg-gradient-to-b from-transparent via-slate-200 dark:via-slate-700 to-transparent" />
                        <div className="flex items-center gap-3">
                            <h1 className="font-bold text-xl bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                                {currentTitle || 'Nový záznam'}
                            </h1>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50/50 dark:bg-blue-900/20 rounded-full border border-blue-100 dark:border-blue-800/50">
                                <Globe className="w-3.5 h-3.5 text-blue-500" />
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">{activeLang}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                            <Switch id="published" checked={status === 'published'} onCheckedChange={(checked) => {
                                setStatus(checked ? 'published' : 'draft')
                                setIsDirty(true)
                            }} />
                            <Label htmlFor="published" className="text-sm cursor-pointer font-medium">
                                {status === 'published' ? (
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
                                        Koncept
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
                        {/* Main Editor */}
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

                            <div className="mb-6">
                                <Label className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5 mb-3 pl-1">
                                    <span>📌</span> Názov ({activeLang.toUpperCase()})
                                </Label>
                                <Input
                                    value={currentTitle}
                                    onChange={(e) => {
                                        setCurrentTitle(e.target.value)
                                        setIsDirty(true)
                                    }}
                                    placeholder={activeLang === 'sk' ? "Zadajte názov..." : `Názov v ${activeLang}...`}
                                    className="font-bold text-2xl h-16 bg-white dark:bg-slate-900/50 border-transparent hover:border-slate-200 dark:hover:border-slate-800 shadow-sm transition-all focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 rounded-2xl px-6"
                                />
                            </div>

                            <PlateEditor
                                key={`${activeLang}-${editorVersion}`}
                                initialValue={editorValue}
                                onChange={(val) => {
                                    setEditorValue(val)
                                    setIsDirty(true)
                                }}
                                parishId={parishId}
                                canUseAI={canUseAI}
                                hasUnsavedChanges={isDirty}
                            />
                        </TabsContent>

                        {/* Settings Sidebar */}
                        <div className="space-y-6">
                            <div className="sticky top-24">
                                <div className="mb-4 pl-1">
                                    <h3 className="font-bold text-base">⚙️ Nastavenia</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Vzhľad, SEO a doplnkové informácie</p>
                                </div>

                                <div className="space-y-6">
                                    {/* Basic Settings */}
                                    {activeLang === 'sk' && (
                                        <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                            <div className="space-y-1">
                                                <Label className="text-xs font-semibold uppercase text-muted-foreground">URL Slug</Label>
                                                <Input
                                                    value={slug}
                                                    onChange={e => {
                                                        setSlug(e.target.value)
                                                        setIsDirty(true)
                                                    }}
                                                    placeholder="automaticky-podla-nazvu"
                                                    className="bg-slate-50/50"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <Label htmlFor="description" className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                                            <span>📝</span> Krátky úryvok (Excerpt)
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={description}
                                            onChange={e => {
                                                setDescription(e.target.value)
                                                setIsDirty(true)
                                            }}
                                            placeholder="Zobrazí sa v zozname..."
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
                                            </div>
                                        </div>
                                    </div>

                                    {/* Media Section */}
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
                                                value={featuredImage}
                                                onUpload={handleUpload}
                                                onChange={(url) => {
                                                    setFeaturedImage(url)
                                                    setIsDirty(true)
                                                }}
                                                onRemove={() => {
                                                    setFeaturedImage('')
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
                                                locked={false}
                                            />
                                        </div>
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
