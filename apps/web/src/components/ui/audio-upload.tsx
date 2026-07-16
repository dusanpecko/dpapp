'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input' // Imported Input
import { cn } from '@/lib/utils'
import { generateSacramentAudio } from '@/app/actions/audio'
import { Loader2, Music, Trash2, Mic, Play, Pause, Lock, Link as LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface AudioUploadProps {
    value?: string | null
    onUpload: (file: File) => Promise<{ url?: string; error?: string }>
    onChange?: (url: string) => void
    onRemove?: () => void
    label?: string
    className?: string
    textToGenerate?: string
    parishId: string
    canUseAI?: boolean
    locked?: boolean
}

export function AudioUpload({
    value,
    onUpload,
    onChange,
    onRemove,
    label = 'Audio nahrávka',
    className,
    textToGenerate = '',
    parishId,
    canUseAI = false,
    locked = false
}: AudioUploadProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const [isPlaying, setIsPlaying] = useState(false)

    // Handle file upload
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (locked) return
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0]

            // Check size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                toast.error('Súbor je príliš veľký (max 10MB)')
                return
            }

            setIsLoading(true)
            try {
                const res = await onUpload(file)
                if (res.error) {
                    toast.error(res.error)
                } else if (res.url && onChange) {
                    onChange(res.url)
                    toast.success('Audio nahrané')
                }
            } catch (e) {
                console.error(e)
                toast.error('Chyba pri nahrávaní')
            } finally {
                setIsLoading(false)
                e.target.value = ''
            }
        }
    }

    // Handle AI Generation
    const handleGenerate = async () => {
        if (!textToGenerate || textToGenerate.length < 10) {
            toast.error('Text je príliš krátky na generovanie audia (min 10 znakov).')
            return
        }

        setIsGenerating(true)
        try {
            const res = await generateSacramentAudio(textToGenerate, parishId)

            if (res.error) {
                toast.error(res.error)
            } else if (res.url && onChange) {
                onChange(res.url)
                toast.success('Audio úspešne vygenerované (AI)')
            }
        } catch (e) {
            console.error(e)
            toast.error('Chyba pri generovaní audia')
        } finally {
            setIsGenerating(false)
        }
    }

    const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false)
    const [urlInput, setUrlInput] = useState('')

    // Handle generic url save
    const handleUrlSave = () => {
        if (!urlInput.trim()) return
        if (onChange) {
            onChange(urlInput)
        }
        setIsUrlDialogOpen(false)
        setUrlInput('')
    }

    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Label className={cn(locked && "text-muted-foreground")}>{label}</Label>
                    {!canUseAI && !locked && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="bg-slate-100 dark:bg-slate-800 text-[10px] px-1.5 py-0.5 rounded text-slate-500 font-medium">Standard+</div>
                                </TooltipTrigger>
                                <TooltipContent>AI generovanie dostupné od balíka Standard</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )}
                    {locked && (
                        <span className="text-[10px] font-medium uppercase text-amber-600 dark:text-amber-500 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            PREMIUM
                        </span>
                    )}
                </div>
            </div>

            <div className={cn("border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-800/20", locked && "opacity-60 pointer-events-none")}>
                {value ? (
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                            <Music className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <audio
                                ref={audioRef}
                                src={value}
                                controls
                                className="w-full h-8"
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                            />
                        </div>

                        {!locked && onRemove && (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                onClick={onRemove}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-4 py-4">
                        <div className="text-center space-y-1">
                            <p className="text-sm font-medium text-muted-foreground">Žiadne audio</p>
                            <p className="text-xs text-muted-foreground/70">MP3, WAV, M4A (Max 10MB)</p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2">
                            {/* Manual Upload */}
                            <div className="relative">
                                <Button variant="outline" size="sm" disabled={isLoading || locked}>
                                    {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Music className="w-4 h-4 mr-2" />}
                                    Nahrať súbor
                                </Button>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    disabled={isLoading || locked}
                                    accept="audio/*"
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                            </div>

                            {/* URL Button - New! */}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={(e) => {
                                                e.preventDefault()
                                                setIsUrlDialogOpen(true)
                                            }}
                                            disabled={isLoading || locked}
                                            className="h-9 w-9"
                                        >
                                            <LinkIcon className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Vložiť odkaz (Spotify, SoundCloud, MP3 URL...)</TooltipContent>
                                </Tooltip>
                            </TooltipProvider>

                            <span className="text-[10px] text-muted-foreground px-1">alebo</span>

                            {/* AI Generation */}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="relative">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleGenerate}
                                                disabled={!canUseAI || isGenerating || !textToGenerate || locked}
                                                className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:from-purple-500/20 hover:to-indigo-500/20"
                                            >
                                                {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mic className="w-4 h-4 mr-2" />}
                                                Generovať AI
                                            </Button>
                                        </div>
                                    </TooltipTrigger>
                                    {!canUseAI ? (
                                        <TooltipContent>Dostupné od balíka Standard</TooltipContent>
                                    ) : !textToGenerate ? (
                                        <TooltipContent>Najprv vyplňte popis alebo obsah</TooltipContent>
                                    ) : (
                                        <TooltipContent>Vygeneruje prirodzený hlas z textu (OpenAI)</TooltipContent>
                                    )}
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                    </div>
                )}
            </div>

            {/* URL Input Dialog */}
            <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Vložiť odkaz na audio</DialogTitle>
                        <DialogDescription>
                            Zadajte priamu URL adresu k MP3 súboru alebo odkaz.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>URL Adresa</Label>
                            <Input
                                placeholder="https://..."
                                value={urlInput}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUrlInput(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsUrlDialogOpen(false)}>Zrušiť</Button>
                        <Button onClick={handleUrlSave}>Použiť</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
