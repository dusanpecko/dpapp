'use client'

import { useState } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { sk } from 'date-fns/locale'
import { MoreHorizontal, Pencil } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserDetailDialog } from './UserDetailDialog'

interface User {
    id: string
    email: string | null
    first_name: string | null
    last_name: string | null
    role: string
    created_at: string
    parish: {
        id: string
        name: string
        city: string
    } | null
}

interface UsersDataTableProps {
    users: User[]
}

export function UsersDataTable({ users }: UsersDataTableProps) {
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [isSheetOpen, setIsSheetOpen] = useState(false)

    const handleEdit = (user: User) => {
        setSelectedUser(user)
        setIsSheetOpen(true)
    }

    return (
        <div className="rounded-md border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Meno</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Farnosť</TableHead>
                        <TableHead>Rola</TableHead>
                        <TableHead>Dátum registrácie</TableHead>
                        <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">
                                {user.first_name || user.last_name
                                    ? `${user.first_name || ''} ${user.last_name || ''}`
                                    : '-'}
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                {user.parish ? (
                                    <div className="flex flex-col">
                                        <span className="font-medium">{user.parish.name}</span>
                                        <span className="text-xs text-muted-foreground">{user.parish.city}</span>
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground italic">Bez farnosti</span>
                                )}
                            </TableCell>
                            <TableCell>
                                <Badge variant={user.role === 'superadmin' ? 'destructive' : user.role === 'owner' ? 'default' : 'secondary'}>
                                    {user.role}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                {format(new Date(user.created_at), 'd. MMMM yyyy (HH:mm)', { locale: sk })}
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Otvoriť menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Akcie</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => handleEdit(user)}>
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Detail / Upraviť
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {users.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                Žiadni používatelia
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            {selectedUser && (
                <UserDetailDialog
                    isOpen={isSheetOpen}
                    onClose={() => setIsSheetOpen(false)}
                    userId={selectedUser.id}
                    parishId={selectedUser.parish?.id || null}
                    userName={
                        selectedUser.first_name || selectedUser.last_name
                            ? `${selectedUser.first_name || ''} ${selectedUser.last_name || ''}`.trim()
                            : selectedUser.email || 'Neznámy'
                    }
                />
            )}
        </div>
    )
}
