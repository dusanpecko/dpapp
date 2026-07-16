'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { generateWebsiteContent, type GeneratedWebsite, type GenerationInput } from './actions'
import { ORGANIZATION_TYPES, AVAILABLE_PAGES, SECTIONS_CONFIG, THEMES, type PageConfig } from '@/lib/ai/config'
import { Loader2, Check, ArrowRight, ArrowLeft, Lock, Sparkles, BookOpen, Cloud } from 'lucide-react'

// ----------------------------------------------------------------------------
// Types & State
// ----------------------------------------------------------------------------

interface WizardState {
    step: number
    type: string
    primaryColor: string
    secondaryColor: string
    primaryFont: string
    secondaryFont: string
    selectedPages: string[] // IDs of selected pages
    pageSections: Record<string, string[]> // { pageId: [sectionId, ...] }
    contextName: string
    contextDescription: string
    showCustomizer: boolean
    result: GeneratedWebsite | null
}

const INITIAL_STATE: WizardState = {
    step: 1,
    type: ORGANIZATION_TYPES[0].id,
    primaryColor: '#2563eb',
    secondaryColor: '#ffffff',
    primaryFont: 'Inter',
    secondaryFont: 'Inter',
    selectedPages: ['home', 'contact'],
    pageSections: {
        home: AVAILABLE_PAGES.find(p => p.id === 'home')?.defaultSections || [],
        contact: AVAILABLE_PAGES.find(p => p.id === 'contact')?.defaultSections || [],
    },
    contextName: '',
    contextDescription: '',
    showCustomizer: false,
    result: null
}

const FONT_OPTIONS = [
    // Sans
    'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
    // Serif
    'Playfair Display', 'Merriweather', 'Lora', 'PT Serif'
]

// ----------------------------------------------------------------------------
// Components
// ----------------------------------------------------------------------------

function StepIndicator({ currentStep }: { currentStep: number }) {
    const steps = [
        { num: 1, label: 'Typ & Štýl' },
        { num: 2, label: 'Stránky' },
        { num: 3, label: 'Sekcie' },
        { num: 4, label: 'Obsah' },
        { num: 5, label: 'Hotovo' },
    ]

    return (
        <div className="flex justify-between max-w-3xl mx-auto mb-8 relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800 -z-10 -translate-y-1/2 rounded-full" />
            {steps.map((s) => (
                <div key={s.num} className={`flex flex-col items-center gap-2 ${currentStep >= s.num ? 'text-primary' : 'text-slate-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${currentStep >= s.num ? 'bg-primary text-white scale-110 shadow-lg' : 'bg-slate-200 dark:bg-slate-700'}`}>
                        {currentStep > s.num ? <Check className="w-4 h-4" /> : s.num}
                    </div>
                    <span className="text-xs font-semibold hidden sm:block">{s.label}</span>
                </div>
            ))}
        </div>
    )
}

function GeneratedPreview({ result, config }: { result: GeneratedWebsite, config: WizardState }) {
    return (
        <div className="space-y-6">
            <Tabs defaultValue={Object.keys(result.pages)[0]} className="w-full">
                <div className="flex justify-between items-center mb-4">
                    <TabsList>
                        {Object.keys(result.pages).map(pageId => (
                            <TabsTrigger key={pageId} value={pageId} className="capitalize">
                                {AVAILABLE_PAGES.find(p => p.id === pageId)?.label || pageId}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => window.location.reload()}>Začať znova</Button>
                        <Button onClick={() => alert('Ukladanie bude implementované neskôr.')}>Uložiť web</Button>
                    </div>
                </div>

                {Object.entries(result.pages).map(([pageId, sections]) => (
                    <TabsContent key={pageId} value={pageId} className="mt-0">
                        <div className="border rounded-xl overflow-hidden shadow-2xl bg-white dark:bg-black min-h-[600px] flex flex-col">
                            {/* Navbar Mock */}
                            <div className="h-16 border-b flex items-center px-6 justify-between bg-white/50 backdrop-blur dark:bg-black/50 sticky top-0 z-50">
                                <span className="font-bold text-lg flex items-center gap-2">
                                    <span>{ORGANIZATION_TYPES.find(t => t.id === config.type)?.icon}</span> {config.contextName || 'Farnosť'}
                                </span>
                                <nav className="hidden sm:flex space-x-6 text-sm font-medium">
                                    {config.selectedPages.map(pId => (
                                        <span key={pId} className={`cursor-pointer ${pId === pageId ? 'text-primary font-bold' : 'hover:text-primary/80'}`}>{AVAILABLE_PAGES.find(p => p.id === pId)?.label}</span>
                                    ))}
                                </nav>
                            </div>

                            {/* Render Sections */}
                            <div className="flex-1 overflow-y-auto">
                                {Object.entries(sections).map(([sectionId, content]: [string, any]) => {
                                    // Basic Renderer based on Section ID
                                    // Note: This is a simplified renderer. Real implementation would map to React Components.

                                    if (sectionId === 'hero') {
                                        return (
                                            <div key={sectionId} className="py-24 px-6 text-center text-white space-y-6 relative overflow-hidden" style={{ backgroundColor: config.primaryColor }}>
                                                <div className="absolute inset-0 bg-black/10"></div>
                                                <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                                                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight" style={{ fontFamily: config.primaryFont }}>{content.title}</h1>
                                                    <p className="text-xl md:text-2xl opacity-90 font-light" style={{ fontFamily: config.secondaryFont }}>{content.text || content.subtitle}</p>
                                                    {content.cta && (
                                                        <button className="bg-white text-black px-8 py-3 rounded-full font-bold shadow-lg hover:bg-slate-50 transition-all">
                                                            {content.cta}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    }

                                    return (
                                        <div key={sectionId} className="py-16 px-6 border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group relative">
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-xs bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded text-slate-500">
                                                {SECTIONS_CONFIG[sectionId]?.label || sectionId}
                                            </div>
                                            <div className="max-w-4xl mx-auto space-y-4">
                                                <h2 className="text-3xl font-bold text-[var(--color-primary)]" style={{ fontFamily: config.primaryFont, color: config.primaryColor }}>{content.title}</h2>
                                                <div className="text-lg leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap" style={{ fontFamily: config.secondaryFont }}>
                                                    {!Array.isArray(content) && (content.text || content.description || JSON.stringify(content))}
                                                </div>

                                                {/* Specific renderers for arrays */}
                                                {Array.isArray(content) && (
                                                    <div className="grid gap-4 mt-4">
                                                        {content.map((item: any, i: number) => (
                                                            <div key={i} className="p-4 border rounded bg-white dark:bg-slate-800 shadow-sm">
                                                                <h4 className="font-bold">{item.title || item.name}</h4>
                                                                <p className="text-sm opacity-80">{item.date || item.role || item.description}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Footer */}
                            <div className="py-8 text-center text-sm text-slate-400 border-t bg-slate-50 dark:bg-slate-950">
                                &copy; {new Date().getFullYear()} {config.contextName}
                            </div>
                        </div>
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    )
}

// ----------------------------------------------------------------------------
// Main Page Wizard
// ----------------------------------------------------------------------------

export default function AiBuilderPage() {
    const [state, setState] = useState<WizardState>(INITIAL_STATE)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [subscriptionTier, setSubscriptionTier] = useState<string | null>(null)

    const updateState = (updates: Partial<WizardState>) => setState(s => ({ ...s, ...updates }))

    // Load initial context from parish settings
    useEffect(() => {
        const loadContext = async () => {
            const { getParishContext } = await import('./actions')
            const parish = await getParishContext()
            if (parish) {
                setSubscriptionTier(parish.subscription_tier)
                updateState({
                    contextName: parish.name,
                    // Optional: pre-fill colors/fonts if they exist in settings
                    primaryColor: parish.settings?.theme?.primaryColor || INITIAL_STATE.primaryColor,
                    secondaryColor: parish.settings?.theme?.secondaryColor || INITIAL_STATE.secondaryColor,
                    primaryFont: parish.settings?.theme?.primaryFont || INITIAL_STATE.primaryFont,
                    secondaryFont: parish.settings?.theme?.secondaryFont || INITIAL_STATE.secondaryFont,
                })
            }
        }
        loadContext()
    }, [])

    const togglePage = (pageId: string) => {
        const newSelected = state.selectedPages.includes(pageId)
            ? state.selectedPages.filter(id => id !== pageId)
            : [...state.selectedPages, pageId]

        // Ensure default sections are set for new pages
        const newPageSections = { ...state.pageSections }
        if (!state.selectedPages.includes(pageId)) {
            newPageSections[pageId] = AVAILABLE_PAGES.find(p => p.id === pageId)?.defaultSections || []
        }

        updateState({ selectedPages: newSelected, pageSections: newPageSections })
    }

    const toggleSection = (pageId: string, sectionId: string) => {
        const sections = state.pageSections[pageId] || []
        const newSections = sections.includes(sectionId)
            ? sections.filter(s => s !== sectionId)
            : [...sections, sectionId]

        updateState({ pageSections: { ...state.pageSections, [pageId]: newSections } })
    }

    const handleGenerate = async () => {
        if (!state.contextName.trim()) return
        setIsLoading(true)
        setError(null)

        const input: GenerationInput = {
            id: crypto.randomUUID(),
            type: ORGANIZATION_TYPES.find(t => t.id === state.type)?.label || 'Organization',
            pages: state.selectedPages.map(pId => ({
                id: pId,
                sections: state.pageSections[pId] || []
            })),
            context: {
                name: state.contextName,
                description: state.contextDescription,
                primaryColor: state.primaryColor,
                secondaryColor: state.secondaryColor,
                primaryFont: state.primaryFont,
                secondaryFont: state.secondaryFont
            }
        }

        const res = await generateWebsiteContent(input)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((res as any).error) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            setError((res as any).error)
        } else {
            updateState({ result: res as GeneratedWebsite, step: 5 })
        }
        setIsLoading(false)
    }

    if (subscriptionTier && subscriptionTier !== 'premium') {
        return (
            <div className="max-w-5xl mx-auto pb-20 pt-8">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent pb-2">
                        AI Website Builder
                    </h1>
                </div>

                <div className="flex items-center justify-center min-h-[400px] bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 p-8">
                    <div className="max-w-md text-center space-y-6">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                            <Lock className="w-10 h-10 text-primary" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-slate-900">Funkcia pre predplatiteľov</h2>
                            <p className="text-slate-500">
                                AI Web Builder - generovanie celých stránok pomocou umelej inteligencie - je dostupný výhradne pre balík <b>Patrón (Premium)</b>.
                            </p>
                        </div>
                        <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 text-left space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Balík Patrón obsahuje:</p>
                            <ul className="space-y-2 text-sm text-slate-700">
                                <li className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-primary" /> Generovanie obsahu celej stránky na jeden klik
                                </li>
                                <li className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-primary" /> Personalizovaný tón podľa vašej farnosti
                                </li>
                                <li className="flex items-center gap-2">
                                    <Cloud className="w-4 h-4 text-primary" /> Okamžitý náhľad a export do Page Buildera
                                </li>
                            </ul>
                        </div>
                        <Button
                            onClick={() => window.location.href = '/dashboard/settings?tab=billing'}
                            className="w-full gap-2 h-12 text-lg font-semibold shadow-lg shadow-primary/20"
                        >
                            Prejsť na Premium <ArrowRight className="w-5 h-5" />
                        </Button>
                        <p className="text-xs text-slate-400">
                            Zmeňte svoj plán v nastaveniach farnosti.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto pb-20 pt-8">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent pb-2">
                    AI Website Builder
                </h1>
                <p className="text-xl text-[var(--color-muted)] max-w-2xl mx-auto">
                    Sprievodca vytvorením novej farskej stránky.
                </p>
            </div>

            <StepIndicator currentStep={state.step} />

            {/* Error Message */}
            {error && (
                <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Step 1: Type & Style */}
            {state.step === 1 && (
                <Card>
                    <CardHeader><CardTitle>1. Typ a Vzhľad</CardTitle><CardDescription>Vyberte typ organizácie a vizuálny štýl.</CardDescription></CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {ORGANIZATION_TYPES.map(type => (
                                <div
                                    key={type.id}
                                    onClick={() => updateState({ type: type.id })}
                                    className={`cursor-pointer border-2 rounded-xl p-4 hover:border-primary transition-all flex flex-col items-center text-center gap-2 ${state.type === type.id ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 dark:bg-slate-900'}`}
                                >
                                    <span className="text-4xl mb-2">{type.icon}</span>
                                    <span className="font-bold">{type.label}</span>
                                    <span className="text-xs text-muted-foreground">{type.description}</span>
                                </div>
                            ))}
                        </div>
                        <div className="pt-6 border-t">
                            <Label className="text-lg mb-4 block">Vyberte si štýl (Tému)</Label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {THEMES.map(theme => (
                                    <div
                                        key={theme.id}
                                        onClick={() => {
                                            updateState({
                                                primaryColor: theme.colors.primary,
                                                secondaryColor: theme.colors.secondary,
                                                primaryFont: theme.fonts.primary,
                                                secondaryFont: theme.fonts.secondary
                                            })
                                        }}
                                        className={`cursor-pointer rounded-xl border-2 transition-all overflow-hidden group relative ${state.primaryColor === theme.colors.primary ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border- transparent hover:border-slate-300'}`}
                                    >
                                        <div className={`h-24 ${theme.previewClass} p-3 flex flex-col justify-between`}>
                                            <div className="flex gap-1">
                                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
                                                <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: theme.colors.secondary }} />
                                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
                                            </div>
                                            <div className="space-y-1">
                                                <div className="h-2 w-16 rounded bg-current opacity-20" style={{ color: theme.colors.primary }} />
                                                <div className="h-1.5 w-10 rounded bg-current opacity-10" />
                                            </div>
                                        </div>
                                        <div className="p-3 bg-slate-50 dark:bg-slate-900">
                                            <div className="font-bold text-sm">{theme.label}</div>
                                            <div className="text-xs text-muted-foreground">{theme.description}</div>
                                            <div className="text-[10px] text-muted-foreground mt-1 opacity-70">
                                                {theme.fonts.primary} + {theme.fonts.secondary}
                                            </div>
                                        </div>

                                        {state.primaryColor === theme.colors.primary && !state.showCustomizer && (
                                            <div className="absolute top-2 right-2 bg-primary text-white p-1 rounded-full">
                                                <Check className="w-3 h-3" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {/* Custom / Current Theme Card */}
                                <div
                                    onClick={() => updateState({ showCustomizer: true })}
                                    className={`cursor-pointer rounded-xl border-2 transition-all overflow-hidden group relative flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 ${state.showCustomizer ? 'border-dashed border-primary ring-1 ring-primary' : 'border-dashed hover:border-slate-300'}`}
                                >
                                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-2">
                                        <span className="text-xl">🎨</span>
                                    </div>
                                    <div className="font-bold text-sm">Vlastná / Aktuálna</div>
                                    <div className="text-xs text-muted-foreground">Upraviť farby a písma</div>

                                    {state.showCustomizer && (
                                        <div className="absolute top-2 right-2 bg-primary text-white p-1 rounded-full">
                                            <Check className="w-3 h-3" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Manual Customizer */}
                            {state.showCustomizer && (
                                <div className="mt-6 pt-6 border-t animate-in fade-in slide-in-from-top-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label>Farby</Label>
                                            <div className="flex gap-4">
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Hlavná</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input type="color" value={state.primaryColor} onChange={e => updateState({ primaryColor: e.target.value })} className="w-10 h-10 p-1 cursor-pointer" />
                                                        <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded dark:bg-slate-800">{state.primaryColor}</span>
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Sekundárna</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input type="color" value={state.secondaryColor} onChange={e => updateState({ secondaryColor: e.target.value })} className="w-10 h-10 p-1 cursor-pointer" />
                                                        <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded dark:bg-slate-800">{state.secondaryColor}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <Label>Písmo</Label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Nadpisy</Label>
                                                    <Select value={state.primaryFont} onValueChange={f => updateState({ primaryFont: f })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>{FONT_OPTIONS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Text</Label>
                                                    <Select value={state.secondaryFont} onValueChange={f => updateState({ secondaryFont: f })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>{FONT_OPTIONS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={() => updateState({ step: 2 })} className="group">
                            Pokračovať <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {/* Step 2: Pages Selection */}
            {state.step === 2 && (
                <Card>
                    <CardHeader><CardTitle>2. Výber Stránok</CardTitle><CardDescription>Vyberte, ktoré podstránky má web obsahovať.</CardDescription></CardHeader>
                    <CardContent className="space-y-4">
                        {AVAILABLE_PAGES.map(page => (
                            <div key={page.id} className={`flex items-start space-x-4 p-4 rounded-lg border transition-all ${state.selectedPages.includes(page.id) ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-800'}`}>
                                <Checkbox
                                    id={page.id}
                                    checked={state.selectedPages.includes(page.id)}
                                    onCheckedChange={() => togglePage(page.id)}
                                    className="mt-1"
                                />
                                <div className="space-y-1">
                                    <Label htmlFor={page.id} className="text-base cursor-pointer font-bold">{page.label}</Label>
                                    <p className="text-sm text-muted-foreground">{page.description}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <Button variant="ghost" onClick={() => updateState({ step: 1 })}>Späť</Button>
                        <Button onClick={() => updateState({ step: 3 })} disabled={state.selectedPages.length === 0}>Pokračovať</Button>
                    </CardFooter>
                </Card>
            )
            }

            {/* Step 3: Sections Configuration */}
            {
                state.step === 3 && (
                    <Card>
                        <CardHeader><CardTitle>3. Konfigurácia Sekcií</CardTitle><CardDescription>Prispôsobte obsah pre každú stránku.</CardDescription></CardHeader>
                        <CardContent>
                            <Tabs defaultValue={state.selectedPages[0]} className="w-full">
                                <TabsList className="mb-4 flex flex-wrap h-auto gap-2">
                                    {state.selectedPages.map(pageId => (
                                        <TabsTrigger key={pageId} value={pageId}>{AVAILABLE_PAGES.find(p => p.id === pageId)?.label}</TabsTrigger>
                                    ))}
                                </TabsList>
                                {state.selectedPages.map(pageId => {
                                    const pageConfig = AVAILABLE_PAGES.find(p => p.id === pageId)
                                    if (!pageConfig) return null
                                    return (
                                        <TabsContent key={pageId} value={pageId} className="space-y-4 animate-in fade-in">
                                            <div className="grid md:grid-cols-2 gap-4">
                                                {pageConfig.availableSections.map(sectionId => {
                                                    const section = SECTIONS_CONFIG[sectionId]
                                                    const isSelected = (state.pageSections[pageId] || []).includes(sectionId)
                                                    return (
                                                        <div key={sectionId}
                                                            onClick={() => toggleSection(pageId, sectionId)}
                                                            className={`cursor-pointer p-4 rounded border flex justify-between items-center hover:shadow-sm transition-all ${isSelected ? 'border-primary bg-primary/5' : 'opacity-80'}`}
                                                        >
                                                            <div>
                                                                <div className="font-semibold">{section.label}</div>
                                                                <div className="text-xs text-muted-foreground">{section.description}</div>
                                                            </div>
                                                            <Checkbox checked={isSelected} />
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </TabsContent>
                                    )
                                })}
                            </Tabs>
                        </CardContent>
                        <CardFooter className="flex justify-between">
                            <Button variant="ghost" onClick={() => updateState({ step: 2 })}>Späť</Button>
                            <Button onClick={() => updateState({ step: 4 })}>Pokračovať</Button>
                        </CardFooter>
                    </Card>
                )
            }

            {/* Step 4: Context & Generate */}
            {
                state.step === 4 && (
                    <Card>
                        <CardHeader><CardTitle>4. O vašej farnosti</CardTitle><CardDescription>Dajte AI kontext pre generovanie textov.</CardDescription></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Názov farnosti / spoločenstva</Label>
                                <Input
                                    placeholder="Napr. Farnosť Svätého Jakuba"
                                    value={state.contextName}
                                    onChange={e => updateState({ contextName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Popis a špecifiká</Label>
                                <textarea
                                    className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Napíšte nám o vašej histórii, aktivitách, atmosfére... Čím viac detailov, tým lepší výsledok."
                                    value={state.contextDescription}
                                    onChange={e => updateState({ contextDescription: e.target.value })}
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-b-xl p-6">
                            <Button variant="ghost" onClick={() => updateState({ step: 3 })} disabled={isLoading}>Späť</Button>
                            <Button
                                size="lg"
                                onClick={handleGenerate}
                                disabled={!state.contextName.trim() || isLoading}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                            >
                                {isLoading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generujem Web...</> : <>✨ Vygenerovať Webstránku</>}
                            </Button>
                        </CardFooter>
                    </Card>
                )
            }

            {/* Step 5: Preview */}
            {
                state.step === 5 && state.result && (
                    <div className="animate-in slide-in-from-bottom-5 fade-in duration-500">
                        <GeneratedPreview result={state.result} config={state} />
                    </div>
                )
            }
        </div >
    )
}

