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
import {
    ArrowLeft, Loader2, Save, Check, Globe, Copy, Sparkles,
    Plus, Trash2, MapPin, Clock as ClockIcon, Info as InfoIcon
} from 'lucide-react'
import { ImageUpload } from '@/components/ui/image-upload'
import { AudioUpload } from '@/components/ui/audio-upload'
import { uploadFile } from '@/app/actions/upload'
import { translateSacramentContent } from '@/app/actions/ai'
import { LANGUAGES } from '@/lib/config/languages'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface ScheduleEditorProps {
    parishId: string
    scheduleType: string
    initialTitle: string
    initialDescription?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialContent?: any[]
    isActive?: boolean
    initialIcon?: string
    initialImageUrl?: string
    initialAudioUrl?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialTranslations?: Record<string, any>
    initialMetaTitle?: string
    initialMetaDescription?: string
    canUseAI?: boolean
    supportedLanguages?: string[]
    primaryLanguage?: string
    masses?: any[]
}

const DAYS = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']

export function ScheduleEditor({
    parishId,
    scheduleType,
    initialTitle,
    initialDescription = '',
    initialContent,
    isActive = true,
    initialIcon,
    initialImageUrl,
    initialAudioUrl,
    initialTranslations = {},
    initialMetaTitle = '',
    initialMetaDescription = '',
    canUseAI = false,
    supportedLanguages = ['sk'],
    primaryLanguage = 'sk',
    masses: initialMasses = []
}: ScheduleEditorProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [isDirty, setIsDirty] = useState(false)
    const [isTranslating, setIsTranslating] = useState(false)

    // Global Fields
    const [isPublished, setIsPublished] = useState(isActive)
    const [metaTitle, setMetaTitle] = useState(initialMetaTitle)
    const [metaDescription, setMetaDescription] = useState(initialMetaDescription)
    const [imageUrl, setImageUrl] = useState(initialImageUrl || '')
    const [iconUrl, setIconUrl] = useState(initialIcon || '')
    const [audioUrl, setAudioUrl] = useState(initialAudioUrl || '')

    // Structured Data
    const [massesData, setMassesData] = useState<any[]>(initialMasses)
    const [structuredItems, setStructuredItems] = useState<any[]>(
        (scheduleType !== 'mass' && Array.isArray(initialContent)) ? initialContent : []
    )

    // Languages
    const enabledLanguages = LANGUAGES.filter(l => supportedLanguages.includes(l.code))
    const availableLangs = enabledLanguages.length > 0 ? enabledLanguages : [LANGUAGES[0]]
    const [activeLang, setActiveLang] = useState(availableLangs[0].code)

    const contentRef = useRef({
        sk: {
            content: (scheduleType === 'mass' && Array.isArray(initialContent)) ? initialContent : [{ type: 'p', children: [{ text: '' }] }],
            description: initialDescription,
            title: initialTitle
        },
        ...initialTranslations
    })

    const initialActiveState = (contentRef.current as any)[activeLang] || {}
    const [currentTitle, setCurrentTitle] = useState(initialActiveState.title || (activeLang === 'sk' ? initialTitle : ''))
    const [description, setDescription] = useState(initialActiveState.description || '')
    const [editorValue, setEditorValue] = useState<any>(initialActiveState.content || [{ type: 'p', children: [{ text: '' }] }])
    const [editorVersion, setEditorVersion] = useState(0)

    const saveActiveToRef = (lang: string) => {
        const target = (contentRef.current as any)[lang] || {}
        target.title = currentTitle
        target.description = description
        target.content = editorValue;
        (contentRef.current as any)[lang] = target
    }

    const handleLangChange = (newLang: string) => {
        saveActiveToRef(activeLang)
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
        return { url: result.url, error: result.error }
    }

    // --- Helpers ---
    const addMass = () => {
        setMassesData([...massesData, { id: crypto.randomUUID(), day_of_week: 1, time: '08:00', location: '', note: '', language: 'sk', is_active: true }])
        setIsDirty(true)
    }
    const removeMass = (id: string) => { setMassesData(massesData.filter(m => m.id !== id)); setIsDirty(true); }
    const updateMass = (id: string, updates: any) => { setMassesData(massesData.map(m => m.id === id ? { ...m, ...updates } : m)); setIsDirty(true); }

    const addItem = () => {
        setStructuredItems([...structuredItems, { id: crypto.randomUUID(), label: '', text: '', note: '' }])
        setIsDirty(true)
    }
    const removeItem = (id: string) => { setStructuredItems(structuredItems.filter(i => i.id !== id)); setIsDirty(true); }
    const updateItem = (id: string, updates: any) => { setStructuredItems(structuredItems.map(i => i.id === id ? { ...i, ...updates } : i)); setIsDirty(true); }

    const handleSave = async () => {
        setLoading(true)
        saveActiveToRef(activeLang)
        try {
            const supabase = createClient()
            const isEditingPrimary = activeLang === 'sk'
            const rawSkData = (contentRef.current as any)['sk'] || {}
            const skData = isEditingPrimary ? { ...rawSkData, title: currentTitle, description, content: editorValue } : rawSkData
            const { sk, ...existingTranslations } = contentRef.current as any
            const translations = { ...existingTranslations }
            if (!isEditingPrimary) {
                translations[activeLang] = { title: currentTitle, description, content: editorValue }
            }

            const payload = {
                parish_id: parishId,
                type: scheduleType,
                title: skData.title || initialTitle,
                description: skData.description,
                content: scheduleType === 'mass' ? skData.content : structuredItems,
                is_active: isPublished,
                updated_at: new Date().toISOString(),
                image_url: imageUrl,
                icon: iconUrl,
                audio_url: audioUrl,
                meta_title: metaTitle || null,
                meta_description: metaDescription || null,
                translations
            }

            const { error: scheduleError } = await supabase.from('parish_schedules').upsert(payload as any, { onConflict: 'parish_id, type' })
            if (scheduleError) throw scheduleError

            if (scheduleType === 'mass') {
                await supabase.from('masses').delete().eq('parish_id', parishId)
                if (massesData.length > 0) {
                    const massesToInsert = massesData.map(({ id, ...rest }) => ({
                        ...rest,
                        parish_id: parishId,
                        is_active: true // Force active status on save
                    }))
                    const { error: massError } = await supabase.from('masses').insert(massesToInsert)
                    if (massError) throw massError
                }
            }

            toast.success('Rozvrh bol úspešne uložený.')
            router.refresh()
            setIsDirty(false)
        } catch (error: any) {
            console.error('Failed to save:', error)
            toast.error('Nepodarilo sa uložiť zmeny.')
        } finally {
            setLoading(false)
        }
    }

    const handleCopyFromPrimary = () => {
        const primaryData = (contentRef.current as any)[primaryLanguage]
        if (!primaryData) return
        setCurrentTitle(primaryData.title || ''); setDescription(primaryData.description || '');
        setEditorValue(primaryData.content || [{ type: 'p', children: [{ text: '' }] }]); setEditorVersion(v => v + 1);
        toast.success(`Obsah skopírovaný z jazyka ${primaryLanguage.toUpperCase()}`)
    }

    const handleTranslate = async () => {
        const primaryData = (contentRef.current as any)[primaryLanguage]
        if (!primaryData) return
        setIsTranslating(true)
        try {
            const res = await translateSacramentContent({ title: primaryData.title || '', description: primaryData.description || '', content: primaryData.content || [] }, primaryLanguage, activeLang, parishId)
            if (res.error) toast.error(res.error)
            else if (res.data) {
                const { title, description, content } = res.data
                setCurrentTitle(title || ''); setDescription(description || ''); setEditorValue(content || [{ type: 'p', children: [{ text: '' }] }]);
                setEditorVersion(v => v + 1); toast.success('Obsah bol úspešne preložený (AI)')
            }
        } catch (err) { toast.error('Chyba pri preklade') } finally { setIsTranslating(false) }
    }

    return (
        <div className="-m-6 p-6 min-h-[calc(100vh-4rem)] bg-transparent pb-20">
            <div className="sticky top-4 z-50 mx-4 lg:mx-auto max-w-7xl mb-6">
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm rounded-2xl px-6 h-20 flex items-center justify-between transition-all">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" className="-ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl px-3" onClick={() => router.push('/dashboard/schedules')}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Späť na zoznam
                        </Button>
                        <div className="h-8 w-px bg-gradient-to-b from-transparent via-slate-200 dark:via-slate-700 to-transparent" />
                        <div className="flex items-center gap-3">
                            <h1 className="font-bold text-xl bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">{initialTitle}</h1>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50/50 dark:bg-blue-900/20 rounded-full border border-blue-100 dark:border-blue-800/50">
                                <Globe className="w-3.5 h-3.5 text-blue-500" /> <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">{activeLang}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                            <Switch id="published" checked={isPublished} onCheckedChange={(checked) => { setIsPublished(checked); setIsDirty(true); }} />
                            <Label htmlFor="published" className="text-sm cursor-pointer font-medium">{isPublished ? <span className="text-green-600">Zverejnené</span> : <span className="text-muted-foreground">Skryté</span>}</Label>
                        </div>
                        <Button onClick={handleSave} disabled={loading || !isDirty} className={`h-10 px-6 rounded-xl text-white shadow-lg transition-all font-medium ${isDirty ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-slate-400/50 cursor-not-allowed'}`}>
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : (!isDirty ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />)}
                            {loading ? 'Ukladám...' : (!isDirty ? 'Uložené' : 'Uložiť zmeny')}
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <Tabs value={activeLang} onValueChange={handleLangChange} className="w-full">
                    <div className="mb-8">
                        <TabsList className="w-full justify-start h-14 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-2xl">
                            {availableLangs.map(lang => (
                                <TabsTrigger key={lang.code} value={lang.code} className="flex-1 max-w-[180px] h-full gap-2 text-sm font-medium rounded-xl transition-all">
                                    <span className="text-lg">{lang.flag}</span> {lang.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <TabsContent value={activeLang} className="lg:col-span-2 space-y-8 mt-0">
                            {activeLang !== primaryLanguage && (
                                <div className="flex gap-2 mb-6">
                                    <Button variant="outline" onClick={handleCopyFromPrimary} className="h-9"><Copy className="w-3.5 h-3.5 mr-2" /> Kopírovať z {primaryLanguage.toUpperCase()}</Button>
                                    {canUseAI && <Button variant="outline" onClick={handleTranslate} disabled={isTranslating} className="h-9 border-purple-200 text-purple-700">{isTranslating ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-2" />} Preložiť z {primaryLanguage.toUpperCase()} (AI)</Button>}
                                </div>
                            )}

                            {/* STRUCTURED DATA EDITOR */}
                            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h2 className="text-lg font-bold">📅 Štruktúrovaný rozvrh</h2>
                                        <p className="text-sm text-muted-foreground">Tieto údaje sa prehľadne zobrazia v tabuľke.</p>
                                    </div>
                                    <Button onClick={scheduleType === 'mass' ? addMass : addItem} className="rounded-xl px-6 bg-slate-900 hover:bg-black text-white">
                                        <Plus className="w-4 h-4 mr-2" /> Pridať riadok
                                    </Button>
                                </div>

                                {scheduleType === 'mass' ? (
                                    <div className="space-y-4">
                                        {massesData.map((m) => (
                                            <div key={m.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 relative group">
                                                <div className="md:col-span-3">
                                                    <Select value={m.day_of_week?.toString()} onValueChange={(val) => updateMass(m.id, { day_of_week: parseInt(val) })}>
                                                        <SelectTrigger className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11"><SelectValue placeholder="Deň" /></SelectTrigger>
                                                        <SelectContent>{DAYS.map((day, i) => (<SelectItem key={i} value={i.toString()}>{day}</SelectItem>))}</SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="md:col-span-2"><Input type="time" value={m.time} onChange={(e) => updateMass(m.id, { time: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-3"><Input placeholder="Miesto (napr. Kostol sv. Jakuba)" value={m.location} onChange={(e) => updateMass(m.id, { location: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-3"><Input placeholder="Poznámka (napr. latinsky)" value={m.note} onChange={(e) => updateMass(m.id, { note: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-1 flex items-center justify-end"><Button variant="ghost" size="icon" onClick={() => removeMass(m.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></Button></div>
                                            </div>
                                        ))}
                                        {massesData.length === 0 && <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-muted-foreground">Zatiaľ nie sú pridané žiadne omše.</div>}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {structuredItems.map((item) => (
                                            <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 relative group">
                                                <div className="md:col-span-3"><Input placeholder="Deň / Label" value={item.label} onChange={(e) => updateItem(item.id, { label: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-4"><Input placeholder="Čas / Hodnota" value={item.text} onChange={(e) => updateItem(item.id, { text: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-4"><Input placeholder="Poznámka" value={item.note} onChange={(e) => updateItem(item.id, { note: e.target.value })} className="bg-white dark:bg-slate-900 border-slate-200 rounded-xl h-11" /></div>
                                                <div className="md:col-span-1 flex items-center justify-end"><Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></Button></div>
                                            </div>
                                        ))}
                                        {structuredItems.length === 0 && <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-muted-foreground">Zatiaľ nie sú pridané žiadne riadky.</div>}
                                    </div>
                                )}
                            </div>

                            {/* SIMPLE TEXT EDITOR (FOR NOTES/DESCRIPTION) */}
                            <div className="space-y-4">
                                <Label className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5 pl-1"><span>📝</span> Poznámky pod rozpisom</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => { setDescription(e.target.value); setIsDirty(true); }}
                                    placeholder="Zadajte poznámky k rozvrhu (napr. spovedanie, zmeny počas sviatkov...)"
                                    className="min-h-[300px] bg-white dark:bg-slate-900 rounded-[2rem] border-slate-200 dark:border-slate-800 p-8 text-base shadow-sm focus:ring-2 ring-blue-500/10 outline-none resize-none transition-all"
                                />
                            </div>
                        </TabsContent>

                        <div className="space-y-6">
                            <div className="sticky top-24">
                                <div className="mb-4 pl-1"><h3 className="font-bold text-base">⚙️ Nastavenia</h3><p className="text-xs text-muted-foreground mt-0.5">Vzhľad a SEO</p></div>
                                <div className="space-y-6">
                                    <div className="rounded-xl border border-slate-200/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <Label className="text-xs font-semibold uppercase text-muted-foreground">🔍 SEO nastavenia</Label>
                                        <div className="space-y-3">
                                            <Input value={metaTitle} onChange={e => { setMetaTitle(e.target.value); setIsDirty(true); }} placeholder="Meta Title..." className="bg-white dark:bg-slate-800 rounded-xl" />
                                            <Textarea value={metaDescription} onChange={e => { setMetaDescription(e.target.value); setIsDirty(true); }} placeholder="Meta Description..." className="bg-white dark:bg-slate-800 min-h-[80px] resize-none rounded-xl" />
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-200/70 p-4 space-y-4 bg-white dark:bg-slate-900/40">
                                        <Label className="text-xs font-semibold uppercase text-muted-foreground">🖼️ Médiá</Label>
                                        <div className="space-y-6 pt-2">
                                            <ImageUpload label="Ikona" value={iconUrl} onUpload={handleUpload} onChange={(url) => { setIconUrl(url); setIsDirty(true); }} onRemove={() => { setIconUrl(''); setIsDirty(true); }} aspectRatio={1} canUseAI={canUseAI} />
                                            <ImageUpload label="Hero obrázok" value={imageUrl} onUpload={handleUpload} onChange={(url) => { setImageUrl(url); setIsDirty(true); }} onRemove={() => { setImageUrl(''); setIsDirty(true); }} aspectRatio={16 / 9} canUseAI={canUseAI} />
                                            <AudioUpload
                                                label="Audio (TTS)"
                                                value={audioUrl}
                                                onUpload={handleUpload}
                                                onChange={(url) => { setAudioUrl(url); setIsDirty(true); }}
                                                onRemove={() => { setAudioUrl(''); setIsDirty(true); }}
                                                parishId={parishId}
                                                canUseAI={canUseAI}
                                                textToGenerate={`${currentTitle}\n\n${description ? description + '\n\n' : ''}${scheduleType === 'mass'
                                                    ? massesData.map(m => `${DAYS[m.day_of_week]} o ${m.time} ${m.location ? 'v ' + m.location : ''}${m.note ? ' (' + m.note + ')' : ''}`).join('\n')
                                                    : structuredItems.map(i => `${i.label}: ${i.text}${i.note ? ' (' + i.note + ')' : ''}`).join('\n')
                                                    }`}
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
