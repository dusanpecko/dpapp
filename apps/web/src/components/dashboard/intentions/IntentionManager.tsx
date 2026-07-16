"use client"

import { useState } from 'react'
import { approveIntention, deleteIntention } from '@/app/actions/intentions'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Loader2, Check, Trash2, Heart, User, Clock, MessageSquareOff } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Intention {
    id: string
    created_at: string
    name: string | null
    intention: string
    is_public: boolean
    approved: boolean
    intention_prayers: { user_id: string }[]
}

interface IntentionManagerProps {
    initialIntentions: Intention[]
}

export function IntentionManager({ initialIntentions }: IntentionManagerProps) {
    const [intentions, setIntentions] = useState<Intention[]>(initialIntentions)
    const [isActionInProgress, setIsActionInProgress] = useState<string | null>(null)

    const handleApprove = async (id: string) => {
        setIsActionInProgress(id)
        const res = await approveIntention(id)
        if (res.success) {
            toast.success('Úmysel bol schválený.')
            setIntentions(prev => prev.map(i => i.id === id ? { ...i, approved: true } : i))
        } else {
            toast.error('Chyba: ' + res.error)
        }
        setIsActionInProgress(null)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Naozaj chcete tento úmysel natrvalo vymazať?')) return

        setIsActionInProgress(id)
        const res = await deleteIntention(id)
        if (res.success) {
            toast.success('Úmysel bol vymazaný.')
            setIntentions(prev => prev.filter(i => i.id !== id))
        } else {
            toast.error('Chyba: ' + res.error)
        }
        setIsActionInProgress(null)
    }

    const pending = intentions.filter(i => !i.approved)
    const approved = intentions.filter(i => i.approved)

    const IntentionCard = ({ intention }: { intention: Intention }) => (
        <Card key={intention.id} className="overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-slate-50/50 pb-3 border-b">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                            <User className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-900">{intention.name || 'Anonymný veriaci'}</p>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {formatDate(intention.created_at)}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {!intention.is_public && (
                            <Badge variant="outline" className="text-[10px]">Súkromný</Badge>
                        )}
                        {intention.approved ? (
                            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-[10px]">Schválený</Badge>
                        ) : (
                            <Badge variant="secondary" className="text-[10px]">Čaká na schválenie</Badge>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6 pb-4">
                <p className="text-slate-700 italic leading-relaxed">
                    "{intention.intention}"
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                    <span className="font-bold">{intention.intention_prayers?.length || 0} modlitieb</span>
                </div>
            </CardContent>
            <CardFooter className="bg-slate-50/30 border-t flex justify-end gap-2 py-3">
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs gap-1.5"
                    onClick={() => handleDelete(intention.id)}
                    disabled={isActionInProgress === intention.id}
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vymazať
                </Button>
                {!intention.approved && (
                    <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5"
                        onClick={() => handleApprove(intention.id)}
                        disabled={isActionInProgress === intention.id}
                    >
                        {isActionInProgress === intention.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                            <Check className="w-3.5 h-3.5" />
                        )}
                        Schváliť
                    </Button>
                )}
            </CardFooter>
        </Card>
    )

    const EmptyState = ({ message }: { message: string }) => (
        <div className="text-center py-20 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200">
            <MessageSquareOff className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">{message}</p>
        </div>
    )

    return (
        <div className="space-y-6">
            <Tabs defaultValue="pending" className="w-full">
                <div className="flex items-center justify-between mb-2">
                    <TabsList className="bg-slate-100 p-1">
                        <TabsTrigger value="pending" className="data-[state=active]:bg-white">
                            Na schválenie
                            {pending.length > 0 && (
                                <Badge className="ml-2 bg-red-500 hover:bg-red-500 h-5 px-1.5 min-w-[20px] justify-center text-[10px]">
                                    {pending.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="approved" className="data-[state=active]:bg-white">
                            Všetky schválené
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="pending" className="mt-4">
                    {pending.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pending.map(i => <IntentionCard key={i.id} intention={i} />)}
                        </div>
                    ) : (
                        <EmptyState message="Žiadne úmysly nečakajú na schválenie." />
                    )}
                </TabsContent>

                <TabsContent value="approved" className="mt-4">
                    {approved.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {approved.map(i => <IntentionCard key={i.id} intention={i} />)}
                        </div>
                    ) : (
                        <EmptyState message="Zatiaľ neboli schválené žiadne úmysly." />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}
