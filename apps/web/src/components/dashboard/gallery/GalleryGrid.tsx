'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Loader2, Trash2, Upload, Cloud, FileImage, HardDrive, Link as LinkIcon, Pencil, FileText, FileSpreadsheet, File } from 'lucide-react'
import { toast } from 'sonner'
import { uploadFile } from '@/app/actions/upload'
import { deleteMedia, updateMedia } from '@/app/actions/gallery'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface MediaFile {
    id: string
    url: string
    name: string
    alt_text?: string
    size_bytes: number
    mime_type: string
    created_at: string
}

interface GalleryGridProps {
    initialFiles: MediaFile[]
    parishId: string
    storageUsed: number
    storageLimit: number
}

// Inline formatBytes if not in utils
function formatBytesHelper(bytes: number, decimals = 2) {
    if (!+bytes) return '0 Bytes'
    const k = 1024
    const dm = decimals < 0 ? 0 : decimals
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

const getFileIcon = (mimeType: string) => {
    if (!mimeType) return <File className="w-12 h-12 text-slate-400" />
    if (mimeType.includes('pdf')) return <FileText className="w-12 h-12 text-red-500" />
    if (mimeType.includes('word') || mimeType.includes('document')) return <FileText className="w-12 h-12 text-blue-500" />
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return <FileSpreadsheet className="w-12 h-12 text-green-500" />
    return <File className="w-12 h-12 text-slate-400" />
}

const isImage = (mimeType: string) => mimeType?.startsWith('image/')

export function GalleryGrid({ initialFiles, parishId, storageUsed: initialUsed, storageLimit }: GalleryGridProps) {
    const router = useRouter()
    const [files, setFiles] = useState<MediaFile[]>(initialFiles)
    const [storageUsed, setStorageUsed] = useState(initialUsed)
    const [isUploading, setIsUploading] = useState(false)

    // Deletion state
    const [deletingId, setDeletingId] = useState<string | null>(null)

    // Editing state
    const [editingFile, setEditingFile] = useState<MediaFile | null>(null)
    const [altText, setAltText] = useState('')

    const usagePercent = Math.min(100, (storageUsed / storageLimit) * 100)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const fileList = e.target.files
        if (!fileList || fileList.length === 0) return

        setIsUploading(true)

        // Process sequentially to be safe
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList[i]
            const formData = new FormData()
            formData.append('file', file)
            formData.append('parishId', parishId)

            const res = await uploadFile(formData)
            if (res.error) {
                toast.error(res.error)
            }
        }

        setIsUploading(false)
        toast.success('Súbory boli nahrané.')
        router.refresh()
    }

    const handleDelete = async () => {
        if (!deletingId) return

        const res = await deleteMedia(deletingId, parishId)
        if (res.error) {
            toast.error(res.error)
        } else {
            toast.success('Súbor bol odstránený.')
            setFiles(files.filter(f => f.id !== deletingId))
            const file = files.find(f => f.id === deletingId)
            if (file) {
                setStorageUsed(prev => Math.max(0, prev - file.size_bytes))
            }
            router.refresh()
        }
        setDeletingId(null)
    }

    const startEditing = (file: MediaFile) => {
        setEditingFile(file)
        setAltText(file.alt_text || file.name || '')
    }

    const handleUpdate = async () => {
        if (!editingFile) return

        // Optimistic update
        const updatedFiles = files.map(f => f.id === editingFile.id ? { ...f, alt_text: altText } : f)
        setFiles(updatedFiles)

        const res = await updateMedia(editingFile.id, parishId, { altText })

        if (res.error) {
            toast.error(res.error)
            // Revert on error
            setFiles(files)
        } else {
            toast.success('Popis bol aktualizovaný')
            router.refresh()
        }
        setEditingFile(null)
    }

    return (
        <div className="space-y-6">
            {/* Stats Card */}
            <Card className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="p-4 bg-muted/50 rounded-full">
                        <HardDrive className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div className="flex-1 w-full space-y-2">
                        <div className="flex justify-between items-center text-sm font-medium">
                            <span>Využitie úložiska</span>
                            <span className={cn(usagePercent > 90 ? "text-red-500" : "text-muted-foreground")}>
                                {formatBytesHelper(storageUsed)} / {formatBytesHelper(storageLimit)}
                            </span>
                        </div>
                        <Progress value={usagePercent} className={cn("h-2", usagePercent > 90 && "bg-red-100")} indicatorClassName={cn(usagePercent > 90 && "bg-red-500")} />
                        <p className="text-xs text-muted-foreground">
                            Využívate {usagePercent.toFixed(1)}% z vášho predplateného balíka.
                        </p>
                    </div>
                    <div>
                        <Button disabled={isUploading} className="relative cursor-pointer">
                            <input
                                type="file"
                                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                                multiple
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleUpload}
                                disabled={isUploading}
                            />
                            {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                            Nahrať súbory
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {files.map(file => (
                    <div key={file.id} className="group relative bg-card border rounded-lg overflow-hidden aspect-square shadow-sm hover:shadow-md transition-all">
                        <div className="absolute inset-0 bg-muted/20 flex items-center justify-center p-4">
                            {isImage(file.mime_type) ? (
                                <Image
                                    src={file.url}
                                    alt={file.alt_text || file.name}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-center">
                                    {getFileIcon(file.mime_type)}
                                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider truncate max-w-[100px]">
                                        {file.mime_type?.split('/')[1] || 'Súbor'}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                            <p className="text-white text-xs font-medium truncate mb-1" title={file.alt_text || file.name}>
                                {file.alt_text || file.name}
                            </p>
                            <p className="text-white/70 text-[10px] mb-2">{formatBytesHelper(file.size_bytes)}</p>
                            <div className="flex gap-2">
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => startEditing(file)}
                                    title="Upraviť popis (Alt text)"
                                >
                                    <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setDeletingId(file.id)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => {
                                        navigator.clipboard.writeText(file.url)
                                        toast.success('Odkaz skopírovaný do schránky')
                                    }}
                                    title="Skopírovať odkaz"
                                >
                                    <LinkIcon className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8"
                                    asChild
                                >
                                    <a href={file.url} target="_blank" rel="noopener noreferrer" title="Stiahnuť / Otvoriť">
                                        {isImage(file.mime_type) ? <FileImage className="w-4 h-4" /> : <Upload className="w-4 h-4 rotate-180" />}
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {files.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/5">
                    <Cloud className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Galéria je prázdna</h3>
                    <p className="text-muted-foreground mb-6">Nahrajte svoje prvé súbory</p>
                    <Button disabled={isUploading} className="relative cursor-pointer" variant="outline">
                        <input
                            type="file"
                            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                            multiple
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={handleUpload}
                            disabled={isUploading}
                        />
                        <Upload className="w-4 h-4 mr-2" />
                        Vybrať súbory
                    </Button>
                </div>
            )}

            {/* Delete Dialog */}
            <Dialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Zmazať obrázok?</DialogTitle>
                        <DialogDescription>
                            Tento obrázok bude natrvalo odstránený z úložiska. Ak sa používa na stránke, prestane sa zobrazovať.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingId(null)}>Zrušiť</Button>
                        <Button variant="destructive" onClick={handleDelete}>Zmazať</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Alt Text Dialog */}
            <Dialog open={!!editingFile} onOpenChange={(open) => !open && setEditingFile(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Upraviť popis obrázka</DialogTitle>
                        <DialogDescription>
                            Alt text (alternatívny text) sa zobrazuje, keď sa obrázok nedá načítať, a pomáha vyhľadávačom (SEO).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="alt-text">Popis (Alt Text)</Label>
                            <Input
                                id="alt-text"
                                value={altText}
                                onChange={(e) => setAltText(e.target.value)}
                                placeholder="Napr. Oltár v Kostole sv. Jakuba počas Vianoc"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingFile(null)}>Zrušiť</Button>
                        <Button onClick={handleUpdate}>Uložiť zmeny</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
