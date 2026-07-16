'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, GripVertical, Save, Layout as LayoutIcon, Eye, Globe, ArrowUp, ArrowDown } from 'lucide-react'
import { SECTIONS_CONFIG } from '@/lib/ai/config'
import { updatePage } from '@/app/dashboard/pages/actions'
import { toast } from 'sonner'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { ImageUpload } from '@/components/ui/image-upload'
import { uploadFile } from '@/app/actions/upload'
import { TIER_CONFIG } from '@/lib/config/subscriptions'
import { FAQEditor } from '@/components/ui/faq-editor'

const DAYS = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']

interface PageSection {
    id: string
    type: string
    content: any
    background?: 'default' | 'subtle' | 'primary'
}

interface PageData {
    id: string
    title: string
    slug: string
    layout: string
    is_published: boolean
    is_homepage: boolean
    content: {
        sections: PageSection[]
    }
}

interface PageEditorProps {
    parishId: string
    parishSubscription?: string
    initialData: PageData
    pages?: { title: string; slug: string }[]
    reservationTypes?: { id: string; name: string }[]
    reservationPriests?: { id: string; name: string }[]
    reservationRooms?: { id: string; name: string }[]
}

export function PageEditor({ parishId, parishSubscription = 'free', initialData, pages = [], reservationTypes = [], reservationPriests = [], reservationRooms = [] }: PageEditorProps) {
    const [data, setData] = useState<PageData>(initialData)
    const [isSaving, setIsSaving] = useState(false)
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null)

    const canUseAI = TIER_CONFIG[parishSubscription as keyof typeof TIER_CONFIG]?.features?.aiBuilder ?? false

    const getDefaults = (type: string) => {
        switch (type) {
            case 'hero': return { title: 'Vitajte', subtitle: 'Sme tu pre vás', buttonText: 'Zistiť viac', buttonLink: '#', button2Text: '', button2Link: '#', backgroundImage: '', overlayOpacity: 50, titleSize: 5, subtitleSize: 2, isSmall: false }
            case 'about_summary': return { title: 'O nás', content: 'Krátky text o farnosti...' }
            case 'features': return { title: 'Dôležité informácie', items: [{ label: 'Sv. omše', text: '7:00, 18:00' }, { label: 'Spoveď', text: '30 min pred omšou' }] }
            case 'announcements': return { title: 'Oznamy', count: 5, showDate: true, showDescription: true }
            case 'mass_times': return {
                title: 'Farský rozvrh',
                showMasses: true,
                showOffice: true,
                showConfessions: true
            }
            case 'sacraments_list': return {
                title: 'Sviatosti',
                items: [
                    { label: 'Krst', text: 'Prvá a najdôležitejšia sviatosť.', content: 'Podrobné informácie o krste, príprave a termínoch...' },
                    { label: 'Birmovanie', text: 'Zavŕšenie kresťanskej iniciácie.', content: 'Informácie o príprave na birmovku pre mladých aj dospelých...' },
                    { label: 'Eucharistia', text: 'Zdroj a vrchol celého kresťanského života.', content: 'Prvé sväté prijímanie a ďalšie informácie...' },
                    { label: 'Spoveď', text: 'Sviatosť zmierenia a pokánia.', content: 'Časy spovedania a príprava na spoveď...' },
                    { label: 'Pomazanie chorých', text: 'Posila a útecha pre trpiacich.', content: 'Ako požiadať o zaopatrenie chorého...' },
                    { label: 'Kňazstvo', text: 'Služba Kristovi a Cirkvi.', content: 'Informácie o povolaniach a formácii...' },
                    { label: 'Manželstvo', text: 'Zväzok muža a ženy pred Bohom.', content: 'Príprava na manželstvo a potrebné dokumenty...' }
                ]
            }
            case 'liturgical_calendar': return { title: 'Liturgický kalendár' }
            case 'faq': return { title: 'Časté otázky', items: [{ id: '1', question: 'Kedy spovedáte?', answer: 'Spovedáme zvyčajne 30 minút pred každou svätou omšou.' }] }
            case 'gallery_grid': return { title: 'Galéria', items: [] }
            case 'donation_options': return {
                title: 'Možnosti podpory',
                description: 'Vaše milodary pomáhajú udržiavať naše chrámy a rozvíjať život farnosti.',
                iban: '',
                bic: '',
                bankName: '',
                qrCodeUrl: ''
            }
            case 'reservations': return {
                title: 'Online rezervácie',
                description: 'Objednajte si termín na stretnutie alebo spoveď online.',
                mode: 'all',
                typeId: '',
                priestIds: [],
                roomIds: []
            }
            case 'rich_text': return {
                title: 'Informácie',
                content: 'Tu môžete napísať ľubovoľný obsah pre vašu farnosť...'
            }
            case 'adoration': return {
                title: 'Eucharistická adorácia',
                description: 'Prihláste sa na adoráciu kedykoľvek vám to vyhovuje.'
            }
            case 'prayer_wall': return {
                title: 'Modlitbová stena',
                description: 'Tu môžete prosiť o modlitbu a vyjadriť svoju podporu ostatným.',
                image: ''
            }
            default: return { title: SECTIONS_CONFIG[type]?.label || '' }
        }
    }

    const addSection = (type: string) => {
        // Fallback for crypto.randomUUID if not in secure context
        const id = typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : Math.random().toString(36).substring(2, 11)

        const newSection: PageSection = {
            id,
            type,
            content: getDefaults(type)
        }
        setData({
            ...data,
            content: {
                ...data.content,
                sections: [...data.content.sections, newSection]
            }
        })
        setEditingSectionId(id)
    }

    const removeSection = (id: string) => {
        setData({
            ...data,
            content: {
                ...data.content,
                sections: data.content.sections.filter(s => s.id !== id)
            }
        })
    }

    const moveSection = (index: number, direction: 'up' | 'down') => {
        const nextIndex = direction === 'up' ? index - 1 : index + 1
        if (nextIndex < 0 || nextIndex >= data.content.sections.length) return

        const nextSections = [...data.content.sections]
        const temp = nextSections[index]
        nextSections[index] = nextSections[nextIndex]
        nextSections[nextIndex] = temp

        setData({
            ...data,
            content: {
                ...data.content,
                sections: nextSections
            }
        })
    }

    const updateSectionContent = (index: number, updates: any) => {
        const nextSections = data.content.sections.map((s, i) =>
            i === index ? { ...s, content: { ...s.content, ...updates } } : s
        )
        setData({ ...data, content: { ...data.content, sections: nextSections } })
    }

    const updateSectionBackground = (index: number, bg: string) => {
        const nextSections = data.content.sections.map((s, i) =>
            i === index ? { ...s, background: bg as any } : s
        )
        setData({ ...data, content: { ...data.content, sections: nextSections } })
    }

    const onSave = async () => {
        setIsSaving(true)
        try {
            const res = await updatePage(data.id, {
                title: data.title,
                slug: data.slug,
                layout: data.layout,
                is_published: data.is_published,
                is_homepage: data.is_homepage,
                content: data.content
            })
            if (res.error) {
                toast.error('Chyba pri ukladaní stránky: ' + res.error)
            } else {
                toast.success('Stránka bola úspešne uložená')
            }
        } catch (err) {
            toast.error('Nastala neočakávaná chyba')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Sections List */}
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Obsah stránky</CardTitle>
                            <CardDescription>
                                Vyskladajte si stránku z pripravených komponentov.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {data.content.sections.length === 0 ? (
                            <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                                <Plus className="mx-auto h-12 w-12 opacity-10 mb-2" />
                                <p>Stránka nemá žiadne sekcie. Pridajte prvú sekciu z ponuky vpravo.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data.content.sections.map((section, index) => {
                                    const config = SECTIONS_CONFIG[section.type]
                                    const isEditing = editingSectionId === section.id

                                    // Ensure content exists and is complete with defaults for existing sections
                                    const sContent = { ...getDefaults(section.type), ...(section.content || {}) }

                                    return (
                                        <div key={section.id} className="space-y-3">
                                            <div className={`flex items-center gap-3 p-4 bg-white dark:bg-slate-950 rounded-xl border ${isEditing ? 'border-[var(--color-primary)] shadow-md ring-2 ring-primary/10' : 'border-slate-200 shadow-sm'} group transition-all`}>
                                                <div className="cursor-grab text-slate-300 group-hover:text-slate-500">
                                                    <GripVertical className="h-5 w-5" />
                                                </div>
                                                <div className="flex-1 cursor-pointer" onClick={() => setEditingSectionId(isEditing ? null : section.id)}>
                                                    <h4 className="font-bold text-slate-900">{sContent.title || config?.label || section.type}</h4>
                                                    <p className="text-xs text-slate-500">{config?.description}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-slate-400 hover:text-slate-900"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            moveSection(index, 'up')
                                                        }}
                                                        disabled={index === 0}
                                                    >
                                                        <ArrowUp className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-slate-400 hover:text-slate-900"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            moveSection(index, 'down')
                                                        }}
                                                        disabled={index === data.content.sections.length - 1}
                                                    >
                                                        <ArrowDown className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className={isEditing ? 'text-[var(--color-primary)]' : 'text-slate-400'}
                                                        onClick={() => setEditingSectionId(isEditing ? null : section.id)}
                                                    >
                                                        <LayoutIcon className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-400 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => removeSection(section.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {isEditing && (
                                                <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-[var(--color-primary)]/20 shadow-inner space-y-6">
                                                    {/* Background Style Toggle */}
                                                    <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 shadow-sm">
                                                        <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider mb-1">Štýl pozadia sekcie</Label>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            <Button
                                                                type="button"
                                                                variant={(!section.background || section.background === 'default') ? 'default' : 'outline'}
                                                                size="sm"
                                                                className="text-xs h-8"
                                                                onClick={() => updateSectionBackground(index, 'default')}
                                                            >
                                                                Biela
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant={section.background === 'subtle' ? 'default' : 'outline'}
                                                                size="sm"
                                                                className="text-xs h-8"
                                                                onClick={() => updateSectionBackground(index, 'subtle')}
                                                            >
                                                                Jemná
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant={section.background === 'primary' ? 'default' : 'outline'}
                                                                size="sm"
                                                                className="text-xs h-8"
                                                                onClick={() => updateSectionBackground(index, 'primary')}
                                                            >
                                                                Farebná
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    <div className="grid gap-5">
                                                        {Object.keys(sContent).map(key => {
                                                            const value = sContent[key]
                                                            const label = key.replace(/([A-Z])/g, ' $1').trim()

                                                            if (section.type === 'sacraments_list' && (key === 'mode' || key === 'type' || key === 'selectedTypes')) {
                                                                if (key === 'mode') {
                                                                    return (
                                                                        <div key={key} className="space-y-2">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Režim zobrazenia</Label>
                                                                            <Select
                                                                                value={value as string}
                                                                                onValueChange={(val) => {
                                                                                    const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, mode: val } } : s)
                                                                                    setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="bg-white">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-[9999]">
                                                                                    <SelectItem value="all">Všetky aktívne sviatosti</SelectItem>
                                                                                    <SelectItem value="specific">Jedna konkrétna sviatosť</SelectItem>
                                                                                    <SelectItem value="selection">Vlastný výber (Checklist)</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    )
                                                                }

                                                                if (key === 'selectedTypes' && sContent.mode === 'selection') {
                                                                    const types = [
                                                                        { id: 'baptism', label: 'Krst' },
                                                                        { id: 'confirmation', label: 'Birmovka' },
                                                                        { id: 'eucharist', label: 'Eucharistia' },
                                                                        { id: 'penance', label: 'Spoveď' },
                                                                        { id: 'anointing', label: 'Pomazanie chorých' },
                                                                        { id: 'orders', label: 'Kňazstvo' },
                                                                        { id: 'matrimony', label: 'Manželstvo' }
                                                                    ]
                                                                    const currentSelection = (value as string[]) || []

                                                                    return (
                                                                        <div key={key} className="space-y-3 p-4 bg-white rounded-xl border border-slate-200">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Vyberte sviatosti</Label>
                                                                            <div className="grid grid-cols-2 gap-3">
                                                                                {types.map(t => (
                                                                                    <div key={t.id} className="flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-100/50 hover:bg-slate-100 transition-colors cursor-pointer group"
                                                                                        onClick={() => {
                                                                                            const nextSelection = currentSelection.includes(t.id)
                                                                                                ? currentSelection.filter(id => id !== t.id)
                                                                                                : [...currentSelection, t.id]
                                                                                            const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, selectedTypes: nextSelection } } : s)
                                                                                            setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                        }}
                                                                                    >
                                                                                        <Checkbox
                                                                                            id={`sac-${t.id}`}
                                                                                            checked={currentSelection.includes(t.id)}
                                                                                            onCheckedChange={() => { }} // handled by div click for better UX
                                                                                        />
                                                                                        <Label
                                                                                            htmlFor={`sac-${t.id}`}
                                                                                            className="text-xs font-medium cursor-pointer flex-1 group-hover:text-primary transition-colors"
                                                                                        >
                                                                                            {t.label}
                                                                                        </Label>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                            <p className="text-[10px] text-muted-foreground italic mt-2">
                                                                                Sviatosti sa zobrazia len ak sú v hlavnej administrácii označené ako "Aktívne".
                                                                            </p>
                                                                        </div>
                                                                    )
                                                                }

                                                                if (key === 'type' && sContent.mode === 'specific') {
                                                                    const types = [
                                                                        { id: 'baptism', label: 'Krst' },
                                                                        { id: 'confirmation', label: 'Birmovka' },
                                                                        { id: 'eucharist', label: 'Eucharistia' },
                                                                        { id: 'penance', label: 'Spoveď' },
                                                                        { id: 'anointing', label: 'Pomazanie chorých' },
                                                                        { id: 'orders', label: 'Kňazstvo' },
                                                                        { id: 'matrimony', label: 'Manželstvo' }
                                                                    ]
                                                                    return (
                                                                        <div key={key} className="space-y-2">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Vyberte sviatosť</Label>
                                                                            <Select
                                                                                value={value as string}
                                                                                onValueChange={(val) => {
                                                                                    const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, type: val } } : s)
                                                                                    setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="bg-white">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-[9999]">
                                                                                    {types.map(t => (
                                                                                        <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <p className="text-[10px] text-muted-foreground italic">
                                                                                Poznámka: Sviatosť musí byť v administrácii označená ako "Aktívna", aby sa zobrazila na webe.
                                                                            </p>
                                                                        </div>
                                                                    )
                                                                }

                                                                if ((key === 'type' && sContent.mode !== 'specific') || (key === 'selectedTypes' && sContent.mode !== 'selection')) return null;
                                                            }

                                                            if (section.type === 'faq' && key === 'items') {
                                                                return (
                                                                    <div key={key} className="space-y-2">
                                                                        <FAQEditor
                                                                            value={value || []}
                                                                            canUseAI={canUseAI}
                                                                            onChange={(items) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, items } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'gallery_grid' && key === 'items') {
                                                                const items = (value || []) as any[]
                                                                return (
                                                                    <div key={key} className="space-y-4">
                                                                        <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Fotografie v galérii</Label>
                                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                                            {items.map((item, imgIdx) => (
                                                                                <div key={imgIdx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                                                                                    <img src={item.url} alt="" className="w-full h-full object-cover" />
                                                                                    <button
                                                                                        onClick={() => {
                                                                                            const nextItems = items.filter((_, i) => i !== imgIdx)
                                                                                            const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, items: nextItems } } : s)
                                                                                            setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                        }}
                                                                                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                                                    >
                                                                                        <Trash2 className="w-4 h-4" />
                                                                                    </button>
                                                                                </div>
                                                                            ))}
                                                                            <div className="aspect-square">
                                                                                <ImageUpload
                                                                                    parishId={parishId}
                                                                                    onUpload={async (file) => {
                                                                                        const formData = new FormData()
                                                                                        formData.append('file', file)
                                                                                        formData.append('parishId', parishId)
                                                                                        const res = await uploadFile(formData)
                                                                                        return { url: res.url, error: res.error }
                                                                                    }}
                                                                                    onChange={(url) => {
                                                                                        if (!url) return
                                                                                        const nextItems = [...items, { url, alt: '', caption: '' }]
                                                                                        const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, items: nextItems } } : s)
                                                                                        setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'mass_times' && (key === 'showMasses' || key === 'showOffice' || key === 'showConfessions')) {
                                                                const labels: Record<string, string> = {
                                                                    showMasses: 'Zobraziť Sv. omše',
                                                                    showOffice: 'Zobraziť Úradné hodiny',
                                                                    showConfessions: 'Zobraziť Spovedanie'
                                                                }
                                                                return (
                                                                    <div key={key} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
                                                                        <Label className="text-xs font-medium">{labels[key]}</Label>
                                                                        <Switch
                                                                            checked={!!value}
                                                                            onCheckedChange={(checked) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: checked } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'prayer_wall' && key === 'image') {
                                                                return (
                                                                    <div key={key} className="space-y-2">
                                                                        <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Obrázok sekcie</Label>
                                                                        <ImageUpload
                                                                            value={value as string}
                                                                            parishId={parishId}
                                                                            onUpload={async (file) => {
                                                                                const formData = new FormData()
                                                                                formData.append('file', file)
                                                                                formData.append('parishId', parishId)
                                                                                const res = await uploadFile(formData)
                                                                                return { url: res.url, error: res.error }
                                                                            }}
                                                                            onChange={(url) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, image: url } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'reservations' && (key === 'mode' || key === 'typeId')) {
                                                                if (key === 'mode') {
                                                                    return (
                                                                        <div key={key} className="space-y-2">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Režim zobrazenia</Label>
                                                                            <Select
                                                                                value={value as string}
                                                                                onValueChange={(val) => {
                                                                                    const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, mode: val } } : s)
                                                                                    setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="bg-white">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-[9999]">
                                                                                    <SelectItem value="all">Všetky typy rezervácií</SelectItem>
                                                                                    <SelectItem value="specific">Konkrétny typ rezervácie</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    )
                                                                }

                                                                if (key === 'typeId' && sContent.mode === 'specific') {
                                                                    return (
                                                                        <div key={key} className="space-y-2">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Vyberte typ rezervácie</Label>
                                                                            <Select
                                                                                value={value as string}
                                                                                onValueChange={(val) => {
                                                                                    const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, typeId: val } } : s)
                                                                                    setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="bg-white">
                                                                                    <SelectValue placeholder="Vyberte typ..." />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-[9999]">
                                                                                    {reservationTypes.map((type) => (
                                                                                        <SelectItem key={type.id} value={type.id}>
                                                                                            {type.name}
                                                                                        </SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <p className="text-[10px] text-muted-foreground italic">
                                                                                Vyberte typ rezervácie, ktorý sa zobrazí na stránke.
                                                                            </p>
                                                                        </div>
                                                                    )
                                                                }

                                                                if ((key === 'typeId' && sContent.mode !== 'specific')) return null;
                                                            }

                                                            if (section.type === 'reservations' && key === 'priestIds' && sContent.mode === 'specific') {
                                                                const currentSelection = (value as string[]) || []
                                                                return (
                                                                    <div key={key} className="space-y-3 p-4 bg-white rounded-xl border border-slate-200">
                                                                        <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Vyberte kňazov</Label>
                                                                        <div className="grid grid-cols-2 gap-3">
                                                                            {reservationPriests.map(priest => (
                                                                                <div key={priest.id} className="flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-100/50 hover:bg-slate-100 transition-colors cursor-pointer group"
                                                                                    onClick={() => {
                                                                                        const nextSelection = currentSelection.includes(priest.id)
                                                                                            ? currentSelection.filter(id => id !== priest.id)
                                                                                            : [...currentSelection, priest.id]
                                                                                        const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, priestIds: nextSelection } } : s)
                                                                                        setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                    }}
                                                                                >
                                                                                    <Checkbox
                                                                                        id={`priest-${priest.id}`}
                                                                                        checked={currentSelection.includes(priest.id)}
                                                                                        onCheckedChange={() => { }} // handled by div click
                                                                                    />
                                                                                    <Label
                                                                                        htmlFor={`priest-${priest.id}`}
                                                                                        className="text-xs font-medium cursor-pointer flex-1 group-hover:text-primary transition-colors"
                                                                                    >
                                                                                        {priest.name}
                                                                                    </Label>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                        <p className="text-[10px] text-muted-foreground italic">
                                                                            Nechajte prázdne pre všetkých kňazov.
                                                                        </p>
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'reservations' && key === 'roomIds' && sContent.mode === 'specific') {
                                                                const currentSelection = (value as string[]) || []
                                                                return (
                                                                    <div key={key} className="space-y-3 p-4 bg-white rounded-xl border border-slate-200">
                                                                        <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Vyberte miestnosti</Label>
                                                                        <div className="grid grid-cols-2 gap-3">
                                                                            {reservationRooms.map(room => (
                                                                                <div key={room.id} className="flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-100/50 hover:bg-slate-100 transition-colors cursor-pointer group"
                                                                                    onClick={() => {
                                                                                        const nextSelection = currentSelection.includes(room.id)
                                                                                            ? currentSelection.filter(id => id !== room.id)
                                                                                            : [...currentSelection, room.id]
                                                                                        const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, roomIds: nextSelection } } : s)
                                                                                        setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                    }}
                                                                                >
                                                                                    <Checkbox
                                                                                        id={`room-${room.id}`}
                                                                                        checked={currentSelection.includes(room.id)}
                                                                                        onCheckedChange={() => { }} // handled by div click
                                                                                    />
                                                                                    <Label
                                                                                        htmlFor={`room-${room.id}`}
                                                                                        className="text-xs font-medium cursor-pointer flex-1 group-hover:text-primary transition-colors"
                                                                                    >
                                                                                        {room.name}
                                                                                    </Label>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                        <p className="text-[10px] text-muted-foreground italic">
                                                                            Nechajte prázdne pre všetky miestnosti.
                                                                        </p>
                                                                    </div>
                                                                )
                                                            }

                                                            if (section.type === 'reservations' && (key === 'priestIds' || key === 'roomIds') && sContent.mode !== 'specific') return null;

                                                            if (key === 'manual_masses' || key === 'office_hours' || key === 'confessions' || key.includes('_note')) return null;

                                                            if (key.toLowerCase().includes('image') || key === 'icon' || key === 'backgroundImage') {
                                                                return (
                                                                    <div key={key} className="space-y-2">
                                                                        <ImageUpload
                                                                            label={label}
                                                                            value={value as string}
                                                                            parishId={parishId}
                                                                            canUseAI={canUseAI}
                                                                            aspectRatio={key.includes('background') ? 16 / 9 : 1}
                                                                            onUpload={async (file) => {
                                                                                const formData = new FormData()
                                                                                formData.append('file', file)
                                                                                formData.append('parishId', parishId)
                                                                                const res = await uploadFile(formData)
                                                                                return { url: res.url, error: res.error }
                                                                            }}
                                                                            onChange={(url) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: url } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                            onRemove={() => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: '' } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (key === 'overlayOpacity') {
                                                                return (
                                                                    <div key={key} className="space-y-4">
                                                                        <div className="flex items-center justify-between">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">Priehľadnosť prekrytia</Label>
                                                                            <span className="text-xs font-mono">{value}%</span>
                                                                        </div>
                                                                        <Slider
                                                                            value={[value as number || 0]}
                                                                            max={100}
                                                                            step={1}
                                                                            onValueChange={([val]) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: val } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (key === 'titleSize' || key === 'subtitleSize') {
                                                                const isTitle = key === 'titleSize'
                                                                const min = isTitle ? 2 : 1
                                                                const max = isTitle ? 12 : 5
                                                                return (
                                                                    <div key={key} className="space-y-4">
                                                                        <div className="flex items-center justify-between">
                                                                            <Label className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider">
                                                                                Veľkosť {isTitle ? 'nadpisu (H1)' : 'podnadpisu (H2)'}
                                                                            </Label>
                                                                            <span className="text-xs font-mono">{value}rem</span>
                                                                        </div>
                                                                        <Slider
                                                                            value={[value as number || (isTitle ? 5 : 2)]}
                                                                            max={max}
                                                                            min={min}
                                                                            step={0.1}
                                                                            onValueChange={([val]) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: val } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            if (key.toLowerCase().includes('link')) {
                                                                return (
                                                                    <div key={key} className="space-y-2">
                                                                        <Label className="capitalize text-[10px] font-bold text-[var(--color-primary)]">{label}</Label>
                                                                        <div className="flex gap-2">
                                                                            <div className="flex-1">
                                                                                <Input
                                                                                    value={value as string}
                                                                                    placeholder="/stranka"
                                                                                    onChange={(e) => {
                                                                                        const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: e.target.value } } : s)
                                                                                        setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                            <Select
                                                                                onValueChange={(val) => {
                                                                                    const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: val } } : s)
                                                                                    setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="w-[180px]">
                                                                                    <SelectValue placeholder="Vybrať stránku" />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-[9999]">
                                                                                    {pages.map((p) => (
                                                                                        <SelectItem key={p.slug} value={p.slug.startsWith('/') ? p.slug : `/${p.slug}`}>
                                                                                            {p.title}
                                                                                        </SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    </div>
                                                                )
                                                            }

                                                            if (typeof value === 'boolean') {
                                                                const fieldLabel = key === 'isSmall' ? 'Menšia výška (napr. pre podstránky)' : label
                                                                return (
                                                                    <div key={key} className="flex items-center justify-between p-3 bg-white dark:bg-slate-950 rounded-lg border border-slate-200">
                                                                        <Label className="text-xs font-bold text-slate-700">{fieldLabel}</Label>
                                                                        <Switch
                                                                            checked={value}
                                                                            onCheckedChange={(val) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: val } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    </div>
                                                                )
                                                            }

                                                            return (
                                                                <div key={key} className="space-y-2">
                                                                    <Label className="capitalize text-[10px] font-bold text-[var(--color-primary)]">{label}</Label>
                                                                    {typeof value === 'string' && value.length > 50 ? (
                                                                        <textarea
                                                                            className="w-full min-h-[100px] p-3 text-sm rounded-md border bg-white dark:bg-slate-950 focus:ring-2 ring-primary/20 outline-none transition-all"
                                                                            value={value}
                                                                            onChange={(e) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: e.target.value } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    ) : typeof value === 'string' ? (
                                                                        <Input
                                                                            className="bg-white dark:bg-slate-950"
                                                                            value={value}
                                                                            onChange={(e) => {
                                                                                const nextSections = data.content.sections.map((s, i) => i === index ? { ...s, content: { ...sContent, [key]: e.target.value } } : s)
                                                                                setData({ ...data, content: { ...data.content, sections: nextSections } })
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <div className="text-xs text-muted-foreground p-2 bg-slate-100 rounded">
                                                                            Hodnota typu {typeof value} nie je priamo editovateľná.
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Right Column: Settings & Actions */}
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Základné nastavenia</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Názov stránky</Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) => setData({ ...data, title: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Slug (URL cesta)</Label>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">/</span>
                                <Input
                                    id="slug"
                                    value={data.slug}
                                    onChange={(e) => setData({ ...data, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="layout">Layout</Label>
                            <Select
                                value={data.layout}
                                onValueChange={(val) => setData({ ...data, layout: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Vyberte layout" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="default">Štandardný</SelectItem>
                                    <SelectItem value="full">Plná šírka</SelectItem>
                                    <SelectItem value="sidebar">S bočným panelom</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t">
                            <div className="space-y-0.5">
                                <Label>Publikovať</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">Viditeľné verejne</p>
                            </div>
                            <Switch
                                checked={data.is_published}
                                onCheckedChange={(val) => setData({ ...data, is_published: val })}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Domovská stránka</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">Hlavná stránka farnosti</p>
                            </div>
                            <Switch
                                checked={data.is_homepage}
                                onCheckedChange={(val) => setData({ ...data, is_homepage: val })}
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-3">
                        <Button
                            className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] shadow-lg"
                            onClick={onSave}
                            disabled={isSaving}
                        >
                            {isSaving ? 'Ukladám...' : <><Save className="mr-2 h-4 w-4" /> Uložiť stránku</>}
                        </Button>
                        <Button variant="outline" className="w-full" asChild>
                            <a href={`/sites/preview?id=${data.id}`} target="_blank" rel="noreferrer">
                                <Eye className="mr-2 h-4 w-4" /> Náhľad
                            </a>
                        </Button>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pridať sekciu</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[400px] overflow-y-auto">
                        <div className="grid gap-2">
                            {Object.values(SECTIONS_CONFIG)
                                .filter(config => {
                                    if (config.id === 'newsletter_form') {
                                        return TIER_CONFIG[parishSubscription as keyof typeof TIER_CONFIG]?.features?.newsletter ?? false
                                    }
                                    return true
                                })
                                .map((config) => (
                                    <button
                                        key={config.id}
                                        onClick={() => addSection(config.id)}
                                        className="flex flex-col items-start p-3 text-left border rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
                                    >
                                        <div className="font-semibold text-sm flex items-center gap-2 group-hover:text-primary">
                                            <Plus className="h-3 w-3" />
                                            {config.label}
                                        </div>
                                        <div className="text-[10px] text-muted-foreground">{config.description}</div>
                                    </button>
                                ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
