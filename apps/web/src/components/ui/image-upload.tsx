'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Cropper from 'react-easy-crop'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { getCroppedImg } from '@/lib/canvasUtils'
import { Loader2, Image as ImageIcon, Trash2, Wand2, Sparkles, Link as LinkIcon, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { generateImage } from '@/app/actions/image-ai'
import { getMedia } from '@/app/actions/gallery'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import Image from 'next/image'

interface ImageUploadProps {
    value?: string | null
    onUpload: (file: File) => Promise<{ url?: string; error?: string }>
    onChange?: (url: string) => void
    onRemove?: () => void
    label?: string
    aspectRatio?: number // Default 1 (1:1). Use 16/9 for Hero.
    className?: string
    canUseAI?: boolean
    parishId?: string
}

export function ImageUpload({
    value,
    onUpload,
    onChange,
    onRemove,
    label = 'Obrázok',
    aspectRatio = 1,
    className,
    canUseAI = false,
    parishId
}: ImageUploadProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [preview, setPreview] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Crop State
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [crop, setCrop] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)
    const [isCropOpen, setIsCropOpen] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    // AI State
    const [isAiDialogOpen, setIsAiDialogOpen] = useState(false)
    const [aiPrompt, setAiPrompt] = useState('')
    const [aiStyle, setAiStyle] = useState('minimalist')
    const [isAiLoading, setIsAiLoading] = useState(false)

    // URL State
    const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false)
    const [urlInput, setUrlInput] = useState('')

    // Gallery State
    const [isGalleryOpen, setIsGalleryOpen] = useState(false)
    const [galleryImages, setGalleryImages] = useState<any[]>([])
    const [isGalleryLoading, setIsGalleryLoading] = useState(false)

    const handleOpenGallery = async () => {
        if (!parishId) return
        setIsGalleryOpen(true)
        setIsGalleryLoading(true)
        try {
            const media = await getMedia(parishId)
            setGalleryImages(media || [])
        } catch (e) {
            console.error('Failed to fetch gallery', e)
        } finally {
            setIsGalleryLoading(false)
        }
    }

    const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }, [])

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0]
            setSelectedFile(file)
            const reader = new FileReader()
            reader.addEventListener('load', () => {
                setImageSrc(reader.result?.toString() || null)
                setIsCropOpen(true)
            })
            reader.readAsDataURL(file)
            e.target.value = ''
        }
    }

    const handleCropSave = async () => {
        if (!imageSrc || !croppedAreaPixels || !selectedFile) return

        setIsCropOpen(false)
        setIsLoading(true)
        setError(null)

        try {
            // Default: WebP, 0.85 quality, 1920px max width
            const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels)
            if (!croppedBlob) throw new Error('Orezanie zlyhalo')

            // Create new filename with .webp extension
            const originalName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.')) || selectedFile.name
            const fileName = `${originalName}.webp`

            const croppedFile = new File([croppedBlob], fileName, { type: 'image/webp' })

            const objectUrl = URL.createObjectURL(croppedBlob)
            setPreview(objectUrl)

            const res = await onUpload(croppedFile)
            if (res.error) {
                setError(res.error)
                setPreview(null)
            } else if (res.url && onChange) {
                onChange(res.url)
            }
        } catch (e) {
            console.error(e)
            setError('Nepodarilo sa spracovať obrázok')
            setPreview(null)
        } finally {
            setIsLoading(false)
            setImageSrc(null)
            router.refresh()
        }
    }

    const handleAiGenerate = async () => {
        setIsAiLoading(true)
        try {
            const result = await generateImage(aiPrompt, aiStyle)
            if (result.error) {
                alert(result.error)
            } else if (result.url) {
                if (onChange) {
                    onChange(result.url)
                }
                setIsAiDialogOpen(false)
                setAiPrompt('')
                setPreview(null) // Clear manual preview to show new AI image
                // Refresh to update credits in Sidebar
                router.refresh()
            }
        } catch (e) {
            console.error(e)
            alert('Chyba pri generovaní')
        } finally {
            setIsAiLoading(false)
        }
    }

    const handleUrlSave = () => {
        if (!urlInput.trim()) return
        if (onChange) {
            onChange(urlInput)
        }
        setIsUrlDialogOpen(false)
        setUrlInput('')
    }

    // TEMPORARY FIX: I will implement `onChange` support properly.

    const displayUrl = preview || value

    return (
        <div className={cn("space-y-3", className)}>
            <Label>{label}</Label>

            <div className="flex flex-col gap-4">
                {/* Preview Area */}
                <div
                    className={cn(
                        "relative overflow-hidden rounded-md border border-border bg-muted/20 flex items-center justify-center group",
                        aspectRatio === 1 ? "w-24 h-24" : "w-full aspect-video max-h-[200px]"
                    )}
                >
                    {displayUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={displayUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
                    )}

                    {isLoading && (
                        <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px]">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        </div>
                    )}

                    {displayUrl && !isLoading && onRemove && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button variant="destructive" size="icon" onClick={(e) => {
                                e.preventDefault()
                                onRemove()
                                setPreview(null)
                            }}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={isLoading}
                        className="max-w-[250px] text-xs file:mr-2 file:h-8 file:font-medium"
                    />

                    {/* URL Button */}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                            e.preventDefault()
                            setIsUrlDialogOpen(true)
                        }}
                        disabled={isLoading}
                        title="Vložiť URL adresu obrázka"
                        className="flex items-center gap-2"
                    >
                        <LinkIcon className="h-4 w-4" />
                        <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider">Odkaz</span>
                    </Button>

                    {/* Gallery Button */}
                    {parishId && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                                e.preventDefault()
                                handleOpenGallery()
                            }}
                            disabled={isLoading}
                            className="flex items-center gap-2"
                        >
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider">Galéria</span>
                        </Button>
                    )}

                    {/* Magic Wand Button */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="relative">
                                    <Button
                                        type="button" // Explicitly prevent form submission
                                        variant="outline"
                                        size="icon"
                                        onClick={(e) => {
                                            e.preventDefault()
                                            if (canUseAI) {
                                                setIsAiDialogOpen(true)
                                            }
                                        }}
                                        disabled={isLoading}
                                        title={canUseAI ? "Vygenerovať s AI (DALL-E 3)" : "Dostupné od balíka Priateľ"}
                                        className={cn(
                                            "bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-200 dark:border-indigo-800",
                                            canUseAI
                                                ? "hover:from-indigo-500/20 hover:to-purple-500/20 text-indigo-600 dark:text-indigo-400"
                                                : "opacity-50 cursor-not-allowed grayscale"
                                        )}
                                    >
                                        {canUseAI ? (
                                            <Wand2 className="h-4 w-4" />
                                        ) : (
                                            <Lock className="h-3 w-3 text-muted-foreground" />
                                        )}
                                    </Button>
                                    {!canUseAI && (
                                        <div className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                                        </div>
                                    )}
                                </div>
                            </TooltipTrigger>
                            {!canUseAI && <TooltipContent>Generovanie obrázkov je dostupné od balíka Priateľ (Standard)</TooltipContent>}
                        </Tooltip>
                    </TooltipProvider>

                </div>
                {error && <p className="text-xs text-red-500">{error}</p>}
            </div>

            {/* URL Input Dialog */}
            <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Vložiť odkaz na obrázok</DialogTitle>
                        <DialogDescription>
                            Zadajte priamu URL adresu obrázka (napr. z Galérie).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>URL Adresa</Label>
                            <Input
                                placeholder="https://..."
                                value={urlInput}
                                onChange={(e) => setUrlInput(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsUrlDialogOpen(false)}>Zrušiť</Button>
                        <Button onClick={handleUrlSave}>Použiť</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Crop Dialog */}
            <Dialog open={isCropOpen} onOpenChange={setIsCropOpen}>
                <DialogContent className="sm:max-w-md bg-[#FAF9F6] dark:bg-[#0F0F0F] z-[100]">
                    <DialogHeader>
                        <DialogTitle>Upraviť obrázok</DialogTitle>
                        <DialogDescription>
                            Posúvaním a priblížením nastavte výrez.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="relative w-full h-[300px] bg-black rounded-md overflow-hidden">
                        {imageSrc && (
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={aspectRatio}
                                onCropChange={setCrop}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        )}
                    </div>

                    <div className="space-y-2 py-4">
                        <Label>Priblíženie</Label>
                        <Slider
                            defaultValue={[1]}
                            min={1}
                            max={3}
                            step={0.1}
                            value={[zoom]}
                            onValueChange={(val) => setZoom(val[0])}
                        />
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCropOpen(false)}>Zrušiť</Button>
                        <Button onClick={handleCropSave}>Použiť</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* AI Generation Dialog */}
            <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
                {/* ... AI Dialog content ... */}
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Wand2 className="w-5 h-5 text-indigo-500" />
                            Generovať obrázok (AI)
                        </DialogTitle>
                        <DialogDescription>
                            Popíšte obrázok a vyberte jednotný štýl. Cena: 5 000 kreditov.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Zadanie pre AI</Label>
                            <Input
                                placeholder="Napr. Moderná ikona krstu, voda a svieca, minimalistický štýl..."
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Štýl (pre zachovanie konzistencie)</Label>
                            <Select value={aiStyle} onValueChange={setAiStyle}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Vyberte štýl" />
                                </SelectTrigger>
                                <SelectContent className="z-[9999]">
                                    <SelectItem value="minimalist">Minimalistická linka (Ikona)</SelectItem>
                                    <SelectItem value="vector">Plochý vektor (Moderné)</SelectItem>
                                    <SelectItem value="watercolor">Akvarel (Jemné)</SelectItem>
                                    <SelectItem value="stained_glass">Vitráž (Cirkevné)</SelectItem>
                                    <SelectItem value="oil_painting">Olejomaľba (Klasické)</SelectItem>
                                    <SelectItem value="realistic">Realistické (Foto)</SelectItem>
                                    <SelectItem value="none">Žiadny (Podľa popisu)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAiDialogOpen(false)}>Zrušiť</Button>
                        <Button
                            onClick={handleAiGenerate}
                            disabled={isAiLoading || !aiPrompt.trim()}
                            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                        >
                            {isAiLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generujem...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Vygenerovať
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Gallery Dialog */}
            <Dialog open={isGalleryOpen} onOpenChange={setIsGalleryOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Vybrať z galérie farnosti</DialogTitle>
                        <DialogDescription>
                            Vyberte si z vašich nahraných obrázkov.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto py-4">
                        {isGalleryLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : galleryImages.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                Žiadne obrázky v galérii.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                {galleryImages.filter(img => img.mime_type?.startsWith('image/')).map((img: any) => (
                                    <button
                                        key={img.id}
                                        type="button"
                                        onClick={() => {
                                            if (onChange) onChange(img.url)
                                            setIsGalleryOpen(false)
                                        }}
                                        className="relative group aspect-square rounded-lg overflow-hidden border border-border hover:border-primary transition-all bg-muted/20"
                                    >
                                        <Image
                                            src={img.url}
                                            alt={img.alt_text || img.name}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform"
                                            sizes="200px"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                            <span className="text-[10px] text-white font-bold uppercase tracking-widest">Vybrať</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
