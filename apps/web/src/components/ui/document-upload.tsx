'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FileText, Loader2, Link as LinkIcon, Trash2, File, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface DocumentUploadProps {
    value?: string | null
    onUpload: (file: File) => Promise<{ url?: string; error?: string }>
    onChange?: (url: string) => void
    onRemove?: () => void
    label?: string
    className?: string
    locked?: boolean
}

export function DocumentUpload({
    value,
    onUpload,
    onChange,
    onRemove,
    label = 'Dokument',
    className,
    locked = false
}: DocumentUploadProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false)
    const [urlInput, setUrlInput] = useState('')

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (locked) return
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0]
            setIsLoading(true)
            try {
                const res = await onUpload(file)
                if (res.error) {
                    console.error(res.error)
                    alert(res.error)
                } else if (res.url && onChange) {
                    onChange(res.url)
                }
            } catch (e) {
                console.error(e)
            } finally {
                setIsLoading(false)
                e.target.value = ''
            }
        }
    }

    const handleUrlSave = () => {
        if (locked) return
        if (!urlInput.trim()) return
        if (onChange) {
            onChange(urlInput)
        }
        setIsUrlDialogOpen(false)
        setUrlInput('')
    }

    const getFileName = (url: string) => {
        try {
            return url.split('/').pop()?.split('?')[0] || 'Dokument'
        } catch {
            return 'Dokument'
        }
    }

    const getFileIcon = (url: string) => {
        const ext = url.split('.').pop()?.toLowerCase() || ''
        if (['pdf'].includes(ext)) return <FileText className="h-8 w-8 text-red-500/80" />
        if (['doc', 'docx'].includes(ext)) return <FileText className="h-8 w-8 text-blue-500/80" />
        if (['xls', 'xlsx'].includes(ext)) return <FileText className="h-8 w-8 text-green-500/80" />
        return <File className="h-8 w-8 text-muted-foreground/40" />
    }

    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center justify-between">
                <Label className={cn(locked && "text-muted-foreground")}>{label}</Label>
                {locked && (
                    <span className="text-[10px] font-medium uppercase text-amber-600 dark:text-amber-500 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        PREMIUM
                    </span>
                )}
            </div>

            <div className="flex flex-col gap-4 relative">
                {/* Preview Area */}
                <div
                    className={cn(
                        "relative overflow-hidden rounded-md border border-border bg-muted/20 flex flex-col items-center justify-center group h-24 w-full transition-colors hover:bg-muted/30",
                        locked && "opacity-60 cursor-not-allowed bg-muted/10"
                    )}
                >
                    {value ? (
                        <div className="flex flex-col items-center gap-2 px-2 text-center">
                            {getFileIcon(value)}
                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">{getFileName(value)}</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <FileText className="h-8 w-8 text-muted-foreground/20" />
                            {locked ? (
                                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Uzamknuté</span>
                            ) : (
                                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Žiadny súbor</span>
                            )}
                        </div>
                    )}

                    {isLoading && (
                        <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px]">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        </div>
                    )}

                    {value && !isLoading && onRemove && !locked && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button variant="destructive" size="icon" onClick={(e) => {
                                e.preventDefault()
                                onRemove()
                            }}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className={cn("flex items-center gap-3", locked && "opacity-50 pointer-events-none")}>
                    <p className="text-[10px] text-muted-foreground flex-1">
                        Podporované: PDF, DOC, XLS
                    </p>

                    <div className="flex gap-2">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="relative">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={isLoading || locked}
                                            className="relative overflow-hidden"
                                        >
                                            Nahrať súbor
                                            <input
                                                type="file"
                                                onChange={handleFileChange}
                                                disabled={isLoading || locked}
                                                accept=".pdf,.doc,.docx,.xls,.xlsx"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                            />
                                        </Button>
                                    </div>
                                </TooltipTrigger>
                                {locked && <TooltipContent>Dostupné od balíka Priateľ (Standard)</TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>

                        {/* URL Button */}
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={(e) => {
                                e.preventDefault()
                                setIsUrlDialogOpen(true)
                            }}
                            disabled={isLoading || locked}
                            title="Vložiť URL adresu"
                        >
                            <LinkIcon className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* URL Input Dialog */}
            <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Vložiť odkaz na dokument</DialogTitle>
                        <DialogDescription>
                            Zadajte priamu URL adresu k súboru.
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
        </div>
    )
}
