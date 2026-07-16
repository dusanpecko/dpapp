'use client'

import { useState } from 'react'
import { processAndIndexDocument, deleteDocument } from '@/actions/ai-library'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Loader2, FileText, Trash2, UploadCloud, BookOpen, Lock, ArrowRight, Sparkles, Cloud } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface LibraryFile {
    name: string
    uploadedAt: string
}

interface AIKnowledgeBaseProps {
    parishId: string
    initialFiles: LibraryFile[]
    subscriptionTier?: string
}

export function AIKnowledgeBase({ parishId, initialFiles, subscriptionTier = 'free' }: AIKnowledgeBaseProps) {
    const [files, setFiles] = useState<LibraryFile[]>(initialFiles)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0) // Simulated progress
    const [isDeleting, setIsDeleting] = useState<string | null>(null)
    const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        setUploadProgress(0)

        // Simulate progress for better UX
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) return prev
                return prev + Math.random() * 10
            })
        }, 500)

        const toastId = toast.loading('Spracovávam dokument... (toto môže chvíľu trvať)')

        const formData = new FormData()
        formData.append('file', file)
        formData.append('parishId', parishId)

        const res = await processAndIndexDocument(formData)

        clearInterval(progressInterval)
        setUploadProgress(100)

        if ('error' in res && res.error) {
            toast.error('Chyba: ' + res.error, { id: toastId })
        } else if ('chunksCount' in res) {
            toast.success(`Dokument spracovaný! (${res.chunksCount} segmentov)`, { id: toastId })
            // Optimistic update
            setFiles(prev => [{ name: file.name, uploadedAt: new Date().toISOString() }, ...prev])
        }

        setIsUploading(false)
        setUploadProgress(0)
        // Reset input
        e.target.value = ''
    }

    const requestDelete = (fileName: string) => {
        setConfirmDeleteFile(fileName)
    }

    const executeDelete = async () => {
        if (!confirmDeleteFile) return

        setIsDeleting(confirmDeleteFile)
        const fileName = confirmDeleteFile
        setConfirmDeleteFile(null) // Close dialog immediately or keep it? Better close.

        const res = await deleteDocument(parishId, fileName)

        if (res.error) {
            toast.error('Chyba: ' + res.error)
        } else {
            toast.success('Dokument vymazaný.')
            setFiles(prev => prev.filter(f => f.name !== fileName))
        }
        setIsDeleting(null)
    }

    const isPremium = subscriptionTier === 'premium'

    if (!isPremium) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 p-8">
                <div className="max-w-md text-center space-y-6">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                        <Lock className="w-10 h-10 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">Funkcia pre predplatiteľov</h2>
                        <p className="text-slate-500">
                            AI Knižnica a vedomostná báza farnosti sú dostupné výhradne pre balík <b>Patrón (Premium)</b>.
                        </p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 text-left space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Balík Patrón obsahuje:</p>
                        <ul className="space-y-2 text-sm text-slate-700">
                            <li className="flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-primary" /> Inteligentná knižnica vlastných textov
                            </li>
                            <li className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" /> AI asistent pre tvorbu obsahu
                            </li>
                            <li className="flex items-center gap-2">
                                <Cloud className="w-4 h-4 text-primary" /> Nahranie neobmedzeného počtu dokumentov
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
        )
    }

    return (
        <>
            <AlertDialog open={!!confirmDeleteFile} onOpenChange={(open) => !open && setConfirmDeleteFile(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Vymazať dokument?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Naozaj chcete odstrániť "<b>{confirmDeleteFile}</b>" z knižnice?
                            <br />
                            AI už nebude mať prístup k týmto informáciám. Akcia je nevratná.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Zrušiť</AlertDialogCancel>
                        <AlertDialogAction onClick={executeDelete} className="bg-red-600 hover:bg-red-700">
                            Vymazať
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="grid gap-6 md:grid-cols-2">
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <UploadCloud className="w-5 h-5 text-primary" />
                                Nahrať vedomosti
                            </CardTitle>
                            <CardDescription>
                                Pridajte kázne, pastierske listy alebo iné texty. AI sa z nich naučí váš štýl a myšlienky.
                                Podporované formáty: .pdf, .docx, .txt
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-10 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    onChange={handleUpload}
                                    accept=".pdf,.docx,.txt"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    disabled={isUploading}
                                />
                                {isUploading ? (
                                    <div className="text-center w-full max-w-xs mx-auto">
                                        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
                                        <p className="text-sm font-medium text-slate-600 mb-2">Analyzujem a indexujem text...</p>
                                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden w-full">
                                            <div
                                                className="h-full bg-primary transition-all duration-300 ease-out"
                                                style={{ width: `${Math.round(uploadProgress)}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1">{Math.round(uploadProgress)}%</p>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4">
                                            <UploadCloud className="w-6 h-6 text-primary" />
                                        </div>
                                        <p className="font-semibold text-slate-900">Kliknite pre nahranie</p>
                                        <p className="text-xs text-slate-500 mt-1">alebo potiahnite súbor sem</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="h-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-primary" />
                                Lokálna knižnica
                            </CardTitle>
                            <CardDescription>
                                Zoznam indexovaných dokumentov, ktoré asistent používa pri generovaní.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {files.length === 0 ? (
                                <div className="text-center py-10 text-slate-500">
                                    <p>Knižnica je prázdna.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {files.map((file) => (
                                        <div key={file.name} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center shrink-0">
                                                    <FileText className="w-4 h-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-slate-900 truncate" title={file.name}>{file.name}</p>
                                                    <p className="text-[10px] text-slate-500">
                                                        Pridané {formatDate(file.uploadedAt)}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-slate-400 hover:text-red-500 shrink-0"
                                                onClick={() => requestDelete(file.name)}
                                                disabled={isDeleting === file.name}
                                            >
                                                {isDeleting === file.name ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    )
}
