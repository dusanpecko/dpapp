'use client'

import { useState } from 'react'
import { startOfWeek, endOfWeek, eachDayOfInterval, format, addWeeks, subWeeks, isSameDay, parse, addMinutes } from 'date-fns'
import { sk } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, UserCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import ReservationDetailModal from './ReservationDetailModal'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ReservationsCalendar({ reservations, currentDate }: { reservations: any[], currentDate: Date }) {
    const router = useRouter()
    // Local state for week navigation if we wanted client-side only, 
    // but better to use URL params for SSR.
    // For now, we assume parent passes correct data based on URL or default.

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 })
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd })

    const handlePrevWeek = () => {
        const newDate = subWeeks(currentDate, 1)
        router.push(`?date=${format(newDate, 'yyyy-MM-dd')}`)
    }

    const handleNextWeek = () => {
        const newDate = addWeeks(currentDate, 1)
        router.push(`?date=${format(newDate, 'yyyy-MM-dd')}`)
    }

    const handleToday = () => {
        router.push(`?date=${format(new Date(), 'yyyy-MM-dd')}`)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [selectedReservation, setSelectedReservation] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    // Group reservations by day
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bookingsByDay: { [key: string]: any[] } = {}
    days.forEach(day => {
        const key = format(day, 'yyyy-MM-dd')
        bookingsByDay[key] = reservations.filter(res => res.reservation_date === key)
    })

    const handleReservationClick = (res: any) => {
        setSelectedReservation(res)
        setIsModalOpen(true)
    }

    return (
        <div className="flex flex-col h-full space-y-4">
            <ReservationDetailModal
                reservation={selectedReservation}
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
            />
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" onClick={handlePrevWeek}>
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={handleNextWeek}>
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" onClick={handleToday}>
                        Dnes
                    </Button>
                    <div className="font-medium text-lg ml-4">
                        {format(weekStart, 'd. MMMM', { locale: sk })} - {format(weekEnd, 'd. MMMM yyyy', { locale: sk })}
                    </div>
                </div>
                <div>
                    {/* View switchers could go here (Month/Week/Day) */}
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 border rounded-lg overflow-hidden flex-1 min-h-[600px]">
                {days.map((day) => {
                    const dateKey = format(day, 'yyyy-MM-dd')
                    const dayReservations = bookingsByDay[dateKey] || []
                    const isToday = isSameDay(day, new Date())

                    return (
                        <div key={dateKey} className={cn("bg-white dark:bg-black flex flex-col min-h-32", isToday && "bg-slate-50 dark:bg-slate-900/50")}>
                            {/* Day Header */}
                            <div className={cn("p-2 text-center border-b font-medium text-sm", isToday && "text-blue-600")}>
                                <div>{format(day, 'EEEE', { locale: sk })}</div>
                                <div className={cn("text-2xl mt-1", isToday && "font-bold")}>
                                    {format(day, 'd')}
                                </div>
                            </div>

                            {/* Bookings */}
                            <div className="p-1 space-y-1 flex-1">
                                {dayReservations.map((res) => (
                                    <div
                                        key={res.id}
                                        className={cn(
                                            "p-2 rounded text-xs border border-l-4 cursor-pointer hover:opacity-80 transition-opacity",
                                            // Dynamic styling based on status/type
                                            res.status === 'confirmed' ? 'bg-green-50 border-green-500 dark:bg-green-900/20' :
                                                res.status === 'pending' ? 'bg-yellow-50 border-yellow-500 dark:bg-yellow-900/20' :
                                                    'bg-slate-50 border-slate-400'
                                        )}
                                        style={{ borderLeftColor: res.reservation_types?.color || undefined }}
                                    >
                                        <div className="font-semibold flex items-center justify-between">
                                            <span>{res.start_time.substring(0, 5)}</span>
                                            {res.status === 'pending' && <Clock className="w-3 h-3 text-yellow-600" />}
                                        </div>
                                        <div className="font-medium truncate mt-0.5">
                                            {res.client_name}
                                        </div>
                                        <div className="text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                                            <UserCheck className="w-3 h-3" />
                                            {res.reservation_priests?.name?.split(' ')[0]} {/* Show First Name only to save space */}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
