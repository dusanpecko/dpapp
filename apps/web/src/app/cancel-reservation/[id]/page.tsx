import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { cancelReservationAction } from '@/actions/cancel-reservation'

export default async function CancelReservationPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string }>
    searchParams: Promise<{ confirmed?: string }>
}) {
    const { id } = await params
    const { confirmed } = await searchParams
    const supabase = await createClient()

    // Get reservation details
    const { data: reservation } = await supabase
        .from('reservations' as any)
        .select(`
            *,
            reservation_types (name),
            parishes (name)
        `)
        .eq('id', id)
        .single()

    if (!reservation) {
        notFound()
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = reservation as any

    // If already cancelled
    if (res.status === 'cancelled') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
                <Card className="max-w-md w-full">
                    <CardHeader>
                        <div className="flex justify-center mb-4">
                            <XCircle className="w-16 h-16 text-gray-400" />
                        </div>
                        <CardTitle className="text-center">Rezervácia už bola zrušená</CardTitle>
                        <CardDescription className="text-center">
                            Táto rezervácia bola už predtým zrušená.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    // If confirmed cancellation
    if (confirmed === 'true') {
        const result = await cancelReservationAction(id)

        if (result.error) {
            if (result.error === 'already_cancelled') {
                return (
                    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
                        <Card className="max-w-md w-full">
                            <CardHeader>
                                <div className="flex justify-center mb-4">
                                    <XCircle className="w-16 h-16 text-gray-400" />
                                </div>
                                <CardTitle className="text-center">Rezervácia už bola zrušená</CardTitle>
                                <CardDescription className="text-center">
                                    Táto rezervácia bola už predtým zrušená.
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                )
            }

            return (
                <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
                    <Card className="max-w-md w-full">
                        <CardHeader>
                            <div className="flex justify-center mb-4">
                                <XCircle className="w-16 h-16 text-red-500" />
                            </div>
                            <CardTitle className="text-center">Chyba</CardTitle>
                            <CardDescription className="text-center">
                                Nepodarilo sa zrušiť rezerváciu. Skúste to prosím neskôr.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            )
        }

        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
                <Card className="max-w-md w-full">
                    <CardHeader>
                        <div className="flex justify-center mb-4">
                            <CheckCircle2 className="w-16 h-16 text-green-500" />
                        </div>
                        <CardTitle className="text-center">Rezervácia zrušená</CardTitle>
                        <CardDescription className="text-center">
                            Vaša rezervácia bola úspešne zrušená. Na váš email sme poslali potvrdenie.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    // Show confirmation form
    const date = format(new Date(res.reservation_date), 'd. MMMM yyyy', { locale: sk })
    const time = res.start_time.substring(0, 5)

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
            <Card className="max-w-md w-full">
                <CardHeader>
                    <CardTitle>Zrušiť rezerváciu</CardTitle>
                    <CardDescription>
                        Naozaj chcete zrušiť túto rezerváciu?
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Typ:</span>
                            <span className="font-medium">{res.reservation_types?.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Dátum:</span>
                            <span className="font-medium">{date}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Čas:</span>
                            <span className="font-medium">{time}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Meno:</span>
                            <span className="font-medium">{res.client_name}</span>
                        </div>
                    </div>

                    <form action={`/cancel-reservation/${id}`} method="GET">
                        <input type="hidden" name="confirmed" value="true" />
                        <Button type="submit" variant="destructive" className="w-full">
                            Áno, zrušiť rezerváciu
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
