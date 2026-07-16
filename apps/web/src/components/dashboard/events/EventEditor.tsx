'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
    ArrowLeft,
    Loader2,
    Save,
    Calendar,
    MapPin,
    Repeat,
    Link as LinkIcon,
    Sparkles,
    Image as ImageIcon,
    Globe
} from 'lucide-react'
import { ImageUpload } from '@/components/ui/image-upload'
import { uploadFile } from '@/app/actions/upload'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

import { Badge } from '@/components/ui/badge'
import type { Event, Post, Page } from '@/types/database'

interface EventEditorProps {
    parishId: string
    eventId?: string
    initialData?: Partial<Event>
}

export function EventEditor({
    parishId,
    eventId,
    initialData
}: EventEditorProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [fetchingContent, setFetchingContent] = useState(false)

    // Form State
    const [title, setTitle] = useState(initialData?.title || '')
    const [description, setDescription] = useState(initialData?.description || '')
    const [location, setLocation] = useState(initialData?.location || '')
    const [startDatetime, setStartDatetime] = useState(
        initialData?.start_datetime
            ? new Date(initialData.start_datetime).toISOString().slice(0, 16)
            : new Date().toISOString().slice(0, 16)
    )
    const [endDatetime, setEndDatetime] = useState(
        initialData?.end_datetime
            ? new Date(initialData.end_datetime).toISOString().slice(0, 16)
            : ''
    )
    const [allDay, setAllDay] = useState(initialData?.all_day || false)
    const [published, setPublished] = useState(initialData?.published ?? true)
    const [imageUrl, setImageUrl] = useState(initialData?.image_url || '')

    // Recurrence
    const [recurrenceRule, setRecurrenceRule] = useState(initialData?.recurrence_rule || 'none')

    // Linking
    const [linkType, setLinkType] = useState<'none' | 'article' | 'component' | 'external'>(
        initialData?.linked_article_id ? 'article' :
            initialData?.linked_component_id ? 'component' :
                initialData?.external_link ? 'external' : 'none'
    )
    const [linkedArticleId, setLinkedArticleId] = useState(initialData?.linked_article_id || '')
    const [linkedComponentId, setLinkedComponentId] = useState(initialData?.linked_component_id || '')
    const [externalLink, setExternalLink] = useState(initialData?.external_link || '')

    // Dynamic Lists
    const [articles, setArticles] = useState<Post[]>([])
    const [pages, setPages] = useState<Page[]>([])

    const fetchContent = useCallback(async () => {
        setFetchingContent(true)
        try {
            const supabase = createClient()
            if (linkType === 'article') {
                const { data } = await supabase
                    .from('posts')
                    .select('id, title')
                    .eq('parish_id', parishId)
                    .eq('type', 'news')
                    .order('created_at', { ascending: false })
                setArticles(data as Post[] || [])
            } else if (linkType === 'component') {
                const { data } = await supabase
                    .from('pages')
                    .select('id, title')
                    .eq('parish_id', parishId)
                    .order('title', { ascending: true })
                setPages(data as Page[] || [])
            }
        } catch (err) {
            console.error('Failed to fetch content:', err)
        } finally {
            setFetchingContent(false)
        }
    }, [linkType, parishId])

    useEffect(() => {
        if (linkType === 'article' || linkType === 'component') {
            fetchContent()
        }
    }, [linkType, fetchContent])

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
        if (!title) {
            toast.error('Názov je povinný')
            return
        }

        setLoading(true)
        try {
            const supabase = createClient()

            const payload = {
                parish_id: parishId,
                title,
                description,
                location,
                start_datetime: new Date(startDatetime).toISOString(),
                end_datetime: endDatetime ? new Date(endDatetime).toISOString() : null,
                all_day: allDay,
                published,
                image_url: imageUrl,
                recurrence_rule: recurrenceRule === 'none' ? null : recurrenceRule,
                linked_article_id: linkType === 'article' ? linkedArticleId : null,
                linked_component_id: linkType === 'component' ? linkedComponentId : null,
                external_link: linkType === 'external' ? externalLink : null,
                updated_at: new Date().toISOString()
            }

            let error;
            if (eventId) {
                const res = await supabase
                    .from('events')
                    .update(payload)
                    .eq('id', eventId)
                error = res.error
            } else {
                const res = await supabase
                    .from('events')
                    .insert([{
                        ...payload,
                        created_at: new Date().toISOString()
                    }])
                error = res.error
            }

            if (error) throw error

            toast.success('Udalosť uložená.')
            router.refresh()
            router.push('/dashboard/events')
        } catch (err: unknown) {
            console.error('Save error:', err)
            const message = err instanceof Error ? err.message : 'Neznáma chyba'
            toast.error(`Chyba pri ukladaní: ${message}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sticky top-0 z-40 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md py-4 border-b border-slate-200 dark:border-slate-800 -mx-4 px-4 sm:mx-0 sm:px-0">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <h1 className="text-2xl font-bold truncate">
                        {eventId ? 'Upraviť udalosť' : 'Nová udalosť'}
                    </h1>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl mr-2">
                        <Switch id="published" checked={published} onCheckedChange={setPublished} />
                        <Label htmlFor="published" className="text-sm font-medium cursor-pointer">
                            {published ? 'Zverejnené' : 'Koncept'}
                        </Label>
                    </div>
                    <Button onClick={handleSave} disabled={loading} className="rounded-xl shadow-lg shadow-blue-500/20 px-6 flex-1 sm:flex-none">
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Uložiť
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
                        <div className="space-y-2">
                            <Label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Názov udalosti</Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={e => { setTitle(e.target.value); }}
                                placeholder="Napr. Adventný koncert, Prvé sv. prijímanie..."
                                className="text-lg font-bold h-12 rounded-xl focus:ring-blue-500/20 border-slate-200 dark:border-slate-800"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Popis</Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={e => { setDescription(e.target.value); }}
                                placeholder="Podrobnosti o udalosti..."
                                className="min-h-[150px] rounded-xl focus:ring-blue-500/20 border-slate-200 dark:border-slate-800 resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Miesto konania</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    id="location"
                                    value={location}
                                    onChange={e => { setLocation(e.target.value); }}
                                    placeholder="Farský kostol, pastoračné centrum..."
                                    className="pl-10 h-11 rounded-xl focus:ring-blue-500/20 border-slate-200 dark:border-slate-800"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-500" />
                            Čas a opakovanie
                        </h3>

                        <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                            <Checkbox id="allDay" checked={allDay} onCheckedChange={(val) => setAllDay(val as boolean)} />
                            <Label htmlFor="allDay" className="text-sm font-semibold cursor-pointer">Celodenná udalosť</Label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="start" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Začiatok</Label>
                                <Input
                                    id="start"
                                    type={allDay ? "date" : "datetime-local"}
                                    value={allDay ? startDatetime.slice(0, 10) : startDatetime}
                                    onChange={e => setStartDatetime(e.target.value)}
                                    className="rounded-xl border-slate-200 dark:border-slate-800 h-11"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="end" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Koniec (nepovinné)</Label>
                                <Input
                                    id="end"
                                    type={allDay ? "date" : "datetime-local"}
                                    value={allDay ? (endDatetime?.slice(0, 10) || '') : endDatetime}
                                    onChange={e => setEndDatetime(e.target.value)}
                                    className="rounded-xl border-slate-200 dark:border-slate-800 h-11"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 pt-2">
                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Repeat className="w-3.5 h-3.5" /> Opakovanie
                            </Label>
                            <Select value={recurrenceRule} onValueChange={setRecurrenceRule}>
                                <SelectTrigger className="rounded-xl h-11 border-slate-200 dark:border-slate-800">
                                    <SelectValue placeholder="Bez opakovania" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="none">Neopakuje sa</SelectItem>
                                    <SelectItem value="FREQ=DAILY">Denne</SelectItem>
                                    <SelectItem value="FREQ=WEEKLY">Týždenne</SelectItem>
                                    <SelectItem value="FREQ=MONTHLY">Mesačne</SelectItem>
                                    <SelectItem value="FREQ=YEARLY">Ročne</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-muted-foreground px-1">
                                Podpora pre iCal RRULE formát. Pre komplexné opakovanie vložte vlastný kód.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2">
                            <LinkIcon className="w-5 h-5 text-purple-500" />
                            Prepojenie s obsahom
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {(['none', 'article', 'component', 'external'] as const).map(type => (
                                <button
                                    key={type}
                                    onClick={() => setLinkType(type)}
                                    className={`px-3 py-3 rounded-xl border text-xs font-bold transition-all ${linkType === type ? 'bg-blue-50 border-blue-500 text-blue-600 dark:bg-blue-900/20' : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700'}`}
                                >
                                    {type === 'none' ? 'Žiadne' : type === 'article' ? 'Článok' : type === 'component' ? 'Stránka' : 'URL link'}
                                </button>
                            ))}
                        </div>

                        {linkType === 'article' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label htmlFor="article" className="text-xs font-bold">Vyberte článok</Label>
                                <Select value={linkedArticleId} onValueChange={setLinkedArticleId}>
                                    <SelectTrigger className="rounded-xl h-11">
                                        <SelectValue placeholder={fetchingContent ? "Načítavam..." : "Zvoľte článok..."} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {articles.map(a => (
                                            <SelectItem key={a.id} value={a.id}>{a.title}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {linkType === 'component' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label htmlFor="page" className="text-xs font-bold">Vyberte stránku</Label>
                                <Select value={linkedComponentId} onValueChange={setLinkedComponentId}>
                                    <SelectTrigger className="rounded-xl h-11">
                                        <SelectValue placeholder={fetchingContent ? "Načítavam..." : "Zvoľte stránku..."} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {pages.map(p => (
                                            <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {linkType === 'external' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label htmlFor="ext" className="text-xs font-bold">Externá URL adresa</Label>
                                <Input
                                    id="ext"
                                    value={externalLink}
                                    onChange={e => setExternalLink(e.target.value)}
                                    placeholder="https://..."
                                    className="rounded-xl h-11"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-orange-500" />
                            Obrázok
                        </h3>
                        <ImageUpload
                            value={imageUrl}
                            onUpload={handleUpload}
                            onChange={setImageUrl}
                            onRemove={() => setImageUrl('')}
                            aspectRatio={16 / 9}
                            className="bg-slate-50 dark:bg-slate-800 border-dashed border-2 rounded-2xl"
                        />
                        <p className="text-[10px] text-muted-foreground text-center">
                            Odporúčaný pomer strán 16:9. Obrázok sa zobrazí v detaile udalosti a náhľade.
                        </p>
                    </div>

                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm opacity-50 cursor-not-allowed">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold flex items-center gap-2">
                                <Globe className="w-5 h-5 text-blue-400" />
                                Google Calendar
                            </h3>
                            <Badge variant="outline" className="text-[10px] uppercase font-bold text-blue-400 border-blue-400/30">Pripravujeme</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Synchronizácia s Google kalendárom bude dostupná čoskoro. Umožní automaticky sťahovať udalosti priamo do vášho farnostného kalendára.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-blue-600 p-6 text-white shadow-xl shadow-blue-500/20 space-y-3">
                        <Sparkles className="w-6 h-6 text-blue-200 animate-pulse" />
                        <h3 className="font-bold text-lg">Tip pre editora</h3>
                        <p className="text-sm text-blue-100 leading-relaxed">
                            Prepojením udalosti s článkom (&quot;Viac info&quot;) umožníte farníkom prečítať si podrobnosti o akcii, zobraziť si fotogalériu alebo si vypočuť kázne.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
