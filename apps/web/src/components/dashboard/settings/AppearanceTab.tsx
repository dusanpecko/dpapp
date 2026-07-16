'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { updateAppearance } from '@/app/dashboard/settings/actions'
import { type AppearanceData } from '@/app/dashboard/settings/schemas'
import { updateLogo } from '@/app/dashboard/settings/upload-action'
import { LANGUAGES } from '@/lib/config/languages'

import { Lock } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TIER_CONFIG, SUBSCRIPTION_TIERS } from '@/lib/config/subscriptions'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface AppearanceTabProps {
    parishId: string
    initialData: AppearanceData & { logoUrl?: string; supportedLanguages?: string[]; language?: string }
    subscriptionTier: string
}

const FONT_OPTIONS = {
    sans: ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins'],
    serif: ['Playfair Display', 'Merriweather', 'Lora', 'PT Serif'],
}

export function AppearanceTab({ parishId, initialData, subscriptionTier }: AppearanceTabProps) {
    // ... existing state ...
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Local state for live preview
    const [primaryColor, setPrimaryColor] = useState(initialData.primaryColor)
    const [secondaryColor, setSecondaryColor] = useState(initialData.secondaryColor || '')
    const [primaryFont, setPrimaryFont] = useState(initialData.primaryFont || 'Inter')
    const [secondaryFont, setSecondaryFont] = useState(initialData.secondaryFont || 'Playfair Display')
    const [supportedLanguages, setSupportedLanguages] = useState<string[]>(initialData.supportedLanguages || ['sk'])
    const [language, setLanguage] = useState(initialData.language || 'sk')
    const [currentLogo, setCurrentLogo] = useState(initialData.logoUrl)
    const [previewLogo, setPreviewLogo] = useState<string | null>(null)

    const canUseMultilingual = TIER_CONFIG[subscriptionTier as keyof typeof TIER_CONFIG]?.features?.multilingual ?? false

    // ... upload logo ...
    async function onLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
        // ... (unchanged)
        const file = e.target.files?.[0]
        if (!file) return
        const objectUrl = URL.createObjectURL(file)
        setPreviewLogo(objectUrl)
        setIsLoading(true)
        const formData = new FormData()
        formData.append('logo', file)
        const res = await updateLogo(parishId, formData)
        if (res.error) {
            setError(res.error)
            setPreviewLogo(null)
        } else {
            setSuccess(true)
            setCurrentLogo(res.url)
            setTimeout(() => setSuccess(false), 3000)
        }
        setIsLoading(false)
    }

    // ... submit ...
    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        // ... (unchanged)
        e.preventDefault()
        setIsLoading(true)
        setSuccess(false)
        setError(null)
        const data: AppearanceData = {
            primaryColor, secondaryColor, primaryFont, secondaryFont, supportedLanguages, language, logoUrl: currentLogo || undefined
        }
        try {
            const res = await updateAppearance(parishId, data)
            if (res.error) { setError(res.error) }
            else { setSuccess(true); setTimeout(() => setSuccess(false), 3000) }
        } catch (err) { setError('Nastala chyba') }
        finally { setIsLoading(false) }
    }

    // ... logic ...
    const toggleLanguage = (code: string) => {
        if (!canUseMultilingual && code !== language) return; // Prevent if not premium

        setSupportedLanguages(prev => {
            if (code === language) return prev // Primary is mandatory
            if (prev.includes(code)) {
                return prev.filter(c => c !== code)
            } else {
                return [...prev, code]
            }
        })
    }

    const handlePrimaryLanguageChange = (newDetails: string) => {
        setLanguage(newDetails)
        setSupportedLanguages(prev => {
            if (!prev.includes(newDetails)) {
                // If switching primary and cannot use multilingual, remove other languages? 
                // Currently user requested "primary language can be chosen but others not"
                // So enabling new primary is fine.
                // Should we clear old supported languages if locked? Maybe safer to just add.
                return [...prev, newDetails]
            }
            return prev
        })
    }

    // ... render ...
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Farby a Písmo</CardTitle>
                        <CardDescription>Prispôsobte si vzhľad webstránky.</CardDescription>
                    </CardHeader>
                    <form onSubmit={onSubmit}>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <Label className="text-base font-semibold">Jazyky</Label>

                                <div className="space-y-2">
                                    <Label>Primárny jazyk (Hlavný)</Label>
                                    <Select value={language} onValueChange={handlePrimaryLanguageChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Vyberte jazyk" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {LANGUAGES.map(lang => (
                                                <SelectItem key={lang.code} value={lang.code}>
                                                    <span className="mr-2">{lang.flag}</span>
                                                    {lang.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-muted-foreground">Toto je hlavný jazyk vašej webstránky.</p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label>Všetky podporované jazyky</Label>
                                        {!canUseMultilingual && (
                                            <span className="text-[10px] font-medium uppercase text-amber-600 dark:text-amber-500 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                <Lock className="w-3 h-3" />
                                                PREMIUM
                                            </span>
                                        )}
                                    </div>

                                    <div className={`grid grid-cols-2 gap-4 border rounded-lg p-4 bg-muted/20 ${!canUseMultilingual ? 'opacity-80' : ''}`}>
                                        {LANGUAGES.map((langItem) => {
                                            const isPrimary = langItem.code === language;
                                            const isSelected = supportedLanguages.includes(langItem.code);
                                            const isDisabled = isPrimary || (!canUseMultilingual && !isSelected); // Disable if primary OR if locked and not already selected

                                            return (
                                                <div key={langItem.code} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={`lang-${langItem.code}`}
                                                        checked={isSelected}
                                                        onCheckedChange={() => toggleLanguage(langItem.code)}
                                                        disabled={isDisabled}
                                                    />
                                                    <Label htmlFor={`lang-${langItem.code}`} className={`font-normal text-sm cursor-pointer ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                        <span className="mr-2 text-lg">{langItem.flag}</span>
                                                        {langItem.name}
                                                    </Label>
                                                </div>
                                            )
                                        })}
                                    </div>
                                    {!canUseMultilingual && (
                                        <p className="text-xs text-amber-600 dark:text-amber-500">
                                            Viacjazyčná stránka je dostupná len v balíku Patrón (Premium).
                                        </p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Vyberte ďalšie jazyky, ktoré chcete používať na vašej stránke.
                                    </p>
                                </div>
                            </div>

                            <div className="h-px bg-border" />
                            {/* ... Rest of Colors UI ... */}

                            <div className="space-y-4">
                                <Label className="text-base font-semibold">Farby</Label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="primaryColor">Hlavná farba</Label>
                                        <div className="flex gap-2 items-center">
                                            <Input
                                                id="primaryColor"
                                                type="color"
                                                className="w-10 h-10 p-1 cursor-pointer"
                                                value={primaryColor}
                                                onChange={(e) => setPrimaryColor(e.target.value)}
                                            />
                                            <Input
                                                value={primaryColor}
                                                onChange={(e) => setPrimaryColor(e.target.value)}
                                                className="font-mono uppercase text-xs"
                                                maxLength={7}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="secondaryColor">Sekundárna farba</Label>
                                        <div className="flex gap-2 items-center">
                                            <Input
                                                id="secondaryColor"
                                                type="color"
                                                className="w-10 h-10 p-1 cursor-pointer"
                                                value={secondaryColor || '#ffffff'}
                                                onChange={(e) => setSecondaryColor(e.target.value)}
                                            />
                                            <Input
                                                value={secondaryColor}
                                                placeholder="#ffffff"
                                                onChange={(e) => setSecondaryColor(e.target.value)}
                                                className="font-mono uppercase text-xs"
                                                maxLength={7}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Label className="text-base font-semibold">Písmo (Font)</Label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Nadpisy</Label>
                                        <Select value={primaryFont} onValueChange={setPrimaryFont}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Vyberte font" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {FONT_OPTIONS.sans.map(f => (
                                                    <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>
                                                ))}
                                                {FONT_OPTIONS.serif.map(f => (
                                                    <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Text</Label>
                                        <Select value={secondaryFont} onValueChange={setSecondaryFont}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Vyberte font" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {FONT_OPTIONS.sans.map(f => (
                                                    <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>
                                                ))}
                                                {FONT_OPTIONS.serif.map(f => (
                                                    <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {error && <p className="text-red-500 text-sm">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex justify-end gap-4">
                            {success && <span className="text-green-600 text-sm py-2">✅ Uložené</span>}
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Ukladám...' : 'Uložiť zmeny'}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                {/* Logo Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Logo farnosti</CardTitle>
                        <CardDescription>
                            Nahrajte logo vašej farnosti (PNG, JPG, SVG).
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <Label htmlFor="logo-upload">Vybrať súbor...</Label>
                            <Input id="logo-upload" type="file" accept="image/*" onChange={onLogoUpload} disabled={isLoading} />
                            {(previewLogo || currentLogo) && (
                                <div className="mt-4 p-4 border rounded bg-slate-50 dark:bg-slate-900 flex justify-center">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={previewLogo || currentLogo}
                                        alt="Logo Preview"
                                        className="max-h-32 object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Preview */}
            <Card className="bg-[var(--color-background)] overflow-hidden h-fit sticky top-4">
                <CardHeader>
                    <CardTitle>Náhľad</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="border border-[var(--color-border)] rounded-lg overflow-hidden bg-white dark:bg-black shadow-md">
                        {/* Fake Header */}
                        <div className="h-16 border-b flex items-center px-6 justify-between" style={{ borderBottomColor: 'var(--color-border)' }}>
                            <div className="font-bold flex items-center gap-3">
                                {(previewLogo || currentLogo) ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={previewLogo || currentLogo} alt="Logo" className="h-10 w-auto" />
                                ) : (
                                    <span className="text-2xl">⛪</span>
                                )}
                                <span className="text-lg font-semibold tracking-tight">Farnosť</span>
                            </div>
                            <div className="text-sm space-x-4 hidden sm:block font-medium">
                                <span className="cursor-pointer hover:opacity-75">Domov</span>
                                <span className="cursor-pointer hover:opacity-75">Oznamy</span>
                                <span style={{ color: primaryColor }} className="font-bold cursor-pointer">Kontakt</span>
                            </div>
                        </div>
                        {/* Fake Hero */}
                        <div className="h-48 flex items-center justify-center text-white relative overflow-hidden" style={{ backgroundColor: primaryColor }}>
                            <div className="absolute inset-0 bg-black/10"></div>
                            <div className="text-center relative z-10 px-4">
                                <h3 className="font-exbold text-2xl mb-2" style={{ fontFamily: primaryFont }}>Vitajte v našom spoločenstve</h3>
                                <p className="text-white/90 text-sm mb-4" style={{ fontFamily: secondaryFont }}>Miesto modlitby a stretnutia</p>
                                <button
                                    className="text-sm px-4 py-2 rounded-full font-semibold shadow transition-colors"
                                    style={{
                                        fontFamily: secondaryFont,
                                        backgroundColor: secondaryColor || '#ffffff',
                                        color: secondaryColor ? (parseInt(secondaryColor.replace('#', ''), 16) > 0xffffff / 1.1) ? 'black' : 'white' : 'black'
                                    }}
                                >
                                    Zistiť viac
                                </button>
                            </div>
                        </div>
                        {/* Fake Content */}
                        <div className="p-6 space-y-4">
                            <div className="flex gap-4">
                                <div className="h-24 w-24 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0"></div>
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-3/4 bg-slate-100 dark:bg-slate-800 rounded"></div>
                                    <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded"></div>
                                    <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800 rounded"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
