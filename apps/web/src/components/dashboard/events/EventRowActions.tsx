'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { MoreVertical, Edit, Trash2, Copy, Loader2 } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { deleteEvent } from '@/app/actions/events'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

import type { Event } from '@/types/database'

interface EventRowActionsProps {
    event: Event
}

export function EventRowActions({ event }: EventRowActionsProps) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    const handleDelete = async () => {
        setIsDeleting(true)
        try {
            const res = await deleteEvent(event.id, event.parish_id)
            if (res.error) {
                toast.error(res.error)
            } else {
                toast.success('Udalosť bola zmazaná')
                setShowDeleteDialog(false)
            }
        } catch (err) {
            console.error('Delete event error:', err)
            toast.error('Chyba pri mazaní udalosti')
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                        <MoreVertical className="w-4 h-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border-slate-200 dark:border-slate-800">
                    <DropdownMenuItem asChild>
                        <Link href={`/dashboard/events/${event.id}`} className="flex items-center gap-2 cursor-pointer">
                            <Edit className="w-4 h-4" /> Upraviť
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href={`/dashboard/events/new?duplicate=${event.id}`} className="flex items-center gap-2 cursor-pointer">
                            <Copy className="w-4 h-4" /> Duplikovať
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="flex items-center gap-2 cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20"
                        onSelect={() => setShowDeleteDialog(true)}
                    >
                        <Trash2 className="w-4 h-4" /> Zmazať
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent className="rounded-2xl border-slate-200 dark:border-slate-800">
                    <DialogHeader>
                        <DialogTitle>Naozaj chcete zmazať túto udalosť?</DialogTitle>
                        <DialogDescription>
                            Táto akcia je nevratná. Udalosť &quot;{event.title}&quot; bude trvalo odstránená z kalendára.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            variant="outline"
                            onClick={() => setShowDeleteDialog(false)}
                            className="rounded-xl"
                        >
                            Zrušiť
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg shadow-red-500/20"
                        >
                            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                            Zmazať udalosť
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
