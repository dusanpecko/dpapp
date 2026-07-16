'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toast } from 'sonner'
import { Loader2, Send, Bot, User, Sparkles, BookOpen, Plus, History, Cloud, Trash2, Lock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getSermon, listSermons, saveSermon, deleteSermon, clearSermons } from '@/actions/sermons'
import { useRouter, useSearchParams } from 'next/navigation'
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

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
}

interface SermonEditorProps {
    parishId: string
    parishName: string
    subscriptionTier?: string
}

interface SermonPreview {
    id: string
    title: string
    updated_at: string | null
    status: string | null
}

export function SermonEditor({ parishId, parishName, subscriptionTier = 'free' }: SermonEditorProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Editor State
    const [sermonId, setSermonId] = useState<string | null>(null)
    const [title, setTitle] = useState('')
    const [editorContent, setEditorContent] = useState('')

    // Autosave State
    const [isSaving, setIsSaving] = useState(false)
    const [lastSaved, setLastSaved] = useState<Date | null>(null)
    const [isDirty, setIsDirty] = useState(false)

    // History Side Sheet State
    const [sermonsList, setSermonsList] = useState<SermonPreview[]>([])
    const [showHistory, setShowHistory] = useState(false)

    // AI Chat State
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState<Message[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [streamingContent, setStreamingContent] = useState('')

    // Dialog State
    const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'clear', id?: string } | null>(null)

    const scrollAreaRef = useRef<HTMLDivElement>(null)
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

    // 1. Initial Load & List Handling
    useEffect(() => {
        refreshSermonsList()

        // Check URL for ID
        const urlId = searchParams.get('id')
        if (urlId && urlId !== sermonId) {
            loadSermon(urlId)
        }
    }, []) // Run once on mount

    const refreshSermonsList = async () => {
        const result = await listSermons(parishId)
        if (result.sermons) {
            setSermonsList(result.sermons)
        }
    }

    const loadSermon = async (id: string) => {
        setIsSaving(true)
        const { sermon, error } = await getSermon(id)
        setIsSaving(false)

        if (error) {
            toast.error('Nepodarilo sa načítať kázeň.')
            return
        }

        if (sermon) {
            setSermonId(sermon.id)
            setTitle(sermon.title)
            setEditorContent(sermon.content || '')
            setIsDirty(false)
            setLastSaved(sermon.updated_at ? new Date(sermon.updated_at) : null)
            // Update URL without reload
            window.history.replaceState(null, '', `?id=${sermon.id}`)
        }
    }

    const createNewSermon = () => {
        setSermonId(null)
        setTitle('')
        setEditorContent('')
        setIsDirty(false)
        setLastSaved(null)
        window.history.replaceState(null, '', window.location.pathname)
    }

    // 2. Autosave Logic
    const save = useCallback(async (manual: boolean = false, index: boolean = false) => {
        if (!title && !editorContent) return

        setIsSaving(true)
        // If indexing, show toast loading
        const toastId = index ? toast.loading('Ukladám a indexujem...') : null

        const result = await saveSermon(parishId, sermonId, title, editorContent, index)

        setIsSaving(false)

        if (result.error) {
            if (toastId) toast.dismiss(toastId)
            toast.error('Chyba pri ukladaní')
            return
        }

        if (result.sermon) {
            setSermonId(result.sermon.id)
            setLastSaved(new Date())
            setIsDirty(false)

            if (index) {
                if (toastId) toast.dismiss(toastId)
                if (result.warning) {
                    toast.warning(result.warning)
                } else {
                    toast.success('Kázeň uložená a zaindexovaná!')
                }
            } else if (manual) {
                toast.success('Uložené')
            }

            // Sync ID if new
            if (!sermonId) {
                setSermonId(result.sermon.id)
                window.history.replaceState(null, '', `?id=${result.sermon.id}`)
                refreshSermonsList()
            }
        }
    }, [parishId, sermonId, title, editorContent])

    // Debouncer for autosave
    useEffect(() => {
        if (!isDirty) return

        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)

        debounceTimerRef.current = setTimeout(() => {
            save(false, false) // Autosave: no toast, no index
        }, 3000) // 3 seconds delay

        return () => {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
        }
    }, [title, editorContent, isDirty, save])

    const handleContentChange = (val: string) => {
        setEditorContent(val)
        setIsDirty(true)
    }

    const handleTitleChange = (val: string) => {
        setTitle(val)
        setIsDirty(true)
    }

    // Delete Logic (Just setup modal)
    const requestDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation()
        setConfirmAction({ type: 'delete', id })
    }

    const requestClearHistory = () => {
        setConfirmAction({ type: 'clear' })
    }

    const confirmDelete = async () => {
        if (!confirmAction) return

        if (confirmAction.type === 'delete' && confirmAction.id) {
            const res = await deleteSermon(parishId, confirmAction.id)
            if (res.error) {
                toast.error('Chyba pri mazaní')
            } else {
                toast.success('Kázeň vymazaná')
                refreshSermonsList()
                if (sermonId === confirmAction.id) {
                    createNewSermon()
                }
            }
        } else if (confirmAction.type === 'clear') {
            const res = await clearSermons(parishId)
            if (res.error) {
                toast.error('Chyba pri mazaní histórie')
            } else {
                toast.success('História vymazaná')
                refreshSermonsList()
                createNewSermon()
            }
        }
        setConfirmAction(null)
    }

    // 4. Chat Logic (Manual Stream)
    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
        }
    }, [messages, streamingContent])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)
        setStreamingContent('')

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                    parishId
                })
            })

            if (!response.ok) {
                throw new Error(response.statusText)
            }

            if (!response.body) return

            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            let done = false
            let accumulatedResponse = ''

            setStreamingContent('')

            while (!done) {
                const { value, done: DONE } = await reader.read()
                done = DONE
                if (value) {
                    const chunk = decoder.decode(value, { stream: true })
                    accumulatedResponse += chunk
                    setStreamingContent(prev => prev + chunk)
                }
            }

            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: accumulatedResponse
            }])
            setStreamingContent('')

        } catch (error) {
            console.error(error)
            toast.error('Chyba pri získavaní odpovede od AI.')
        } finally {
            setIsLoading(false)
        }
    }

    const isPremium = subscriptionTier === 'premium'

    if (!isPremium) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-16rem)] bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 p-8">
                <div className="max-w-md text-center space-y-6">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                        <Lock className="w-10 h-10 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">Funkcia pre predplatiteľov</h2>
                        <p className="text-slate-500">
                            AI Kazateľský asistent a inteligentná knižnica sú dostupné výhradne pre balík <b>Patrón (Premium)</b>.
                        </p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 text-left space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Balík Patrón obsahuje:</p>
                        <ul className="space-y-2 text-sm text-slate-700">
                            <li className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" /> AI generovanie kázní a úvodov
                            </li>
                            <li className="flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-primary" /> Inteligentná knižnica vlastných textov
                            </li>
                            <li className="flex items-center gap-2">
                                <Cloud className="w-4 h-4 text-primary" /> Rýchle indexovanie obsahu v AI
                            </li>
                        </ul>
                    </div>
                    <Button
                        onClick={() => router.push('/dashboard/settings?tab=billing')}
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
            <AlertDialog open={!!confirmAction} onOpenChange={(open) => !open && setConfirmAction(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {confirmAction?.type === 'delete' ? 'Vymazať túto kázeň?' : 'Vymazať celú históriu?'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmAction?.type === 'delete'
                                ? 'Táto akcia je nevratná. Kázeň bude natrvalo odstránená.'
                                : 'Naozaj chcete odstrániť všetky uložené kázne? Táto akcia je nevratná.'}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Zrušiť</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            {confirmAction?.type === 'delete' ? 'Vymazať' : 'Vymazať všetko'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="flex flex-col lg:flex-row h-[calc(100vh-12rem)] gap-4">

                {/* Left: History Sidebar */}
                {showHistory && (
                    <Card className="w-80 flex flex-col border-slate-200">
                        <div className="p-3 border-b bg-slate-50 flex items-center justify-between">
                            <span className="font-semibold text-sm">Moje Kázne</span>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-red-500" onClick={requestClearHistory} title="Vymazať celú históriu">
                                    <Trash2 className="w-3 h-3" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowHistory(false)}>
                                    <Plus className="w-4 h-4 rotate-45" />
                                </Button>
                            </div>
                        </div>
                        <ScrollArea className="flex-1">
                            <div className="flex flex-col p-2 gap-1">
                                <Button variant="outline" size="sm" className="justify-start gap-2 mb-2" onClick={createNewSermon}>
                                    <Plus className="w-4 h-4" /> Nová kázeň
                                </Button>
                                {sermonsList.map(s => (
                                    <div key={s.id} className="group flex items-center gap-1 w-full">
                                        <Button
                                            variant={s.id === sermonId ? "secondary" : "ghost"}
                                            size="sm"
                                            className="justify-start text-xs h-auto py-2 truncate flex-col items-start gap-1 flex-1 min-w-0"
                                            onClick={() => loadSermon(s.id)}
                                        >
                                            <span className="font-medium truncate w-full text-left">{s.title || 'Bez názvu'}</span>
                                            <span className="text-[10px] text-slate-400">
                                                {s.updated_at ? new Date(s.updated_at).toLocaleDateString() : 'Neznámy dátum'}
                                            </span>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                                            onClick={(e) => requestDelete(e, s.id)}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </Card>
                )}

                {/* Middle: Editor Pane */}
                <div className="flex-1 flex flex-col h-full min-h-[400px]">
                    <Card className="flex-1 flex flex-col overflow-hidden shadow-sm border-slate-200">
                        <div className="p-3 border-b bg-slate-50 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                                <Button variant="ghost" size="icon" onClick={() => setShowHistory(!showHistory)} title="História kázní">
                                    <History className="w-4 h-4 text-slate-500" />
                                </Button>
                                <Input
                                    value={title}
                                    onChange={(e) => handleTitleChange(e.target.value)}
                                    placeholder="Názov kázne (napr. Nedeľa Dobrého Pastiera)..."
                                    className="h-8 bg-transparent border-transparent hover:bg-white focus:bg-white transition-colors font-semibold"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                    {isSaving ? (
                                        <><Loader2 className="w-3 h-3 animate-spin" /> Ukladám...</>
                                    ) : lastSaved ? (
                                        <>Uložené {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>
                                    ) : null}
                                    {isDirty && !isSaving && <span className="text-amber-500">•</span>}
                                </div>
                                <Button
                                    variant={isDirty ? "default" : "secondary"}
                                    size="sm"
                                    className="h-8 text-xs gap-1"
                                    onClick={() => save(true, true)}
                                    title="Uloží kázeň a pridá ju do pamäti AI"
                                >
                                    <Cloud className="w-3 h-3" />
                                    Indexovať v AI
                                </Button>
                            </div>
                        </div>
                        <Textarea
                            value={editorContent}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleContentChange(e.target.value)}
                            placeholder="Začnite písať svoju kázeň tu. Váš text sa bude automaticky ukladať."
                            className="flex-1 p-6 text-lg leading-relaxed border-0 focus-visible:ring-0 resize-none rounded-none"
                        />
                        <div className="p-2 border-t bg-slate-50 text-xs text-slate-400 text-right flex justify-between">
                            <Button variant="ghost" size="sm" className="h-5 text-[10px]" onClick={createNewSermon} disabled={!sermonId}>
                                Začať novú prázdnu kázeň
                            </Button>
                            <span>{editorContent.length} znakov</span>
                        </div>
                    </Card>
                </div>

                {/* Right: AI Assistant Pane */}
                <div className="w-full lg:w-[400px] xl:w-[480px] flex flex-col h-full bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 border-b bg-primary/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                <Sparkles className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">Kazateľský Asistent</p>
                                <p className="text-[10px] text-slate-500">Čerpá z knižnice farnosti {parishName} a Magisterium.ai</p>
                            </div>
                        </div>
                    </div>

                    <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                        <div className="space-y-4">
                            {messages.length === 0 && !streamingContent && (
                                <div className="flex flex-col items-center justify-center h-64 text-center p-6 text-slate-400 space-y-3">
                                    <BookOpen className="w-10 h-10 opacity-50" />
                                    <div className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 max-w-xs mx-auto">
                                        <p className="font-medium text-slate-700 mb-1">Ako sa pýtať?</p>
                                        <p className="text-slate-500">
                                            "Nájdi moju kázeň o odpustení a navrhni úvod k nedeľnému evanjeliu."<br />
                                            "Aký je postoj Cirkvi k AI podľa Magistéria?"
                                        </p>
                                    </div>
                                </div>
                            )}

                            {messages.map((m) => (
                                <div key={m.id} className={cn("flex gap-3 text-sm", m.role === 'user' ? "flex-row-reverse" : "")}>
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                        m.role === 'user' ? "bg-slate-100 text-slate-600" : "bg-primary text-white"
                                    )}>
                                        {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                    </div>
                                    <div className={cn(
                                        "flex-1 p-3 rounded-2xl leading-relaxed whitespace-pre-wrap",
                                        m.role === 'user'
                                            ? "bg-slate-100 text-slate-800 rounded-tr-none"
                                            : "bg-primary/5 text-slate-800 rounded-tl-none border border-primary/10"
                                    )}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}

                            {(isLoading || streamingContent) && (
                                <div className="flex gap-3 text-sm">
                                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                                        <Bot className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 p-3 bg-primary/5 text-slate-800 rounded-2xl rounded-tl-none border border-primary/10 leading-relaxed whitespace-pre-wrap">
                                        {streamingContent}
                                        {isLoading && !streamingContent && <Loader2 className="w-4 h-4 animate-spin text-primary inline-block" />}
                                    </div>
                                </div>
                            )}
                            <div id="anchor" ref={scrollAreaRef} />
                        </div>
                    </ScrollArea>

                    <div className="p-3 border-t bg-white">
                        <form onSubmit={handleSubmit} className="flex gap-2 relative">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Napíšte správu..."
                                className="pr-12 bg-slate-50"
                                disabled={isLoading}
                            />
                            <Button
                                type="submit"
                                size="icon"
                                disabled={isLoading || !input.trim()}
                                className="absolute right-1 top-1 h-8 w-8"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}
