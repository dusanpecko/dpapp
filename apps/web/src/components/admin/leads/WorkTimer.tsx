'use client'

import { startWorkSession, endWorkSession } from '@/actions/leads'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Play, Square, Timer } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface WorkTimerProps {
    activeSessionId?: string
    startedAt?: string
    todayStats: {
        totalMinutes: number
        leadsAdded: number
        sessionsCount: number
    }
}

export function WorkTimer({ activeSessionId, startedAt, todayStats }: WorkTimerProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [elapsed, setElapsed] = useState(0)
    const [sessionId, setSessionId] = useState<string | undefined>(activeSessionId)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    // Form state
    const [notes, setNotes] = useState('')
    const [selectedActivities, setSelectedActivities] = useState<string[]>([])

    const { toast } = useToast()
    const router = useRouter()

    const AVAILABLE_ACTIVITIES = [
        'Pridávanie farností do systému',
        'Vyhľadávanie kontaktov',
        'Telefonovanie (Outreach)',
        'Posielanie emailov',
        'Administratíva',
        'Preklad lectio divina',
        'Iné'
    ]

    useEffect(() => {
        if (startedAt && sessionId) {
            const start = new Date(startedAt).getTime()
            const interval = setInterval(() => {
                const now = new Date().getTime()
                setElapsed(Math.floor((now - start) / 1000))
            }, 1000)
            return () => clearInterval(interval)
        } else {
            setElapsed(0)
        }
    }, [startedAt, sessionId])

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = seconds % 60
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }

    async function handleStart() {
        setIsLoading(true)
        try {
            const result = await startWorkSession()
            if (result.error) {
                toast({ variant: 'destructive', title: 'Chyba', description: result.error })
            } else {
                toast({ title: 'Práca začala', description: 'Session bola vytvorená.' })
                setSessionId(result.sessionId)
                router.refresh()
            }
        } finally {
            setIsLoading(false)
        }
    }

    async function handleStopConfirm() {
        if (!sessionId) return
        setIsLoading(true)
        try {
            const result = await endWorkSession(sessionId, notes, selectedActivities)
            if (result.error) {
                toast({ variant: 'destructive', title: 'Chyba', description: result.error })
            } else {
                toast({ title: 'Práca ukončená', description: formattedElapsed })
                setSessionId(undefined)
                setIsDialogOpen(false)
                // Reset form
                setNotes('')
                setSelectedActivities([])
                router.refresh()
            }
        } finally {
            setIsLoading(false)
        }
    }

    const toggleActivity = (activity: string) => {
        setSelectedActivities(prev =>
            prev.includes(activity)
                ? prev.filter(a => a !== activity)
                : [...prev, activity]
        )
    }

    const formattedElapsed = formatTime(elapsed)

    return (
        <>
            <Card className={sessionId ? 'border-primary shadow-md' : ''}>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2">
                        <Timer className={sessionId ? 'text-primary animate-pulse' : 'text-muted-foreground'} />
                        {sessionId ? 'Práca prebieha' : 'Začať prácu'}
                    </CardTitle>
                    <CardDescription>
                        Evidencia času pre vyplatenie odmeny.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="text-4xl font-mono font-bold tabular-nums">
                            {formattedElapsed}
                        </div>

                        <div className="flex items-center gap-4">
                            {!sessionId ? (
                                <Button size="lg" className="w-full md:w-auto bg-green-600 hover:bg-green-700" onClick={handleStart} disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                                    Začať pracovať
                                </Button>
                            ) : (
                                <Button size="lg" variant="destructive" className="w-full md:w-auto" onClick={() => setIsDialogOpen(true)} disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Square className="mr-2 h-4 w-4 fill-current" />}
                                    Ukončiť prácu
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t grid grid-cols-3 gap-4 text-center">
                        <div>
                            <div className="text-2xl font-bold">{Math.round(todayStats.totalMinutes / 60 * 10) / 10}h</div>
                            <div className="text-xs text-muted-foreground">Dnes odpracované</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">{todayStats.leadsAdded}</div>
                            <div className="text-xs text-muted-foreground">Pridaných farností</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">{todayStats.sessionsCount}</div>
                            <div className="text-xs text-muted-foreground">Počet sessions</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* End Session Dialog */}
            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
                        <h2 className="text-xl font-bold">Ukončiť prácu</h2>
                        <p className="text-sm text-muted-foreground">
                            Prosím, označte čo ste robili počas tejto session.
                        </p>

                        <div className="space-y-3">
                            {AVAILABLE_ACTIVITIES.map(activity => (
                                <div key={activity} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id={activity}
                                        checked={selectedActivities.includes(activity)}
                                        onChange={() => toggleActivity(activity)}
                                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <label htmlFor={activity} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        {activity}
                                    </label>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Poznámka (voliteľné)</label>
                            <textarea
                                className="w-full min-h-[80px] rounded-md border border-input bg-background p-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Detaily o práci..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isLoading}>
                                Zrušiť
                            </Button>
                            <Button onClick={handleStopConfirm} disabled={isLoading || selectedActivities.length === 0}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Potvrdiť a ukončiť
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
