'use client'

import { useState, useOptimistic, useTransition } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Heart, Send, Plus, Loader2, User, Clock } from 'lucide-react'
import { submitIntention, togglePrayer } from '@/app/actions/intentions'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Intention {
    id: string
    created_at: string
    name: string | null
    intention: string
    is_public: boolean
    approved: boolean
    user_id: string | null
    intention_prayers: { user_id: string }[]
}

interface PrayerWallProps {
    parishId: string
    initialIntentions: Intention[]
    userId?: string | null
    title: string
    description?: string
    theme: any
    sectionBg?: string
    isPrimaryBg?: boolean
}

export function PrayerWall({
    parishId,
    initialIntentions,
    userId,
    title,
    description,
    theme,
    sectionBg,
    isPrimaryBg
}: PrayerWallProps) {
    const [intentions, setIntentions] = useState<Intention[]>(initialIntentions)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [isPending, startTransition] = useTransition()

    // Form states
    const [name, setName] = useState('')
    const [content, setContent] = useState('')
    const [isPublic, setIsPublic] = useState(true)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!content.trim()) return

        setIsSubmitting(true)
        const res = await submitIntention({
            parish_id: parishId,
            name: name.trim() || undefined,
            intention: content.trim(),
            is_public: isPublic
        })

        if (res.error) {
            toast.error('Chyba pri odosielaní: ' + res.error)
        } else {
            toast.success('Váš úmysel bol odoslaný. Po schválení sa zobrazí na stene.')
            setShowForm(false)
            setContent('')
            setName('')
        }
        setIsSubmitting(false)
    }

    const handleTogglePrayer = async (intentionId: string) => {
        if (!userId) {
            toast.error('Pre vyjadrenie podpory sa prosím prihláste.')
            return
        }

        startTransition(async () => {
            // Optimistic update
            setIntentions(prev => prev.map(intent => {
                if (intent.id === intentionId) {
                    const alreadyPrayed = intent.intention_prayers.some(p => p.user_id === userId)
                    const nextPrayers = alreadyPrayed
                        ? intent.intention_prayers.filter(p => p.user_id !== userId)
                        : [...intent.intention_prayers, { user_id: userId }]
                    return { ...intent, intention_prayers: nextPrayers }
                }
                return intent
            }))

            const res = await togglePrayer(intentionId)
            if (res.error) {
                toast.error(res.error)
                // Revert on error (simple way by refetching is better but here we just manually revert if needed)
                // For now, let's assume the state will be corrected on next refresh or just handle error toast
            }
        })
    }

    return (
        <div className="max-w-6xl mx-auto px-6 py-10 md:py-20">
            <div className="text-center space-y-4 mb-12">
                <h2
                    className={cn("text-3xl md:text-5xl font-bold tracking-tight", isPrimaryBg ? "text-white" : "text-slate-900")}
                    style={{ fontFamily: theme.primaryFont }}
                >
                    {title}
                </h2>
                {description && (
                    <p className={cn("text-base md:text-lg max-w-2xl mx-auto opacity-90", isPrimaryBg ? "text-white" : "text-slate-600")}>
                        {description}
                    </p>
                )}

                <Button
                    onClick={() => setShowForm(!showForm)}
                    className="mt-6 rounded-full px-8 h-12 text-lg shadow-lg hover:scale-105 transition-transform"
                    style={{
                        backgroundColor: isPrimaryBg ? 'white' : theme.primaryColor,
                        color: isPrimaryBg ? theme.primaryColor : 'white'
                    }}
                >
                    {showForm ? 'Zrušiť' : (
                        <>
                            <Plus className="mr-2 h-5 w-5" />
                            Pridať úmysel
                        </>
                    )}
                </Button>
            </div>

            {showForm && (
                <Card className="mb-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-top-4 duration-300 shadow-xl border-primary/10">
                    <form onSubmit={handleSubmit}>
                        <CardHeader>
                            <CardTitle>Nový úmysel modlitby</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Vaše meno (nepovinné)</Label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="napr. Mária"
                                    className="bg-slate-50/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="content">Úmysel modlitby</Label>
                                <Textarea
                                    id="content"
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    placeholder="Za koho alebo za čo sa chcete modliť?"
                                    className="min-h-[120px] bg-slate-50/50"
                                    required
                                />
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <div className="space-y-0.5">
                                    <Label className="text-sm">Zverejniť na stene</Label>
                                    <p className="text-[10px] text-muted-foreground">Ostatní uvidia váš úmysel a môžu sa k vám pridať.</p>
                                </div>
                                <Switch
                                    checked={isPublic}
                                    onCheckedChange={setIsPublic}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full h-11 text-base font-semibold"
                                style={{ backgroundColor: theme.primaryColor }}
                            >
                                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                                Odoslať úmysel
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            )}

            <div className="relative group">
                <div className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory no-scrollbar scroll-smooth">
                    {intentions.map((intent) => {
                        const prayerCount = intent.intention_prayers?.length || 0
                        const alreadyPrayed = userId ? intent.intention_prayers?.some(p => p.user_id === userId) : false

                        return (
                            <div key={intent.id} className="min-w-[300px] md:min-w-[380px] snap-center">
                                <Card className="flex flex-col h-full hover:shadow-md transition-all border-slate-100 shadow-sm bg-white/90 backdrop-blur-sm">
                                    <CardHeader className="pb-3 border-b border-slate-50">
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="flex items-center gap-2 text-xs">
                                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                    <User className="w-3 h-3" />
                                                </div>
                                                <span className="font-bold text-slate-700">{intent.name || 'Anonymný veriaci'}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground whitespace-nowrap bg-slate-50 px-2 py-1 rounded-full">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(intent.created_at)}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 py-6">
                                        <p className="text-slate-800 italic leading-relaxed text-sm md:text-base">
                                            "{intent.intention}"
                                        </p>
                                    </CardContent>
                                    <CardFooter className="pt-4 border-t border-slate-50 flex justify-between items-center bg-slate-50/30">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                                            <div className={cn(
                                                "p-1.5 rounded-full",
                                                prayerCount > 0 ? "bg-red-50" : "bg-slate-100"
                                            )}>
                                                <Heart className={cn("w-3.5 h-3.5", prayerCount > 0 ? "fill-red-500 text-red-500" : "text-slate-400")} />
                                            </div>
                                            <span>{prayerCount}</span>
                                        </div>
                                        <Button
                                            variant={alreadyPrayed ? "default" : "outline"}
                                            size="sm"
                                            className={cn(
                                                "h-8 rounded-full px-4 text-[10px] font-black uppercase tracking-wider transition-all",
                                                alreadyPrayed
                                                    ? "bg-red-500 hover:bg-red-600 border-none text-white shadow-sm"
                                                    : "hover:border-red-200 hover:text-red-500 border-slate-200"
                                            )}
                                            onClick={() => handleTogglePrayer(intent.id)}
                                            disabled={isPending}
                                        >
                                            {alreadyPrayed ? 'Modlím sa' : 'Modlím sa za vás'}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </div>
                        )
                    })}
                </div>

                {intentions.length > 3 && (
                    <div className="flex justify-center mt-4 gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Potiahnite pre viac úmyslov →</span>
                    </div>
                )}
            </div>

            {intentions.length === 0 && !showForm && (
                <div className="text-center py-24 bg-white/40 rounded-[2rem] border-2 border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Heart className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-semibold">Zatiaľ nie sú zverejnené žiadne úmysly.</p>
                    <p className="text-slate-400 text-sm mt-1">Buďte prvý, kto požiada o modlitbu.</p>
                </div>
            )}
        </div>
    )
}
